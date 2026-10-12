$targetFile = $args[0]
if (-not $targetFile) { $targetFile = 'scratch/bak_questions_repo.html' }

$content = [System.IO.File]::ReadAllText($targetFile, [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"
$patterns = [System.IO.File]::ReadAllLines('scratch/patterns.txt', [System.Text.Encoding]::UTF8)

Write-Host "Target: $targetFile ($($lines.Length) lines)"
$found = 0
for ($i=0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    foreach ($p in $patterns) {
        $trimmedP = $p.Trim()
        if ($trimmedP.Length -gt 0 -and $line.Contains($trimmedP)) {
            Write-Host "Line $($i+1) [Pattern: $trimmedP]: $($line.Trim())"
            $found++
            break
        }
    }
}
Write-Host "Total matches: $found"
