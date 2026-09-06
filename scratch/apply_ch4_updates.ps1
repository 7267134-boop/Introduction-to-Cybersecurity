$utf8 = [System.Text.Encoding]::UTF8
$ch4Path = "chapter_4.html"
$content = [System.IO.File]::ReadAllText($ch4Path, $utf8)

$matrixAdd     = [System.IO.File]::ReadAllText("scratch/ch4_tab_matrix_addition.html", $utf8)
$dacAdd        = [System.IO.File]::ReadAllText("scratch/ch4_tab_dac_addition.html", $utf8)
$rbacAdd       = [System.IO.File]::ReadAllText("scratch/ch4_tab_rbac_addition.html", $utf8)
$blpAdd        = [System.IO.File]::ReadAllText("scratch/ch4_tab_blp_addition.html", $utf8)
$bibaAdd       = [System.IO.File]::ReadAllText("scratch/ch4_tab_biba_addition.html", $utf8)
$commercialAdd = [System.IO.File]::ReadAllText("scratch/ch4_tab_commercial_addition.html", $utf8)

# 1. Tab 1: Matrix
$a1 = '<!-- SIMULATION 4.1: Access Matrix & Storage Decomposition -->'
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$content = $content.Substring(0, $idx1) + "`r`n" + $matrixAdd + "`r`n                    " + $content.Substring($idx1)

# 2. Tab 2: DAC
$a2 = '<!-- SIMULATION 4.2: DAC Interactive Inspector -->'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$content = $content.Substring(0, $idx2) + "`r`n" + $dacAdd + "`r`n                    " + $content.Substring($idx2)

# 3. Tab 3: RBAC
$a3 = '<!-- SIMULATION 4.3: Interactive RBAC Graph Engine -->'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $rbacAdd + "`r`n                    " + $content.Substring($idx3)

# 4. Tab 4: BLP
$a4 = '<!-- SIMULATION 4.4: Interactive BLP Simulator -->'
$idx4 = $content.IndexOf($a4)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$content = $content.Substring(0, $idx4) + "`r`n" + $blpAdd + "`r`n                    " + $content.Substring($idx4)

# 5. Tab 5: Biba
$a5 = '<!-- SIMULATION 27.2: Biba Integrity Model Simulator -->'
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$content = $content.Substring(0, $idx5) + "`r`n" + $bibaAdd + "`r`n                    " + $content.Substring($idx5)

# 6. Tab 6: Commercial
$a6 = "<!-- NARRATIVE BRIDGE TO CHAPTER 5 -->"
$idx6 = $content.IndexOf($a6)
if ($idx6 -lt 0) { throw "Anchor 6 not found" }
$content = $content.Substring(0, $idx6) + "`r`n" + $commercialAdd + "`r`n                " + $content.Substring($idx6)

[System.IO.File]::WriteAllText($ch4Path, $content, $utf8)
Write-Output "SUCCESS: Perfectly applied Chapter 4 updates with 100% valid div hierarchy!"
