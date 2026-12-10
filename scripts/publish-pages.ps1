# Run from a network-enabled Windows terminal with Git and GitHub CLI signed in.
# Publishes the committed main branch, not the working directory. Never opens a tunnel.
# For routine releases, preview .\scripts\push-incremental.ps1, inspect the commits,
# then rerun with -Push -ExpectedHead <full SHA>. That path requires only Git.
# This admin wrapper additionally configures/checks Pages and watches the final workflow.
[CmdletBinding()]
param([switch]$Rename)
$ErrorActionPreference='Stop'
function Run-Gh { $out = & gh @args; if ($LASTEXITCODE) { throw 'GitHub CLI request failed. Check authentication and repository admin/Pages permissions.' }; $out }
function Run-Git { $out = & git @args; if ($LASTEXITCODE) { throw 'Git command failed. No force push is performed.' }; $out }
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $null=Get-Command gh -ErrorAction Stop
    $owner='daruoktab'; $old='spektrum-emiten'; $new='spektrum-analytics'
    $fetch=@(Run-Git remote get-url --all origin); $send=@(Run-Git remote get-url --push --all origin)
    $pattern='^https://github\.com/daruoktab/(spektrum-emiten|spektrum-analytics)(?:\.git)?/?$'
    if ($fetch.Count -ne 1 -or $send.Count -ne 1 -or $fetch[0] -cnotmatch $pattern) { throw 'Unexpected origin; refusing to publish.' }
    $origin=$fetch[0]; $name=$Matches[1]; $repo="$owner/$name"
    if ($send[0] -cnotmatch $pattern -or $Matches[1] -cne $name) { throw 'Unexpected origin push destination; refusing to publish.' }
    if ((Run-Git branch --show-current) -ne 'main') { throw 'Check out the intended main branch first.' }
    if (Run-Git status --porcelain --untracked-files=normal) { throw 'Review and commit the intended public changes first. This script does not stage files.' }
    $sha=Run-Git rev-parse HEAD
    $info=(Run-Gh api "repos/$repo")|ConvertFrom-Json
    if ($info.owner.login -ne $owner -or $info.name -notin @($old,$new) -or !$info.permissions.admin) { throw 'Repository admin access is required to configure Pages.' }
    $repo=$info.full_name
    if ($Rename -and $info.name -ne $new) {
        # Rename only: preserve the current About description, topics and homepage.
        $changed=(Run-Gh api --method PATCH "repos/$repo" -f "name=$new")|ConvertFrom-Json
        if ($changed.id -ne $info.id -or $changed.full_name -ne "$owner/$new") { throw 'Rename not verified.' }
        $repo=$changed.full_name
    }
    if ($origin -ne "https://github.com/$repo.git") { Run-Git remote set-url origin "https://github.com/$repo.git" }
    $siteInfo=(Run-Gh api "repos/$repo")|ConvertFrom-Json
    if (!$siteInfo.has_pages) { $null=Run-Gh api --method POST "repos/$repo/pages" -f 'build_type=workflow' }
    elseif ((Run-Gh api "repos/$repo/pages" --jq '.build_type') -ne 'workflow') { $null=Run-Gh api --method PUT "repos/$repo/pages" -f 'build_type=workflow' }
    $site=(Run-Gh api "repos/$repo/pages")|ConvertFrom-Json
    if ($site.build_type -ne 'workflow') { throw 'Pages is not using Actions.' }
    $started=[DateTimeOffset]::UtcNow.AddSeconds(-3)
    $release = & (Join-Path $PSScriptRoot 'push-incremental.ps1') -Push -ExpectedHead $sha -ExpectedRepo $siteInfo.name
    if ($release.Sha -cne $sha -or $release.Origin -cne "https://github.com/$repo") { throw 'Release target does not match the Pages repository.' }
    $event='push'
    if ($release.PushCount -eq 0) { $event='workflow_dispatch'; Run-Gh workflow run pages.yml --repo $repo --ref main }
    $run=$null
    for($i=0;$i -lt 24;$i++) {
        $raw=Run-Gh run list --repo $repo --workflow pages.yml --branch main --commit $sha --event $event --limit 5 --json 'databaseId,createdAt,url'
        $run=@(($raw -join "`n"|ConvertFrom-Json)|Where-Object {[DateTimeOffset]$_.createdAt -ge $started})|Select-Object -First 1
        if($run){break}; Start-Sleep -Seconds 5
    }
    if (!$run) { throw "Push verified. Check workflow at https://github.com/$repo/actions/workflows/pages.yml" }
    Write-Host "Workflow: $($run.url)"
    Run-Gh run watch $run.databaseId --repo $repo --exit-status
    $url=$site.html_url.TrimEnd('/')+'/'
    $ok=$false
    for($i=0;$i -lt 10;$i++) { try { $chat=Invoke-WebRequest ($url+'chat.html') -UseBasicParsing -TimeoutSec 12; if ($chat.StatusCode -eq 200 -and $chat.Content -match 'id="engine-gate"') {$ok=$true;break} } catch {}; Start-Sleep -Seconds 3 }
    if(!$ok){throw "Workflow succeeded; chat page not yet verified at $url"}
    Write-Host "Published $sha : $url"
    $config=Invoke-RestMethod ($url+'live-config.json') -TimeoutSec 12
    if (!$config.endpoint -and !$config.vpsEndpoint) { Write-Host 'Frontend is live in static mode. Configure a laptop or VPS endpoint to enable chat.' }
} finally { Pop-Location }
