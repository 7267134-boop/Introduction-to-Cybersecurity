# Pure ASCII check for open questions
$html = [System.IO.File]::ReadAllText('chapter_5.html', [System.Text.Encoding]::UTF8)

# Match <summary ...> \s* <span> (.*?) </span>
$matches = [regex]::Matches($html, '<summary[^>]*>\s*<span>(.*?)</span>')
Write-Host "Found summary span matches: $($matches.Count)"

$bad = 0
$qCount = 0
foreach ($m in $matches) {
    $text = $m.Groups[1].Value.Trim()
    # Check if ends with '?'
    $qCount++
    if (-not $text.EndsWith('?')) {
        Write-Host "No question mark: $text"
        $bad++
    }
}

Write-Host "Total checked: $qCount, Without ?: $bad"
