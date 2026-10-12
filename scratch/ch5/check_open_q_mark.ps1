$html = [System.IO.File]::ReadAllText('chapter_5.html', [System.Text.Encoding]::UTF8)
$matches = [regex]::Matches($html, '<span>(שאלה \d+:[\s\S]*?)</span>')
$count = 0
$bad = 0

foreach ($m in $matches) {
    $text = $m.Groups[1].Value.Trim()
    $count++
    $clean = $text.Trim()
    if (-not $clean.EndsWith('?')) {
        Write-Host "Does not end with question mark: $clean"
        $bad++
    }
}

Write-Host "Total open questions matched: $count, Invalid: $bad"
