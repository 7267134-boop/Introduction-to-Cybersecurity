$lines = Get-Content 'chapter_1.html' -Encoding UTF8
$tab3 = [System.IO.File]::ReadAllText('scratch/tab3_replacement.html', [System.Text.Encoding]::UTF8)
$tab4 = [System.IO.File]::ReadAllText('scratch/tab4_replacement.html', [System.Text.Encoding]::UTF8)

# Part 1: from line 1 to line 2568 (0 to 2567)
$part1 = ($lines[0..2567] -join "`r`n") + "`r`n"

# Part 2: tab3_replacement.html
# Followed by newline
# Part 3: tab4_replacement.html
# Followed by newline

# Part 4: from line 3751 to end (3750 to count-1)
$part4 = "`r`n" + ($lines[3750..($lines.Count - 1)] -join "`r`n")

$assembled = $part1 + $tab3 + "`r`n`r`n" + $tab4 + $part4
[System.IO.File]::WriteAllText('scratch/chapter_1_assembled.html', $assembled, [System.Text.Encoding]::UTF8)
Write-Host "Assembled file created successfully."
