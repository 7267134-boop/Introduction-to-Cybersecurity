$ErrorActionPreference = "Stop"

$baseDir = (Get-Item $PSScriptRoot).FullName
$jsonPath = Join-Path $baseDir "bridges_ch1.json"
$jsonRaw = [System.IO.File]::ReadAllText($jsonPath, [System.Text.Encoding]::UTF8)
$data = $jsonRaw | ConvertFrom-Json

$mapping = @{
    "tab1" = (Join-Path $baseDir "ch1\tab1_cia.html");
    "tab2" = (Join-Path $baseDir "ch1\tab2_threats.html");
    "tab3" = (Join-Path $baseDir "ch1\tab3_standards.html");
    "tab4" = (Join-Path $baseDir "ch1\tab4_privacy.html")
}

$marker = '<div style="clear: both; width: 100%; height: 1px;"></div>'

foreach ($key in $mapping.Keys) {
    $filePath = $mapping[$key]
    $bridgeText = $data.$key
    
    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    if ($content.Contains("Summary Takeaway & Narrative Bridge")) {
        Write-Host "Already present in $key, skipping."
        continue
    }
    
    $idx = $content.IndexOf($marker)
    if ($idx -lt 0) {
        Write-Host "Warning: marker not found in $key"
        continue
    }
    
    $before = $content.Substring(0, $idx).TrimEnd()
    $after = $content.Substring($idx)
    
    $newContent = $before + "`r`n`r`n" + $bridgeText + "`r`n`r`n" + $after
    [System.IO.File]::WriteAllText($filePath, $newContent, [System.Text.Encoding]::UTF8)
    Write-Host "Injected bridge into $key ($filePath)"
}

Write-Host "DONE injecting bridges for Chapter 1."
