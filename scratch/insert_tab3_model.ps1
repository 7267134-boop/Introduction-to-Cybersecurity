$htmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$tab3MPath = Join-Path $PSScriptRoot "snippets\tab3_mental_model.html"

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)
$tab3M = [System.IO.File]::ReadAllText($tab3MPath, [System.Text.Encoding]::UTF8)

$anchorTab3 = "id=`"tab-standards`""
$posTab3 = $html.IndexOf($anchorTab3)
if ($posTab3 -gt 0) {
    $targetSec = "<section class=`"space-y-10 text-lg text-slate-700 leading-relaxed`">"
    $posSec3 = $html.IndexOf($targetSec, $posTab3)
    if ($posSec3 -gt 0) {
        $insertPos3 = $posSec3 + $targetSec.Length
        Write-Host "Inserting Tab 3 Mental Model at position $insertPos3"
        $html = $html.Substring(0, $insertPos3) + "`r`n`r`n" + $tab3M + "`r`n`r`n" + $html.Substring($insertPos3)
        [System.IO.File]::WriteAllText($htmlPath, $html, [System.Text.Encoding]::UTF8)
        Write-Host "Successfully inserted Tab 3 Mental Model!"
    } else {
        Write-Error "Could not find section tag in tab-standards"
    }
} else {
    Write-Error "Could not find tab-standards"
}
