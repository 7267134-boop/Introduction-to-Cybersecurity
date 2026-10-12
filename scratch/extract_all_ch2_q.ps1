$backup = Get-Content -Raw -Encoding utf8 "chapter_2_backup.html"

$tabNames = @('fundamentals', 'classical', 'symmetric', 'modes', 'asymmetric', 'auth')

for ($i = 0; $i -lt $tabNames.Length; $i++) {
    $curTab = "questions-tab-" + $tabNames[$i]
    $nextPattern = if ($i -lt $tabNames.Length - 1) {
        "(?s)<div id=""$curTab"">(.*?)</div>\s*(?:<!-- SUB-CHAPTER|<div id=""questions-tab-)"
    } else {
        "(?s)<div id=""$curTab"">(.*?)</div>\s*</div>\s*<!-- END CENTRAL"
    }

    if ($backup -match $nextPattern) {
        $content = $matches[1]
        $outPath = "scratch/ch2/raw_q_$($tabNames[$i]).html"
        [System.IO.File]::WriteAllText($outPath, $content, [System.Text.Encoding]::UTF8)
        Write-Output "Wrote $outPath (Length: $($content.Length))"
    } else {
        Write-Output "Failed to match $curTab"
    }
}
