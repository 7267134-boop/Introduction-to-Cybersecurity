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
    @{ Name = '1. Kerckhoffs Principle'; Pattern = 'Kerckhoff' },
    @{ Name = '2. Security Through Obscurity Failure'; Pattern = 'Security through Obscurity' },
    @{ Name = '3. Brute Force vs Cryptanalysis'; Pattern = 'Crypto Analysis' },
    @{ Name = '4. Confusion vs Diffusion'; Pattern = 'Confusion.*Diffusion' },
    @{ Name = '5. Perfect Secrecy vs Computational Security'; Pattern = 'Perfect Secrecy.*Computational Security' },
    @{ Name = '6. OTP 3 Conditions'; Pattern = 'One-Time Pad' },
    @{ Name = '7. Stream vs Block Ciphers'; Pattern = 'Stream Cipher.*Block Cipher' },
    @{ Name = '8. Caesar Hebrew Offset 3'; Pattern = 'k=3' },
    @{ Name = '9. Caesar Cracking (Brute Force + Frequency)'; Pattern = 'Frequency Analysis' },
    @{ Name = '10. Vigenere Keyspace 26!'; Pattern = '26!' },
    @{ Name = '11. Scytale Cylinder 5x4 Grid'; Pattern = 'Scytale' },
    @{ Name = '12. Columnar Transposition (Alphabetical Key)'; Pattern = 'Columnar Transposition' },
    @{ Name = '13. Vernam OTP 5-Step Process'; Pattern = 'Vernam' },
    @{ Name = '14. Modern Symmetric 128-bit Brute Force Immunity'; Pattern = '2\^\{128\}|2\^128' },
    @{ Name = '15. DES Feistel & 48-bit Subkeys'; Pattern = 'Feistel.*48' },
    @{ Name = '16. 3DES (Triple DES EDE)'; Pattern = '3DES' },
    @{ Name = '17. AES 4 Steps (SubBytes, ShiftRows, MixColumns, AddRoundKey)'; Pattern = 'SubBytes.*ShiftRows.*MixColumns.*AddRoundKey' },
    @{ Name = '18. Block Modes (>128 bit division)'; Pattern = 'ECB.*CBC.*CFB.*OFB' },
    @{ Name = '19. ECB Mode & Pattern Leakage'; Pattern = 'Electronic Codebook' },
    @{ Name = '20. CBC Mode & Chaining / IV'; Pattern = 'Cipher Block Chaining' },
    @{ Name = '21. CFB Mode (8-bit Stream Feedback)'; Pattern = 'Cipher Feedback' },
    @{ Name = '22. OFB Mode (Non-propagating Bit Errors)'; Pattern = 'Output Feedback' },
    @{ Name = '23. Asymmetric Key Management (2n vs O(n^2))'; Pattern = 'O\(n\^2\).*2n' },
    @{ Name = '24. RSA Mathematics & Factoring'; Pattern = 'C = M\^e' },
    @{ Name = '25. RSA 4 Attack Vectors'; Pattern = 'Timing Attacks.*Blinding' },
    @{ Name = '26. Diffie-Hellman & MITM Vulnerability'; Pattern = 'Diffie-Hellman.*MITM' },
    @{ Name = '27. ECC & DSS Standards'; Pattern = 'ECC.*DSS' },
    @{ Name = '28. Passive vs Active Attacker'; Pattern = 'Active Attacker' },
    @{ Name = '29. Hash 3 Core Properties'; Pattern = 'Preimage.*Collision' },
    @{ Name = '30. Symmetric Hash Authentication Flow'; Pattern = 'H\(M\s*\|\|\s*K\)' },
    @{ Name = '31. MAC & CBC-MAC Construction'; Pattern = 'CBC-MAC' },
    @{ Name = '32. Digital Signatures & Non-repudiation'; Pattern = 'Non-Repudiation' },
    @{ Name = '33. CA Certificate 4-Step Issuance & 3-Step Verification'; Pattern = 'CA.*Certificate' },
    @{ Name = '34. SSL/TLS Hybrid Cryptosystem'; Pattern = 'SSL/TLS' }
)

$passCount = 0
foreach ($c in $checks) {
    $found = [regex]::IsMatch($html, "(?s)" + $c.Pattern)
    if ($found) {
        Write-Host " [PASS] $($c.Name)" -ForegroundColor Green
        $passCount++
    } else {
        Write-Host " [FAIL] $($c.Name)" -ForegroundColor Red
    }
}

Write-Host "`nTotal Passed: $passCount / $($checks.Count)"
