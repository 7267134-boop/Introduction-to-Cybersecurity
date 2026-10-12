# Let's inspect the exact questions from the raw extracted slices and check meta words or purge items
$files = Get-ChildItem -Path "scratch/ch2" -Filter "raw_q_*.html"

foreach ($f in $files) {
    $content = Get-Content -Raw -Encoding utf8 $f.FullName
    $metaMatches = [regex]::Matches($content, '(?i)(מדריך הלמידה|מדריך למידה|במדריך|ספר הקורס|עמודים?\s*\d+|עמ''\s*\d+)')
    Write-Output "File: $($f.Name) - Meta matches: $($metaMatches.Count)"
    foreach ($m in $metaMatches) {
        Write-Output "   -> $($m.Value)"
    }
}
