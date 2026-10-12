$ErrorActionPreference = "Stop"

$baseDir = "c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום"

Write-Host "Reading base header..."
$bakLines = [System.IO.File]::ReadAllLines("$baseDir\chapter_7.html.assembly_bak", [System.Text.Encoding]::UTF8)
$headerLines = $bakLines[0..306]
$headerText = $headerLines -join "`r`n"

Write-Host "Reading slices..."
$tab1 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\tab1.html", [System.Text.Encoding]::UTF8).Trim()
$tab2 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\tab2.html", [System.Text.Encoding]::UTF8).Trim()
$tab3 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\tab3.html", [System.Text.Encoding]::UTF8).Trim()
$tab4 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\tab4.html", [System.Text.Encoding]::UTF8).Trim()
$tab5 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\tab5.html", [System.Text.Encoding]::UTF8).Trim()

$qRepo = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\questions_repo.html", [System.Text.Encoding]::UTF8).Trim()
$simStore = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\simulations_store.html", [System.Text.Encoding]::UTF8).Trim()
$singleSimModal = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\single_sim_modal.html", [System.Text.Encoding]::UTF8).Trim()
$qModal = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\questions_modal.html", [System.Text.Encoding]::UTF8).Trim()
$scripts = [System.IO.File]::ReadAllText("$baseDir\scratch\ch7\scripts.html", [System.Text.Encoding]::UTF8).Trim()

$mainClose = "        </div>`r`n    </main>"

Write-Host "Combining all pieces..."
$parts = @(
    $headerText,
    $tab1,
    $tab2,
    $tab3,
    $tab4,
    $tab5,
    $mainClose,
    $qRepo,
    $simStore,
    $singleSimModal,
    $qModal,
    $scripts
)

$finalText = $parts -join "`r`n`r`n"

[System.IO.File]::WriteAllText("$baseDir\chapter_7.html", $finalText, [System.Text.Encoding]::UTF8)

Write-Host "SUCCESS! chapter_7.html written successfully. Total length: $($finalText.Length)"
