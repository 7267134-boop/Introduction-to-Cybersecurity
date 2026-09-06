$utf8 = [System.Text.Encoding]::UTF8
$ch2Path = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($ch2Path, $utf8)

$fundamentalsAdd = [System.IO.File]::ReadAllText("scratch/ch2_tab_fundamentals_addition.html", $utf8)
$classicalAdd    = [System.IO.File]::ReadAllText("scratch/ch2_tab_classical_addition.html", $utf8)
$symmetricAdd    = [System.IO.File]::ReadAllText("scratch/ch2_tab_symmetric_addition.html", $utf8)
$modesAdd        = [System.IO.File]::ReadAllText("scratch/ch2_tab_modes_addition.html", $utf8)
$asymmetricAdd   = [System.IO.File]::ReadAllText("scratch/ch2_tab_asymmetric_addition.html", $utf8)
$authAdd         = [System.IO.File]::ReadAllText("scratch/ch2_tab_auth_addition.html", $utf8)

# 1. Tab 1: Fundamentals
$a1 = "(Computational Security)"
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$ulClose1 = $content.IndexOf("</ul>", $idx1)
$pos1 = $ulClose1 + "</ul>".Length
$content = $content.Substring(0, $pos1) + "`r`n" + $fundamentalsAdd + "`r`n" + $content.Substring($pos1)

# 2. Tab 2: Classical
$a2 = '<div id="deep-sim-otp-container"'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$divClose2 = $content.IndexOf("</div>", $idx2)
$pos2 = $divClose2 + "</div>".Length
$content = $content.Substring(0, $pos2) + "`r`n" + $classicalAdd + "`r`n" + $content.Substring($pos2)

# 3. Tab 3: Symmetric
$a3 = '<i class="fas fa-rocket"></i>'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$secClose3 = $content.IndexOf("</section>", $idx3)
$content = $content.Substring(0, $secClose3) + "`r`n" + $symmetricAdd + "`r`n" + $content.Substring($secClose3)

# 4. Tab 4: Modes
$a4 = "<!-- SIMULATION: Modes of Operation -->"
$idx4 = $content.IndexOf($a4)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$secClose4 = $content.LastIndexOf("</section>", $idx4)
$content = $content.Substring(0, $secClose4) + "`r`n" + $modesAdd + "`r`n" + $content.Substring($secClose4)

# 5. Tab 5: Asymmetric
$a5 = "<!-- Tab-asymmetric footer nav -->"
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$secClose5 = $content.LastIndexOf("</section>", $idx5)
$content = $content.Substring(0, $secClose5) + "`r`n" + $asymmetricAdd + "`r`n" + $content.Substring($secClose5)

# 6. Tab 6: Auth (Replace Mermaid Block)
$mermaidOpen = '<div class="mermaid text-center w-full flex justify-center mb-8" dir="ltr">'
$mIdx = $content.IndexOf($mermaidOpen)
if ($mIdx -lt 0) { throw "Mermaid block not found" }
$mClose = $content.IndexOf('</div>', $mIdx)
$mEnd = $mClose + '</div>'.Length
$content = $content.Substring(0, $mIdx) + $authAdd + $content.Substring($mEnd)

[System.IO.File]::WriteAllText($ch2Path, $content, $utf8)
Write-Output "SUCCESS: Updated chapter_2.html across all 6 tabs with complete depth, custom visual diagrams, and replaced mermaid!"
