$utf8 = [System.Text.Encoding]::UTF8

$chapters = @{
    1 = "chapter_1.html"
    2 = "chapter_2.html"
    3 = "chapter_3.html"
    4 = "chapter_4.html"
    5 = "chapter_5.html"
    6 = "chapter_6.html"
    7 = "chapter_7.html"
    8 = "chapter_8.html"
}

$checklist = @(
    # Chapter 1
    @{ Chap = 1; Category = "Physical Security"; Name = "Environmental / Natural Disasters"; Pattern = "earthquake|disaster|environmental" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Power / UPS"; Pattern = "UPS|uninterruptible" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Electromagnetic / TEMPEST / Faraday"; Pattern = "TEMPEST|Faraday" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Physical Access & Intrusion"; Pattern = "locks|barriers|cameras|physical security" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Disaster Recovery"; Pattern = "Disaster Recovery|backup" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Committee"; Pattern = "Security Committee" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Plan"; Pattern = "Security Plan" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Awareness & Employee Training"; Pattern = "Security Awareness|social engineering" },
    @{ Chap = 1; Category = "Security Management"; Name = "SIEM Agent-based vs Agentless"; Pattern = "Agentless|Agent-based" },
    @{ Chap = 1; Category = "Security Management"; Name = "Risk Assessment Approaches (Baseline/Formal)"; Pattern = "Baseline|Formal" },
    @{ Chap = 1; Category = "Privacy"; Name = "Privacy Core (Anonymity, Pseudonymity, Unlinkability)"; Pattern = "Anonymity|Pseudonymity|Unlinkability|Unobservability" },
    @{ Chap = 1; Category = "Privacy"; Name = "Tor / Onion Routing"; Pattern = "Onion Routing|Tor" },
    @{ Chap = 1; Category = "Privacy"; Name = "Crowds P2P Routing"; Pattern = "Crowds" },
    @{ Chap = 1; Category = "Privacy"; Name = "Anonymizer Proxy"; Pattern = "Anonymizer" },
    @{ Chap = 1; Category = "Privacy"; Name = "P3P & Cookie Agents"; Pattern = "P3P|Cookie Agent" },
    @{ Chap = 1; Category = "Privacy"; Name = "LPWA & TRUSTe"; Pattern = "LPWA|TRUSTe" },

    # Chapter 2
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Caesar Cipher"; Pattern = "Caesar" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Vigenere Cipher"; Pattern = "Vigenere" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Scytale Rod"; Pattern = "Scytale" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Columnar Transposition"; Pattern = "Transposition" },
    @{ Chap = 2; Category = "OTP"; Name = "One-Time Pad & Shannon Perfect Secrecy"; Pattern = "One-Time Pad|Perfect Secrecy" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "ECB Mode & Pattern Leakage"; Pattern = "ECB|Electronic Codebook" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "CBC Mode"; Pattern = "CBC|Cipher Block Chaining" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "CFB Mode (Cipher Feedback)"; Pattern = "CFB|Cipher Feedback" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "OFB Mode (Output Feedback)"; Pattern = "OFB|Output Feedback" },
    @{ Chap = 2; Category = "Asymmetric Attacks"; Name = "RSA Side-Channel Attacks"; Pattern = "Side-Channel|power analysis|timing attack" },
    @{ Chap = 2; Category = "Asymmetric Attacks"; Name = "RSA Padding / OAEP"; Pattern = "OAEP|Padding" },
    @{ Chap = 2; Category = "Asymmetric Standards"; Name = "ECC (Elliptic Curve Cryptography)"; Pattern = "ECC|Elliptic Curve" },
    @{ Chap = 2; Category = "Asymmetric Standards"; Name = "DSS / DSA"; Pattern = "DSS|Digital Signature Standard" },

    # Chapter 3
    @{ Chap = 3; Category = "Authentication"; Name = "SAM & NTLMv1/v2"; Pattern = "NTLMv2|HMAC-MD5" },
    @{ Chap = 3; Category = "Authentication"; Name = "Active Directory Default Kerberos"; Pattern = "Active Directory" },

    # Chapter 4
    @{ Chap = 4; Category = "Access Control"; Name = "Biba vs Clark-Wilson Interface"; Pattern = "Clark-Wilson" },
    @{ Chap = 4; Category = "Concurrency"; Name = "Semaphores / Mutexes for TOCTTOU"; Pattern = "Semaphore|Mutex|Maltese" },

    # Chapter 6
    @{ Chap = 6; Category = "Web Security"; Name = "Session Hijacking"; Pattern = "Session Hijacking" },
    @{ Chap = 6; Category = "Web Security"; Name = "Session Fixation"; Pattern = "Session Fixation" },

    # Chapter 7
    @{ Chap = 7; Category = "Malware"; Name = "Mirai Botnet & IoT"; Pattern = "Mirai" },
    @{ Chap = 7; Category = "Malware"; Name = "Emotet Banking Trojan / Botnet"; Pattern = "Emotet" },
    @{ Chap = 7; Category = "Malware"; Name = "WannaCry Ransomware & EternalBlue"; Pattern = "WannaCry|EternalBlue" },
    @{ Chap = 7; Category = "Malware"; Name = "NotPetya Wiper / Ransomware"; Pattern = "NotPetya" },
    @{ Chap = 7; Category = "Malware"; Name = "Ryuk Ransomware"; Pattern = "Ryuk" },
    @{ Chap = 7; Category = "Malware"; Name = "Cryptojacking"; Pattern = "Cryptojacking" },

    # Chapter 8
    @{ Chap = 8; Category = "Network Security"; Name = "Wireless Security (WEP / WPA / WPA2)"; Pattern = "WEP|WPA|WPA2" },
    @{ Chap = 8; Category = "Network Security"; Name = "DNS Cache Poisoning / Kaminsky"; Pattern = "DNS Poisoning|Kaminsky" },
    @{ Chap = 8; Category = "Network Security"; Name = "NAT-Traversal (NAT-T) in IPsec"; Pattern = "NAT-T|NAT Traversal|4500" }
)

Write-Host "=========================================================="
Write-Host "COMPREHENSIVE AUDIT OF COURSE CHAPTERS (ASCII)"
Write-Host "=========================================================="

$currentChap = 0
$chapContent = ""

foreach ($item in $checklist) {
    if ($item.Chap -ne $currentChap) {
        $currentChap = $item.Chap
        $filePath = $chapters[$currentChap]
        Write-Host "`n--- CHAPTER $currentChap ($filePath) ---" -ForegroundColor Cyan
        if (Test-Path $filePath) {
            $chapContent = [System.IO.File]::ReadAllText($filePath, $utf8)
        } else {
            Write-Host "File $filePath NOT FOUND!" -ForegroundColor Red
            $chapContent = ""
        }
    }

    if ($chapContent -eq "") { continue }

    $found = [regex]::IsMatch($chapContent, $item.Pattern, 'IgnoreCase')
    if ($found) {
        Write-Host "  [FOUND] $($item.Category): $($item.Name)" -ForegroundColor Green
    } else {
        Write-Host "  [MISSING] $($item.Category): $($item.Name)" -ForegroundColor Red
    }
}
