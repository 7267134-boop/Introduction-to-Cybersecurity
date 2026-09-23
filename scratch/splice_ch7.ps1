$filePath = "chapter_7.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Inject CSS before </style>
$cssContent = [System.IO.File]::ReadAllText("scratch/modal_css_template.css", [System.Text.Encoding]::UTF8)
if ($content -notmatch "\.q-option-btn") {
    $content = $content.Replace("</style>", "$cssContent`r`n    </style>")
    Write-Output "CSS injected."
} else {
    Write-Output "CSS already present."
}

# 2. Update Nav Buttons using Regex
$pattern = '(?s)<button onclick="showTab\(''(tab-[^'']+)''\)" id="btn-([^"]+)" class="nav-btn([^"]*)">\s*<span>(.*?)</span>\s*</button>'
$evaluator = [System.Text.RegularExpressions.MatchEvaluator]{
    param($m)
    $tabId = $m.Groups[1].Value
    $btnId = $m.Groups[2].Value
    $activeClass = $m.Groups[3].Value
    $title = $m.Groups[4].Value
    return @"
                <div class="relative group/nav mb-1">
                    <button onclick="showTab('$tabId')" id="btn-$btnId" class="nav-btn$activeClass"><span>$title</span></button>
                    <button onclick="showQuestions('$tabId', '$title', event)" class="q-btn-hint absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-blue-400/30 shadow-sm cursor-pointer" title="שאלות מנחות ותרגול">❓</button>
                </div>
"@
}
$content = [regex]::Replace($content, $pattern, $evaluator)
Write-Output "Nav buttons updated via regex."

# 3. Inject Repo & Modal after </main>
$repoContent = [System.IO.File]::ReadAllText("scratch/ch7_questions.html", [System.Text.Encoding]::UTF8)
$modalContent = [System.IO.File]::ReadAllText("scratch/modal_template.html", [System.Text.Encoding]::UTF8)
$injection = "`r`n`r`n" + $repoContent + "`r`n`r`n" + $modalContent + "`r`n`r`n"

if ($content -notmatch 'id="questions-repo"') {
    $target = "</main>"
    $content = $content.Replace($target, "$target$injection")
    Write-Output "Questions Repo & Modal injected."
} else {
    Write-Output "Questions Repo already present."
}

# 4. Inject JS functions inside the inline <script> tag before </script>
$jsContent = [System.IO.File]::ReadAllText("scratch/modal_js_template.js", [System.Text.Encoding]::UTF8)
if ($content -notmatch 'function showQuestions\(') {
    $targetInlineScript = "showTab(hash);`r`n            }`r`n        });"
    if ($content.Contains($targetInlineScript)) {
        $content = $content.Replace($targetInlineScript, "$targetInlineScript`r`n`r`n$jsContent")
        Write-Output "JS functions injected inside inline script tag."
    } else {
        $targetInlineScriptLF = "showTab(hash);`n            }`n        });"
        if ($content.Contains($targetInlineScriptLF)) {
            $content = $content.Replace($targetInlineScriptLF, "$targetInlineScriptLF`n`n$jsContent")
            Write-Output "JS functions injected via LF."
        } else {
            Write-Error "Could not find target inline script block."
            exit 1
        }
    }
}

# Write back with UTF8
[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Output "chapter_7.html updated successfully."

# 5. Validation
$finalContent = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
$divOpens = ([regex]::Matches($finalContent, "<div[\s>]")).Count
$divCloses = ([regex]::Matches($finalContent, "</div>")).Count
Write-Output "Final DIVs in chapter_7.html: opens=$divOpens, closes=$divCloses, diff=$($divOpens - $divCloses)"

$secOpens = ([regex]::Matches($finalContent, "<section[\s>]")).Count
$secCloses = ([regex]::Matches($finalContent, "</section>")).Count
Write-Output "Final SECTIONs in chapter_7.html: opens=$secOpens, closes=$secCloses, diff=$($secOpens - $secCloses)"
