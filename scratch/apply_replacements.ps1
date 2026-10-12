$jsonRaw = [System.IO.File]::ReadAllText('scratch\ch2_replacements.json', [System.Text.Encoding]::UTF8)
$pairs = ConvertFrom-Json $jsonRaw

$filePath = 'scratch\ch2\modal_and_sims.html'
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

foreach ($item in $pairs) {
    $s = $item.search
    $r = $item.replace
    if ($content.Contains($s)) {
        $content = $content.Replace($s, $r)
        Write-Output ("Replaced: " + $s.Substring(0, [Math]::Min(30, $s.Length)))
    } else {
        Write-Warning ("Not found: " + $s.Substring(0, [Math]::Min(30, $s.Length)))
    }
}

[System.IO.File]::WriteAllText($filePath, $content, (New-Object System.Text.UTF8Encoding($false)))
Write-Output "Done updating modal_and_sims.html"
