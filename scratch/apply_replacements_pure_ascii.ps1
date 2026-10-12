$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$c = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

$q111_new = [System.IO.File]::ReadAllText((Join-Path $curr "scratch\q111_replacement.html"), [System.Text.Encoding]::UTF8)
$mcq1_new = [System.IO.File]::ReadAllText((Join-Path $curr "scratch\mcq1_replacement.html"), [System.Text.Encoding]::UTF8)
$slow_new = [System.IO.File]::ReadAllText((Join-Path $curr "scratch\slowloris_replacement.html"), [System.Text.Encoding]::UTF8)

# Replace Q 1.1.1 using regex match on details with FIPS 199
$m1 = [regex]::Match($c, '(?s)<details[^>]*>\s*<summary[^>]*>\s*<span>[^<]*FIPS 199.*?<\/details>')
if ($m1.Success) {
    $c = $c.Remove($m1.Index, $m1.Length).Insert($m1.Index, $q111_new.Trim())
    Write-Host "Replaced Q 1.1.1 successfully."
} else {
    Write-Host "Warning: Q 1.1.1 regex did not match."
}

# Replace MCQ 1 using regex match on FIPS
$m2 = [regex]::Match($c, '(?s)<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">\s*<div class="mb-3 font-semibold">.*?FIPS 199.*?<\/details>\s*<\/div>')
if ($m2.Success) {
    $c = $c.Remove($m2.Index, $m2.Length).Insert($m2.Index, $mcq1_new.Trim())
    Write-Host "Replaced MCQ 1 successfully."
} else {
    Write-Host "Warning: MCQ 1 regex did not match."
}

# Replace Slowloris MCQ
$m3 = [regex]::Match($c, '(?s)<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">\s*<div class="mb-3 font-semibold">.*?Slowloris.*?<\/details>\s*<\/div>')
if ($m3.Success) {
    $c = $c.Remove($m3.Index, $m3.Length).Insert($m3.Index, $slow_new.Trim())
    Write-Host "Replaced Slowloris MCQ successfully."
} else {
    Write-Host "Warning: Slowloris MCQ regex did not match."
}

# Replace STRIDE mentions
$c = [regex]::Replace($c, 'STRIDE\s*(?:של מיקרוסופט)?', '')
$c = [regex]::Replace($c, 'Elevation of Privilege', 'Theft of Resources')

[System.IO.File]::WriteAllText($f, $c, [System.Text.Encoding]::UTF8)
Write-Host "Saved chapter_1.html."
