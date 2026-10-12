$c2 = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

$patterns = @(
    "מדריך הלמידה",
    "מדריך",
    "ספר הקורס",
    "בספר",
    "ספר הלימוד",
    "עמודים",
    "עמוד ",
    "עמ'"
)

foreach ($p in $patterns) {
    $matches = [regex]::Matches($c2, $p, "IgnoreCase")
    Write-Host "Pattern '$p': $($matches.Count) matches"
}

# Print lines with line numbers for "מדריך", "ספר הקורס", "בספר", "עמוד"
$lines = $c2 -split "`r?`n"
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match "מדריך הלמידה|ספר הקורס|בספר|ספר הלימוד|עמודים| עמ'") {
        Write-Host "Line $($i+1): $line"
    }
}
