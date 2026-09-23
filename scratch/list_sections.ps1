# Find section headings in each chapter by looking for h2/h3 and section/tab identifiers
$files = @("chapter_1.html","chapter_2.html","chapter_3.html","chapter_4.html","chapter_5.html","chapter_6.html","chapter_7.html","chapter_8.html")

foreach ($file in $files) {
    $text = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    Write-Output "=== $file ==="
    
    # Find h2 headings
    $h2matches = [regex]::Matches($text, '<h2[^>]*>([^<]+)</h2>')
    foreach ($m in $h2matches) {
        Write-Output "  H2: $($m.Groups[1].Value.Trim())"
    }
    
    # Find nav-btn text (sidebar navigation items)
    $navmatches = [regex]::Matches($text, 'class="nav-btn[^"]*"[^>]*>\s*([^<]+)')
    foreach ($m in $navmatches) {
        $val = $m.Groups[1].Value.Trim()
        if ($val.Length -gt 3) {
            Write-Output "  NAV: $val"
        }
    }
    
    # Find content section ids
    $sectionmatches = [regex]::Matches($text, 'id="(tab-[^"]+)"')
    foreach ($m in $sectionmatches) {
        Write-Output "  TAB: $($m.Groups[1].Value)"
    }
    
    Write-Output ""
}
