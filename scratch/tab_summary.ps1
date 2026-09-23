$c = [System.IO.File]::ReadAllText("chapter_6.html")

$tabs = @("questions-tab-bof", "questions-tab-rop", "questions-tab-cmd", "questions-tab-sqli", "questions-tab-xss")

foreach ($tab in $tabs) {
    Write-Host "=== TAB: $tab ==="
    $tabRegex = [regex]"(?s)<div id=`"$tab`">([\s\S]*?)(?=<div id=`"questions-tab-|<div id=`"questions-modal`")"
    $m = $tabRegex.Match($c)
    if ($m.Success) {
        $tabContent = $m.Groups[1].Value
        # count open questions
        $openCount = ([regex]::Matches($tabContent, '<details class="group')).Count
        # count mcq questions
        $mcqCount = ([regex]::Matches($tabContent, '<div class="q-item-box')).Count
        # count Format B
        $formatBCount = ([regex]::Matches($tabContent, "handleOptionClick\(this,\s*(?:true|false),\s*'q\d")).Count
        Write-Host "  Open questions: $openCount"
        Write-Host "  MCQ questions: $mcqCount"
        Write-Host "  Format B options: $formatBCount"
    } else {
        Write-Host "  Could not match tab $tab"
    }
}
