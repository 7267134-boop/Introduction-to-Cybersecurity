$output = [System.Collections.ArrayList]::new()
$files = Get-ChildItem -Path ".\chapter_*.html" | Sort-Object Name

foreach ($f in $files) {
    [void]$output.Add("==========================================")
    [void]$output.Add("FILE: " + $f.Name)
    [void]$output.Add("==========================================")
    $lines = [System.IO.File]::ReadAllLines($f.FullName, [System.Text.Encoding]::UTF8)
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $l = $lines[$i]
        if ($l.Contains("<section") -and $l.Contains("id=")) {
            [void]$output.Add("  SECTION: " + $l.Trim())
        }
        if ($l.Contains("<h2") -or $l.Contains("<h3")) {
            [void]$output.Add("    H (line " + ($i + 1) + "): " + $l.Trim())
        }
    }
}

[System.IO.File]::WriteAllLines(".\scratch\chapter_structure.txt", $output, [System.Text.Encoding]::UTF8)
Write-Host "SCAN_COMPLETE_SUCCESS"
