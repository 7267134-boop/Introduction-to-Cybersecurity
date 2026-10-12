$html = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

Write-Host "=== 1. CHECKING FOR BLOAT TERMS IN CHAPTER_2.HTML ===" -ForegroundColor Cyan
$bloatList = @(
    "Chosen Ciphertext",
    "Chosen Plaintext",
    "Known Plaintext",
    "Ciphertext Only",
    "Shor's algorithm",
    "Grover's algorithm",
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

$anyBloat = $false
foreach ($b in $bloatList) {
    if ($html -match [regex]::Escape($b)) {
        Write-Host "WARNING: Bloat found: $b" -ForegroundColor Red
        $anyBloat = $true
    }
}
if (-not $anyBloat) {
    Write-Host "SUCCESS: Zero bloat terms found in chapter_2.html!" -ForegroundColor Green
}

Write-Host "`n=== 2. CHECKING KEY SYLLABUS PHRASES IN CHAPTER_2.HTML ===" -ForegroundColor Cyan
$syllabusAscii = @(
    "Kerckhoffs",
    "Vigenere",
    "Scytale",
    "One-Time Pad",
    "Feistel",
    "DES",
    "3DES",
    "AES",
    "CBC-MAC",
    "X.509",
    "CRL",
    "SSL/TLS",
    "OAEP",
    "Fast Exponentiation",
    "PGP",
    "Web of Trust",
    "fastexp"
)

foreach ($s in $syllabusAscii) {
    if ($html -match [regex]::Escape($s)) {
        Write-Host "VERIFIED: $s found" -ForegroundColor Green
    } else {
        Write-Host "MISSING: $s" -ForegroundColor Red
    }
}
