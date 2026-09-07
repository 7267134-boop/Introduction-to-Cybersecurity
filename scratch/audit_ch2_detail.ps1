$utf8 = [System.Text.Encoding]::UTF8
$promptFile = "scratch/user_prompt_2.txt"
$htmlFile = "chapter_2.html"

$promptLines = [System.IO.File]::ReadAllLines($promptFile, $utf8)
$htmlContent = [System.IO.File]::ReadAllText($htmlFile, $utf8)

$checked = 0
$found = 0
$missing = @()

foreach ($line in $promptLines) {
    $trimmed = $line.Trim()
    if ($trimmed.Length -lt 8 -or $trimmed.StartsWith("<") -or $trimmed.StartsWith("פרק ") -or $trimmed -match "^\d+[\s\.\)]*$") {
        continue
    }

    $words = $trimmed -split '\s+' | Where-Object { $_.Length -ge 3 -and $_ -notmatch '^[\d\.\-\(\)]+$' }
    if ($words.Count -lt 2) { continue }

    $checked++
    $allFound = $true
    foreach ($w in $words[0..[Math]::Min(2, $words.Count - 1)]) {
        if ($htmlContent.IndexOf($w, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) {
            $allFound = $false
            break
        }
    }

    if ($allFound) {
        $found++
    } else {
        $missing += $trimmed
    }
}

Write-Host "Chapter 2: Checked: $checked | Found: $found | Missing: $($missing.Count) | Coverage: $([Math]::Round($found/$checked*100, 1))%"
Write-Host "`nMissing lines from user prompt for Chapter 2:"
foreach ($m in $missing) {
    Write-Host "  - $m"
}
