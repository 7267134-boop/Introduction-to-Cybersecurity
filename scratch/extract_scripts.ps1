$files = @("chapter_6.html", "chapter_8.html")

foreach ($file in $files) {
    Write-Host "Checking $file..."
    $content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $scriptMatches = [regex]::Matches($content, "(?s)<script(?![^>]*src=)[^>]*>(.*?)</script>")
    $i = 0
    foreach ($m in $scriptMatches) {
        $i++
        $js = $m.Groups[1].Value
        # Save to temp file and test
        $tmp = "scratch/temp_test_$($file)_$i.js"
        [System.IO.File]::WriteAllText($tmp, $js, [System.Text.Encoding]::UTF8)
        Write-Host "Script $i has $($js.Length) chars"
    }
}
