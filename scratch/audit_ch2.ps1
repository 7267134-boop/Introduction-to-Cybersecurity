$content = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

$terms = @(
    "קרקהופס",
    "Kerckhoff",
    "Brute",
    "קריפטואנליזה",
    "Confusion",
    "Diffusion",
    "בטיחות מלאה",
    "בטיחות חישובית",
    "הצפנת זרם",
    "הצפנה גושית",
    "קיסר",
    "ויז'נר",
    "26!",
    "Scytale",
    "ורנם",
    "One-Time Pad",
    "DES",
    "Feistel",
    "56",
    "48",
    "3DES",
    "AES",
    "SubBytes",
    "ShiftRows",
    "MixColumns",
    "AddRoundKey",
    "ECB",
    "CBC",
    "CFB",
    "OFB",
    "RSA",
    "Diffie-Hellman",
    "ECC",
    "DSS",
    "פונקציית גיבוב",
    "Preimage",
    "Second Preimage",
    "Collision Resistance",
    "MAC",
    "תעודה דיגיטלית",
    "CA",
    "SSL",
    "TLS",
    "Forward Secrecy"
)

Write-Host "=== AUDITING CHAPTER 2 ==="
$missing = @()
foreach ($term in $terms) {
    if ($content.IndexOf($term, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
        Write-Host "[OK] $term found" -ForegroundColor Green
    } else {
        Write-Host "[MISSING] $term" -ForegroundColor Red
        $missing += $term
    }
}

Write-Host "Total checked: $($terms.Count) | Missing: $($missing.Count)"
