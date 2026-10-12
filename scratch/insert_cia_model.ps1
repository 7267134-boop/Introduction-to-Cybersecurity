$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$boxPath = Join-Path $PSScriptRoot "snippets\tab1_cia_mental_model.html"

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$box = [System.IO.File]::ReadAllText($boxPath, [System.Text.Encoding]::UTF8)

$anchor = "<!-- GRAPHICAL CIA TRIAD TRIANGLE COMPONENT -->"
$pos = $html.IndexOf($anchor)
if ($pos -gt 0) {
    Write-Host "Inserting CIA Mental Model at position $pos"
    $html = $html.Substring(0, $pos) + $box + "`r`n`r`n                        " + $html.Substring($pos)
    [System.IO.File]::WriteAllText($htmlPath, $html, [System.Text.Encoding]::UTF8)
    Write-Host "Successfully inserted CIA Mental Model in Tab 1!"
} else {
    Write-Error "Could not find CIA Triad anchor"
}
