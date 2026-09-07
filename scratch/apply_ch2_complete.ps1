$utf8 = [System.Text.Encoding]::UTF8
$ch2Path = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($ch2Path, $utf8)

Write-Host "Initial length: $($content.Length)"

# 1. Classical Enrichment in tab-classical
$classicalAnchor = 'Key Distribution Problem'
$cIdx = $content.IndexOf($classicalAnchor)
if ($cIdx -lt 0) {
    Write-Error "Classical anchor not found!"
    exit 1
}

# Find </section> after classical anchor
$secClassicalEnd = $content.IndexOf("</section>", $cIdx)
if ($secClassicalEnd -lt 0) {
    Write-Error "Section close for classical not found!"
    exit 1
}

$classicalAddition = [System.IO.File]::ReadAllText("scratch/ch2_classical_enrichment.html", $utf8)
$content = $content.Substring(0, $secClassicalEnd) + "`r`n" + $classicalAddition.Trim() + "`r`n`r`n                    " + $content.Substring($secClassicalEnd)
Write-Host "Tab-classical enriched."

# 2. Auth & Asymmetric Enrichment in tab-auth
$bridgeAnchor = '<!-- NARRATIVE BRIDGE TO CHAPTER 3 -->'
$bIdx = $content.IndexOf($bridgeAnchor)
if ($bIdx -lt 0) {
    Write-Error "Bridge anchor not found!"
    exit 1
}

$authAddition = [System.IO.File]::ReadAllText("scratch/ch2_auth_enrichment.html", $utf8)
$content = $content.Substring(0, $bIdx) + $authAddition.Trim() + "`r`n`r`n                " + $content.Substring($bIdx)
Write-Host "Tab-auth enriched."

# Validation
$openDivs = ([regex]::Matches($content, '<div\b', 'IgnoreCase')).Count
$closeDivs = ([regex]::Matches($content, '</div>', 'IgnoreCase')).Count
Write-Host "DIV Validation: Open = $openDivs | Close = $closeDivs | Diff = $($openDivs - $closeDivs)"

if ($openDivs -ne $closeDivs) {
    Write-Error "Tag mismatch detected! Not saving."
    exit 1
}

[System.IO.File]::WriteAllText($ch2Path, $content, $utf8)
Write-Host "SUCCESS: chapter_2.html updated and validated!"
