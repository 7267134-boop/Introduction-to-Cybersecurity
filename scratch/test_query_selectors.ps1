$c = [System.IO.File]::ReadAllText("chapter_6.html")

# Let's inspect each tab's open questions and mcq questions using PowerShell regex simulating querySelectorAll
$tabs = @("tab-bof", "tab-rop", "tab-cmd", "tab-sqli", "tab-xss")

foreach ($t in $tabs) {
    Write-Host "=== Testing tab: $t ==="
    $repoMatch = [regex]"(?s)<div id=`"questions-$t`">([\s\S]*?)(?=<div id=`"questions-(?:tab-|modal)`")"
    $m = $repoMatch.Match($c)
    if ($m.Success) {
        $repoContent = $m.Groups[1].Value
        
        # Check open-questions-list container
        if ($repoContent -match 'class="[^"]*open-questions-list[^"]*"') {
            Write-Host "  Has open-questions-list: YES"
        } else {
            Write-Host "  Has open-questions-list: NO"
        }
        
        # Check if details are direct children or nested
        # Look for <details inside open-questions-list
        $detailsMatches = [regex]::Matches($repoContent, '<details')
        Write-Host "  Total <details> count: $($detailsMatches.Count)"

        # Check mcq-questions-list container
        if ($repoContent -match 'class="[^"]*mcq-questions-list[^"]*"') {
            Write-Host "  Has mcq-questions-list: YES"
        } else {
            Write-Host "  Has mcq-questions-list: NO"
        }
        
        $mcqMatches = [regex]::Matches($repoContent, '<div class="q-item-box')
        Write-Host "  Total .q-item-box count: $($mcqMatches.Count)"
    } else {
        Write-Host "  REPO NOT FOUND: questions-$t"
    }
}
