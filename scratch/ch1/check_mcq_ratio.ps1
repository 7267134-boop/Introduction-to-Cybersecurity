$c = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)
$mcqs = [regex]::Matches($c, 'checkAnswer\(').Count
Write-Host "MCQ count: $mcqs"
