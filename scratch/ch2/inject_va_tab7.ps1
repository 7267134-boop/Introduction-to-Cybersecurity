$tab7Path = "scratch\ch2\tab7_exercises.html"
$va7aPath = "scratch\ch2\va2_7a.html"
$va7bPath = "scratch\ch2\va2_7b.html"

$tab7 = [System.IO.File]::ReadAllText($tab7Path, [System.Text.Encoding]::UTF8)
$va7a = [System.IO.File]::ReadAllText($va7aPath, [System.Text.Encoding]::UTF8)
$va7b = [System.IO.File]::ReadAllText($va7bPath, [System.Text.Encoding]::UTF8)

# Insert VA2.7a before PART A
$target1 = "<!-- PART A: TEXTBOOK EXERCISES (QUESTIONS 1-6) -->"
if ($tab7.Contains($target1)) {
    $tab7 = $tab7.Replace($target1, ($va7a + "`r`n`r`n        " + $target1))
    Write-Host "Inserted VA2.7a before Part A"
} else {
    Write-Host "ERROR: Part A target not found!"
}

# Insert VA2.7b before PART B
$target2 = "<!-- PART B: COMPREHENSIVE STUDY GUIDE QUESTIONS (QUESTIONS 7-12) WITH DETAILED ACCORDIONS -->"
if ($tab7.Contains($target2)) {
    $tab7 = $tab7.Replace($target2, ($va7b + "`r`n`r`n        " + $target2))
    Write-Host "Inserted VA2.7b before Part B"
} else {
    Write-Host "ERROR: Part B target not found!"
}

[System.IO.File]::WriteAllText($tab7Path, $tab7, [System.Text.Encoding]::UTF8)
Write-Host "Updated tab7_exercises.html successfully!"
