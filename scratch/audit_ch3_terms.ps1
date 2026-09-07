$utf8 = [System.Text.Encoding]::UTF8
$ch3Content = [System.IO.File]::ReadAllText("chapter_3.html", $utf8)

$terms = @(
    "Something you know",
    "Something you have",
    "Something you are",
    "Something you do",
    "MFA",
    "shadow",
    "bcrypt",
    "PBKDF2",
    "SAM",
    "NTLM",
    "Rainbow",
    "Salt",
    "Pepper",
    "Rate Limiting",
    "Lockout",
    "Captcha",
    "OTP",
    "Needham-Schroeder",
    "KDC",
    "Nonce",
    "Replay",
    "Timestamp",
    "Kerberos",
    "AS",
    "TGS",
    "TGT",
    "Service Ticket",
    "Authenticator"
)

Write-Host "=== AUDITING CHAPTER 3 TERMS ==="
$missing = @()
foreach ($t in $terms) {
    if ($ch3Content.IndexOf($t, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
        Write-Host "[OK] $t" -ForegroundColor Green
    } else {
        Write-Host "[MISSING] $t" -ForegroundColor Red
        $missing += $t
    }
}

Write-Host "Total: $($terms.Count) | Missing: $($missing.Count)"
