$filePath = "chapter_1.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Update CSS
$cssContent = [System.IO.File]::ReadAllText("scratch/modal_css_template.css", [System.Text.Encoding]::UTF8)
if ($content -notmatch "\.q-option-btn") {
    $content = $content.Replace("</style>", "$cssContent`r`n    </style>")
    Write-Output "CSS injected."
}

# 2. Update Sidebar Buttons
$oldNav = @'
                <button onclick="showTab('tab-cia')" id="btn-tab-cia" class="nav-btn active-nav"><span>🔺 1. עקרונות אבטחת מידע</span></button>
                <button onclick="showTab('tab-threats')" id="btn-tab-threats" class="nav-btn"><span>⚔️ 2. איומים ותקיפות</span></button>
                <button onclick="showTab('tab-standards')" id="btn-tab-standards" class="nav-btn"><span>📜 3. תקנים וניהול</span></button>
                <button onclick="showTab('tab-privacy')" id="btn-tab-privacy" class="nav-btn"><span>🕵️ 4. פרטיות ומערכות אינטרנט</span></button>
'@

$newNav = @'
                <div class="relative group/nav mb-1">
                    <button onclick="showTab('tab-cia')" id="btn-tab-cia" class="nav-btn active-nav"><span>🔺 1. עקרונות אבטחת מידע</span></button>
                    <button onclick="showQuestions('tab-cia', '1. עקרונות אבטחת מידע', event)" class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-blue-400/30 shadow-sm cursor-pointer" title="שאלות מנחות ותרגול">❓</button>
                </div>
                <div class="relative group/nav mb-1">
                    <button onclick="showTab('tab-threats')" id="btn-tab-threats" class="nav-btn"><span>⚔️ 2. איומים ותקיפות</span></button>
                    <button onclick="showQuestions('tab-threats', '2. איומים ותקיפות', event)" class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-blue-400/30 shadow-sm cursor-pointer" title="שאלות מנחות ותרגול">❓</button>
                </div>
                <div class="relative group/nav mb-1">
                    <button onclick="showTab('tab-standards')" id="btn-tab-standards" class="nav-btn"><span>📜 3. תקנים וניהול</span></button>
                    <button onclick="showQuestions('tab-standards', '3. תקנים וניהול', event)" class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-blue-400/30 shadow-sm cursor-pointer" title="שאלות מנחות ותרגול">❓</button>
                </div>
                <div class="relative group/nav mb-1">
                    <button onclick="showTab('tab-privacy')" id="btn-tab-privacy" class="nav-btn"><span>🕵️ 4. פרטיות ומערכות אינטרנט</span></button>
                    <button onclick="showQuestions('tab-privacy', '4. פרטיות ומערכות אינטרנט', event)" class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-blue-400/30 shadow-sm cursor-pointer" title="שאלות מנחות ותרגול">❓</button>
                </div>
'@

if ($content.Contains($oldNav)) {
    $content = $content.Replace($oldNav, $newNav)
    Write-Output "Sidebar buttons updated."
} else {
    Write-Output "WARNING: oldNav not found directly, checking normalized line breaks..."
    $oldNavLF = $oldNav.Replace("`r`n", "`n")
    $contentLF = $content.Replace("`r`n", "`n")
    if ($contentLF.Contains($oldNavLF)) {
        $content = $contentLF.Replace($oldNavLF, $newNav.Replace("`r`n", "`n"))
        Write-Output "Sidebar buttons updated via LF."
    } else {
        Write-Error "Could not find sidebar nav to replace."
        exit 1
    }
}

# 3. Inject Questions Repo & Modal before </main> or after </main>
$repoContent = [System.IO.File]::ReadAllText("scratch/ch1_questions.html", [System.Text.Encoding]::UTF8)
$modalContent = [System.IO.File]::ReadAllText("scratch/modal_template.html", [System.Text.Encoding]::UTF8)

$injection = "`r`n`r`n" + $repoContent + "`r`n`r`n" + $modalContent + "`r`n`r`n"

if ($content -notmatch 'id="questions-repo"') {
    $target = "</main>"
    $content = $content.Replace($target, "$target$injection")
    Write-Output "Repo & Modal injected."
}

# 4. Inject JS before </script> of showTab
$jsContent = [System.IO.File]::ReadAllText("scratch/modal_js_template.js", [System.Text.Encoding]::UTF8)
if ($content -notmatch 'function showQuestions\(') {
    $jsTarget = "document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });`r`n        }"
    if ($content.Contains($jsTarget)) {
        $content = $content.Replace($jsTarget, "$jsTarget`r`n`r`n$jsContent")
        Write-Output "JS functions injected."
    } else {
        $jsTargetLF = "document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });`n        }"
        if ($content.Contains($jsTargetLF)) {
            $content = $content.Replace($jsTargetLF, "$jsTargetLF`n`n$jsContent")
            Write-Output "JS functions injected via LF."
        } else {
            Write-Error "Could not find jsTarget to inject JS."
            exit 1
        }
    }
}

# Backup original and write new content
Copy-Item -Path $filePath -Destination "chapter_1.html.bak" -Force
[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Output "chapter_1.html updated successfully."
