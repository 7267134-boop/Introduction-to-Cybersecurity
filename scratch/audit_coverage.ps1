# Comprehensive content coverage audit
# Searches for key terms from the course summary in each chapter file

$results = @()

$checks = @(
    # Chapter 1
    @{ File="chapter_1.html"; Term="CIA"; Desc="Ch1: CIA triad" },
    @{ File="chapter_1.html"; Term="Confidentiality"; Desc="Ch1: Confidentiality" },
    @{ File="chapter_1.html"; Term="Integrity"; Desc="Ch1: Integrity" },
    @{ File="chapter_1.html"; Term="Availability"; Desc="Ch1: Availability" },
    @{ File="chapter_1.html"; Term="asset"; Desc="Ch1: Asset concept" },
    @{ File="chapter_1.html"; Term="Threat"; Desc="Ch1: Threat" },
    @{ File="chapter_1.html"; Term="vulnerability"; Desc="Ch1: Vulnerability" },
    @{ File="chapter_1.html"; Term="attack vector"; Desc="Ch1: Attack vector" },
    @{ File="chapter_1.html"; Term="Insider"; Desc="Ch1: Insider attack" },
    @{ File="chapter_1.html"; Term="Kerckhoffs"; Desc="Ch1: Kerckhoffs principle" },
    
    # Chapter 2
    @{ File="chapter_2.html"; Term="Substitution"; Desc="Ch2: Substitution cipher" },
    @{ File="chapter_2.html"; Term="Transposition"; Desc="Ch2: Transposition cipher" },
    @{ File="chapter_2.html"; Term="Caesar"; Desc="Ch2: Caesar cipher" },
    @{ File="chapter_2.html"; Term="Vigenere"; Desc="Ch2: Vigenere cipher" },
    @{ File="chapter_2.html"; Term="Scytale"; Desc="Ch2: Scytale Rod" },
    @{ File="chapter_2.html"; Term="one-time pad"; Desc="Ch2: One-time pad" },
    @{ File="chapter_2.html"; Term="XOR"; Desc="Ch2: XOR operation" },
    @{ File="chapter_2.html"; Term="DES"; Desc="Ch2: DES encryption" },
    @{ File="chapter_2.html"; Term="Feistel"; Desc="Ch2: Feistel network" },
    @{ File="chapter_2.html"; Term="Triple DES"; Desc="Ch2: Triple DES" },
    @{ File="chapter_2.html"; Term="AES"; Desc="Ch2: AES encryption" },
    @{ File="chapter_2.html"; Term="ECB"; Desc="Ch2: ECB mode" },
    @{ File="chapter_2.html"; Term="CBC"; Desc="Ch2: CBC mode" },
    @{ File="chapter_2.html"; Term="CFB"; Desc="Ch2: CFB mode" },
    @{ File="chapter_2.html"; Term="RSA"; Desc="Ch2: RSA algorithm" },
    @{ File="chapter_2.html"; Term="Diffie"; Desc="Ch2: Diffie-Hellman" },
    @{ File="chapter_2.html"; Term="MAC"; Desc="Ch2: MAC authentication" },
    @{ File="chapter_2.html"; Term="HASH"; Desc="Ch2: Hash function" },
    @{ File="chapter_2.html"; Term="SHA"; Desc="Ch2: SHA algorithm" },
    @{ File="chapter_2.html"; Term="DSS"; Desc="Ch2: Digital Signature Standard" },
    @{ File="chapter_2.html"; Term="Certificate Authority"; Desc="Ch2: Certificate Authority" },
    @{ File="chapter_2.html"; Term="SSL"; Desc="Ch2: SSL/TLS summary" },
    @{ File="chapter_2.html"; Term="padding"; Desc="Ch2: Padding defense" },
    @{ File="chapter_2.html"; Term="brute"; Desc="Ch2: Brute force attacks" },
    @{ File="chapter_2.html"; Term="man in the middle"; Desc="Ch2: Man in the middle" },
    
    # Chapter 3
    @{ File="chapter_3.html"; Term="Something you know"; Desc="Ch3: Auth - something you know" },
    @{ File="chapter_3.html"; Term="Something you have"; Desc="Ch3: Auth - something you have" },
    @{ File="chapter_3.html"; Term="Something you are"; Desc="Ch3: Auth - something you are" },
    @{ File="chapter_3.html"; Term="Something you do"; Desc="Ch3: Auth - something you do" },
    @{ File="chapter_3.html"; Term="SALT"; Desc="Ch3: SALT mechanism" },
    @{ File="chapter_3.html"; Term="one-time password"; Desc="Ch3: One-time password" },
    @{ File="chapter_3.html"; Term="Needham"; Desc="Ch3: Needham-Schroeder" },
    @{ File="chapter_3.html"; Term="denning"; Desc="Ch3: Denning-Sacco attack" },
    @{ File="chapter_3.html"; Term="Kerberos"; Desc="Ch3: Kerberos protocol" },
    @{ File="chapter_3.html"; Term="KDC"; Desc="Ch3: KDC" },
    @{ File="chapter_3.html"; Term="TGS"; Desc="Ch3: TGS" },
    @{ File="chapter_3.html"; Term="Authenticator"; Desc="Ch3: Authenticator" },
    @{ File="chapter_3.html"; Term="cross-realm"; Desc="Ch3: Cross-realm Kerberos" },
    
    # Chapter 4
    @{ File="chapter_4.html"; Term="Subject"; Desc="Ch4: Subject concept" },
    @{ File="chapter_4.html"; Term="Object"; Desc="Ch4: Object concept" },
    @{ File="chapter_4.html"; Term="Access right"; Desc="Ch4: Access right" },
    @{ File="chapter_4.html"; Term="DAC"; Desc="Ch4: DAC policy" },
    @{ File="chapter_4.html"; Term="RBAC"; Desc="Ch4: RBAC policy" },
    @{ File="chapter_4.html"; Term="MAC"; Desc="Ch4: MAC policy" },
    @{ File="chapter_4.html"; Term="BLP"; Desc="Ch4: BLP model" },
    @{ File="chapter_4.html"; Term="ACL"; Desc="Ch4: ACL" },
    @{ File="chapter_4.html"; Term="Capability"; Desc="Ch4: Capability ticket" },
    @{ File="chapter_4.html"; Term="convert channel"; Desc="Ch4: Covert channels" },
    
    # Chapter 5
    @{ File="chapter_5.html"; Term="LINUX"; Desc="Ch5: Linux permissions" },
    @{ File="chapter_5.html"; Term="sticky bit"; Desc="Ch5: Sticky bit" },
    @{ File="chapter_5.html"; Term="DACL"; Desc="Ch5: Windows DACL" },
    @{ File="chapter_5.html"; Term="SACL"; Desc="Ch5: Windows SACL" },
    @{ File="chapter_5.html"; Term="buffer overflow"; Desc="Ch5: Buffer overflow" },
    @{ File="chapter_5.html"; Term="Canary"; Desc="Ch5: Canary protection" },
    @{ File="chapter_5.html"; Term="DEP"; Desc="Ch5: DEP protection" },
    @{ File="chapter_5.html"; Term="ASLR"; Desc="Ch5: ASLR protection" },
    
    # Chapter 6
    @{ File="chapter_6.html"; Term="ROP"; Desc="Ch6: ROP attack" },
    @{ File="chapter_6.html"; Term="injection"; Desc="Ch6: Injection attacks" },
    @{ File="chapter_6.html"; Term="SQL injection"; Desc="Ch6: SQL injection" },
    @{ File="chapter_6.html"; Term="command injection"; Desc="Ch6: Command injection" },
    @{ File="chapter_6.html"; Term="XSS"; Desc="Ch6: XSS attack" },
    @{ File="chapter_6.html"; Term="Reflected"; Desc="Ch6: XSS Reflected" },
    @{ File="chapter_6.html"; Term="Stored"; Desc="Ch6: XSS Stored" },
    @{ File="chapter_6.html"; Term="same origin"; Desc="Ch6: Same origin policy" },
    
    # Chapter 7
    @{ File="chapter_7.html"; Term="morris"; Desc="Ch7: Morris worm" },
    @{ File="chapter_7.html"; Term="Code red"; Desc="Ch7: Code Red worm" },
    @{ File="chapter_7.html"; Term="CERT"; Desc="Ch7: CERT team" },
    @{ File="chapter_7.html"; Term="polymorphic"; Desc="Ch7: Polymorphic virus" },
    @{ File="chapter_7.html"; Term="Backdoor"; Desc="Ch7: Backdoor" },
    @{ File="chapter_7.html"; Term="Detection"; Desc="Ch7: AV Detection" },
    @{ File="chapter_7.html"; Term="Identification"; Desc="Ch7: AV Identification" },
    @{ File="chapter_7.html"; Term="Removal"; Desc="Ch7: AV Removal" },
    
    # Chapter 8
    @{ File="chapter_8.html"; Term="Sniffing"; Desc="Ch8: Sniffing attack" },
    @{ File="chapter_8.html"; Term="Syn attack"; Desc="Ch8: SYN attack" },
    @{ File="chapter_8.html"; Term="DNS poisoning"; Desc="Ch8: DNS poisoning" },
    @{ File="chapter_8.html"; Term="IP spoofing"; Desc="Ch8: IP spoofing" },
    @{ File="chapter_8.html"; Term="Packet filter"; Desc="Ch8: Packet filter FW" },
    @{ File="chapter_8.html"; Term="stateless"; Desc="Ch8: Stateless FW" },
    @{ File="chapter_8.html"; Term="Stateful"; Desc="Ch8: Stateful FW" },
    @{ File="chapter_8.html"; Term="Proxy"; Desc="Ch8: Proxy server" },
    @{ File="chapter_8.html"; Term="WAF"; Desc="Ch8: WAF" },
    @{ File="chapter_8.html"; Term="IDS"; Desc="Ch8: IDS" },
    @{ File="chapter_8.html"; Term="IPS"; Desc="Ch8: IPS" },
    @{ File="chapter_8.html"; Term="FTP"; Desc="Ch8: FTP protocol" },
    @{ File="chapter_8.html"; Term="IPSec"; Desc="Ch8: IPSec protocol" },
    @{ File="chapter_8.html"; Term="ESP"; Desc="Ch8: ESP protocol" },
    @{ File="chapter_8.html"; Term="AH"; Desc="Ch8: AH protocol" },
    @{ File="chapter_8.html"; Term="IKE"; Desc="Ch8: IKE key exchange" },
    @{ File="chapter_8.html"; Term="SAD"; Desc="Ch8: SAD database" },
    @{ File="chapter_8.html"; Term="SSL"; Desc="Ch8: SSL/TLS protocol" },
    @{ File="chapter_8.html"; Term="PGP"; Desc="Ch8: PGP trust model" },
    @{ File="chapter_8.html"; Term="X.509"; Desc="Ch8: X.509 standard" },
    @{ File="chapter_8.html"; Term="WEP"; Desc="Ch8: WEP/WPA protocols" }
)

$missing = @()
$found = @()

foreach ($check in $checks) {
    $filePath = $check.File
    $text = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    
    if ($text -match [regex]::Escape($check.Term)) {
        $found += $check.Desc
    } else {
        $missing += "$($check.Desc) [Term: '$($check.Term)' in $($check.File)]"
    }
}

Write-Output "=== CONTENT COVERAGE AUDIT ==="
Write-Output ""
Write-Output "FOUND: $($found.Count) / $($found.Count + $missing.Count) terms"
Write-Output ""

if ($missing.Count -gt 0) {
    Write-Output "=== MISSING TERMS ($($missing.Count)) ==="
    foreach ($m in $missing) {
        Write-Output "  MISSING: $m"
    }
} else {
    Write-Output "ALL TERMS FOUND - Full coverage!"
}

Write-Output ""
Write-Output "=== FOUND TERMS ==="
foreach ($f in $found) {
    Write-Output "  OK: $f"
}
