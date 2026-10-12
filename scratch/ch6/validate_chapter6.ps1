# Strict QA Validator for chapter_6.html
$ErrorActionPreference = "Stop"

$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$htmlPath = Join-Path $workspaceRoot "chapter_6.html"

if (-not (Test-Path $htmlPath)) {
    throw "chapter_6.html not found!"
}

$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)

Write-Output "=========================================="
Write-Output "STRICT QA VALIDATION FOR chapter_6.html"
Write-Output "=========================================="

# 1. Tag Balance
$tags = @("div", "main", "aside", "details", "button", "script", "table", "tbody")
$tagErrors = 0
foreach ($t in $tags) {
    # Match opening tags (excluding self-closing if any)
    $openCount = ([System.Text.RegularExpressions.Regex]::Matches($content, "<$t\b[^>]*>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $closeCount = ([System.Text.RegularExpressions.Regex]::Matches($content, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $delta = $openCount - $closeCount
    if ($delta -ne 0) {
        Write-Output "[-] Tag Balance FAIL: <$t> opened $openCount times, closed $closeCount times (Delta = $delta)"
        $tagErrors++
    } else {
        Write-Output "[+] Tag Balance PASS: <$t> (Open: $openCount, Close: $closeCount, Delta = 0)"
    }
}

# 2. Required IDs
$reqIds = @(
    "tab-bof", "tab-rop", "tab-cmd", "tab-sqli", "tab-xss", "tab-secure-code", "tab-anti-debug",
    "single-sim-modal", "questions-modal", "simulations-store", "questions-repo",
    "sim-wrapper-6-1", "sim-wrapper-6-2", "sim-wrapper-6-3", "sim-wrapper-6-4",
    "sim-wrapper-6-5", "sim-wrapper-6-6", "sim-wrapper-6-7"
)
$idErrors = 0
foreach ($id in $reqIds) {
    if (-not ($content -match "id=""$id""")) {
        Write-Output "[-] Missing Required ID: $id"
        $idErrors++
    }
}
if ($idErrors -eq 0) {
    Write-Output "[+] All 18 Required IDs Verified Present!"
}

# 3. Question Ratio & Counts
$openDetails = ([System.Text.RegularExpressions.Regex]::Matches($content, '<details class="group bg-white')).Count
$mcqBoxes = ([System.Text.RegularExpressions.Regex]::Matches($content, '<div class="q-item-box')).Count
$optionBtns = ([System.Text.RegularExpressions.Regex]::Matches($content, '<button class="q-option-btn"')).Count
$ratio = if ($mcqBoxes -gt 0) { $optionBtns / $mcqBoxes } else { 0 }

Write-Output "[*] Open Questions: $openDetails (Expected: 21)"
Write-Output "[*] MCQ Questions: $mcqBoxes (Expected: 28)"
Write-Output "[*] Option Buttons: $optionBtns (Expected: 112)"
Write-Output "[*] Options-to-MCQ Ratio: $ratio (Expected: 4.0)"

if ($openDetails -ne 21 -or $mcqBoxes -ne 28 -or $optionBtns -ne 112 -or $ratio -ne 4.0) {
    Write-Output "[-] Question metrics MISMATCH!"
    $tagErrors++
} else {
    Write-Output "[+] Question counts & ratio 4.0 EXACT MATCH!"
}

# 4. Out-of-syllabus Purge & Meta Reference Check
$purgeTerms = @(
    "DOM XSS", "DOM-based XSS", "Content-Security-Policy", "HttpOnly",
    "Session Hijacking", "Session Fixation", "Intel CET", "Shadow Stack",
    "Turing complete", "System V ABI", "Union-based", "Blind SQL", "Second-Order SQL",
    "strncpy info leak"
)

$purgeFound = 0
foreach ($term in $purgeTerms) {
    $matches = [System.Text.RegularExpressions.Regex]::Matches($content, [System.Text.RegularExpressions.Regex]::Escape($term), [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if ($matches.Count -gt 0) {
        Write-Output "[-] Forbidden Out-of-Syllabus Term Found: '$term' ($($matches.Count) occurrences)"
        $purgeFound++
    }
}
if ($purgeFound -eq 0) {
    Write-Output "[+] 100% Clean: ZERO Forbidden Out-of-Syllabus Terms Found!"
}

Write-Output "=========================================="
if ($tagErrors -eq 0 -and $idErrors -eq 0 -and $purgeFound -eq 0) {
    Write-Output "🎉 ALL STRICT QA CHECKS PASSED PERFECTLY!"
} else {
    Write-Output "❌ SOME QA CHECKS FAILED - REVIEW LOGS ABOVE"
}
