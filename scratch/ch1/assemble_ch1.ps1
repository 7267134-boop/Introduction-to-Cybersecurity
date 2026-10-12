$head = [System.IO.File]::ReadAllText("scratch\ch1\slice_head.html", [System.Text.Encoding]::UTF8)
$tab1 = [System.IO.File]::ReadAllText("scratch\ch1\tab1_cia.html", [System.Text.Encoding]::UTF8)
$tab2 = [System.IO.File]::ReadAllText("scratch\ch1\tab2_threats.html", [System.Text.Encoding]::UTF8)
$tab3 = [System.IO.File]::ReadAllText("scratch\ch1\tab3_standards.html", [System.Text.Encoding]::UTF8)
$tab4 = [System.IO.File]::ReadAllText("scratch\ch1\tab4_privacy.html", [System.Text.Encoding]::UTF8)
$tail = [System.IO.File]::ReadAllText("scratch\ch1\slice_tail.html", [System.Text.Encoding]::UTF8)

$combined = $head + $tab1 + $tab2 + $tab3 + $tab4 + $tail
[System.IO.File]::WriteAllText("chapter_1.html", $combined, [System.Text.Encoding]::UTF8)
Write-Host "Reassembled chapter_1.html ($($combined.Length) chars)"
