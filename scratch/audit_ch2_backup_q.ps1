$ch2_backup = Get-Content -Raw -Encoding utf8 "chapter_2_backup.html"

# Extract questions repo
if ($ch2_backup -match '(?s)<div id="questions-repo".*?<!-- END CENTRAL QUESTIONS REPOSITORY -->') {
    $repo = $matches[0]
    Write-Output "Found questions-repo in chapter_2_backup.html, length: $($repo.Length)"
    
    # Check tabs
    $tabs = @('questions-tab-fundamentals', 'questions-tab-classical', 'questions-tab-symmetric', 'questions-tab-modes', 'questions-tab-asymmetric', 'questions-tab-auth')
    foreach ($tab in $tabs) {
        if ($repo -match "(?s)<div id=""$tab"">(.*?)</div>\s*(?:<!-- SUB-CHAPTER|<div id=""questions-tab-|</div>\s*<!-- END CENTRAL)") {
            $tabContent = $matches[1]
            $detailsCount = ([regex]::Matches($tabContent, '<details')).Count
            $mcqCount = ([regex]::Matches($tabContent, 'class="q-item-box')).Count
            Write-Output "Tab $tab : Details = $detailsCount , MCQs = $mcqCount"
        }
    }
}
