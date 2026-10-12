$html = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

Write-Host "=== CHECKING FOR OUT-OF-SYLLABUS BLOAT ==="
$bloatTerms = @(
    "Chosen Ciphertext Attack",
    "Chosen Plaintext Attack",
    "Known Plaintext Attack",
    "Ciphertext Only Attack",
    "Shor's algorithm",
    "Grover's algorithm",
    "Meet-in-the-Middle",
    "BitLocker",
    "Data at Rest",
    "GF(2^8)",
    "Galois Field",
    "ipad",
    "opad"
)

foreach ($b in $bloatTerms) {
    $count = [regex]::Matches($html, [regex]::Escape($b), "IgnoreCase").Count
    if ($count -gt 0) {
        Write-Host "WARNING: Bloat term '$b' found $count times" -ForegroundColor Yellow
    } else {
        Write-Host "CLEAN: Bloat term '$b' not found" -ForegroundColor Green
    }
}

Write-Host "`n=== CHECKING FOR MANDATORY SYLLABUS CONCEPTS ==="
$syllabusTerms = @(
    "קרקהופס",
    "אתבש",
    "אלבם",
    "סקייטלה",
    "ויז'נר",
    "One-Time Pad",
    "הפרדוקס של ימי ההולדת",
    "דילמת המפקדה",
    "OAEP",
    "CBC-MAC",
    "X.509",
    "CRL",
    "SSL/TLS"
)

foreach ($s in $syllabusTerms) {
    $count = [regex]::Matches($html, [regex]::Escape($s), "IgnoreCase").Count
    if ($count -gt 0) {
        Write-Host "VERIFIED: Syllabus term '$s' found $count times" -ForegroundColor Green
    } else {
        Write-Host "ERROR: Syllabus term '$s' MISSING!" -ForegroundColor Red
    }
}
