# Fix corrupted title attributes in q-btn-hint buttons
# Replace the entire corrupted title with proper Hebrew using byte-level matching

$corruptedTitleBytes = [byte[]]@(
    0xD7, 0xB3, 0xC2, 0xA9, 0xD7, 0xB3, 0xC2, 0x90, 0xD7, 0xB3, 0xC2, 0x9C,
    0xD7, 0xB3, 0xE2, 0x80, 0xA2, 0xD7, 0xB3, 0xC3, 0x97, 0x20,
    0xD7, 0xB3, 0xC2, 0x9E, 0xD7, 0xB3, 0xC2, 0xA0, 0xD7, 0xB3, 0xE2, 0x80, 0x94,
    0xD7, 0xB3, 0xE2, 0x80, 0xA2, 0xD7, 0xB3, 0xC3, 0x97, 0x20,
    0xD7, 0xB3, 0xE2, 0x80, 0xA2, 0xD7, 0xB3, 0xC3, 0x97, 0xD7, 0xB3, 0xC2, 0xA8,
    0xD7, 0xB3, 0xE2, 0x80, 0x99, 0xD7, 0xB3, 0xE2, 0x80, 0xA2, 0xD7, 0xB3, 0xC2, 0x9C
)
$corruptedTitleStr = [System.Text.Encoding]::UTF8.GetString($corruptedTitleBytes)

# Correct Hebrew title bytes for: שאלות מנחות ותרגול
$correctTitleBytes = [byte[]]@(
    0xD7, 0xA9, 0xD7, 0x90, 0xD7, 0x9C, 0xD7, 0x95, 0xD7, 0xAA, 0x20,
    0xD7, 0x9E, 0xD7, 0xA0, 0xD7, 0x97, 0xD7, 0x95, 0xD7, 0xAA, 0x20,
    0xD7, 0x95, 0xD7, 0xAA, 0xD7, 0xA8, 0xD7, 0x92, 0xD7, 0x95, 0xD7, 0x9C
)
$correctTitleStr = [System.Text.Encoding]::UTF8.GetString($correctTitleBytes)

Write-Output "Corrupted title: [$corruptedTitleStr]"
Write-Output "Correct title: [$correctTitleStr]"

1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    
    $count = ([regex]::Matches($text, [regex]::Escape($corruptedTitleStr))).Count
    
    if ($count -gt 0) {
        $text = $text.Replace($corruptedTitleStr, $correctTitleStr)
        Write-Output "${file}: Fixed $count corrupted title(s)"
    } else {
        Write-Output "${file}: No corrupted titles found"
    }
    
    # Write back - preserve BOM if present
    if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        $utf8Bom = New-Object System.Text.UTF8Encoding($true)
        [System.IO.File]::WriteAllText($file, $text, $utf8Bom)
    } else {
        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        [System.IO.File]::WriteAllText($file, $text, $utf8NoBom)
    }
}

Write-Output ""
Write-Output "--- Final Verification ---"
1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    
    $stillCorrupt = ([regex]::Matches($text, [regex]::Escape($corruptedTitleStr))).Count
    Write-Output "${file}: remaining corrupted titles=$stillCorrupt"
}
