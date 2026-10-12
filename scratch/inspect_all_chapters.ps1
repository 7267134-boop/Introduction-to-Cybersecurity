$files = Get-ChildItem -Path . -Filter "chapter_*.html"
foreach ($f in $files) {
    if ($f.Name -like "*bak*" -or $f.Name -like "*backup*" -or $f.Name -like "*overhauled*") { continue }
    $txt = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    
    $tabMatches = [regex]::Matches($txt, 'id=["''](tab-[^"'']+)["'']')
    $tabs = @()
    foreach ($m in $tabMatches) { $tabs += $m.Groups[1].Value }
    
    $svgCount = [regex]::Matches($txt, '<svg', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $simMatches = [regex]::Matches($txt, 'id=["''](sim-wrapper-[^"'']+)["'']')
    $mcqCount = [regex]::Matches($txt, 'class=["''][^"'']*mcq-card[^"'']*["'']').Count
    $openCount = [regex]::Matches($txt, 'class=["''][^"'']*open-q-card[^"'']*["'']').Count
    
    Write-Host "File: $($f.Name) | Size: $($f.Length) bytes | LastWrite: $($f.LastWriteTime)"
    Write-Host "  Tabs ($($tabs.Count)): $($tabs -join ', ')"
    Write-Host "  SVG Count: $svgCount | Sims: $($simMatches.Count) | MCQs: $mcqCount | Open: $openCount"
    Write-Host "--------------------------------------------------------"
}
