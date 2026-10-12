$lines = [System.IO.File]::ReadAllLines("scratch/ch8/questions_repo.html")
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'id="questions-') {
        Write-Host "$($i+1): $($lines[$i])"
    }
}
