$ErrorActionPreference = "Stop"

$baseDir = (Get-Item $PSScriptRoot).Parent.FullName
$htmlPath = "$baseDir\chapter_8.html"

Write-Host "--- VALIDATING chapter_8.html ---"
$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)

# 1. Check Doctype
$doctypes = [regex]::Matches($content, "<!DOCTYPE html>", "IgnoreCase").Count
Write-Host "Doctype count: $doctypes (Expected: 1)"

# 2. Check Tag Balances
$tags = @("div", "section", "main", "aside", "script", "details", "button")
$balanceOk = $true
foreach ($tag in $tags) {
    $opens = [regex]::Matches($content, "<$tag(\s|>)", "IgnoreCase").Count
    $closes = [regex]::Matches($content, "</$tag>", "IgnoreCase").Count
    $delta = $opens - $closes
    Write-Host "Tag <$tag>: Open = $opens, Close = $closes, Delta = $delta"
    if ($delta -ne 0) {
        $balanceOk = $false
    }
}

# 3. Check MCQ Options Ratio
$mcqItems = [regex]::Matches($content, 'class="q-item-box', "IgnoreCase").Count
$optionBtns = [regex]::Matches($content, 'class="q-option-btn', "IgnoreCase").Count
$ratio = 0
if ($mcqItems -gt 0) {
    $ratio = [math]::Round($optionBtns / $mcqItems, 2)
}
Write-Host "MCQ Items: $mcqItems, Option Buttons: $optionBtns, Ratio: $ratio (Expected: 4.0)"

# 4. Check IDs
$requiredIds = @(
    "tab-intro", "tab-threats", "tab-dos", "tab-ids",
    "tab-firewall", "tab-kerberos-pki", "tab-protocols", "tab-web-ecommerce",
    "questions-tab-intro", "questions-tab-threats", "questions-tab-dos", "questions-tab-ids",
    "questions-tab-firewall", "questions-tab-kerberos-pki", "questions-tab-protocols", "questions-tab-web-ecommerce",
    "simulations-store", "single-sim-modal", "questions-modal",
    "sim-wrapper-encap", "sim-wrapper-crypto", "sim-wrapper-dos", "sim-wrapper-ids",
    "sim-wrapper-firewall", "sim-wrapper-kerberos", "sim-wrapper-ssl", "sim-wrapper-ecommerce"
)
$missingIds = @()
foreach ($id in $requiredIds) {
    if ($content -notmatch "id=['`"]$id['`"]") {
        $missingIds += $id
    }
}
Write-Host "Required IDs checked: $($requiredIds.Count). Missing: $($missingIds.Count)"
if ($missingIds.Count -gt 0) {
    Write-Host "Missing IDs: $($missingIds -join ', ')"
}

# Summary
if ($doctypes -eq 1 -and $balanceOk -and ($ratio -eq 4.0 -or $mcqItems -eq 0) -and $missingIds.Count -eq 0) {
    Write-Host "=== ALL DOM & STRUCTURAL QA CHECKS PASSED PERFECTLY! ==="
} else {
    Write-Host "=== QA CHECKS FAILED! INSPECT DETAILS ABOVE ==="
}
