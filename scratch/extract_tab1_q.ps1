$backup = Get-Content -Raw -Encoding utf8 "chapter_2_backup.html"

if ($backup -match '(?s)<div id="questions-tab-fundamentals">(.*?)</div>\s*<!-- SUB-CHAPTER 2.2') {
    $tab1 = $matches[1]
    [System.IO.File]::WriteAllText("scratch/ch2/raw_q_tab1.html", $tab1, [System.Text.Encoding]::UTF8)
    Write-Output "Wrote raw_q_tab1.html, length: $($tab1.Length)"
}
