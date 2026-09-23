$content = [System.IO.File]::ReadAllText("chapter_6.html", [System.Text.Encoding]::UTF8)
$lines = $content -split "`r?`n"

Write-Host "Total lines: $($lines.Length)"

# Find calls to showQuestions
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "showQuestions") {
        Write-Host "showQuestions at line $($i+1): $($lines[$i].Trim())"
    }
    if ($lines[$i] -match "id=[\`"']questions-") {
        Write-Host "Question repo at line $($i+1): $($lines[$i].Trim())"
    }
}
