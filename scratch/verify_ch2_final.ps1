$html = [System.IO.File]::ReadAllText('chapter_2.html', [System.Text.Encoding]::UTF8)

Write-Host "=== TAG BALANCE CHECK ==="
$openDivs = ([regex]::Matches($html, '<div\b', 'IgnoreCase')).Count
$closeDivs = ([regex]::Matches($html, '</div>', 'IgnoreCase')).Count
$diffDivs = $openDivs - $closeDivs
Write-Host "DIVs: Open = $openDivs | Close = $closeDivs | Diff = $diffDivs"

$openSections = ([regex]::Matches($html, '<section\b', 'IgnoreCase')).Count
$closeSections = ([regex]::Matches($html, '</section>', 'IgnoreCase')).Count
$diffSec = $openSections - $closeSections
Write-Host "SECTIONS: Open = $openSections | Close = $closeSections | Diff = $diffSec"

Write-Host "`n=== TAB SECTIONS CHECK ==="
$tabs = @('tab-fundamentals', 'tab-classical', 'tab-symmetric', 'tab-modes', 'tab-asymmetric', 'tab-auth')
foreach ($tabId in $tabs) {
    $tabMatch = [regex]::Match($html, "(?s)<section\b[^>]*id=['""]" + $tabId + "['""].*?</section>")
    if ($tabMatch.Success) {
        $tabContent = $tabMatch.Value
        $o = ([regex]::Matches($tabContent, '<div\b', 'IgnoreCase')).Count
        $c = ([regex]::Matches($tabContent, '</div>', 'IgnoreCase')).Count
        Write-Host "Tab $tabId : Open=$o | Close=$c | Diff=$($o - $c)"
    } else {
        Write-Host "Tab $tabId : NOT FOUND" -ForegroundColor Red
    }
}

Write-Host "`n=== SYLLABUS TOPICS COVERAGE AUDIT ==="
$checks = @(
    @{ Name = '1. Kerckhoffs Principle'; Pattern = 'Kerckhoff|קרקהופס' },
    @{ Name = '2. Security Through Obscurity Failure'; Pattern = 'הסתרת האלגוריתם|אלגוריתם חדש' },
    @{ Name = '3. Brute Force vs Cryptanalysis'; Pattern = 'Crypto Analysis|ניתוח צפנים|כוח גס' },
    @{ Name = '4. Confusion vs Diffusion'; Pattern = 'ערבול|פעפוע|Confusion|Diffusion' },
    @{ Name = '5. Perfect Secrecy vs Computational Security'; Pattern = 'סודיות מושלמת|אבטחה חישובית' },
    @{ Name = '6. OTP 3 Conditions'; Pattern = 'אקראי באמת|ארוך או שווה|חד-פעמי' },
    @{ Name = '7. Stream vs Block Ciphers'; Pattern = 'צופן זרם|צופן בלוק' },
    @{ Name = '8. Caesar Hebrew Offset 3'; Pattern = 'היסט של 3' },
    @{ Name = '9. Caesar Cracking (Brute Force + Frequency)'; Pattern = 'ניתוח תדירויות|כוח גס' },
    @{ Name = '10. Vigenere Keyspace 26!'; Pattern = '26!' },
    @{ Name = '11. Scytale Cylinder 5x4 Grid'; Pattern = 'סיטיל|Scytale' },
    @{ Name = '12. Columnar Transposition (Alphabetical Key)'; Pattern = 'תמורת עמודות|סידור עמודות' },
    @{ Name = '13. Vernam OTP 5-Step Process'; Pattern = 'ורנאם|Vernam' },
    @{ Name = '14. Modern Symmetric 128-bit Brute Force Immunity'; Pattern = '128 סיביות' },
    @{ Name = '15. DES Feistel & 48-bit Subkeys'; Pattern = '48 סיביות' },
    @{ Name = '16. 3DES (Triple DES EDE)'; Pattern = '3DES' },
    @{ Name = '17. AES 4 Steps (SubBytes, ShiftRows, MixColumns, AddRoundKey)'; Pattern = 'SubBytes' },
    @{ Name = '18. Block Modes (>128 bit division)'; Pattern = 'חלוקה לבלוקים' },
    @{ Name = '19. ECB Mode & Pattern Leakage'; Pattern = 'ECB' },
    @{ Name = '20. CBC Mode & Chaining / IV'; Pattern = 'CBC' },
    @{ Name = '21. CFB Mode (8-bit Stream Feedback)'; Pattern = 'CFB' },
    @{ Name = '22. OFB Mode (Non-propagating Bit Errors)'; Pattern = 'OFB' },
    @{ Name = '23. Asymmetric Key Management (2n vs O(n^2))'; Pattern = '2n' },
    @{ Name = '24. RSA Mathematics & Factoring'; Pattern = 'C = M\^e' },
    @{ Name = '25. RSA 4 Attack Vectors'; Pattern = 'התקפת כוח גס|פירוק לגורמים|ערוץ צדדי' },
    @{ Name = '26. Diffie-Hellman & MITM Vulnerability'; Pattern = 'איש באמצע|MITM' },
    @{ Name = '27. ECC & DSS Standards'; Pattern = 'עקומים אליפטיים|DSS' },
    @{ Name = '28. Passive vs Active Attacker'; Pattern = 'תוקף פסיבי|תוקף אקטיבי' },
    @{ Name = '29. Hash 3 Core Properties'; Pattern = 'Preimage|התנגשויות' },
    @{ Name = '30. Symmetric Hash Authentication Flow'; Pattern = 'סודי משותף|בלוק אימות' },
    @{ Name = '31. MAC & CBC-MAC Construction'; Pattern = 'CBC-MAC' },
    @{ Name = '32. Digital Signatures & Non-repudiation'; Pattern = 'אי-התכחשות' },
    @{ Name = '33. CA Certificate 4-Step Issuance & 3-Step Verification'; Pattern = 'ארבעת שלבי הנפקת|שלושת שלבי אימות' },
    @{ Name = '34. SSL/TLS Hybrid Cryptosystem'; Pattern = 'SSL/TLS|מודל היברידי' }
)

$passCount = 0
foreach ($c in $checks) {
    $found = $html -match $c.Pattern
    if ($found) {
        Write-Host " [PASS] $($c.Name)" -ForegroundColor Green
        $passCount++
    } else {
        Write-Host " [FAIL] $($c.Name)" -ForegroundColor Red
    }
}

Write-Host "`nPassed: $passCount / $($checks.Count)"
