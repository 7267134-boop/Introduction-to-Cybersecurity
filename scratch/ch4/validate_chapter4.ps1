# Pure ASCII QA Validator for Chapter 4 - 100% ASCII only
$root = (Get-Location).Path
$targetFile = Join-Path $root "chapter_4.html"

if (-not (Test-Path $targetFile)) {
    Write-Error "Target file not found: $targetFile"
    exit 1
}

$content = [System.IO.File]::ReadAllText($targetFile, [System.Text.Encoding]::UTF8)

Write-Host "=== CHAPTER 4 QA VALIDATION REPORT ==="
Write-Host "File size: $($content.Length) bytes"

# 1. Tag Balances
$tags = @("div", "section", "main", "aside", "script", "details", "summary")
$allBalanced = $true

foreach ($t in $tags) {
    $opens = ([regex]::Matches($content, "<$t(\s|>)", "IgnoreCase")).Count
    $closes = ([regex]::Matches($content, "</$t>", "IgnoreCase")).Count
    $diff = $opens - $closes
    $status = if ($diff -eq 0) { "BALANCED (0)" } else { "IMBALANCED ($diff)" }
    Write-Host "Tag <$t>: Opens=$opens, Closes=$closes -> $status"
    if ($diff -ne 0) { $allBalanced = $false }
}

# 2. Sub-chapter Section IDs
$expectedTabs = @(
    "tab-intro",
    "tab-matrix",
    "tab-takegrant",
    "tab-rbac",
    "tab-blp",
    "tab-integrity",
    "tab-summary",
    "tab-exercises"
)

Write-Host "`n=== TAB SECTIONS CHECK ==="
foreach ($tab in $expectedTabs) {
    $hasTab = $content.Contains("id=`"$tab`"")
    Write-Host "Tab [$tab]: $(if ($hasTab) { 'EXISTS' } else { 'MISSING' })"
}

# 3. Question Repositories & MCQs
Write-Host "`n=== QUESTIONS REPO AUDIT ==="
$openCount = ([regex]::Matches($content, "<details class=`"group border", "IgnoreCase")).Count
$mcqBoxCount = ([regex]::Matches($content, "class=`"q-item-box", "IgnoreCase")).Count
$mcqBtnCount = ([regex]::Matches($content, "class=`"q-option-btn", "IgnoreCase")).Count

$ratio = if ($mcqBoxCount -gt 0) { [math]::Round($mcqBtnCount / $mcqBoxCount, 2) } else { 0 }

Write-Host "Total Open Questions: $openCount (Expected: 35)"
Write-Host "Total MCQ Question Boxes: $mcqBoxCount (Expected: 35)"
Write-Host "Total MCQ Option Buttons: $mcqBtnCount (Expected: 140)"
Write-Host "MCQ Option Ratio: $ratio (Expected: 4.00)"

# 4. Simulation Containers in Store
Write-Host "`n=== SIMULATIONS STORE AUDIT ==="
$expectedSims = @("sim-policy-classifier", "sim-matrix", "sim-takegrant", "sim-rbac", "sim-blp", "sim-integrity", "sim-arms-race")
foreach ($s in $expectedSims) {
    $hasSim = $content.Contains("id=`"$s`"")
    Write-Host "Sim container [$s]: $(if ($hasSim) { 'EXISTS' } else { 'MISSING' })"
}

# 5. Check Canvases outside store
$outsideCanvases = ([regex]::Matches($content, "<canvas", "IgnoreCase")).Count
Write-Host "`n=== CANVAS AUDIT ==="
Write-Host "Total Canvases in File: $outsideCanvases (Expected: 0 outside simulations-store)"

Write-Host "`nValidation complete."
