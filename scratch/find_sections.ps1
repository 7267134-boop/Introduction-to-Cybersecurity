$html = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($html, '<section\b[^>]*id="([^"]+)"')
foreach ($m in $matches) {
    Write-Host "Found section: id='$($m.Groups[1].Value)' at index $($m.Index)"
}
