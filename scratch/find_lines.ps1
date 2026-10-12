$lines = [System.IO.File]::ReadAllLines("scratch/ch3/modal_and_sims.html", [System.Text.Encoding]::UTF8)
for ($i=0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "needham" -or $lines[$i] -match "kerberos") {
        Write-Output "$($i+1): $($lines[$i])"
    }
}
