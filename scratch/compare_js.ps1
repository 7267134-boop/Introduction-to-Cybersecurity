# Compare showQuestions function and questions-modal between chapter_1 and chapter_6
$c1 = [System.IO.File]::ReadAllText("chapter_1.html")
$c6 = [System.IO.File]::ReadAllText("chapter_6.html")

# Get showQuestions implementation
$fnRegex = [regex]'function showQuestions[\s\S]*?(?=</script>)'
Write-Host "--- Chapter 1 JS Functions ---"
if ($c1 -match 'function showQuestions[\s\S]*?(?=</script>)') {
    Write-Host $matches[0]
}

Write-Host "`n--- Chapter 6 JS Functions ---"
if ($c6 -match 'function showQuestions[\s\S]*?(?=</script>)') {
    Write-Host $matches[0]
}
