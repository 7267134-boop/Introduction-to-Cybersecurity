$utf8 = [System.Text.Encoding]::UTF8
$ch2Path = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($ch2Path, $utf8)

Write-Host "Initial chapter_2.html length: $($content.Length)"

# 1. Tab 1: Fundamentals
$a1 = "<!-- EXPANDED CONTENT: FUNDAMENTALS, ATTACK MODELS, SHANNON & SECURITY TYPES -->"
$idx1 = $content.IndexOf($a1)
if ($idx1 -lt 0) { throw "Anchor 1 not found!" }
$tab1Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab1_fundamentals_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $idx1) + $tab1Enrich + "`r`n`r`n                        " + $content.Substring($idx1)
Write-Host "Tab 1 enriched."

# 2. Tab 2: Classical
$a2 = "<!-- SNIPPET 1: SCYTALE & TRANSPOSITION SPECIFIC DETAILS (TAB-CLASSICAL) -->"
$idx2 = $content.IndexOf($a2)
if ($idx2 -lt 0) { throw "Anchor 2 not found!" }
$tab2Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab2_classical_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $idx2) + $tab2Enrich + "`r`n`r`n" + $content.Substring($idx2)
Write-Host "Tab 2 enriched."

# 3. Tab 3: Symmetric
$a3 = "<!-- CUSTOM VISUAL DIAGRAM 2.3 -->"
$diag3Idx = $content.IndexOf($a3)
if ($diag3Idx -lt 0) { throw "Anchor 3 not found!" }
$sec3End = $content.IndexOf("</section>", $diag3Idx)
if ($sec3End -lt 0) { throw "Section 3 end not found!" }
$tab3Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab3_symmetric_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $sec3End) + "`r`n" + $tab3Enrich + "`r`n`r`n" + $content.Substring($sec3End)
Write-Host "Tab 3 enriched."

# 4. Tab 4: Modes
$a4 = "<!-- CUSTOM VISUAL DIAGRAM 2.4 -->"
$diag4Idx = $content.IndexOf($a4)
if ($diag4Idx -lt 0) { throw "Anchor 4 not found!" }
$sec4End = $content.IndexOf("</section>", $diag4Idx)
if ($sec4End -lt 0) { throw "Section 4 end not found!" }
$tab4Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab4_modes_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $sec4End) + "`r`n" + $tab4Enrich + "`r`n`r`n" + $content.Substring($sec4End)
Write-Host "Tab 4 enriched."

# 5. Tab 5: Asymmetric
$a5 = "<!-- CUSTOM VISUAL DIAGRAM 2.5 -->"
$diag5Idx = $content.IndexOf($a5)
if ($diag5Idx -lt 0) { throw "Anchor 5 not found!" }
$sec5End = $content.IndexOf("</section>", $diag5Idx)
if ($sec5End -lt 0) { throw "Section 5 end not found!" }
$tab5Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab5_asymmetric_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $sec5End) + "`r`n" + $tab5Enrich + "`r`n`r`n" + $content.Substring($sec5End)
Write-Host "Tab 5 enriched."

# 6. Tab 6: Auth (Replacing old partial block with complete auth block)
$a6_start = "<!-- CHAPTER 2 TAB-AUTH & ASYMMETRIC DEEP ENRICHMENT -->"
$a6_end = "<!-- NARRATIVE BRIDGE TO CHAPTER 3 -->"
$idx6_start = $content.IndexOf($a6_start)
$idx6_end = $content.IndexOf($a6_end)
if ($idx6_start -lt 0 -or $idx6_end -lt 0) { throw "Anchor 6 start or end not found!" }
$tab6Enrich = [System.IO.File]::ReadAllText("scratch/ch2_tab6_auth_enrich.html", $utf8).Trim()
$content = $content.Substring(0, $idx6_start) + $tab6Enrich + "`r`n`r`n                " + $content.Substring($idx6_end)
Write-Host "Tab 6 updated with comprehensive auth block."

# --- STRICT VALIDATION ---
$openDivs = ([regex]::Matches($content, '<div\b', 'IgnoreCase')).Count
$closeDivs = ([regex]::Matches($content, '</div>', 'IgnoreCase')).Count
Write-Host "Overall DIV balance: Open = $openDivs | Close = $closeDivs | Diff = $($openDivs - $closeDivs)"

if ($openDivs -ne $closeDivs) {
    throw "TAG MISMATCH DETECTED! Open: $openDivs, Close: $closeDivs. Aborting save."
}

# Check each tab section
$tabs = @('tab-fundamentals', 'tab-classical', 'tab-symmetric', 'tab-modes', 'tab-asymmetric', 'tab-auth')
foreach ($t in $tabs) {
    $start = $content.IndexOf('id="' + $t + '"')
    if ($start -lt 0) { throw "Tab $t not found!" }
    $end = $content.IndexOf('</section>', $start)
    # find end of section for tab
    if ($t -eq 'tab-auth') {
        $end = $content.LastIndexOf('</section>', $content.IndexOf('</main>'))
    }
    Write-Host "Tab $t found OK."
}

# Save backup and updated file
[System.IO.File]::WriteAllText("chapter_2_backup_before_all_enrich.html", [System.IO.File]::ReadAllText($ch2Path, $utf8), $utf8)
[System.IO.File]::WriteAllText($ch2Path, $content, $utf8)
Write-Host "SUCCESS: chapter_2.html enriched and saved successfully! Final length: $($content.Length)"
