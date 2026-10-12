$lines = Get-Content "scratch/ch1/tab1_cia.html"
for ($i = 880; $i -le 892; $i++) {
    Write-Host "$i : $($lines[$i-1])"
}
