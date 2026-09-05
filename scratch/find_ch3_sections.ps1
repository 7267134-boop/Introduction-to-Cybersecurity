[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_3.html", [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match '<section\s+id=') {
        Write-Output ("Line {0}: {1}" -f ($i + 1), $lines[$i].Trim())
    }
}
