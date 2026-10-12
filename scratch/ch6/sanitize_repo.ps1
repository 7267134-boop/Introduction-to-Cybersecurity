$repoPath = "$PSScriptRoot\questions_repo.html"
$txt = [System.IO.File]::ReadAllText($repoPath, [System.Text.Encoding]::UTF8)

# Replace <script> and </script> with entities in question text
$txt = $txt.Replace('<script>', '&lt;script&gt;').Replace('</script>', '&lt;/script&gt;')

[System.IO.File]::WriteAllText($repoPath, $txt, [System.Text.Encoding]::UTF8)
Write-Output "Successfully sanitized script tags in questions_repo.html"
