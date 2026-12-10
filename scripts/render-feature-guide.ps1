# PowerShell 7: regenerate the offline-readable companion to the technical poster.
$ErrorActionPreference = 'Stop'
$docs = [IO.Path]::GetFullPath([IO.Path]::Combine($PSScriptRoot, '..', 'docs'))
$md = [IO.File]::ReadAllText([IO.Path]::Combine($docs, 'fitur-teknis.md'))
$body = (ConvertFrom-Markdown -InputObject $md).Html
# Pages hosts docs/ only; source links outside that subtree belong on the repository.
$body = $body.Replace('href="../','href="https://github.com/daruoktab/spektrum-analytics/blob/main/')
# Source citations should show readable code, not execute a standalone JS module on Pages.
$body = [regex]::Replace($body, 'href="\./([^"#?]+\.js)"', 'href="https://github.com/daruoktab/spektrum-analytics/blob/main/docs/$1"')
$intro = @'
<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rincian fitur teknis · Spektrum</title>
<style>
*{box-sizing:border-box}html{color-scheme:light;background:#f5f6ef;color:#183b31;font:1rem/1.65 system-ui,sans-serif}body{margin:0}main{max-width:80rem;margin:auto;padding:1rem clamp(1rem,4vw,3rem) 4rem}nav{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;border-bottom:1px solid #b7cbc0;padding:.55rem 0}a{color:#155a44;text-underline-offset:.15em}a:focus-visible{outline:3px solid #257653}h1,h2,h3{line-height:1.2;text-wrap:balance}h1{font:600 clamp(2rem,5vw,3.2rem)/1.1 Georgia,serif}h2{border-top:1px solid #baccc1;padding-top:1rem;margin-top:2rem}p,li{max-width:95ch}code{font-size:.92em;overflow-wrap:anywhere}table{display:block;overflow-x:auto;border-collapse:collapse;background:white}td,th{padding:.5rem .8rem;border:1px solid #cad6cd;text-align:left;vertical-align:top}th{background:#e4eee6}blockquote{border-left:3px solid #6b9681;margin-left:0;padding-left:1rem}
</style></head><body><main><nav aria-label="Navigasi katalog"><a href="./flowchart.html">← Flowchart teknis 4K</a><a href="./fitur-teknis.md" download>Unduh Markdown</a></nav>
'@
[IO.File]::WriteAllText([IO.Path]::Combine($docs,'fitur-teknis.html'), $intro + "`n" + $body + "</main></body></html>`n", [Text.UTF8Encoding]::new($false))
