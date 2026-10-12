$content = [System.IO.File]::ReadAllText("scratch/ch8/questions_repo.html", [System.Text.Encoding]::UTF8)
$pos = $content.IndexOf('id="questions-tab-ids"')
$nextPos = $content.IndexOf('id="questions-tab-firewall"')
if ($pos -ge 0 -and $nextPos -gt $pos) {
    $sub = $content.Substring($pos, $nextPos - $pos)
    $lines = $sub -split "`r?`n"
    $lines | Select-String -Pattern "שאלה|MCQ" | ForEach-Object { Write-Host $_.Line }
}
