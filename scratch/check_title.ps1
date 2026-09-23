# Fix corrupted title attributes in q-btn-hint buttons
# The Hebrew title was also corrupted

1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)
    
    # Find all title attributes in q-btn-hint buttons
    $matches2 = [regex]::Matches($text, 'q-btn-hint[^>]*title="([^"]*)"')
    $fixCount = 0
    
    foreach ($m in $matches2) {
        $titleVal = $m.Groups[1].Value
        $titleBytes = [System.Text.Encoding]::UTF8.GetBytes($titleVal)
        $hex = ($titleBytes | ForEach-Object { '{0:X2}' -f $_ }) -join ' '
        
        if ($_ -eq 1 -and $fixCount -eq 0) {
            Write-Output "Sample title hex from ${file}: $hex"
            Write-Output "Sample title text: [$titleVal]"
        }
    }
    
    Write-Output "${file}: Found $($matches2.Count) title attributes"
}
