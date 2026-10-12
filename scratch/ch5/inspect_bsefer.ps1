# Pure ASCII inspection script for line 22 (בספר)
$root = (Get-Location).Path
$targetFile = Join-Path $root "chapter_5.html"
$testPhrasesFile = Join-Path $root "scratch\ch5\test_phrases.txt"

$html = [System.IO.File]::ReadAllText($targetFile, [System.Text.Encoding]::UTF8)
$lines = [System.IO.File]::ReadAllLines($testPhrasesFile, [System.Text.Encoding]::UTF8)
$phrase = $lines[21].Trim()

Write-Host "Phrase: '$phrase'"
$matches = [regex]::Matches($html, ".{0,25}" + [regex]::Escape($phrase) + ".{0,25}")
Write-Host "Total matches: $($matches.Count)"
foreach ($m in $matches) {
    Write-Host $m.Value
}
