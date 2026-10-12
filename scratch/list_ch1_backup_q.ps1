$bak = Get-Content -Raw -Encoding utf8 "chapter_1.html.bak"

$tabs = @('questions-tab-cia', 'questions-tab-threats', 'questions-tab-standards', 'questions-tab-privacy')

foreach ($t in $tabs) {
    Write-Output "=================================================="
    Write-Output "TAB: $t"
    Write-Output "=================================================="
    if ($bak -match "(?s)<div id=""$t"">(.*?)</div>\s*(?:<!-- SUB-CHAPTER|<div id=""questions-tab-|</div>\s*<!-- =+)") {
        $c = $matches[1]
        
        $openMatches = [regex]::Matches($c, '(?s)<details class="group.*?<summary.*?<span>(.*?)</span>.*?</details>')
        Write-Output "--- Open Questions ($($openMatches.Count)) ---"
        for ($i=0; $i -lt $openMatches.Count; $i++) {
            Write-Output "[$($i+1)] $($openMatches[$i].Groups[1].Value.Trim())"
        }

        $mcqMatches = [regex]::Matches($c, '(?s)<div class="q-item-box.*?<strong[^>]*>(.*?)</strong>(.*?)</div>\s*<div class="q-feedback-box')
        Write-Output "--- MCQs ($($mcqMatches.Count)) ---"
        for ($i=0; $i -lt $mcqMatches.Count; $i++) {
            $qTitle = $mcqMatches[$i].Groups[1].Value.Trim()
            $body = $mcqMatches[$i].Groups[2].Value
            $optCount = ([regex]::Matches($body, '<button')).Count
            Write-Output "[$($i+1)] (Options: $optCount) $qTitle"
        }
    }
}
