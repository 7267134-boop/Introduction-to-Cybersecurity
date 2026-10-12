$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)

Write-Host "=== DOM & VALIDATION REPORT ==="
$openDiv = ([regex]::Matches($html, "<div(\s|>)", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
$closeDiv = ([regex]::Matches($html, "</div>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
Write-Host "div: open=$openDiv, close=$closeDiv, diff=$( $openDiv - $closeDiv )"

$openSec = ([regex]::Matches($html, "<section(\s|>)", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
$closeSec = ([regex]::Matches($html, "</section>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
Write-Host "section: open=$openSec, close=$closeSec, diff=$( $openSec - $closeSec )"

$reqIds = @(
    "single-sim-modal",
    "simulations-store",
    "single-sim-content-area",
    "questions-modal",
    "tab-cia",
    "tab-threats",
    "tab-standards",
    "tab-privacy",
    "sim-wrapper-cia",
    "sim-wrapper-vectors",
    "sim-wrapper-sources",
    "sim-wrapper-risk",
    "sim-wrapper-tor"
)

Write-Host "--- REQUIRED IDS CHECK ---"
$allPassed = $true
foreach ($id in $reqIds) {
    $hasId = $html.Contains("id=`"$id`"")
    Write-Host "ID '$id': $( if ($hasId) { 'FOUND' } else { 'MISSING!'; $allPassed = $false } )"
}

if ($openDiv -eq $closeDiv -and $openSec -eq $closeSec -and $allPassed) {
    Write-Host ">>> PERFECT VALIDATION RESULT! ALL TAGS AND IDS 100% HEALTHY <<<"
}
