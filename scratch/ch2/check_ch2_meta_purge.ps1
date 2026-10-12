$html = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

# Check Ch2 purge list (pure ASCII)
$purgeWords = @(
    "Galois",
    "GF\(2",
    "Shor",
    "Grover",
    "Meet-in-the-Middle",
    "Sponge",
    "Keccak",
    "Friedman",
    "OCSP"
)

Write-Host "=== CHECKING PURGE WORDS IN CHAPTER 2 ==="
$purgeTotal = 0
foreach ($pw in $purgeWords) {
    $m = [regex]::Matches($html, $pw, "IgnoreCase")
    if ($m.Count -gt 0) {
        Write-Host "FOUND PURGE WORD: $pw ($($m.Count) occurrences)"
        $purgeTotal += $m.Count
    }
}
if ($purgeTotal -eq 0) {
    Write-Host "PASS: 0 Purge Words Found!"
}

# Meta words as unicode escapes
$metaHex = @(
    "\u05DE\u05D3\u05E8\u05D9\u05DA \u05D4\u05DC\u05DE\u05D9\u05D3\u05D4", # מדריך הלמידה
    "\u05D1\u05DE\u05D3\u05E8\u05D9\u05DA",                                 # במדריך
    "\u05E1\u05E4\u05E8 \u05D4\u05E7\u05D5\u05E8\u05E1",                   # ספר הקורס
    "\u05D1\u05E1\u05E4\u05E8 \u05D4\u05E7\u05D5\u05E8\u05E1",             # בספר הקורס
    "\u05D1\u05E1\u05E4\u05E8 \u05D4\u05DC\u05D9\u05DE\u05D5\u05D3",       # בספר הלימוד
    "\u05E2\u05DE\u05D5\u05D3\u05D9\u05DD",                                 # עמודים
    "\u05E2\u05DE'",                                                         # עמ'
    "\u05E4\u05E8\u05E7\u05D9\u05DD \u05D1\u05E1\u05E4\u05E8",             # פרקים בספר
    "\u05E9\u05D0\u05DC\u05D4 \u05D1\u05E1\u05E4\u05E8",                   # שאלה בספר
    "\u05D1\u05E2\u05D9\u05D4 \u05D1\u05E1\u05E4\u05E8"                    # בעיה בספר
)

Write-Host "=== CHECKING META WORDS IN CHAPTER 2 ==="
$metaTotal = 0
foreach ($h in $metaHex) {
    $m = [regex]::Matches($html, $h)
    if ($m.Count -gt 0) {
        Write-Host "FOUND META WORD Pattern: $h ($($m.Count) occurrences)"
        $metaTotal += $m.Count
    }
}
if ($metaTotal -eq 0) {
    Write-Host "PASS: 0 Meta Words Found!"
}
