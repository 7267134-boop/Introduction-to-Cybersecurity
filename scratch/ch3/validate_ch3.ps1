# Pure ASCII PowerShell script to validate chapter_3.html (7 Tabs)

$filePath = "chapter_3.html"
if (-not (Test-Path $filePath)) {
    Write-Error "File not found: $filePath"
    exit 1
}

$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
Write-Host "Validating: $filePath ($($content.Length) characters)"

# 1. TAG BALANCE CHECK
$tags = @("div", "section", "main", "aside", "script", "details", "summary", "button")
$tagErrors = 0

foreach ($tag in $tags) {
    $openMatches = [regex]::Matches($content, "<$tag(\s+[^>]*)?>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $closeMatches = [regex]::Matches($content, "</$tag\s*>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)

    $openCount = $openMatches.Count
    $closeCount = $closeMatches.Count
    $diff = $openCount - $closeCount

    if ($diff -eq 0) {
        Write-Host "Tag <$tag>: OPEN=$openCount, CLOSE=$closeCount (DELTA = 0) [OK]" -ForegroundColor Green
    } else {
        Write-Host "Tag <$tag>: OPEN=$openCount, CLOSE=$closeCount (DELTA = $diff) [FAIL]" -ForegroundColor Red
        $tagErrors++
    }
}

# 2. QUESTIONS & OPTIONS COUNT
$mcqMatches = [regex]::Matches($content, "class=""q-item-box[^""]*""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
$optionMatches = [regex]::Matches($content, "class=""q-option-btn[^""]*""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)

$mcqCount = $mcqMatches.Count
$optionCount = $optionMatches.Count
$ratio = 0
if ($mcqCount -gt 0) {
    $ratio = [math]::Round($optionCount / $mcqCount, 2)
}

Write-Host "`nMCQ Question Count: $mcqCount"
Write-Host "MCQ Option Button Count: $optionCount"
Write-Host "Options per MCQ Ratio: $ratio"

if ($mcqCount -eq 35 -and $optionCount -eq 140 -and $ratio -eq 4.0) {
    Write-Host "MCQ Structure: 35 Questions x 4 Options = 140 (Ratio 4.0) [PERFECT]" -ForegroundColor Green
} else {
    Write-Host "MCQ Structure Warning: Expected 35 MCQs, 140 Options, Ratio 4.0" -ForegroundColor Yellow
}

# 3. OPEN QUESTIONS COUNT
$openDetailsMatches = [regex]::Matches($content, "<details class=""group border border-slate-200 rounded-2xl bg-white p-4", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
Write-Host "`nOpen Questions Count (5-part details): $($openDetailsMatches.Count)"
if ($openDetailsMatches.Count -eq 35) {
    Write-Host "Open Questions Count: 35 Questions (5 per tab x 7 tabs) [PERFECT]" -ForegroundColor Green
} else {
    Write-Host "Open Questions Count Warning: Found $($openDetailsMatches.Count), expected 35" -ForegroundColor Yellow
}

# 4. TAB SECTIONS CHECK
$requiredTabs = @("tab-passwords", "tab-protocols", "tab-challenge-response", "tab-additional-methods", "tab-threats-mfa", "tab-entropy-information", "tab-exercises")
Write-Host "`nVerifying 7 Tab Sections..."
$tabsOk = $true
foreach ($t in $requiredTabs) {
    $tm = [regex]::Match($content, "id=""$t""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if ($tm.Success) {
        Write-Host "Section <$t> found [OK]" -ForegroundColor Green
    } else {
        Write-Host "Missing section <$t> [FAIL]" -ForegroundColor Red
        $tabsOk = $false
    }
}

# 5. SIMULATOR IDS SCAN
Write-Host "`nVerifying Simulator Store and Modals..."
$simStoreMatch = [regex]::Match($content, "id=""simulations-store""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
$singleSimModalMatch = [regex]::Match($content, "id=""single-sim-modal""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
$questionsModalMatch = [regex]::Match($content, "id=""questions-modal""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)

$requiredSims = @("sim-unix-des", "sim-bloom-filter", "sim-lamport-chain", "sim-biometric-roc", "sim-shannon-entropy")
$simsOk = $true
foreach ($s in $requiredSims) {
    $m = [regex]::Match($content, "id=""$s""", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $m.Success) {
        Write-Host "Missing simulator: $s [FAIL]" -ForegroundColor Red
        $simsOk = $false
    }
}

if ($simStoreMatch.Success -and $singleSimModalMatch.Success -and $questionsModalMatch.Success -and $simsOk) {
    Write-Host "Simulators & Modals: All verified! [PERFECT]" -ForegroundColor Green
} else {
    Write-Host "Simulators & Modals: Verification failed!" -ForegroundColor Red
}

Write-Host "`n=========================================="
if ($tagErrors -eq 0 -and $mcqCount -eq 35 -and $optionCount -eq 140 -and $openDetailsMatches.Count -eq 35 -and $tabsOk) {
    Write-Host "OVERALL QA STATUS: PASSED 100%!" -ForegroundColor Green
} else {
    Write-Host "OVERALL QA STATUS: FAILED CHECKS" -ForegroundColor Red
}
Write-Host "=========================================="
