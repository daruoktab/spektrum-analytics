# Local Windows acceptance test. Uses the user's project venv, never publishes or opens a tunnel.
[CmdletBinding()]
param([switch]$Live, [switch]$Full, [int]$Port = 18082)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$py = Join-Path $root '.venv/Scripts/python.exe'
Push-Location $root
$server = $null
$oldDb = $env:SPEKTRUM_DB
try {
    if (!(Test-Path $py)) { throw 'Install the locked backend venv as described in README.md.' }
    & $py -B -m unittest discover -s backend -t .
    if ($LASTEXITCODE -ne 0) { throw 'Backend tests did not pass.' }
    if ((Test-Path 'experiments/dspy/test_replay.py') -and (Test-Path 'benchmark/demo/baseline-orr/results.json')) {
        & $py -B -m unittest experiments.dspy.test_replay
        if ($LASTEXITCODE -ne 0) { throw 'DSPy replay contract did not pass.' }
    }
    & node --test
    if ($LASTEXITCODE -ne 0) { throw 'Frontend/benchmark tests did not pass.' }
    if (!(Test-Path 'benchmark/demo/run.mjs')) {
        if ($Live) { throw 'Live benchmark requires the private assessment pack, not included in the public repository.' }
        Write-Host 'Public offline tests complete; private assessment pack not installed.'
        return
    }
    & node benchmark/demo/run.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Benchmark fingerprints or manifest validation failed.' }
    if (!$Live) { Write-Host 'Offline checks complete. Add -Live for the live critical-path cases, or -Live -Full for 67 cases.'; return }
    if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Choose local port 1024..65535.' }
    $probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Port)
    try { $probe.Start() } finally { $probe.Stop() }
    $dir = Join-Path $root ('catatan-lokal/benchmark-runs/verify-' + (Get-Date -Format yyyyMMdd-HHmmss-fff))
    $null = New-Item -ItemType Directory $dir
    $env:SPEKTRUM_DB = Join-Path $dir 'isolated.surrealkv'
    $server = Start-Process -FilePath $py -ArgumentList @('-m','backend.serve','--port',"$Port") -PassThru -WorkingDirectory $root -RedirectStandardError (Join-Path $dir 'server-error.log') -RedirectStandardOutput (Join-Path $dir 'server.log')
    $url = "http://127.0.0.1:$Port"; $status = $null
    for($i=0;$i -lt 60;$i++) {
        if($server.HasExited){ throw "New server exited. See $dir/server-error.log" }
        try { $status = Invoke-RestMethod "$url/api/status" -TimeoutSec 2; break } catch { Start-Sleep -Milliseconds 500 }
    }
    if (!$status -or $status.build -ne 'agent-workspace-v3' -or !$status.uploads -or !$status.indexed -or !$status.model) { throw 'Expected a new model-enabled build with isolated index; old processes are not used.' }
    if ($status.requiresCode -and !$env:SPEKTRUM_ACCESS_CODE) { throw 'Set SPEKTRUM_ACCESS_CODE in the shell (do not paste it into chat) so runner can authenticate.' }
    $run = Join-Path $dir 'after'; $flags = @('--live','--out',$run,'--url',$url)
    if (!$Full) { $flags += @('--ids','telkom-02,telkom-03,telkom-04,telkom-12,telkom-13,telkom-16,telkom-17,telkom-25,telkom-26,telkom-27,telkom-34,orr-01,orr-03,orr-06,orr-07,orr-27,orr-33') }
    & node benchmark/demo/run.mjs @flags
    if($LASTEXITCODE -ne 0){throw 'Benchmark runner failed.'}
    & node benchmark/demo/summarize.mjs (Join-Path $run 'results.json') --out (Join-Path $dir 'after.md')
    if($LASTEXITCODE -ne 0){throw 'Summary failed.'}
    & node benchmark/demo/compare.mjs (Join-Path $run 'results.json') --out (Join-Path $dir 'comparison.md')
    if($LASTEXITCODE -ne 0){throw 'Comparison failed.'}
    Write-Host "Results: $dir/comparison.md . Read individual cases; script completion is not a factual accuracy score."
} finally {
    if ($null -ne $server -and !$server.HasExited) {
        # .venv can use a uv launcher that spawns Python: stop that test process tree only.
        & taskkill.exe /PID $server.Id /T /F | Out-Null
    }
    $env:SPEKTRUM_DB = $oldDb
    Pop-Location
}
