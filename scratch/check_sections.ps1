$c = Get-Content chapter_1.html -Raw
$sections = [regex]::Matches($c, '(?s)<section id="([^"]+)".*?</section>')
foreach ($s in $sections) {
    $id = $s.Groups[1].Value
    $text = $s.Value
    $o = ([regex]::Matches($text, '<div[\s>]')).Count
    $cl = ([regex]::Matches($text, '</div>')).Count
    Write-Host "Section $id : Opens: $o, Closes: $cl, Diff: $($o - $cl)"
}
