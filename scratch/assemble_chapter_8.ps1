$ErrorActionPreference = "Stop"

$baseDir = (Get-Item $PSScriptRoot).Parent.FullName

Write-Host "Base dir: $baseDir"
Write-Host "Reading modular parts from scratch/ch8..."

$header = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\header_sidebar.html", [System.Text.Encoding]::UTF8).Trim()
$tab0 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab0.html", [System.Text.Encoding]::UTF8).Trim()
$tab1 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab1.html", [System.Text.Encoding]::UTF8).Trim()
$tab2 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab2.html", [System.Text.Encoding]::UTF8).Trim()
$tab3 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab3.html", [System.Text.Encoding]::UTF8).Trim()
$tab4 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab4.html", [System.Text.Encoding]::UTF8).Trim()
$tab5 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab5.html", [System.Text.Encoding]::UTF8).Trim()
$tab6 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab6.html", [System.Text.Encoding]::UTF8).Trim()
$tab7 = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\tab7.html", [System.Text.Encoding]::UTF8).Trim()
$mainClose = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\main_close.html", [System.Text.Encoding]::UTF8).Trim()

$qRepo = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\questions_repo.html", [System.Text.Encoding]::UTF8).Trim()
$simStore = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\simulations_store.html", [System.Text.Encoding]::UTF8).Trim()
$singleSimModal = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\single_sim_modal.html", [System.Text.Encoding]::UTF8).Trim()
$qModal = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\questions_modal.html", [System.Text.Encoding]::UTF8).Trim()
$scripts = [System.IO.File]::ReadAllText("$baseDir\scratch\ch8\scripts.html", [System.Text.Encoding]::UTF8).Trim()

Write-Host "Assembling chapter_8.html..."
$parts = @(
    $header,
    $tab0,
    $tab1,
    $tab2,
    $tab3,
    $tab4,
    $tab5,
    $tab6,
    $tab7,
    $mainClose,
    $qRepo,
    $simStore,
    $singleSimModal,
    $qModal,
    $scripts
)

$finalHtml = $parts -join "`r`n`r`n"

[System.IO.File]::WriteAllText("$baseDir\chapter_8.html", $finalHtml, [System.Text.Encoding]::UTF8)

Write-Host "SUCCESS! chapter_8.html assembled. Total length: $($finalHtml.Length) bytes."
