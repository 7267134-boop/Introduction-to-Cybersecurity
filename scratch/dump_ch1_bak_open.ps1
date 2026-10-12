$bak = [System.IO.File]::ReadAllText('chapter_1.html.bak', [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($bak, '<details class="group[^>]*>\s*<summary[^>]*>\s*<span>(.*?)</span>', [System.Text.RegularExpressions.RegexOptions]::Singleline)

Write-Host "Total Open Questions in chapter_1.html.bak:" $matches.Count
foreach ($m in $matches) {
    Write-Host "--------------------------------"
    Write-Host $m.Groups[1].Value.Trim()
}
