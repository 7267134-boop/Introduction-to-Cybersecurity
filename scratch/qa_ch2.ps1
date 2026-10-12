$file = 'chapter_2.html'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

Write-Output ("=== QA VERIFICATION FOR CHAPTER 2 ===")
Write-Output ("File size: " + $content.Length + " bytes")

# 1. Tags Balance
$tags = @('div', 'section', 'main', 'aside', 'script', 'button', 'details', 'summary')
foreach ($t in $tags) {
    $opens = ([regex]::Matches($content, "<$t(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closes = ([regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $delta = $opens - $closes
    Write-Output ("Tag <$t>: open=$opens, close=$closes, delta=$delta")
    if ($delta -ne 0) {
        Write-Error ("Tag mismatch for <$t>")
    }
}

# 2. Check 14 Visual Aids
$vaCount = ([regex]::Matches($content, '<!-- VISUAL AID 2\.', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
Write-Output ("Visual Aids Count (marked with VISUAL AID 2.): " + $vaCount)

$svgCount = ([regex]::Matches($content, '<svg\s', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
Write-Output ("Total SVG Elements: " + $svgCount)

# 3. Purge Words Check
$purgeTerms = @('Galois', 'Shor', 'Sponge', 'Keccak', 'OCSP', 'Meet-in-the-Middle', 'BitLocker', 'Grover')
foreach ($p in $purgeTerms) {
    $matches = ([regex]::Matches($content, $p, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    Write-Output ("Purge term '$p': $matches")
}

# 4. Meta Hebrew Words Check
$metaWords = @(
    @{ Name = 'amudim'; Word = [char]0x05E2 + [char]0x05DE + [char]0x05D5 + [char]0x05D3 + [char]0x05D9 + [char]0x05DD },
    @{ Name = 'basafer'; Word = [char]0x05D1 + [char]0x05E1 + [char]0x05E4 + [char]0x05E8 },
    @{ Name = 'madrich'; Word = [char]0x05DE + [char]0x05D3 + [char]0x05E8 + [char]0x05D9 + [char]0x05DA }
)

foreach ($m in $metaWords) {
    $w = $m.Word
    $n = $m.Name
    $c = 0
    $idx = 0
    while (($idx = $content.IndexOf($w, $idx)) -ge 0) {
        $c++
        $idx += $w.Length
    }
    Write-Output ("Meta term '$n': $c")
}

Write-Output ("=== CHAPTER 2 QA COMPLETE ===")
