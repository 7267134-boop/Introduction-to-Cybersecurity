$content = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)

$forbidden = @(
    "Slowloris",
    "BCP 38",
    "uRPF",
    "קמינסקי",
    "Kaminsky",
    "DNSSEC",
    "KRACK",
    "NAT-T",
    "DMZ",
    "אזור מפורז",
    "זהות אחידה",
    "בספר",
    "במדריך הלמידה",
    "עמ'"
)

Write-Host "--- SCANNING chapter_8.html FOR FORBIDDEN / BLOAT STRINGS ---"
$foundCount = 0
foreach ($term in $forbidden) {
    $matches = [regex]::Matches($content, [regex]::Escape($term), "IgnoreCase")
    if ($matches.Count -gt 0) {
        Write-Host "FOUND FORBIDDEN TERM '$term': $($matches.Count) occurrences!"
        $foundCount += $matches.Count
    } else {
        Write-Host "CLEAN: '$term' not found."
    }
}

if ($foundCount -eq 0) {
    Write-Host "=== 100% CLEAN OF ALL FORBIDDEN STRINGS! ZERO BLOAT! ==="
} else {
    Write-Host "=== WARNING: $foundCount FORBIDDEN STRINGS REMAIN! ==="
}
