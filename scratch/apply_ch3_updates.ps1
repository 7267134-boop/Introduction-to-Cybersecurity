$utf8 = [System.Text.Encoding]::UTF8
$ch3Path = "chapter_3.html"
$content = [System.IO.File]::ReadAllText($ch3Path, $utf8)

$mfaAdd      = [System.IO.File]::ReadAllText("scratch/ch3_tab_mfa_addition.html", $utf8)
$storageAdd  = [System.IO.File]::ReadAllText("scratch/ch3_tab_storage_addition.html", $utf8)
$attacksAdd  = [System.IO.File]::ReadAllText("scratch/ch3_tab_attacks_addition.html", $utf8)
$otpAdd      = [System.IO.File]::ReadAllText("scratch/ch3_tab_otp_addition.html", $utf8)
$needhamAdd  = [System.IO.File]::ReadAllText("scratch/ch3_tab_needham_addition.html", $utf8)
$kerberosAdd = [System.IO.File]::ReadAllText("scratch/ch3_tab_kerberos_addition.html", $utf8)

# 1. Tab 1: MFA
$a1 = '<div id="deep-sim-authfactors-container"'
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found" }
$content = $content.Substring(0, $idx1) + "`r`n" + $mfaAdd + "`r`n" + $content.Substring($idx1)

# 2. Tab 2: Storage
$a2 = '<div class="grid md:grid-cols-2 gap-8">'
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found" }
$ntlmAnchor = $content.IndexOf("NTLM (NT LAN Manager)", $idx2)
$divEnd2 = $content.IndexOf("</div>", $ntlmAnchor)
$divEnd3 = $content.IndexOf("</div>", $divEnd2 + 6)
$pos2 = $divEnd3 + 6
$content = $content.Substring(0, $pos2) + "`r`n" + $storageAdd + "`r`n" + $content.Substring($pos2)

# 3. Tab 3: Attacks
$a3 = '<div id="deep-sim-passwords-container"'
$idx3 = $content.IndexOf($a3)
if ($idx3 -lt 0) { throw "Anchor 3 not found" }
$content = $content.Substring(0, $idx3) + "`r`n" + $attacksAdd + "`r`n" + $content.Substring($idx3)

# 4. Tab 4: OTP
$a4 = 'id="tab-otp"'
$idx4 = $content.IndexOf($a4)
if ($idx4 -lt 0) { throw "Anchor 4 not found" }
$blueBox = $content.IndexOf('<div class="bg-blue-50 border-r-4 border-blue-500', $idx4)
$n2Anchor = $content.IndexOf("N-2", $blueBox)
$divEnd4 = $content.IndexOf("</div>", $n2Anchor)
$pos4 = $divEnd4 + 6
$content = $content.Substring(0, $pos4) + "`r`n" + $otpAdd + "`r`n" + $content.Substring($pos4)

# 5. Tab 5: Needham-Schroeder
$a5 = '<div id="deep-sim-needham-container"'
$idx5 = $content.IndexOf($a5)
if ($idx5 -lt 0) { throw "Anchor 5 not found" }
$divEnd5 = $content.IndexOf("</div>", $idx5)
$pos5 = $divEnd5 + 6
$content = $content.Substring(0, $pos5) + "`r`n" + $needhamAdd + "`r`n" + $content.Substring($pos5)

# 6. Tab 6: Kerberos
$a6 = '<div id="deep-sim-kerberos-container"'
$idx6 = $content.IndexOf($a6)
if ($idx6 -lt 0) { throw "Anchor 6 not found" }
$content = $content.Substring(0, $idx6) + "`r`n" + $kerberosAdd + "`r`n" + $content.Substring($idx6)

[System.IO.File]::WriteAllText($ch3Path, $content, $utf8)
Write-Output "SUCCESS: Updated chapter_3.html across all 6 tabs with comprehensive depth and custom visual diagrams!"
