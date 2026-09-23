$p1 = [System.IO.File]::ReadAllText("scratch/ch6_part1.html", [System.Text.Encoding]::UTF8)
$p2 = [System.IO.File]::ReadAllText("scratch/ch6_part2.html", [System.Text.Encoding]::UTF8)

$combined = @"
<div id="questions-repo" class="hidden">
$p1
$p2
</div>
"@

[System.IO.File]::WriteAllText("scratch/ch6_questions.html", $combined, [System.Text.Encoding]::UTF8)
Write-Output "scratch/ch6_questions.html created."

$opens = ([regex]::Matches($combined, "<div[\s>]")).Count
$closes = ([regex]::Matches($combined, "</div>")).Count
Write-Output "DIV balance in questions repo: opens=$opens, closes=$closes, diff=$($opens - $closes)"

$dOpens = ([regex]::Matches($combined, "<details[\s>]")).Count
$dCloses = ([regex]::Matches($combined, "</details>")).Count
Write-Output "DETAILS balance in questions repo: opens=$dOpens, closes=$dCloses, diff=$($dOpens - $dCloses)"
