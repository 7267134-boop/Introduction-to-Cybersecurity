$target = [System.IO.File]::ReadAllText('scratch\ocsp_target.txt', [System.Text.Encoding]::UTF8)
$replacement = [System.IO.File]::ReadAllText('scratch\ocsp_replacement.txt', [System.Text.Encoding]::UTF8)

$path = 'chapter_2.html'
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

# Normalize line breaks for matching
$targetNorm = $target -replace "`r`n", "`n"
$contentNorm = $content -replace "`r`n", "`n"
$replacementNorm = $replacement -replace "`r`n", "`n"

if ($contentNorm.Contains($targetNorm)) {
    $contentNorm = $contentNorm.Replace($targetNorm, $replacementNorm)
    [System.IO.File]::WriteAllText($path, ($contentNorm -replace "`n", "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
    Write-Output "Successfully replaced OCSP with CRL in chapter_2.html"
} else {
    Write-Error "Target block not found in chapter_2.html"
}
