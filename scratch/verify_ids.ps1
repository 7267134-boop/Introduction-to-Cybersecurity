$c = Get-Content 'chapter_7.html' -Raw -Encoding UTF8
$tabs = @('tab-malware-intro', 'tab-backdoors-trojans', 'tab-infection-masking', 'tab-antivirus-evasion', 'tab-worms-practice')
foreach ($t in $tabs) {
    $hasTab = $c.Contains("id=`"$t`"")
    $hasQ = $c.Contains("id=`"questions-$t`"")
    Write-Host "Tab: $t -> TabElement: $hasTab, QuestionsElement: $hasQ"
}
