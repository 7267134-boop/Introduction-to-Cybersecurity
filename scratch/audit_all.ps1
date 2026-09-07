$utf8 = [System.Text.Encoding]::UTF8

function Audit-Chapter($chapNum) {
    Write-Host "`n========================================================"
    Write-Host "AUDITING CHAPTER $chapNum"
    Write-Host "========================================================"

    $promptFile = "scratch/user_prompt_$chapNum.txt"
    $htmlFile = "chapter_$chapNum.html"

    if (-not (Test-Path $promptFile) -or -not (Test-Path $htmlFile)) {
        Write-Warning "Files for Chapter $chapNum not found!"
        return
    }

    $promptLines = [System.IO.File]::ReadAllLines($promptFile, $utf8)
    $htmlContent = [System.IO.File]::ReadAllText($htmlFile, $utf8)

    $checked = 0
    $found = 0
    $missingLines = @()

    foreach ($line in $promptLines) {
        $trimmed = $line.Trim()
        # Filter out empty lines, single characters, numbers, and tags
        if ($trimmed.Length -lt 8 -or $trimmed.StartsWith("<") -or $trimmed.StartsWith("פרק ") -or $trimmed -match "^\d+[\s\.\)]*$") {
            continue
        }

        # Extract 2-4 meaningful words
        $words = $trimmed -split '\s+' | Where-Object { $_.Length -ge 3 -and $_ -notmatch '^[\d\.\-\(\)]+$' }
        if ($words.Count -lt 2) { continue }

        $sample = ($words[0..[Math]::Min(2, $words.Count - 1)]) -join " "
        $checked++

        if ($htmlContent.IndexOf($sample, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
            $found++
        } else {
            # Try searching individual key words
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
                $missingLines += $trimmed
            }
        }
    }

    $coverage = [Math]::Round(($found / [Math]::Max(1, $checked)) * 100, 1)
    Write-Host "Total key phrases tested: $checked | Found: $found | Missing: $($missingLines.Count) | Coverage: $coverage%"
    if ($missingLines.Count -gt 0) {
        Write-Host "Top Missing Candidates:" -ForegroundColor Yellow
        $missingLines[0..[Math]::Min(9, $missingLines.Count - 1)] | ForEach-Object { Write-Host "  - $_" -ForegroundColor DarkYellow }
    }
}

2..8 | ForEach-Object { Audit-Chapter $_ }
