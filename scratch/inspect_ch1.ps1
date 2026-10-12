$content = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)
$sections = [regex]::Matches($content, '<section[^>]*id="([^"]+)"[^>]*>')
Write-Output "Chapter 1 Sections:"
foreach ($s in $sections) {
    Write-Output " - $($s.Groups[1].Value)"
}

$hasGuiding = [regex]::Matches($content, 'עיקרון מנחה|מודל מנטלי')
Write-Output "Guiding / Mental matches count in Ch1: $($hasGuiding.Count)"
