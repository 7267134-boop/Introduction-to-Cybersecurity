# Pure ASCII QA Validation Script for Chapter 5 - 100% ASCII
$root = (Get-Location).Path
$targetFile = Join-Path $root "chapter_5.html"
$testPhrasesFile = Join-Path $root "scratch\ch5\test_phrases.txt"

if (-not (Test-Path $targetFile)) {
    Write-Error "chapter_5.html not found!"
    exit 1
}

$html = [System.IO.File]::ReadAllText($targetFile, [System.Text.Encoding]::UTF8)
Write-Host "Read $($html.Length) chars from chapter_5.html"

$errors = 0

# 1. TAG BALANCES
$tagsToCheck = @("div", "section", "main", "aside", "details", "summary", "button", "script")
Write-Host "`n=== 1. TAG BALANCE CHECK ==="

foreach ($tag in $tagsToCheck) {
    $openPattern = "<$tag(\s+[^>]*)?>"
    $closePattern = "</$tag>"
    
    $openCount = [regex]::Matches($html, $openPattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $closeCount = [regex]::Matches($html, $closePattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $diff = $openCount - $closeCount
    
    if ($diff -eq 0) {
        Write-Host "PASS: <$tag> : open=$openCount, close=$closeCount, delta=0" -ForegroundColor Green
    } else {
        Write-Host "FAIL: <$tag> : open=$openCount, close=$closeCount, delta=$diff" -ForegroundColor Red
        $errors++
    }
}

# 2. REQUIRED IDS
Write-Host "`n=== 2. REQUIRED IDS CHECK ==="
$requiredIds = @(
    "tab-os-basics",
    "tab-linux",
    "tab-windows",
    "tab-matrix-caps",
    "tab-trusted-hardening",
    "sidebar-toggle-btn",
    "main-content",
    "simulations-store",
    "sim-wrapper-5-1",
    "sim-wrapper-5-2",
    "sim-wrapper-5-3",
    "sim-wrapper-5-4",
    "sim-wrapper-5-5",
    "single-sim-modal",
    "single-sim-modal-title",
    "single-sim-content-area",
    "questions-modal",
    "modal-section-name",
    "modal-open-section",
    "modal-mcq-section",
    "questions-repo",
    "questions-tab-os-basics",
    "questions-tab-linux",
    "questions-tab-windows",
    "questions-tab-matrix-caps",
    "questions-tab-trusted-hardening"
)

foreach ($id in $requiredIds) {
    if ($html -match "id=['`"]$id['`"]") {
        Write-Host "PASS: Found ID '$id'" -ForegroundColor Green
    } else {
        Write-Host "FAIL: Missing ID '$id'" -ForegroundColor Red
        $errors++
    }
}

# 3. QUESTIONS METRICS
Write-Host "`n=== 3. QUESTIONS COUNT & RATIO CHECK ==="
$mcqCount = [regex]::Matches($html, "class=['`"][^'`"]*q-item-box[^'`"]*['`"]").Count
$optCount = [regex]::Matches($html, "class=['`"][^'`"]*q-option-btn[^'`"]*['`"]").Count

Write-Host "MCQ count: $mcqCount (Expected: 25)"
Write-Host "Option button count: $optCount (Expected: 100)"

if ($mcqCount -eq 25) {
    Write-Host "PASS: Exactly 25 MCQs found" -ForegroundColor Green
} else {
    Write-Host "FAIL: Expected 25 MCQs, found $mcqCount" -ForegroundColor Red
    $errors++
}

if ($optCount -eq 100) {
    Write-Host "PASS: Exactly 100 option buttons found" -ForegroundColor Green
} else {
    Write-Host "FAIL: Expected 100 option buttons, found $optCount" -ForegroundColor Red
    $errors++
}

if ($mcqCount -gt 0) {
    $ratio = [double]$optCount / [double]$mcqCount
    Write-Host "Ratio (options per MCQ): $ratio (Expected: 4.0)"
    if ($ratio -eq 4.0) {
        Write-Host "PASS: Exactly 4.0 ratio!" -ForegroundColor Green
    } else {
        Write-Host "FAIL: Ratio is $ratio, not 4.0" -ForegroundColor Red
        $errors++
    }
}

# Check Open Questions (count of open details inside questions-repo)
$repoMatch = [regex]::Match($html, "<div id=['`"]questions-repo['`"][^>]*>([\s\S]*?)</div>\s*<!-- ========================================================================= -->\s*<!-- JAVASCRIPT")
if ($repoMatch.Success) {
    $repoHtml = $repoMatch.Groups[1].Value
    $openDetailsCount = [regex]::Matches($repoHtml, "<details class=['`"][^'`"]*group bg-white p-5 rounded-2xl[^'`"]*['`"]").Count
    Write-Host "Open questions details count: $openDetailsCount (Expected: 25)"
    if ($openDetailsCount -eq 25) {
        Write-Host "PASS: Exactly 25 Open Questions found in questions-repo" -ForegroundColor Green
    } else {
        Write-Host "FAIL: Expected 25 Open Questions, found $openDetailsCount" -ForegroundColor Red
        $errors++
    }
} else {
    $openDetailsCount = 0
    foreach ($unit in @("questions-tab-os-basics", "questions-tab-linux", "questions-tab-windows", "questions-tab-matrix-caps", "questions-tab-trusted-hardening")) {
        $uMatch = [regex]::Match($html, "id=['`"]$unit['`"][\s\S]*?(?=id=['`"]questions-tab|<!-- JAVASCRIPT|$)")
        if ($uMatch.Success) {
            $c = [regex]::Matches($uMatch.Value, "<details class=['`"][^'`"]*group bg-white p-5 rounded-2xl").Count
            $openDetailsCount += $c
        }
    }
    Write-Host "Open questions details count: $openDetailsCount"
    if ($openDetailsCount -eq 25) {
        Write-Host "PASS: Exactly 25 Open Questions found across all units" -ForegroundColor Green
    } else {
        Write-Host "FAIL: Expected 25 Open Questions, found $openDetailsCount" -ForegroundColor Red
        $errors++
    }
}

# 4. PURGE AND META WORDS SCAN (100% Pure ASCII)
Write-Host "`n=== 4. PURGE & META WORDS SCAN ==="
if (Test-Path $testPhrasesFile) {
    $lines = [System.IO.File]::ReadAllLines($testPhrasesFile, [System.Text.Encoding]::UTF8)
    foreach ($line in $lines) {
        $phrase = $line.Trim()
        if ([string]::IsNullOrWhiteSpace($phrase) -or $phrase.StartsWith("#")) {
            continue
        }
        
        if ($phrase -match "^[A-Za-z0-9_-]+$") {
            $pattern = "\b" + [regex]::Escape($phrase) + "\b"
        } else {
            $pattern = [regex]::Escape($phrase)
        }

        $matches = [regex]::Matches($html, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $mCount = $matches.Count
        if ($mCount -eq 0) {
            Write-Host "PASS: [OK] '$phrase' -> 0 occurrences" -ForegroundColor Green
        } else {
            Write-Host "FAIL: [X]  '$phrase' -> $mCount occurrences found!" -ForegroundColor Red
            $errors++
        }
    }
}

Write-Host "`n=========================================="
if ($errors -eq 0) {
    Write-Host "ALL QA CHECKS PASSED PERFECTLY! (Errors = 0)" -ForegroundColor Green
    exit 0
} else {
    Write-Host "TOTAL QA ERRORS: $errors" -ForegroundColor Red
    exit 1
}
