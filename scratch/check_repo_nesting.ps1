$c = [System.IO.File]::ReadAllText('chapter_6.html', [System.Text.Encoding]::UTF8)
$idxRepo = $c.IndexOf('id="questions-repo"')
$idxModal = $c.IndexOf('id="questions-modal"')
Write-Host "idxRepo: $idxRepo"
Write-Host "idxModal: $idxModal"
$between = $c.Substring($idxRepo, $idxModal - $idxRepo)
$opens = ([regex]::Matches($between, '<div[\s>]')).Count
$closes = ([regex]::Matches($between, '</div>')).Count
Write-Host "Divs opened: $opens"
Write-Host "Divs closed: $closes"
Write-Host "Difference (unclosed divs before modal): $($opens - $closes)"
