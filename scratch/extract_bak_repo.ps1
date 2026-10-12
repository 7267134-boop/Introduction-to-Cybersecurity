$bak = [System.IO.File]::ReadAllText('chapter_1.html.bak', [System.Text.Encoding]::UTF8)
$startTag = '<div id="questions-repo"'
$idx = $bak.IndexOf($startTag)
Write-Host "Index of questions-repo in bak:" $idx

if ($idx -ge 0) {
    # Find closing tag of questions-repo
    # It ends before the questions modal or scripts
    $modalTag = '<div id="questions-modal"'
    $idxModal = $bak.IndexOf($modalTag, $idx)
    Write-Host "Index of questions-modal in bak:" $idxModal
    
    $repoHtml = $bak.Substring($idx, $idxModal - $idx)
    [System.IO.File]::WriteAllText('scratch/bak_questions_repo.html', $repoHtml, [System.Text.Encoding]::UTF8)
    Write-Host "Wrote scratch/bak_questions_repo.html! Length:" $repoHtml.Length
}
