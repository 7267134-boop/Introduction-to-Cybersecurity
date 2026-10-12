# Pure ASCII inspection script
$root = (Get-Location).Path
$targetFile = Join-Path $root "chapter_5.html"
$testPhrasesFile = Join-Path $root "scratch\ch5\test_phrases.txt"

$html = [System.IO.File]::ReadAllText($targetFile, [System.Text.Encoding]::UTF8)

# Check PTE
Write-Host "--- PTE MATCHES ---"
$pteMatches = [regex]::Matches($html, ".{0,30}\bPTE\b.{0,30}", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
foreach ($m in $pteMatches) {
    Write-Host $m.Value
}

# Check exact RID (as whole word)
Write-Host "`n--- RID (WHOLE WORD) MATCHES ---"
$ridMatches = [regex]::Matches($html, ".{0,30}\bRID\b.{0,30}")
Write-Host "Count: $($ridMatches.Count)"
foreach ($m in $ridMatches) {
    Write-Host $m.Value
}

# Check Hebrew phrase from line 23 of test_phrases.txt
$lines = [System.IO.File]::ReadAllLines($testPhrasesFile, [System.Text.Encoding]::UTF8)
$hebrewPhrase = $lines[22].Trim() # "בספר"
Write-Host "`n--- HEBREW PHRASE MATCHES ---"
Write-Host "Searching phrase: $hebrewPhrase"

$hMatches = [regex]::Matches($html, ".{0,35}" + [regex]::Escape($hebrewPhrase) + ".{0,35}")
Write-Host "Count: $($hMatches.Count)"
foreach ($m in $hMatches) {
    # Check if followed by letters like י, ה (e.g. בספרייה)
    $val = $m.Value
    Write-Host $val
}
