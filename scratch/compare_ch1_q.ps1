$ch1_bak = Get-Content -Raw -Encoding utf8 "chapter_1.html.bak"
$ch1_cur = Get-Content -Raw -Encoding utf8 "chapter_1.html"

Write-Output "--- Chapter 1 BAK ---"
$tabs = @('tab1', 'tab2', 'tab3', 'tab4')
foreach ($t in $tabs) {
    if ($ch1_bak -match "(?s)<div id=""questions-$t"">(.*?)</div>\s*(?:<!--|<div id=""questions-|</div>\s*<!-- END CENTRAL)") {
        $c = $matches[1]
        $openQ = ([regex]::Matches($c, '<details')).Count
        $mcq = ([regex]::Matches($c, 'class="q-item-box')).Count
        Write-Output "Bak $t : Details = $openQ , MCQs = $mcq"
    } else {
        Write-Output "Bak $t : NOT MATCHED"
    }
}

Write-Output "--- Chapter 1 CURRENT ---"
foreach ($t in $tabs) {
    if ($ch1_cur -match "(?s)<div id=""questions-$t"">(.*?)</div>\s*(?:<!--|<div id=""questions-|</div>\s*<!-- END CENTRAL)") {
        $c = $matches[1]
        $openQ = ([regex]::Matches($c, '<details')).Count
        $mcq = ([regex]::Matches($c, 'class="q-item-box')).Count
        Write-Output "Cur $t : Details = $openQ , MCQs = $mcq"
    } else {
        Write-Output "Cur $t : NOT MATCHED"
    }
}
