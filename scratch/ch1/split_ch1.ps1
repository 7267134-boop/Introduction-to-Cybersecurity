$c = [System.IO.File]::ReadAllText((Join-Path (Get-Location) "chapter_1.html"), [System.Text.Encoding]::UTF8)

# Find positions of sections
$m1 = [regex]::Match($c, '<section[^>]*id="tab-cia"')
$m2 = [regex]::Match($c, '<section[^>]*id="tab-threats"')
$m3 = [regex]::Match($c, '<section[^>]*id="tab-standards"')
$m4 = [regex]::Match($c, '<section[^>]*id="tab-privacy"')

# Find end of tab 4
$endTab4 = $c.IndexOf("</section>", $m4.Index) + "</section>".Length

$head = $c.Substring(0, $m1.Index)
$tab1 = $c.Substring($m1.Index, $m2.Index - $m1.Index)
$tab2 = $c.Substring($m2.Index, $m3.Index - $m2.Index)
$tab3 = $c.Substring($m3.Index, $m4.Index - $m3.Index)
$tab4 = $c.Substring($m4.Index, $endTab4 - $m4.Index)
$tail = $c.Substring($endTab4)

[System.IO.File]::WriteAllText("scratch\ch1\slice_head.html", $head, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText("scratch\ch1\tab1_cia.html", $tab1, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText("scratch\ch1\tab2_threats.html", $tab2, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText("scratch\ch1\tab3_standards.html", $tab3, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText("scratch\ch1\tab4_privacy.html", $tab4, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText("scratch\ch1\slice_tail.html", $tail, [System.Text.Encoding]::UTF8)

Write-Host "Split finished successfully!"
Write-Host "Head: $($head.Length) | Tab1: $($tab1.Length) | Tab2: $($tab2.Length) | Tab3: $($tab3.Length) | Tab4: $($tab4.Length) | Tail: $($tail.Length)"
