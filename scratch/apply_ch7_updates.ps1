$utf8 = [System.Text.Encoding]::UTF8
$ch7Path = "chapter_7.html"
$content = [System.IO.File]::ReadAllText($ch7Path, $utf8)

$malwareAdd   = [System.IO.File]::ReadAllText("scratch/ch7_tab_malware_addition.html", $utf8)
$evasionAdd   = [System.IO.File]::ReadAllText("scratch/ch7_tab_evasion_addition.html", $utf8)
$wormsAdd     = [System.IO.File]::ReadAllText("scratch/ch7_tab_worms_addition.html", $utf8)
$defenseAdd   = [System.IO.File]::ReadAllText("scratch/ch7_tab_defense_addition.html", $utf8)
$antivirusAdd = [System.IO.File]::ReadAllText("scratch/ch7_tab_antivirus_addition.html", $utf8)

# 1. Tab 1: Malware Intro & Viruses
$a1 = '<!-- SIMULATION 7.1: Malware Types & Virus Execution -->'
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$content = $content.Substring(0, $idx1) + "`r`n" + $malwareAdd + "`r`n                    " + $content.Substring($idx1)

# 2. Tab 2: Evasion
$a2 = 'onclick="showTab(''tab-worms'')"'
$idx2 = $content.IndexOf($a2)
$idx2 = $content.IndexOf($a2, $idx2 + 1)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$lastNav2 = $content.LastIndexOf('<!-- Navigation Buttons -->', $idx2)
if ($lastNav2 -lt 0) { throw "Nav 2 anchor not found" }
$content = $content.Substring(0, $lastNav2) + "`r`n" + $evasionAdd + "`r`n                " + $content.Substring($lastNav2)

# 3. Tab 3: Worms
$a3 = '<!-- SIMULATION 7.3: Morris Worm Interactive Graph -->'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $wormsAdd + "`r`n                    " + $content.Substring($idx3)

# 4. Tab 4: Defense
$a4 = 'onclick="showTab(''tab-antivirus'')"'
$idx4 = $content.IndexOf($a4)
$idx4 = $content.IndexOf($a4, $idx4 + 1)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$lastNav4 = $content.LastIndexOf('<!-- Navigation Buttons -->', $idx4)
if ($lastNav4 -lt 0) { throw "Nav 4 anchor not found" }
$content = $content.Substring(0, $lastNav4) + "`r`n" + $defenseAdd + "`r`n                " + $content.Substring($lastNav4)

# 5. Tab 5: Antivirus
$a5 = '<!-- SIMULATION 7.2: Interactive Antivirus Engine -->'
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$content = $content.Substring(0, $idx5) + "`r`n" + $antivirusAdd + "`r`n                    " + $content.Substring($idx5)

[System.IO.File]::WriteAllText($ch7Path, $content, $utf8)
Write-Output "SUCCESS: Successfully updated chapter_7.html across all 5 tabs with diagrams 7.1 to 7.5!"
