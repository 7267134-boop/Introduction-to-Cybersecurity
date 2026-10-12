$bakRepoPath = 'scratch/bak_questions_repo.html'
$bakRepo = [System.IO.File]::ReadAllText($bakRepoPath, [System.Text.Encoding]::UTF8)

# Tabs definitions
$tabs = @('cia', 'threats', 'standards', 'privacy')

# Function to inject extra questions into a tab
foreach ($idx in 1..4) {
    $tabKey = $tabs[$idx-1]
    $extraFile = "scratch/extra_tab$idx" + "_q.html"
    $extraText = [System.IO.File]::ReadAllText($extraFile, [System.Text.Encoding]::UTF8)
    
    $parts = $extraText -split '<!-- SPLIT_MARKER_MCQ -->'
    $extraOpen = $parts[0].Trim()
    $extraMcq = $parts[1].Trim()
    
    $tabContainerTag = '<div id="questions-tab-' + $tabKey + '">'
    $tabIdx = $bakRepo.IndexOf($tabContainerTag)
    if ($tabIdx -lt 0) {
        Write-Error "Could not find $tabContainerTag"
        exit 1
    }
    
    # Find next tab or end of repo
    $nextTabIdx = $bakRepo.Length
    foreach ($otherTab in $tabs) {
        $otherTag = '<div id="questions-tab-' + $otherTab + '">'
        $oIdx = $bakRepo.IndexOf($otherTag, $tabIdx + 10)
        if ($oIdx -gt 0 -and $oIdx -lt $nextTabIdx) {
            $nextTabIdx = $oIdx
        }
    }
    
    $tabContent = $bakRepo.Substring($tabIdx, $nextTabIdx - $tabIdx)
    
    # Find the end of open-questions-list in tabContent
    $mcqStart = $tabContent.IndexOf('<div class="mcq-questions-list')
    $openSub = $tabContent.Substring(0, $mcqStart)
    $lastDivInOpen = $openSub.LastIndexOf('</div>')
    
    $openPrefix = $openSub.Substring(0, $lastDivInOpen)
    $newOpenSection = $openPrefix + "`r`n`r`n" + $extraOpen + "`r`n        </div>`r`n`r`n        "
    
    # Now in the mcq section:
    $mcqSub = $tabContent.Substring($mcqStart)
    $lastDivInMcq = $mcqSub.LastIndexOf('</div>')
    $secondLastDiv = $mcqSub.LastIndexOf('</div>', $lastDivInMcq - 1)
    
    $mcqPrefix = $mcqSub.Substring(0, $secondLastDiv)
    $mcqSuffix = $mcqSub.Substring($secondLastDiv)
    $newMcqSection = $mcqPrefix + "`r`n`r`n" + $extraMcq + "`r`n" + $mcqSuffix
    
    $newTabContent = $newOpenSection + $newMcqSection
    
    # Replace in bakRepo
    $bakRepo = $bakRepo.Substring(0, $tabIdx) + $newTabContent + $bakRepo.Substring($nextTabIdx)
}

# Write complete repo
[System.IO.File]::WriteAllText('scratch/ch1_complete_repo.html', $bakRepo, [System.Text.Encoding]::UTF8)
Write-Host "Created scratch/ch1_complete_repo.html, length:" $bakRepo.Length

# Now update chapter_1.html
$ch1Path = 'chapter_1.html'
$ch1 = [System.IO.File]::ReadAllText($ch1Path, [System.Text.Encoding]::UTF8)

# Clean meta words using external file
$replText = [System.IO.File]::ReadAllText('scratch/replacements_ch1.txt', [System.Text.Encoding]::UTF8)
$pairs = $replText -split '===PAIR==='
foreach ($pair in $pairs) {
    $pParts = $pair.Trim() -split '===SPLIT==='
    if ($pParts.Length -eq 2) {
        $oldVal = $pParts[0].Trim()
        $newVal = $pParts[1].Trim()
        $ch1 = $ch1.Replace($oldVal, $newVal)
        Write-Host "Replaced pattern:" $oldVal.Substring(0, [Math]::Min(15, $oldVal.Length))
    }
}

# Replace questions-repo in chapter_1.html
$repoMarker = '<div id="questions-repo" class="hidden">'
$qStart = $ch1.IndexOf($repoMarker)
$simStoreMarker = '<!-- SIMULATIONS STORE (Hidden containers moved into single-sim-modal on demand) -->'
$simStoreStart = $ch1.IndexOf($simStoreMarker)
$sepMarker = '<!-- ========================================================================= -->'
$sepBeforeSim = $ch1.LastIndexOf($sepMarker, $simStoreStart)

if ($qStart -lt 0 -or $sepBeforeSim -lt 0) {
    Write-Error "Could not find boundaries in chapter_1.html"
    exit 1
}

$prefixCh1 = $ch1.Substring(0, $qStart)
$suffixCh1 = $ch1.Substring($sepBeforeSim)

$finalCh1 = $prefixCh1 + $bakRepo + "`r`n`r`n    " + $suffixCh1
[System.IO.File]::WriteAllText($ch1Path, $finalCh1, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated chapter_1.html! Total length:" $finalCh1.Length
