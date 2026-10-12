# Pure ASCII PowerShell script to adjust question slice numbering and split REPO 2

$qPart1Path = "scratch\ch3\questions_part1.html"
$qChallengePath = "scratch\ch3\questions_challenge.html"
$qPart2Path = "scratch\ch3\questions_part2.html"
$qPart3Path = "scratch\ch3\questions_part3.html"

# 1. Split questions_part1.html into questions_part1.html (REPO 1) and questions_challenge.html (REPO 3)
$q1Content = [System.IO.File]::ReadAllText($qPart1Path, [System.Text.Encoding]::UTF8)
$splitMarker = "<!-- REPO 2: questions-tab-challenge-response"
$splitIdx = $q1Content.IndexOf($splitMarker)

if ($splitIdx -gt 0) {
    $repo1Part = $q1Content.Substring(0, $splitIdx).TrimEnd()
    $repo2Part = $q1Content.Substring($splitIdx)

    # In repo2Part, replace 3.2. with 3.3.
    $repo2PartUpdated = $repo2Part -replace "3\.2\.", "3.3."
    $repo2PartUpdated = $repo2PartUpdated -replace "3\.2 ", "3.3 "

    [System.IO.File]::WriteAllText($qPart1Path, $repo1Part + "`r`n", [System.Text.Encoding]::UTF8)
    [System.IO.File]::WriteAllText($qChallengePath, $repo2PartUpdated, [System.Text.Encoding]::UTF8)
    Write-Host "Split questions_part1 and created questions_challenge.html successfully."
} else {
    Write-Host "Split marker not found in questions_part1.html"
}

# 2. Update questions_part2.html: 3.3 -> 3.4 and 3.4 -> 3.5
# We replace 3.4 first to a temp token, then 3.3 to 3.4, then temp to 3.5
$q2Content = [System.IO.File]::ReadAllText($qPart2Path, [System.Text.Encoding]::UTF8)
$q2Content = $q2Content -replace "3\.4\.", "TEMP_TOKEN_35."
$q2Content = $q2Content -replace "3\.4 ", "TEMP_TOKEN_35 "
$q2Content = $q2Content -replace "3\.3\.", "3.4."
$q2Content = $q2Content -replace "3\.3 ", "3.4 "
$q2Content = $q2Content -replace "TEMP_TOKEN_35\.", "3.5."
$q2Content = $q2Content -replace "TEMP_TOKEN_35 ", "3.5 "
[System.IO.File]::WriteAllText($qPart2Path, $q2Content, [System.Text.Encoding]::UTF8)
Write-Host "Updated questions_part2.html numbering to 3.4 and 3.5."

# 3. Update questions_part3.html: 3.5 -> 3.6 and 3.6 -> 3.7
$q3Content = [System.IO.File]::ReadAllText($qPart3Path, [System.Text.Encoding]::UTF8)
$q3Content = $q3Content -replace "3\.6\.", "TEMP_TOKEN_37."
$q3Content = $q3Content -replace "3\.6 ", "TEMP_TOKEN_37 "
$q3Content = $q3Content -replace "3\.5\.", "3.6."
$q3Content = $q3Content -replace "3\.5 ", "3.6 "
$q3Content = $q3Content -replace "TEMP_TOKEN_37\.", "3.7."
$q3Content = $q3Content -replace "TEMP_TOKEN_37 ", "3.7 "
[System.IO.File]::WriteAllText($qPart3Path, $q3Content, [System.Text.Encoding]::UTF8)
Write-Host "Updated questions_part3.html numbering to 3.6 and 3.7."
