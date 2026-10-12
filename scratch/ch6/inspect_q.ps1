$content = [System.IO.File]::ReadAllText('scratch/ch6/questions_repo.html', [System.Text.Encoding]::UTF8)

# Match each details block
$pattern = '(?s)<details class="group bg-white [^"]*rounded-2xl border border-emerald-200[^"]*">.*?<summary[^>]*>(.*?)</summary>.*?🎯 שאלת הרקע והדילמה:</strong>\s*(.*?)</p>'

$matches = [regex]::Matches($content, $pattern)
Write-Output "Total matches: $($matches.Count)"

$i = 1
foreach ($m in $matches) {
    $sum = $m.Groups[1].Value -replace '<[^>]+>', ' ' -replace '\s+', ' '
    $dil = $m.Groups[2].Value -replace '<[^>]+>', ' ' -replace '\s+', ' '
    [System.IO.File]::AppendAllText('scratch/ch6/q_list.txt', "--- Q$i ---`nSummary: $sum`nDilemma: $dil`n`n", [System.Text.Encoding]::UTF8)
    $i++
}
Write-Output "Done writing to scratch/ch6/q_list.txt"
