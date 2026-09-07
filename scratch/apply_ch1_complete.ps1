$utf8 = [System.Text.Encoding]::UTF8
$ch1Path = "chapter_1.html"
$content = [System.IO.File]::ReadAllText($ch1Path, $utf8)

Write-Host "Initial length: $($content.Length)"

# 1. Tab 1: CIA Replacement
$tab1StartAnchor = '<div class="grid grid-cols-1 gap-8 mt-8">'
$tab1EndAnchor = '                    </section>'
$tab1StartIndex = $content.IndexOf($tab1StartAnchor)
if ($tab1StartIndex -lt 0) {
    Write-Error "Tab 1 start anchor not found!"
    exit 1
}
$tab1EndIndex = $content.IndexOf($tab1EndAnchor, $tab1StartIndex)
if ($tab1EndIndex -lt 0) {
    Write-Error "Tab 1 end anchor not found!"
    exit 1
}

$tab1Addition = [System.IO.File]::ReadAllText("scratch/ch1_tab1_cia.html", $utf8)
$content = $content.Substring(0, $tab1StartIndex) + $tab1Addition.Trim() + "`r`n" + $content.Substring($tab1EndIndex)
Write-Host "Tab 1 replaced successfully."

# 2. Tab 2: Dangers & Defenses Insertion before Tab 2 footer
$tab2FooterAnchor = '<button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2" onclick="showTab(''tab-cia'')">'
$tab2FooterIndex = $content.IndexOf($tab2FooterAnchor)
if ($tab2FooterIndex -lt 0) {
    Write-Error "Tab 2 footer anchor not found!"
    exit 1
}

# Find <div style="clear: both; width: 100%; height: 1px;"></div> before this button
$clearDivAnchor = '<div style="clear: both; width: 100%; height: 1px;"></div>'
$tab2ClearIndex = $content.LastIndexOf($clearDivAnchor, $tab2FooterIndex)
if ($tab2ClearIndex -lt 0) {
    Write-Error "Tab 2 clear div anchor not found!"
    exit 1
}

$tab2Addition = [System.IO.File]::ReadAllText("scratch/ch1_tab2_dangers.html", $utf8)
$content = $content.Substring(0, $tab2ClearIndex) + $tab2Addition.Trim() + "`r`n`r`n                " + $content.Substring($tab2ClearIndex)
Write-Host "Tab 2 inserted successfully."

# 3. Tab 3: Management Replacement
$tab3StartAnchor = '<!-- SECTION: PHYSICAL SECURITY, MANAGEMENT & SIEM -->'
$tab3StartIndex = $content.IndexOf($tab3StartAnchor)
if ($tab3StartIndex -lt 0) {
    Write-Error "Tab 3 start anchor not found!"
    exit 1
}

$tab3FooterAnchor = '<button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2" onclick="showTab(''tab-threats'')">'
$tab3FooterIndex = $content.IndexOf($tab3FooterAnchor, $tab3StartIndex)
if ($tab3FooterIndex -lt 0) {
    Write-Error "Tab 3 footer anchor not found!"
    exit 1
}

# Find </section> before Tab 3 footer
$tab3SectionEnd = $content.LastIndexOf("</section>", $tab3FooterIndex)
if ($tab3SectionEnd -lt 0 -or $tab3SectionEnd -le $tab3StartIndex) {
    Write-Error "Tab 3 section end not found!"
    exit 1
}

$tab3Addition = [System.IO.File]::ReadAllText("scratch/ch1_tab3_management.html", $utf8)
$content = $content.Substring(0, $tab3StartIndex) + $tab3Addition.Trim() + "`r`n`r`n" + $content.Substring($tab3SectionEnd)
Write-Host "Tab 3 replaced successfully."

# 4. Tab 4: Privacy Replacement
$tab4StartAnchor = '<section id="tab-privacy"'
$tab4StartIndex = $content.IndexOf($tab4StartAnchor)
if ($tab4StartIndex -lt 0) {
    Write-Error "Tab 4 start anchor not found!"
    exit 1
}

$tab4PStart = $content.IndexOf('<p class="text-xl text-slate-800 font-medium leading-relaxed">', $tab4StartIndex)
if ($tab4PStart -lt 0) {
    Write-Error "Tab 4 intro paragraph not found!"
    exit 1
}

$torSimAnchor = '<!-- SIMULATION: Tor Onion Routing -->'
$torSimIndex = $content.IndexOf($torSimAnchor, $tab4PStart)
if ($torSimIndex -lt 0) {
    Write-Error "Tor simulation anchor not found!"
    exit 1
}

$tab4Addition = [System.IO.File]::ReadAllText("scratch/ch1_tab4_privacy.html", $utf8)
$content = $content.Substring(0, $tab4PStart) + $tab4Addition.Trim() + "`r`n`r`n                        " + $content.Substring($torSimIndex)
Write-Host "Tab 4 replaced successfully."

# Validation
$openDivs = ([regex]::Matches($content, '<div\b', 'IgnoreCase')).Count
$closeDivs = ([regex]::Matches($content, '</div>', 'IgnoreCase')).Count
Write-Host "DIV Validation: Open = $openDivs | Close = $closeDivs | Diff = $($openDivs - $closeDivs)"

if ($openDivs -ne $closeDivs) {
    Write-Error "Tag mismatch detected! Not saving."
    exit 1
}

[System.IO.File]::WriteAllText($ch1Path, $content, $utf8)
Write-Host "SUCCESS: chapter_1.html successfully updated and validated!"
