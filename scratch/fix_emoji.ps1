# Fix the corrupted emoji in all chapter files
# The emoji was corrupted during PowerShell string interpolation
# Replace the mojibake bytes with the HTML entity

$corruptedBytes = [byte[]]@(0xD7, 0x92, 0xC2, 0x9D, 0xE2, 0x80, 0x9C)
$corruptedStr = [System.Text.Encoding]::UTF8.GetString($corruptedBytes)
$replacement = '&#10067;'

1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    
    $beforeCount = ([regex]::Matches($text, [regex]::Escape($corruptedStr))).Count
    
    if ($beforeCount -gt 0) {
        $text = $text.Replace($corruptedStr, $replacement)
        Write-Output "${file}: Fixed $beforeCount corrupted emoji(s)"
    } else {
        Write-Output "${file}: No corrupted emojis found"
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
Write-Output "--- Verification ---"

1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    
    $entityCount = ([regex]::Matches($text, [regex]::Escape($replacement))).Count
    $corruptCount = ([regex]::Matches($text, [regex]::Escape($corruptedStr))).Count
    
    Write-Output "${file}: entities=$entityCount, corrupted=$corruptCount"
}
