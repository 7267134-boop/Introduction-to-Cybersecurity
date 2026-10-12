$c = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)
$lines = $c -split "`r?`n"
Write-Host "Total lines in chapter_1.html:" $lines.Length

$patterns = @('19\.9', 'מדריך', 'ספר', 'עמוד', 'פרק 19', 'פרק 20', 'פרק 21', 'Stallings', 'סטלינגס', 'בעיה 19')

for ($i=0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    foreach ($p in $patterns) {
        if ($line -match $p) {
            Write-Host "Line $($i+1): $line"
            break
        }
    }
}
