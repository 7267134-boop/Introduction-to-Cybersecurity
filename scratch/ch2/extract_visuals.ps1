$html = [System.IO.File]::ReadAllText("chapter_2_backup.html", [System.Text.Encoding]::UTF8)
$outDir = "scratch\ch2\extracted_visuals"
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir }

$termsFile = "scratch\ch2\terms_diagrams.txt"
$terms = [System.IO.File]::ReadAllLines($termsFile, [System.Text.Encoding]::UTF8)

$i = 0
foreach ($t in $terms) {
    if ([string]::IsNullOrWhiteSpace($t)) { continue }
    $t = $t.Trim()
    $idx = $html.IndexOf($t)
    if ($idx -ge 0) {
        $start = [Math]::Max(0, $idx - 300)
        # Search backwards for nearest starting <div
        $divStart = $html.LastIndexOf("<div", $idx)
        if ($divStart -ge 0 -and ($idx - $divStart) -lt 500) { $start = $divStart }
        
        $len = [Math]::Min(3500, $html.Length - $start)
        $snippet = $html.Substring($start, $len)
        
        $fileName = "visual_$i.html"
        $filePath = Join-Path $outDir $fileName
        [System.IO.File]::WriteAllText($filePath, "<!-- TERM: $t -->`r`n" + $snippet, [System.Text.Encoding]::UTF8)
        Write-Host "Wrote $fileName for $t (Length: $($snippet.Length))"
        $i++
    }
}
