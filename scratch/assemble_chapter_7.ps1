$ErrorActionPreference = "Stop"

Write-Host "Creating backup..."
Copy-Item -Path "chapter_7.html" -Destination "chapter_7.html.assembly_bak" -Force

$lines = Get-Content -Path "chapter_7.html" -Encoding UTF8

# Part 1: Top of file up to line 307
$part1 = $lines[0..306]

# Part 2: Scratch tabs 1 to 5
$tab1 = Get-Content -Path "scratch\ch7\tab1.html" -Raw -Encoding UTF8
$tab2 = Get-Content -Path "scratch\ch7\tab2.html" -Raw -Encoding UTF8
$tab3 = Get-Content -Path "scratch\ch7\tab3.html" -Raw -Encoding UTF8
$tab4 = Get-Content -Path "scratch\ch7\tab4.html" -Raw -Encoding UTF8
$tab5 = Get-Content -Path "scratch\ch7\tab5.html" -Raw -Encoding UTF8

$mainClosing = @"
        </div>
    </main>
"@

$questionsRepo = Get-Content -Path "scratch\ch7\questions_repo.html" -Raw -Encoding UTF8

# Part 3: Modal and scripts (line 3806 to end, 0-indexed: 3805..)
$part3 = $lines[3805..($lines.Count - 1)]

Write-Host "Assembling chapter_7.html..."
$newContent = [System.Collections.Generic.List[string]]::new()

foreach ($line in $part1) {
    $newContent.Add($line)
}

$newContent.Add($tab1)
$newContent.Add($tab2)
$newContent.Add($tab3)
$newContent.Add($tab4)
$newContent.Add($tab5)
$newContent.Add($mainClosing)
$newContent.Add($questionsRepo)

foreach ($line in $part3) {
    $newContent.Add($line)
}

$finalText = $newContent -join "`r`n"
[System.IO.File]::WriteAllText("$pwd\chapter_7.html", $finalText, [System.Text.Encoding]::UTF8)

Write-Host "Done assembly! Total lines: $(($newContent).Count)"
