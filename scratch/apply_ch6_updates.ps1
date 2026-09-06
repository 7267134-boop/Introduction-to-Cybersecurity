$utf8 = [System.Text.Encoding]::UTF8
$ch6Path = "chapter_6.html"
$content = [System.IO.File]::ReadAllText($ch6Path, $utf8)

$bofAdd  = [System.IO.File]::ReadAllText("scratch/ch6_tab_bof_addition.html", $utf8)
$ropAdd  = [System.IO.File]::ReadAllText("scratch/ch6_tab_rop_addition.html", $utf8)
$cmdAdd  = [System.IO.File]::ReadAllText("scratch/ch6_tab_cmd_addition.html", $utf8)
$sqliAdd = [System.IO.File]::ReadAllText("scratch/ch6_tab_sqli_addition.html", $utf8)
$xssAdd  = [System.IO.File]::ReadAllText("scratch/ch6_tab_xss_addition.html", $utf8)

# 1. Tab 1: BOF
$a1 = '<!-- SIMULATION 5.3: Interactive Stack Buffer Overflow -->'
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$content = $content.Substring(0, $idx1) + "`r`n" + $bofAdd + "`r`n                    " + $content.Substring($idx1)

# 2. Tab 2: ROP
$a2 = '<!-- SIMULATION 6.1: Interactive ROP Chain -->'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$content = $content.Substring(0, $idx2) + "`r`n" + $ropAdd + "`r`n                    " + $content.Substring($idx2)

# 3. Tab 3: Command Injection
$a3 = '<!-- SIMULATION 6.2: Command Injection Interactive Shell -->'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $cmdAdd + "`r`n                    " + $content.Substring($idx3)

# 4. Tab 4: SQL Injection
$a4 = '<!-- SIMULATION 6.3: Interactive SQLi Lab -->'
$idx4 = $content.IndexOf($a4)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$content = $content.Substring(0, $idx4) + "`r`n" + $sqliAdd + "`r`n                    " + $content.Substring($idx4)

# 5. Tab 5: XSS
$a5 = '<!-- SIMULATION 6.4: Interactive XSS Playground -->'
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$content = $content.Substring(0, $idx5) + "`r`n" + $xssAdd + "`r`n                    " + $content.Substring($idx5)

[System.IO.File]::WriteAllText($ch6Path, $content, $utf8)
Write-Output "SUCCESS: Successfully updated chapter_6.html across all 5 tabs with diagrams 6.1 to 6.5!"
