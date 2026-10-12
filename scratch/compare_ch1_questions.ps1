$bak = [System.IO.File]::ReadAllText('chapter_1.html.bak', [System.Text.Encoding]::UTF8)
$curr = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)

# Extract question titles in bak
Write-Host "=== QUESTIONS IN chapter_1.html.bak ==="
$bakOpen = [regex]::Matches($bak, '<span>(שאלה 1\.[^<]+)</span>')
foreach ($m in $bakOpen) {
    Write-Host "Open: " $m.Groups[1].Value
}

$bakMcq = [regex]::Matches($bak, '<strong class="text-xs md:text-sm text-slate-900">([^<]+)</strong>')
foreach ($m in $bakMcq) {
    Write-Host "MCQ: " $m.Groups[1].Value
}

Write-Host "`n=== QUESTIONS IN current chapter_1.html ==="
$currOpen = [regex]::Matches($curr, '<span>(שאלה 1\.[^<]+)</span>')
foreach ($m in $currOpen) {
    Write-Host "Open: " $m.Groups[1].Value
}

$currMcq = [regex]::Matches($curr, '<strong class="text-xs md:text-sm text-slate-900">([^<]+)</strong>')
foreach ($m in $currMcq) {
    Write-Host "MCQ: " $m.Groups[1].Value
}
