$bloatTerms = @(
    "Chosen Ciphertext",
    "Chosen Plaintext",
    "Known Plaintext",
    "Ciphertext Only",
    "Shor",
    "Grover",
    "Meet-in-the-Middle",
    "BitLocker",
    "Data at Rest",
    "GF(2^8)",
    "Galois Field",
    "ipad",
    "opad",
    "Keccak",
    "Sponge",
    "OCSP"
)

$tabs = Get-ChildItem -Path "scratch/ch2/tab*.html"
foreach ($tab in $tabs) {
    $content = [System.IO.File]::ReadAllText($tab.FullName, [System.Text.Encoding]::UTF8)
    $found = @()
    foreach ($b in $bloatTerms) {
        if ($content -match [regex]::Escape($b)) {
            $found += $b
        }
    }
    if ($found.Count -gt 0) {
        Write-Host "[$($tab.Name)] BLOAT FOUND: $($found -join ', ')" -ForegroundColor Yellow
    } else {
        Write-Host "[$($tab.Name)] CLEAN - No bloat terms found." -ForegroundColor Green
    }
}
