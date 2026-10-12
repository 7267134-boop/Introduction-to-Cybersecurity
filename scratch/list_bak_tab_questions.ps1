$html = [System.IO.File]::ReadAllText('scratch/bak_questions_repo.html', [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($html, '<div id="(questions-tab-[^"]+)">')

foreach ($m in $matches) {
    $tabId = $m.Groups[1].Value
    Write-Host "`n=== TAB: $tabId ==="
    $startIdx = $m.Index
    $nextIdx = $html.Length
    foreach ($m2 in $matches) {
        if ($m2.Index -gt $startIdx -and $m2.Index -lt $nextIdx) {
            $nextIdx = $m2.Index
        }
    }
    $tabContent = $html.Substring($startIdx, $nextIdx - $startIdx)
    
    $openMatches = [regex]::Matches($tabContent, '<span>(שאלה 1\.[^<]+)</span>')
    Write-Host "Open Questions ($($openMatches.Count)):"
    foreach ($om in $openMatches) {
        Write-Host "  - " $om.Groups[1].Value
    }
    
    $mcqMatches = [regex]::Matches($tabContent, '<strong class="text-xs md:text-sm text-slate-900">([^<]+)</strong>')
    Write-Host "MCQs ($($mcqMatches.Count)):"
    foreach ($mm in $mcqMatches) {
        Write-Host "  - " $mm.Groups[1].Value
    }
}
