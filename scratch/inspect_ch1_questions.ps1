$html = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)

# Find all tab containers in questions-repo
$matches = [regex]::Matches($html, '<div id="(questions-tab-[^"]+)">')
Write-Host "Found question tabs:"
foreach ($m in $matches) {
    Write-Host " - " $m.Groups[1].Value
}

# In each tab, count open questions (<details class="group) and MCQs (.q-item-box)
foreach ($m in $matches) {
    $tabId = $m.Groups[1].Value
    $startIdx = $m.Index
    # Find next tab or end of repo
    $nextIdx = $html.Length
    foreach ($m2 in $matches) {
        if ($m2.Index -gt $startIdx -and $m2.Index -lt $nextIdx) {
            $nextIdx = $m2.Index
        }
    }
    $repoEnd = $html.IndexOf('</div>', $startIdx) # this is rough, let's just grab substring
    $tabContent = $html.Substring($startIdx, [Math]::Min(15000, $html.Length - $startIdx))
    if ($nextIdx -lt $html.Length) {
        $tabContent = $html.Substring($startIdx, $nextIdx - $startIdx)
    }
    
    $openCount = [regex]::Matches($tabContent, '<details class="group').Count
    $mcqCount = [regex]::Matches($tabContent, 'class="q-item-box').Count
    $btnCount = [regex]::Matches($tabContent, 'class="q-option-btn"').Count
    Write-Host "$tabId : Open=$openCount, MCQs=$mcqCount, Buttons=$btnCount"
}
