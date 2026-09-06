$utf8 = [System.Text.Encoding]::UTF8
$ch8Path = "chapter_8.html"
$content = [System.IO.File]::ReadAllText($ch8Path, $utf8)

$dosAdd       = [System.IO.File]::ReadAllText("scratch/ch8_tab_dos_addition.html", $utf8)
$idsAdd       = [System.IO.File]::ReadAllText("scratch/ch8_tab_ids_addition.html", $utf8)
$firewallAdd  = [System.IO.File]::ReadAllText("scratch/ch8_tab_firewall_addition.html", $utf8)
$ipsecAdd     = [System.IO.File]::ReadAllText("scratch/ch8_tab_ipsec_addition.html", $utf8)
$transportAdd = [System.IO.File]::ReadAllText("scratch/ch8_tab_transport_addition.html", $utf8)

# 1. Tab 1: DoS / DDoS
$a1 = '<!-- SIMULATION 8.2: Interactive DoS Simulator -->'
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$content = $content.Substring(0, $idx1) + "`r`n" + $dosAdd + "`r`n                    " + $content.Substring($idx1)

# 2. Tab 2: IDS
$a2 = '<!-- SIMULATION 8.4: Interactive IDS Topology -->'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$content = $content.Substring(0, $idx2) + "`r`n" + $idsAdd + "`r`n                    " + $content.Substring($idx2)

# 3. Tab 3: Firewall
$a3 = '<!-- SIMULATION 8.3: Interactive Firewall Rules Engine -->'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $firewallAdd + "`r`n                    " + $content.Substring($idx3)

# 4. Tab 4: IPsec
$a4 = '<!-- SIMULATION 22.5: IPsec Interactive Visualizer -->'
$idx4 = $content.IndexOf($a4)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$content = $content.Substring(0, $idx4) + "`r`n" + $ipsecAdd + "`r`n                    " + $content.Substring($idx4)

# 5. Tab 5: Transport & App (TLS / PGP)
$a5 = '<!-- SIMULATION 22.3: TLS Handshake Simulator -->'
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$content = $content.Substring(0, $idx5) + "`r`n" + $transportAdd + "`r`n                    " + $content.Substring($idx5)

[System.IO.File]::WriteAllText($ch8Path, $content, $utf8)
Write-Output "SUCCESS: Successfully updated chapter_8.html across all 5 tabs with diagrams 8.1 to 8.5!"
