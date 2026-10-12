$lines = Get-Content -Encoding UTF8 "scratch/ch8/questions_repo.html"
$matchLines = $lines | Select-String -Pattern 'id="questions-'
foreach ($m in $matchLines) {
    Write-Host $m.Line
}
