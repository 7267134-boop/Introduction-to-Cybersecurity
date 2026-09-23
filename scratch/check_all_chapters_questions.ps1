Get-ChildItem chapter_*.html | ForEach-Object {
    $c = [System.IO.File]::ReadAllText($_.FullName)
    $sq = ([regex]::Matches($c, "showQuestions")).Count
    $qm = ([regex]::Matches($c, "questions-modal")).Count
    $ho = ([regex]::Matches($c, "handleOptionClick")).Count
    $mcq = ([regex]::Matches($c, "mcq-questions-list")).Count
    $openq = ([regex]::Matches($c, "open-questions-list")).Count
    Write-Host "$($_.Name): showQuestions=$sq, modal=$qm, handleOptionClick=$ho, mcqList=$mcq, openList=$openq"
}
