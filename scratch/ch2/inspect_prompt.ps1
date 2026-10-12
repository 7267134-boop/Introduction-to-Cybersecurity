$raw = [System.IO.File]::ReadAllText('scratch\ch2\prompt6_extracted.txt', [System.Text.Encoding]::UTF8)

# Check for keywords related to questions or study guide
$keywords = @('שאלה', 'שאלות', 'תרגיל', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '1.', '2.', '3.')
foreach ($kw in $keywords) {
    $idx = $raw.IndexOf($kw)
    if ($idx -ge 0) {
        Write-Output "Keyword '$kw' found at index $idx"
    }
}

# Also let's write a small slice around the end of prompt6
$len = $raw.Length
$tail = $raw.Substring([Math]::Max(0, $len - 4000))
[System.IO.File]::WriteAllText('scratch\ch2\prompt6_tail.txt', $tail, [System.Text.Encoding]::UTF8)
Write-Output "Wrote prompt6_tail.txt"
