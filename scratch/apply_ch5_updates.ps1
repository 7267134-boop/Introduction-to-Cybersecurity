$utf8 = [System.Text.Encoding]::UTF8
$ch5Path = "chapter_5.html"
$content = [System.IO.File]::ReadAllText($ch5Path, $utf8)

$osAdd    = [System.IO.File]::ReadAllText("scratch/ch5_tab_os_addition.html", $utf8)
$linuxAdd = [System.IO.File]::ReadAllText("scratch/ch5_tab_linux_addition.html", $utf8)
$winAdd   = [System.IO.File]::ReadAllText("scratch/ch5_tab_windows_addition.html", $utf8)

# 1. Tab 1: OS Basics - Anchor right before the navigation buttons inside tab-os-basics
$a1 = 'onclick="showTab(''tab-linux'')"'
$idx1 = $content.IndexOf($a1)
# The first occurrence is in the sidebar; we want the second occurrence (the next button in tab 1)
$idx1 = $content.IndexOf($a1, $idx1 + 1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$lastNav = $content.LastIndexOf('<!-- Navigation Buttons -->', $idx1)
if ($lastNav -lt 0) { throw "Nav anchor 1 not found" }
$content = $content.Substring(0, $lastNav) + "`r`n" + $osAdd + "`r`n                " + $content.Substring($lastNav)

# 2. Tab 2: Linux
$a2 = '<!-- SIMULATION 5.1: Linux Permissions & Chmod Calculator -->'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$content = $content.Substring(0, $idx2) + "`r`n" + $linuxAdd + "`r`n                    " + $content.Substring($idx2)

# 3. Tab 3: Windows
$a3 = '<!-- NARRATIVE BRIDGE TO CHAPTER 6 -->'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $winAdd + "`r`n                " + $content.Substring($idx3)

[System.IO.File]::WriteAllText($ch5Path, $content, $utf8)
Write-Output "SUCCESS: Updated chapter_5.html across all tabs with diagrams 5.1, 5.2, and 5.3!"
