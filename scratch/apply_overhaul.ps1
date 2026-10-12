$srcHtmlPath = Join-Path $PSScriptRoot "..\chapter_1.html"
$bakHtmlPath = Join-Path $PSScriptRoot "..\chapter_1.html.pedagogy_bak"
$replacementsPath = Join-Path $PSScriptRoot "replacements.txt"

# 1. Backup original
Copy-Item $srcHtmlPath $bakHtmlPath -Force
Write-Host "Backed up chapter_1.html to chapter_1.html.pedagogy_bak"

$html = [System.IO.File]::ReadAllText($srcHtmlPath, [System.Text.Encoding]::UTF8)

# 2. Apply text replacements
$repRaw = [System.IO.File]::ReadAllText($replacementsPath, [System.Text.Encoding]::UTF8)
$pairs = $repRaw -split "---SPLIT---"

Write-Host "Applying $( $pairs.Length ) replacements..."
$repCount = 0
foreach ($p in $pairs) {
    if ([string]::IsNullOrWhiteSpace($p)) { continue }
    $parts = $p -split "---WITH---"
    if ($parts.Length -eq 2) {
        $findStr = $parts[0].Trim()
        $replStr = $parts[1].Trim()
        if ($html.Contains($findStr)) {
            $html = $html.Replace($findStr, $replStr)
            $repCount++
        } else {
            Write-Warning "Could not find target string: $($findStr.Substring(0, [Math]::Min(50, $findStr.Length)))..."
        }
    }
}
Write-Host "Applied $repCount replacements successfully."

# 3. Load Snippets
$tab1K = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab1_kerckhoffs.html"), [System.Text.Encoding]::UTF8)
$tab2M = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab2_mental_model.html"), [System.Text.Encoding]::UTF8)
$tab2O = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab2_offboarding_sentence.html"), [System.Text.Encoding]::UTF8)
$tab3M = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab3_mental_model.html"), [System.Text.Encoding]::UTF8)
$tab3R = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab3_generic_risk_table.html"), [System.Text.Encoding]::UTF8)
$tab4M = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "snippets\tab4_mental_model.html"), [System.Text.Encoding]::UTF8)

# 4. Insert Tab 1 Kerckhoffs
$anchor1 = "<!-- CONFLICT 4"
# Let's find end of content-wrapper in Tab 1
$posEcom = $html.IndexOf("E-Commerce Dilemma")
if ($posEcom -gt 0) {
    $posWrapperClose = $html.IndexOf("</div>`r`n                `r`n                <div style=`"clear: both; width: 100%; height: 1px;`"></div>", $posEcom)
    if ($posWrapperClose -lt 0) {
        $posWrapperClose = $html.IndexOf("</div>`n                `n                <div style=`"clear: both; width: 100%; height: 1px;`"></div>", $posEcom)
    }
    if ($posWrapperClose -lt 0) {
        # Fallback search
        $posWrapperClose = $html.IndexOf("<div style=`"clear: both; width: 100%; height: 1px;`"></div>", $posEcom)
    }

    if ($posWrapperClose -gt 0) {
        Write-Host "Inserting Tab 1 Kerckhoffs at position $posWrapperClose"
        $html = $html.Substring(0, $posWrapperClose) + "`r`n`r`n" + $tab1K + "`r`n`r`n" + $html.Substring($posWrapperClose)
    } else {
        Write-Error "Could not find anchor for Tab 1 Kerckhoffs"
    }
} else {
    Write-Error "Could not find E-Commerce Dilemma"
}

# 5. Insert Tab 2 Mental Model
$anchorTab2 = "id=`"tab-threats`""
$posTab2 = $html.IndexOf($anchorTab2)
if ($posTab2 -gt 0) {
    $targetSec = "<section class=`"space-y-10 text-lg text-slate-700 leading-relaxed`">"
    $posSec2 = $html.IndexOf($targetSec, $posTab2)
    if ($posSec2 -gt 0) {
        $insertPos2 = $posSec2 + $targetSec.Length
        Write-Host "Inserting Tab 2 Mental Model at position $insertPos2"
        $html = $html.Substring(0, $insertPos2) + "`r`n`r`n" + $tab2M + "`r`n`r`n" + $html.Substring($insertPos2)
    } else {
        Write-Error "Could not find section in Tab 2"
    }
}

# 6. Insert Tab 2 Offboarding Sentence
$targetMethod2 = "Abuse of Authority / Insider Threat"
$posMeth2 = $html.IndexOf($targetMethod2)
if ($posMeth2 -gt 0) {
    $targetSpan = "<span class=`"text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded`">"
    $posSpan = $html.IndexOf($targetSpan, $posMeth2)
    if ($posSpan -gt 0) {
        Write-Host "Inserting Tab 2 Offboarding Sentence at position $posSpan"
        $html = $html.Substring(0, $posSpan) + "`r`n" + $tab2O + "`r`n" + $html.Substring($posSpan)
    } else {
        Write-Error "Could not find prevention span in Method 2"
    }
}

# 7. Insert Tab 3 Mental Model
$anchorTab3 = "id=`"tab-defense`""
$posTab3 = $html.IndexOf($anchorTab3)
if ($posTab3 -gt 0) {
    $targetSec = "<section class=`"space-y-10 text-lg text-slate-700 leading-relaxed`">"
    $posSec3 = $html.IndexOf($targetSec, $posTab3)
    if ($posSec3 -gt 0) {
        $insertPos3 = $posSec3 + $targetSec.Length
        Write-Host "Inserting Tab 3 Mental Model at position $insertPos3"
        $html = $html.Substring(0, $insertPos3) + "`r`n`r`n" + $tab3M + "`r`n`r`n" + $html.Substring($insertPos3)
    } else {
        Write-Error "Could not find section in Tab 3"
    }
}

# 8. Insert Tab 3 Generic Risk Table
$anchorRiskTbl = "<!-- TABLE 1.1 -->"
$posRiskTbl = $html.IndexOf($anchorRiskTbl)
if ($posRiskTbl -gt 0) {
    Write-Host "Inserting Tab 3 Generic Risk Table at position $posRiskTbl"
    $html = $html.Substring(0, $posRiskTbl) + $tab3R + "`r`n`r`n" + $html.Substring($posRiskTbl)
} else {
    Write-Error "Could not find TABLE 1.1 anchor"
}

# 9. Insert Tab 4 Mental Model
$anchorTab4 = "id=`"tab-privacy`""
$posTab4 = $html.IndexOf($anchorTab4)
if ($posTab4 -gt 0) {
    $targetSec = "<section class=`"space-y-10 text-lg text-slate-700 leading-relaxed`">"
    $posSec4 = $html.IndexOf($targetSec, $posTab4)
    if ($posSec4 -gt 0) {
        $insertPos4 = $posSec4 + $targetSec.Length
        Write-Host "Inserting Tab 4 Mental Model at position $insertPos4"
        $html = $html.Substring(0, $insertPos4) + "`r`n`r`n" + $tab4M + "`r`n`r`n" + $html.Substring($insertPos4)
    } else {
        Write-Error "Could not find section in Tab 4"
    }
}

# 10. Write output
[System.IO.File]::WriteAllText($srcHtmlPath, $html, [System.Text.Encoding]::UTF8)
Write-Host "Successfully written updated chapter_1.html! Total length: $( $html.Length ) chars."
