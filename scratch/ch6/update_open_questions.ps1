$ErrorActionPreference = "Stop"

$repoPath = "scratch/ch6/questions_repo.html"
$content = [System.IO.File]::ReadAllText($repoPath, [System.Text.Encoding]::UTF8)

# The pattern for an open question details:
# Group 1: Everything up to <span class="w-7 h-7 ...>num</span>\s*<span>
# Group 2: The number (e.g. 1.1)
# Group 3: Old title
# Group 4: Middle content up to <strong class="text-emerald-950 block mb-1">...</strong>\s*
# Group 5: The dilemma text
# Group 6: The rest of the details closing
# But regex replacement can be done with MatchEvaluator!

$pattern = '(?s)(<span class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-black">([0-9\.]+)</span>\s*<span>)(.*?)(</span>\s*</span>\s*<span class="text-slate-400 group-open:rotate-180 transition-transform text-xs">&#9660;</span>\s*</summary>.*?<div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">\s*<strong class="text-emerald-950 block mb-1">[^<]+</strong>\s*)(.*?)(</div>)'

$count = 0
$evaluator = [System.Text.RegularExpressions.MatchEvaluator]{
    param($m)
    $script:count++
    $prefix = $m.Groups[1].Value
    $num = $m.Groups[2].Value
    $oldTitle = $m.Groups[3].Value
    $mid = $m.Groups[4].Value
    $dilemma = $m.Groups[5].Value.Trim()
    $suffix = $m.Groups[6].Value

    # Replace oldTitle with dilemma!
    return $prefix + $dilemma + $mid + $dilemma + $suffix
}

$newContent = [regex]::Replace($content, $pattern, $evaluator)

Write-Output "Total replaced: $count"

if ($count -eq 21) {
    [System.IO.File]::WriteAllText($repoPath, $newContent, [System.Text.Encoding]::UTF8)
    Write-Output "Successfully updated all 21 open question titles in $repoPath!"
} else {
    Write-Error "Expected 21 replacements, but got $count"
}
