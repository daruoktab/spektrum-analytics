# Preview: .\scripts\push-incremental.ps1
# After reviewing every outgoing commit (including files deleted in a later commit):
# .\scripts\push-incremental.ps1 -Push -ExpectedHead <full SHA printed by preview>
# Git only. Requires an existing remote main, locally available history and ordinary Git access.
# Never stages, commits, force-pushes, changes Git configuration or manages credentials.
[CmdletBinding()]
param([switch]$Push, [ValidatePattern('^[0-9a-f]{40}$')][string]$ExpectedHead,
      [ValidateSet('spektrum-emiten','spektrum-analytics')][string]$ExpectedRepo)
$ErrorActionPreference = 'Stop'
function Run-Git {
    $out = & git --no-replace-objects -c http.followRedirects=false @args
    if ($LASTEXITCODE -ne 0) { throw 'Git failed; publication stopped. Check the remote before retrying.' }
    $out
}
function Get-ReleaseOrigin {
    $fetch = @(Run-Git remote get-url --all origin)
    $send = @(Run-Git remote get-url --push --all origin)
    $pattern = '^https://github\.com/daruoktab/(spektrum-emiten|spektrum-analytics)(?:\.git)?/?$'
    if ($fetch.Count -ne 1 -or $send.Count -ne 1 -or $fetch[0] -cnotmatch $pattern) {
        throw 'Unexpected origin. Use a single expected GitHub HTTPS fetch and push destination.'
    }
    $name = $Matches[1]
    if ($send[0] -cnotmatch $pattern -or $Matches[1] -cne $name) { throw 'Unexpected origin push destination.' }
    "https://github.com/daruoktab/$name"
}
function Get-RemoteMain {
    $refs = @(Run-Git ls-remote --exit-code --refs origin refs/heads/main)
    if ($refs.Count -ne 1 -or $refs[0] -cnotmatch '^([0-9a-f]{40})\trefs/heads/main$') { throw 'Cannot verify remote main.' }
    $Matches[1]
}
function Assert-Checkout($tip) {
    if ((Run-Git symbolic-ref --short HEAD) -cne 'main' -or (Run-Git rev-parse HEAD) -cne $tip) { throw 'Check out the reviewed main commit first.' }
    if (Run-Git status --porcelain=v1 --untracked-files=normal --ignore-submodules=none) { throw 'Dirty worktree or index. Review all changes and commit only what is intended to be public.' }
}
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    if ($Push -and !$ExpectedHead) { throw 'Preview first, then supply -Push -ExpectedHead <reviewed SHA>.' }
    $tip = Run-Git rev-parse HEAD
    if ($ExpectedHead -and $tip -cne $ExpectedHead) { throw 'HEAD differs from the reviewed SHA.' }
    Assert-Checkout $tip
    $origin = Get-ReleaseOrigin
    if ($ExpectedRepo -and $origin -cne "https://github.com/daruoktab/$ExpectedRepo") { throw 'Origin differs from the expected release repository.' }
    $before = Get-RemoteMain
    $pending = @()
    if ($before -cne $tip) {
        # Fail closed on unknown, behind or divergent history. Do not pull, merge or rebase.
        $null = & git --no-replace-objects merge-base --is-ancestor $before $tip
        if ($LASTEXITCODE -ne 0) { throw 'Cannot prove a fast-forward. Fetch main, inspect history, then retry.' }
        $pending = @(Run-Git rev-list --first-parent --reverse "$before..$tip")
        if (!$pending.Count -or (Run-Git rev-parse "$($pending[0])^1") -cne $before) { throw 'Remote main is not on the first-parent release path.' }
    }
    Write-Host "Target: $origin refs/heads/main`nRemote: $before`nLocal:  $tip`nFirst-parent steps: $($pending.Count)"
    if ($pending.Count) {
        Run-Git --no-pager log --reverse --format='%h %s' --stat "$before..$tip" | ForEach-Object { Write-Host $_ }
        Write-Host "Inspect outgoing history with: git log -p $before..$tip"
    }
    if (!$Push) { Write-Host 'Preview only. No push attempted.'; return }
    $last = $before
    foreach ($commit in $pending) {
        Assert-Checkout $tip
        if ((Get-ReleaseOrigin) -cne $origin -or (Get-RemoteMain) -cne $last) { throw 'Origin or remote main changed since review; stopping.' }
        # An explicit, unprefixed refspec is a normal fast-forward push of this SHA only.
        $null = Run-Git -c remote.origin.mirror=false push --no-follow-tags --recurse-submodules=no origin "${commit}:refs/heads/main"
        if ((Get-ReleaseOrigin) -cne $origin -or (Get-RemoteMain) -cne $commit) { throw "Could not verify $commit at expected origin after push. Inspect before retrying." }
        Write-Host "Verified $commit on remote main."
        $last = $commit
    }
    if (!$pending.Count) { Write-Host 'Remote main already matches. Nothing pushed.' }
    [pscustomobject]@{ Origin = $origin; Before = $before; Sha = $tip; PushCount = $pending.Count }
} finally { Pop-Location }
