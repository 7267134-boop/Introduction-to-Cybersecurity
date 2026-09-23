$utf8 = [System.Text.Encoding]::UTF8

function Search-Snippets($file, $query) {
    Write-Host "`n=== Searching '$query' in $file ===" -ForegroundColor Cyan
    if (-not (Test-Path $file)) {
        Write-Host "File $file not found!" -ForegroundColor Red
        return
    }
    $lines = [System.IO.File]::ReadAllLines($file, $utf8)
    $matchCount = 0
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match $query) {
            $matchCount++
            $start = [Math]::Max(0, $i - 2)
            $end = [Math]::Min($lines.Length - 1, $i + 4)
            Write-Host "--- Match #$matchCount around line $($i + 1) ---" -ForegroundColor Yellow
            for ($j = $start; $j -le $end; $j++) {
                Write-Host "$($j + 1): $($lines[$j])"
            }
            if ($matchCount -ge 2) { break }
        }
    }
    if ($matchCount -eq 0) {
        Write-Host "No matches found for '$query'" -ForegroundColor Gray
    }
}

# 1. Ch1: Security Awareness
Search-Snippets "chapter_1.html" "awareness|training|Human Factors"

# 2. Ch2: Side channel
Search-Snippets "chapter_2.html" "Side-Channel|timing|power"

# 3. Ch3: SAM and MD4
Search-Snippets "chapter_3.html" "SAM|MD4|NTLM"

# 4. Ch4: TOCTTOU
Search-Snippets "chapter_4.html" "TOCTTOU"

# 5. Ch6: Session
Search-Snippets "chapter_6.html" "Session|Cookie"

# 6. Ch7: Ransomware & IoT
Search-Snippets "chapter_7.html" "Ransomware|WannaCry|Mirai|IoT"

# 7. Ch8: DNS & Wireless
Search-Snippets "chapter_8.html" "DNS|Wireless|WEP|WPA"
