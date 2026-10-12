$html = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

Write-Host "=== CHAPTER 2 QA VALIDATION REPORT ==="
Write-Host "File Size: " $html.Length " characters"

# 1. Doctype count
$doctypes = [regex]::Matches($html, "<!DOCTYPE html>", "IgnoreCase").Count
Write-Host "DOCTYPE count: $doctypes" -ForegroundColor $(if ($doctypes -eq 1) { "Green" } else { "Red" })

# 2. Tag balances
function Check-TagBalance($tagName) {
    # Match opening tags, excluding self-closing or comments
    $openPattern = "<" + $tagName + "(\s+[^>]*)?>"
    $closePattern = "</" + $tagName + ">"
    $opens = [regex]::Matches($html, $openPattern, "IgnoreCase").Count
    $closes = [regex]::Matches($html, $closePattern, "IgnoreCase").Count
    $diff = $opens - $closes
    $color = if ($diff -eq 0) { "Green" } else { "Red" }
    Write-Host "Tag <$tagName>: Open=$opens, Close=$closes, Diff=$diff" -ForegroundColor $color
}

Check-TagBalance "section"
Check-TagBalance "main"
Check-TagBalance "aside"
Check-TagBalance "script"
Check-TagBalance "div"

# 3. Tab sections
$tabs = @("tab-fundamentals", "tab-classical", "tab-symmetric", "tab-modes", "tab-asymmetric", "tab-auth", "tab-exercises")
foreach ($t in $tabs) {
    $found = $html.Contains("id=`"$t`"")
    Write-Host "Tab Section [$t]: $(if ($found) {'FOUND'} else {'MISSING'})" -ForegroundColor $(if ($found) { "Green" } else { "Red" })
}

# 4. Simulation containers
$sims = @(
    "deep-sim-kerckhoffs-container",
    "deep-sim-classical-container",
    "deep-sim-transposition-container",
    "deep-sim-otp-container",
    "deep-sim-symmetric-container",
    "sim-container-modes",
    "deep-sim-asym-container",
    "deep-sim-hashing-container",
    "deep-sim-pki-container"
)
foreach ($s in $sims) {
    $found = $html.Contains("id=`"$s`"")
    Write-Host "Sim Container [$s]: $(if ($found) {'FOUND'} else {'MISSING'})" -ForegroundColor $(if ($found) { "Green" } else { "Red" })
}

# 5. Modals and stores
$modals = @("simulations-store", "single-sim-modal", "questions-repo", "questions-modal")
foreach ($m in $modals) {
    $found = $html.Contains("id=`"$m`"")
    Write-Host "Modal/Store [$m]: $(if ($found) {'FOUND'} else {'MISSING'})" -ForegroundColor $(if ($found) { "Green" } else { "Red" })
}

# 6. Check JS Functions
$funcs = @("showTab", "toggleSidebar", "openSingleSim", "closeSingleSim", "showQuestions", "closeQuestionsModal", "handleOptionClick")
foreach ($f in $funcs) {
    $found = $html.Contains("function $f")
    Write-Host "JS Function [$f]: $(if ($found) {'FOUND'} else {'MISSING'})" -ForegroundColor $(if ($found) { "Green" } else { "Red" })
}

Write-Host "=== VALIDATION COMPLETED ==="
