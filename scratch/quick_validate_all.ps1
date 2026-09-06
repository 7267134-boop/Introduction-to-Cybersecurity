1..8 | ForEach-Object {
    $f = "chapter_$_.html"
    $text = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
    $o = [regex]::Matches($text, "<div[\s>]").Count
    $c = [regex]::Matches($text, "</div>").Count
    Write-Output "$f : Opens=$o | Closes=$c | Diff=$($o - $c)"
}
