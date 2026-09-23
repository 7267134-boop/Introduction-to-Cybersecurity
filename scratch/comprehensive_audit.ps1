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
    @{ Chap = 1; Category = "Physical Security"; Name = "Environmental / Natural Disasters"; Pattern = "רעידת אדמה|סופה|איומים סביבתיים" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Power / UPS (אל-פסק)"; Pattern = "אל-פסק|UPS|קפיצות מתח|מייצבי מתח" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Electromagnetic / TEMPEST / Faraday"; Pattern = "TEMPEST|פאראדיי|קרינה אלקטרומגנטית" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Physical Access & Intrusion"; Pattern = "מנעולים|בקרות כניסה פיזיות|מצלמות|חבלה" },
    @{ Chap = 1; Category = "Physical Security"; Name = "Disaster Recovery (התאוששות מאסון)"; Pattern = "התאוששות מאסון|Disaster Recovery|גיבויים" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Committee (ועדת אבטחה)"; Pattern = "ועדת אבטחה|ועדות אבטחה" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Plan (תוכנית אבטחה)"; Pattern = "תוכנית אבטחה|Security Plan" },
    @{ Chap = 1; Category = "Security Management"; Name = "Security Awareness & Employee Training"; Pattern = "מודעות לאבטחה|הדרכת עובדים|הנדסה חברתית" },
    @{ Chap = 1; Category = "Security Management"; Name = "SIEM Agent-based vs Agentless"; Pattern = "Agentless|Agent-based|מבוסס סוכנים|ללא סוכנים" },
    @{ Chap = 1; Category = "Security Management"; Name = "Risk Assessment Approaches (Baseline/Formal)"; Pattern = "Baseline|גישת הסטנדרט|פורמלית|הגישה הפורמלית" },
    @{ Chap = 1; Category = "Privacy"; Name = "Privacy Core (Anonymity, Pseudonymity, Unlinkability)"; Pattern = "אנונימיות|פסאודו-אנונימיות|Unlinkability|אי-קישוריות" },
    @{ Chap = 1; Category = "Privacy"; Name = "Tor / Onion Routing"; Pattern = "Onion Routing|Tor|ניתוב בצל" },
    @{ Chap = 1; Category = "Privacy"; Name = "Crowds P2P Routing"; Pattern = "Crowds" },
    @{ Chap = 1; Category = "Privacy"; Name = "Anonymizer Proxy"; Pattern = "Anonymizer" },
    @{ Chap = 1; Category = "Privacy"; Name = "P3P & Cookie Agents"; Pattern = "P3P|Cookie Agents|סוכני עוגיות" },
    @{ Chap = 1; Category = "Privacy"; Name = "LPWA & TRUSTe"; Pattern = "LPWA|TRUSTe" },

    # Chapter 2
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Caesar Cipher (צופן קיסר)"; Pattern = "קיסר|Caesar" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Vigenere Cipher (צופן ויז'ניר)"; Pattern = "Vigen|ויז'ניר" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Scytale Rod (צופן גליל סקיטאלי)"; Pattern = "Scytale|סקיטאלי|מוט הצפנה" },
    @{ Chap = 2; Category = "Classical Ciphers"; Name = "Columnar Transposition (צופן שיכול עמודות)"; Pattern = "שיכול עמודות|תמורה בסיסי|Transposition" },
    @{ Chap = 2; Category = "OTP"; Name = "One-Time Pad & Shannon Perfect Secrecy"; Pattern = "One-Time Pad|פנקס חד-פעמי|בטיחות מושלמת|Perfect Secrecy" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "ECB Mode & Pattern Leakage"; Pattern = "ECB|Electronic Codebook" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "CBC Mode"; Pattern = "CBC|Cipher Block Chaining" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "CFB Mode (Cipher Feedback)"; Pattern = "CFB|Cipher Feedback" },
    @{ Chap = 2; Category = "Modes of Operation"; Name = "OFB Mode (Output Feedback)"; Pattern = "OFB|Output Feedback" },
    @{ Chap = 2; Category = "Asymmetric Attacks"; Name = "RSA Side-Channel Attacks"; Pattern = "ערוץ צדדי|Side-Channel|צריכת חשמל|זמני ריצה" },
    @{ Chap = 2; Category = "Asymmetric Attacks"; Name = "RSA Padding / OAEP"; Pattern = "OAEP|Padding|ריפוד אקראי" },
    @{ Chap = 2; Category = "Asymmetric Standards"; Name = "ECC (Elliptic Curve Cryptography)"; Pattern = "ECC|עקומות אליפטיות" },
    @{ Chap = 2; Category = "Asymmetric Standards"; Name = "DSS / DSA"; Pattern = "DSS|תקן חתימה דיגיטלית" },

    # Chapter 3
    @{ Chap = 3; Category = "Authentication"; Name = "SAM & NTLMv1/v2 vs Kerberos"; Pattern = "NTLMv2|HMAC-MD5" },
    @{ Chap = 3; Category = "Authentication"; Name = "Active Directory Default Kerberos"; Pattern = "Active Directory.*Kerberos|Kerberos.*Active Directory" },

    # Chapter 4
    @{ Chap = 4; Category = "Access Control"; Name = "Biba vs Clark-Wilson Interface"; Pattern = "קלארק-ווילסון|Clark-Wilson" },
    @{ Chap = 4; Category = "Concurrency"; Name = "Semaphores / Mutexes for TOCTTOU"; Pattern = "סמפור|סמפורים|Semaphore|Maltese|Mutex" },

    # Chapter 6
    @{ Chap = 6; Category = "Web Security"; Name = "Session Hijacking"; Pattern = "Session Hijacking|חטיפת שיחה|חטיפת הפעלה" },
    @{ Chap = 6; Category = "Web Security"; Name = "Session Fixation"; Pattern = "Session Fixation|קיבוע שיחה|קיבוע הפעלה" },

    # Chapter 7
    @{ Chap = 7; Category = "Malware"; Name = "Mirai Botnet & IoT"; Pattern = "Mirai" },
    @{ Chap = 7; Category = "Malware"; Name = "Emotet Banking Trojan / Botnet"; Pattern = "Emotet" },
    @{ Chap = 7; Category = "Malware"; Name = "WannaCry Ransomware & EternalBlue"; Pattern = "WannaCry" },
    @{ Chap = 7; Category = "Malware"; Name = "NotPetya Wiper / Ransomware"; Pattern = "NotPetya" },
    @{ Chap = 7; Category = "Malware"; Name = "Ryuk Ransomware"; Pattern = "Ryuk" },
    @{ Chap = 7; Category = "Malware"; Name = "Cryptojacking (כריית מטבעות זדונית)"; Pattern = "Cryptojacking|כריית מטבעות" },

    # Chapter 8
    @{ Chap = 8; Category = "Network Security"; Name = "Wireless Security (WEP / WPA / WPA2)"; Pattern = "WEP|WPA|WPA2" },
    @{ Chap = 8; Category = "Network Security"; Name = "DNS Cache Poisoning / Kaminsky"; Pattern = "DNS Poisoning|הרעלת DNS|Kaminsky" },
    @{ Chap = 8; Category = "Network Security"; Name = "NAT-Traversal (NAT-T) in IPsec"; Pattern = "NAT-T|NAT Traversal|4500" }
)

Write-Host "=========================================================="
Write-Host "COMPREHENSIVE AUDIT OF COURSE CHAPTERS"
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
        Write-Host "  [MISSING] $($item.Category): $($item.Name) (Pattern: $($item.Pattern))" -ForegroundColor Red
    }
}
