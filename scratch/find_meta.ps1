$files = @(
    'c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\chapter_1.html',
    'c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\chapter_2.html'
)
$files += Get-ChildItem -Path 'c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\scratch\ch2' -Filter '*.html' | Select-Object -ExpandProperty FullName
$files += Get-ChildItem -Path 'c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\scratch' -Filter 'tab*.html' | Select-Object -ExpandProperty FullName

$regex = [regex]'(מדריך הלמידה|מדריך למידה|במדריך|ספר הקורס|בספר הקורס|בספר|עמודים?\s*\d+|עמ''\s*\d+|בספר הלימוד)'

foreach ($f in $files) {
    if (Test-Path $f) {
        $content = Get-Content -Raw -Encoding utf8 $f
        $matches = $regex.Matches($content)
        if ($matches.Count -gt 0) {
            Write-Output "File: $(Split-Path -Leaf $f) (Matches: $($matches.Count))"
            $lines = $content -split "`r?`n"
            for ($i = 0; $i -lt $lines.Length; $i++) {
                if ($regex.IsMatch($lines[$i])) {
                    Write-Output "   Line $($i+1): $($lines[$i].Trim())"
                }
            }
        }
    }
}
