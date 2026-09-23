$results = @()
1..8 | ForEach-Object {
    $file = "chapter_$_.html"
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
    $divO = ([regex]::Matches($c, "<div[\s>]")).Count
    $divC = ([regex]::Matches($c, "</div>")).Count
    $secO = ([regex]::Matches($c, "<section[\s>]")).Count
    $secC = ([regex]::Matches($c, "</section>")).Count
    $hasRepo = $c.Contains('id="questions-repo"')
    $hasModal = $c.Contains('id="questions-modal"')
    $qBtnCount = ([regex]::Matches($c, "q-btn-hint")).Count
    $hasShowQ = $c.Contains("function showQuestions(")
    
    $results += [PSCustomObject]@{
        File = $file
        DivDiff = $divO - $divC
        SecDiff = $secO - $secC
        Repo = $hasRepo
        Modal = $hasModal
        ShowQ = $hasShowQ
        QButtons = $qBtnCount
        SizeKB = [math]::Round($c.Length / 1024, 1)
    }
}
$results | Format-Table -AutoSize
