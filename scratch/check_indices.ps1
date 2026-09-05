[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$filePath = "chapter_2.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# 1. Update tab-symmetric next button: onclick="showTab('tab-modes')" / הבא: מצבי פעולה של צופני גוש
$oldSymBtn = '<button class="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2" onclick="showTab(''tab-asymmetric'')">
                        <span>הבא: מפתח ציבורי</span>'

$newSymBtn = '<button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-md flex items-center gap-2" onclick="showTab(''tab-modes'')">
                        <span>הבא: מצבי פעולה של צופני גוש</span>'

# Also normalize prev button in tab-symmetric
$oldSymPrev = 'class="px-6 py-2 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2" onclick="showTab(''tab-classical'')"'
$newSymPrev = 'class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2" onclick="showTab(''tab-classical'')"'

Write-Output "Replacing in tab-symmetric..."

# Let's extract the exact blocks for:
# - tab-modes
# - tab-auth-1
# - tab-asymmetric
# - tab-auth-2

# Let's find index of <section id="tab-modes"
$idxModes = $content.IndexOf('<section id="tab-modes"')
$idxAuth1 = $content.IndexOf('<section id="tab-auth-1"')
$idxAsym = $content.IndexOf('<section id="tab-asymmetric"')
$idxAuth2 = $content.IndexOf('<section id="tab-auth-2"')
$idxScript = $content.IndexOf('<script>', $idxAuth2)

Write-Output ("idxModes: " + $idxModes)
Write-Output ("idxAuth1: " + $idxAuth1)
Write-Output ("idxAsym: " + $idxAsym)
Write-Output ("idxAuth2: " + $idxAuth2)
Write-Output ("idxScript: " + $idxScript)
