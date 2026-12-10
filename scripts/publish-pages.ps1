# Run from a network-enabled Windows terminal with Git and GitHub CLI signed in.
# Publishes the committed main branch, not the working directory. Never opens a tunnel.
[CmdletBinding()]
param([switch]$Rename)
$ErrorActionPreference='Stop'
function Run-Gh { $out = & gh @args; if ($LASTEXITCODE) { throw 'GitHub CLI request failed. Check authentication and repository admin/Pages permissions.' }; $out }
function Run-Git { $out = & git @args; if ($LASTEXITCODE) { throw 'Git command failed. No force push is performed.' }; $out }
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $null=Get-Command gh -ErrorAction Stop
    $owner='daruoktab'; $old='spektrum-emiten'; $new='spektrum-analytics'
    $origin=Run-Git remote get-url origin
    if ($origin -notmatch '^https://github\.com/daruoktab/(spektrum-emiten|spektrum-analytics)(?:\.git)?/?$') { throw 'Unexpected origin; refusing to publish.' }
    $repo="$owner/$($Matches[1])"
    if ((Run-Git branch --show-current) -ne 'main') { throw 'Check out the intended main branch first.' }
    if (Run-Git status --porcelain --untracked-files=normal) { throw 'Review and commit the intended public changes first. This script does not stage files.' }
    $sha=Run-Git rev-parse HEAD
    $info=(Run-Gh api "repos/$repo")|ConvertFrom-Json
    if ($info.owner.login -ne $owner -or $info.name -notin @($old,$new) -or !$info.permissions.admin) { throw 'Repository admin access is required to configure Pages.' }
    $repo=$info.full_name
    $desc='Chatbot analitik untuk data operasional dan dokumen. Bandingkan kinerja, telusuri perubahan, dan periksa bukti dari tabel atau laporan.'
    if ($Rename -and $info.name -ne $new) {
        $changed=(Run-Gh api --method PATCH "repos/$repo" -f "name=$new" -f "description=$desc")|ConvertFrom-Json
        if ($changed.id -ne $info.id -or $changed.full_name -ne "$owner/$new") { throw 'Rename not verified.' }
        $repo=$changed.full_name
    } else { Run-Gh repo edit $repo --description $desc }
    if ($origin -ne "https://github.com/$repo.git") { Run-Git remote set-url origin "https://github.com/$repo.git" }
    $siteInfo=(Run-Gh api "repos/$repo")|ConvertFrom-Json
    if (!$siteInfo.has_pages) { $null=Run-Gh api --method POST "repos/$repo/pages" -f 'build_type=workflow' }
    elseif ((Run-Gh api "repos/$repo/pages" --jq '.build_type') -ne 'workflow') { $null=Run-Gh api --method PUT "repos/$repo/pages" -f 'build_type=workflow' }
    $site=(Run-Gh api "repos/$repo/pages")|ConvertFrom-Json
    if ($site.build_type -ne 'workflow') { throw 'Pages is not using Actions.' }
    $before=Run-Gh api "repos/$repo/commits/main" --jq '.sha'
    $started=[DateTimeOffset]::UtcNow.AddSeconds(-3)
    # Use the GitHub CLI credential helper only for this push, without changing global config.
    Run-Git -c 'credential.helper=' -c 'credential.helper=!gh auth git-credential' push origin 'refs/heads/main:refs/heads/main'
    if ((Run-Gh api "repos/$repo/commits/main" --jq '.sha') -ne $sha) { throw 'Remote main does not match local HEAD.' }
    $event='push'
    if ($before -eq $sha) { $event='workflow_dispatch'; Run-Gh workflow run pages.yml --repo $repo --ref main }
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
    if (!$config.endpoint) { Write-Host 'Frontend is live; chat remains locked until SPEKTRUM_API_ENDPOINT is configured and the backend is ready.' }
} finally { Pop-Location }
