$content = [System.IO.File]::ReadAllText('scratch/ch6/questions_repo.html', [System.Text.Encoding]::UTF8)

# Match without Hebrew strings in regex!
# Target:
# <span class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-black">([0-9\.]+)</span>\s*<span>(.*?)</span>
# followed by:
# <div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">\s*<strong class="text-emerald-950 block mb-1">[^<]+</strong>\s*(.*?)\s*</div>

$pattern = '(?s)<span class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-black">([0-9\.]+)</span>\s*<span>(.*?)</span>.*?<div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">\s*<strong class="text-emerald-950 block mb-1">[^<]+</strong>\s*(.*?)\s*</div>'

$matches = [regex]::Matches($content, $pattern)
Write-Output "Matches found: $($matches.Count)"

$outLines = @()
for ($i=0; $i -lt $matches.Count; $i++) {
    $num = $matches[$i].Groups[1].Value.Trim()
    $oldTitle = $matches[$i].Groups[2].Value.Trim()
    $dilemma = $matches[$i].Groups[3].Value.Trim()
    $outLines += "[$num]`nOLD: $oldTitle`nNEW: $dilemma`n"
}
[System.IO.File]::WriteAllLines('scratch/ch6/open_questions_extracted.txt', $outLines, [System.Text.Encoding]::UTF8)
Write-Output "Written to scratch/ch6/open_questions_extracted.txt"
