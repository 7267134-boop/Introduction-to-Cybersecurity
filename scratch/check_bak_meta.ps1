$bak = [System.IO.File]::ReadAllText('scratch/bak_questions_repo.html', [System.Text.Encoding]::UTF8)
$lines = $bak -split "`r?`n"
Write-Host "Total lines in bak_questions_repo.html:" $lines.Length

$patterns = @('19\.9', 'מדריך', 'ספר', 'עמוד', 'בספר', 'פרק 19', 'פרק 20', 'פרק 21', 'Stallings', 'סטלינגס', 'בעיה 19')

$found = 0
for ($i=0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    foreach ($p in $patterns) {
        if ($line -match $p) {
            Write-Host "Line $($i+1): $line"
            $found++
            break
        }
    }
}
Write-Host "Total occurrences found:" $found
