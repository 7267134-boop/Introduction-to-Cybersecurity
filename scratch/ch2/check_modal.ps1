$c = [System.IO.File]::ReadAllText("scratch/ch2/modal_and_sims.html", [System.Text.Encoding]::UTF8)
$terms = @(
    "Friedman",
    "פרידמן",
    "Coincidence",
    "Enigma",
    "אניגמה",
    "Bombe",
    "טיורינג",
    "Meet-in-the-Middle",
    "Shor",
    "Grover",
    "Chosen",
    "Known Plaintext",
    "Ciphertext Only",
    "Data at Rest",
    "BitLocker",
    "PGP"
)

foreach ($t in $terms) {
    $count = [regex]::Matches($c, [regex]::Escape($t), "IgnoreCase").Count
    Write-Host "Term [$t]: $count matches"
}
