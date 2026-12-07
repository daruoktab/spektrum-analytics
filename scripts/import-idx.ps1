[CmdletBinding()]
param(
    [string]$InputDirectory = (Join-Path $PSScriptRoot '../data/raw/idx'),
    [string]$OutputFile = (Join-Path $PSScriptRoot '..\docs\data\financials.json'),
    [int[]]$ExpectedYears = @(2025, 2024)
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Read-ZipXml {
    param([System.IO.Compression.ZipArchive]$Archive, [string]$Path)
    $entry = $Archive.GetEntry($Path)
    if (-not $entry) { throw "Workbook entry not found: $Path" }
    $stream = $entry.Open()
    try {
        $reader = [System.IO.StreamReader]::new($stream)
        try { return [xml]$reader.ReadToEnd() }
        finally { $reader.Dispose() }
    }
    finally { $stream.Dispose() }
}

function Get-CellValue {
    param($Cell, [string[]]$SharedStrings)
    if (-not $Cell) { return $null }
    $valueNode = $Cell.SelectSingleNode('./*[local-name()="v"]')
    if ($Cell.GetAttribute('t') -eq 's' -and $valueNode) {
        return $SharedStrings[[int]$valueNode.InnerText]
    }
    if ($Cell.GetAttribute('t') -eq 'inlineStr') {
        $textNodes = $Cell.SelectNodes('.//*[local-name()="t"]')
        return (($textNodes | ForEach-Object InnerText) -join '')
    }
    if ($valueNode) { return $valueNode.InnerText }
    return $null
}

function Get-SheetRows {
    param($SheetXml, [string[]]$SharedStrings)
    foreach ($row in $SheetXml.SelectNodes('//*[local-name()="sheetData"]/*[local-name()="row"]')) {
        $cells = @{}
        foreach ($cell in $row.SelectNodes('./*[local-name()="c"]')) {
            $cells[$cell.GetAttribute('r')] = Get-CellValue -Cell $cell -SharedStrings $SharedStrings
        }
        [pscustomobject]@{ Number = [int]$row.GetAttribute('r'); Cells = $cells }
    }
}

function Get-SheetMap {
    param([System.IO.Compression.ZipArchive]$Archive)
    $workbook = Read-ZipXml -Archive $Archive -Path 'xl/workbook.xml'
    $relationships = Read-ZipXml -Archive $Archive -Path 'xl/_rels/workbook.xml.rels'
    $relationshipMap = @{}
    foreach ($relationship in $relationships.SelectNodes('//*[local-name()="Relationship"]')) {
        $relationshipMap[$relationship.GetAttribute('Id')] = $relationship.GetAttribute('Target')
    }
    $map = @{}
    foreach ($sheet in $workbook.SelectNodes('//*[local-name()="sheets"]/*[local-name()="sheet"]')) {
        $relationshipId = $sheet.GetAttribute('id', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
        $target = $relationshipMap[$relationshipId]
        if ($target -and -not $target.StartsWith('/')) { $target = "xl/$target" }
        elseif ($target) { $target = $target.TrimStart('/') }
        $map[$sheet.GetAttribute('name')] = $target
    }
    return $map
}

function Parse-Number {
    param($Value)
    if ($null -eq $Value -or [string]::IsNullOrWhiteSpace([string]$Value)) { return $null }
    $number = 0.0
    if ([double]::TryParse([string]$Value, [Globalization.NumberStyles]::Float,
            [Globalization.CultureInfo]::InvariantCulture, [ref]$number)) { return $number }
    return $null
}

function Add-Fact {
    param(
        [System.Collections.Generic.List[object]]$Facts,
        [string]$Ticker, [int]$Year, [string]$Metric, $Value, [string]$Sheet,
        [string]$Cell, [string]$Label, [string]$Unit, $Raw, [string]$SourceFile,
        [string]$Definition
    )
    $Facts.Add([ordered]@{
        ticker = $Ticker
        year = $Year
        metric = $Metric
        value = $Value
        sheet = $Sheet
        cell = $Cell
        label = $Label
        unit = 'IDR billion'
        sourceUnit = $Unit
        raw = $Raw
        sourceFile = $SourceFile
        definition = $Definition
    })
}

$requiredTickers = @('TLKM', 'ISAT', 'EXCL', 'MTEL', 'TBIG')
$files = Get-ChildItem -LiteralPath $InputDirectory -File -Filter 'FinancialStatement-*-Tahunan-*.xlsx'
$facts = [System.Collections.Generic.List[object]]::new()
$warnings = [System.Collections.Generic.List[string]]::new()

foreach ($ticker in $requiredTickers) {
    $file = $files | Where-Object { $_.Name -match "-$ticker\.xlsx$" } | Select-Object -First 1
    if (-not $file) {
        $warnings.Add("Missing workbook for $ticker in $InputDirectory")
        foreach ($year in $ExpectedYears) {
            foreach ($metric in @('revenue', 'profit', 'assets', 'liabilities')) {
                Add-Fact -Facts $facts -Ticker $ticker -Year $year -Metric $metric -Value $null `
                    -Sheet $null -Cell $null -Label $null -Unit 'IDR billion' -Raw $null `
                    -SourceFile $null -Definition 'Missing source workbook; value unavailable.'
            }
        }
        continue
    }

    $archive = [System.IO.Compression.ZipFile]::OpenRead($file.FullName)
    try {
        $sharedStrings = @()
        if ($archive.GetEntry('xl/sharedStrings.xml')) {
            $sharedXml = Read-ZipXml -Archive $archive -Path 'xl/sharedStrings.xml'
            foreach ($item in $sharedXml.SelectNodes('//*[local-name()="sst"]/*[local-name()="si"]')) {
                $sharedStrings += (($item.SelectNodes('.//*[local-name()="t"]') | ForEach-Object InnerText) -join '')
            }
        }
        $sheetMap = Get-SheetMap -Archive $archive
        $loadedSheets = @{}
        foreach ($sheetName in @('1000000', '3210000', '3311000', '3312000')) {
            if ($sheetMap.ContainsKey($sheetName)) {
                $xml = Read-ZipXml -Archive $archive -Path $sheetMap[$sheetName]
                $loadedSheets[$sheetName] = @(Get-SheetRows -SheetXml $xml -SharedStrings $sharedStrings)
            }
        }

        $context = $loadedSheets['1000000']
        $metadata = @{}
        foreach ($row in $context) {
            $label = [string]$row.Cells["A$($row.Number)"]
            if ($label) { $metadata[$label] = $row.Cells["B$($row.Number)"] }
        }
        $currency = [string]$metadata['Mata uang pelaporan']
        $rounding = [string]$metadata['Pembulatan yang digunakan dalam penyajian jumlah dalam laporan keuangan']
        if ($currency -notmatch 'Rupiah\s*/\s*IDR') {
            $warnings.Add("$ticker has unsupported or missing presentation currency '$currency'; values left null")
        }
        $unitFactor = $null
        $unit = $null
        if ($rounding -match 'In Million|Jutaan') { $unitFactor = 0.001; $unit = 'IDR million' }
        elseif ($rounding -match 'In Billion|Miliaran') { $unitFactor = 1.0; $unit = 'IDR billion' }
        else { $warnings.Add("$ticker has unrecognized or missing rounding unit '$rounding'; values left null") }

        $periods = @{}
        foreach ($row in $context) {
            $label = [string]$row.Cells["A$($row.Number)"]
            if ($label -eq 'Tanggal akhir periode berjalan') {
                $date = [datetime]::Parse([string]$row.Cells["B$($row.Number)"])
                $periods['B'] = $date.Year
            }
            elseif ($label -eq 'Tanggal akhir periode sebelumnya') {
                $date = [datetime]::Parse([string]$row.Cells["B$($row.Number)"])
                $periods['C'] = $date.Year
            }
        }
        foreach ($column in @('B', 'C')) {
            if (-not $periods.ContainsKey($column)) { $warnings.Add("$ticker missing year mapping for column $column") }
            elseif ($periods[$column] -notin $ExpectedYears) { $warnings.Add("$ticker workbook has unexpected year $($periods[$column])") }
        }

        $metricSpecs = @(
            @{ metric = 'revenue'; label = 'Sales and revenue'; sheetPrefix = '331'; definition = 'Consolidated statement of profit or loss: sales and revenue.' },
            @{ metric = 'profit'; label = 'Total profit (loss)'; sheetPrefix = '331'; definition = 'Consolidated total profit after income tax, including non-controlling interests; this is the statement total profit line.' },
            @{ metric = 'profit_before_tax'; label = 'Total profit (loss) before tax'; sheetPrefix = '331'; definition = 'Consolidated profit before income tax.' },
            @{ metric = 'comprehensive_income'; label = 'Total comprehensive income'; sheetPrefix = '331'; definition = 'Consolidated total comprehensive income.' },
            @{ metric = 'assets'; label = 'Total assets'; sheetPrefix = '321'; definition = 'Consolidated total assets at year end.' },
            @{ metric = 'liabilities'; label = 'Total liabilities'; sheetPrefix = '321'; definition = 'Consolidated total liabilities at year end.' },
            @{ metric = 'equity'; label = 'Total equity'; sheetPrefix = '321'; definition = 'Consolidated total equity, including non-controlling interests, at year end.' }
        )

        foreach ($year in $ExpectedYears) {
            $column = if ($periods['B'] -eq $year) { 'B' } elseif ($periods['C'] -eq $year) { 'C' } else { $null }
            foreach ($spec in $metricSpecs) {
                $candidate = $null
                foreach ($sheetName in $loadedSheets.Keys) {
                    if (-not $sheetName.StartsWith([string]$spec.sheetPrefix)) { continue }
                    foreach ($row in $loadedSheets[$sheetName]) {
                        $label = [string]$row.Cells["D$($row.Number)"]
                        if ($label -eq $spec.label) {
                            $candidate = [pscustomobject]@{ Sheet = $sheetName; Row = $row; Label = $label }
                            if ((Parse-Number $row.Cells["$column$($row.Number)"]) -ne $null) { break }
                        }
                    }
                    if ($candidate -and (Parse-Number $candidate.Row.Cells["$column$($candidate.Row.Number)"]) -ne $null) { break }
                }
                $raw = $null
                $cell = $null
                $value = $null
                $sheetName = $null
                $label = $spec.label
                if ($candidate -and $column) {
                    $sheetName = $candidate.Sheet
                    $cell = "$column$($candidate.Row.Number)"
                    $raw = Parse-Number $candidate.Row.Cells[$cell]
                    if ($null -ne $raw -and $null -ne $unitFactor -and $currency -match 'Rupiah\s*/\s*IDR') {
                        $value = [math]::Round(($raw * $unitFactor), 6)
                    }
                    elseif ($null -eq $raw) { $warnings.Add("$ticker/$year/$($spec.metric) missing or nonnumeric at $sheetName row $($candidate.Row.Number)") }
                }
                else { $warnings.Add("$ticker/$year/$($spec.metric) missing from the expected consolidated statement") }
                Add-Fact -Facts $facts -Ticker $ticker -Year $year -Metric $spec.metric -Value $value `
                    -Sheet $sheetName -Cell $cell -Label $label -Unit $unit -Raw $raw `
                    -SourceFile $file.Name -Definition $spec.definition
            }
        }
    }
    finally { $archive.Dispose() }
}

$coreMetrics = @('revenue', 'profit', 'assets', 'liabilities')
foreach ($ticker in $requiredTickers) {
    foreach ($year in $ExpectedYears) {
        foreach ($metric in $coreMetrics) {
            $fact = $facts | Where-Object { $_.ticker -eq $ticker -and $_.year -eq $year -and $_.metric -eq $metric } | Select-Object -First 1
            if (-not $fact) { $warnings.Add("Validation failed: missing fact key $ticker/$year/$metric") }
            elseif ($null -eq $fact.value) { $warnings.Add("Validation warning: null core value $ticker/$year/$metric") }
        }
    }
}

if ($warnings.Count) { throw ($warnings -join [Environment]::NewLine) }
$resolvedOutput = [System.IO.Path]::GetFullPath($OutputFile)
$parentDirectory = Split-Path -Parent $resolvedOutput
New-Item -ItemType Directory -Path $parentDirectory -Force | Out-Null
$json = ConvertTo-Json -InputObject $facts.ToArray() -Depth 8
[System.IO.File]::WriteAllText($resolvedOutput, $json + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))

Write-Output "Wrote $($facts.Count) facts to $resolvedOutput"
