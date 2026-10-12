$txt = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)
Write-Host "Read $($txt.Length) chars from chapter_1.html"

$errors = 0

# 1. Tag balance
$tagNames = @("div", "section", "main", "aside", "details", "summary", "button", "script")
foreach ($t in $tagNames) {
    $o = [regex]::Matches($txt, "<$t\b[^>]*>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $c = [regex]::Matches($txt, "</$t>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $diff = $o - $c
    if ($diff -ne 0) {
        Write-Host "FAIL: <$t> delta=$diff (open=$o, close=$c)"
        $errors++
    } else {
        Write-Host "PASS: <$t> delta=0 (open=$o, close=$c)"
    }
}

# 2. Check SVGs in each tab file
$tabFiles = @("tab1_cia.html", "tab2_threats.html", "tab3_standards.html", "tab4_privacy.html")
foreach ($tf in $tabFiles) {
    $content = [System.IO.File]::ReadAllText("scratch\ch1\" + $tf, [System.Text.Encoding]::UTF8)
    $svgs = [regex]::Matches($content, '<svg\b', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    if ($svgs -ge 2) {
        Write-Host "PASS: $tf has $svgs SVGs (>= 2)"
    } else {
        Write-Host "FAIL: $tf has only $svgs SVGs (< 2)"
        $errors++
    }
}

if ($errors -eq 0) {
    Write-Host "`nCHAPTER 1 VISUAL AIDS AND DOM CHECKS PASSED!"
} else {
    Write-Host "`nFOUND $errors ERRORS IN CHAPTER 1!"
}
