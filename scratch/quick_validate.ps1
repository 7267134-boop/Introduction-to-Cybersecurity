$files = @("chapter_6.html", "chapter_7.html")
foreach ($f in $files) {
    $text = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $openMatches = [regex]::Matches($text, "<div[\s>]")
    $closeMatches = [regex]::Matches($text, "</div>")
    Write-Output "File: $f | Opens: $($openMatches.Count) | Closes: $($closeMatches.Count) | Diff: $($openMatches.Count - $closeMatches.Count)"
}
