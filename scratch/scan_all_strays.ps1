1..8 | ForEach-Object {
    $f = "chapter_$_.html"
    $lines = [System.IO.File]::ReadAllLines($f, [System.Text.Encoding]::UTF8)
    for ($i = 0; $i -lt $lines.Length; $i++) {
        $l = $lines[$i]
        # Ignore legitimate head scripts and bottom scripts
        if ($l -match '<script(?![^>]*src=)' -and $l -notmatch 'tailwind.config' -and $l -notmatch 'window.MathJax' -and $l -notmatch 'function toggleSidebar') {
            if ($i -lt ($lines.Length - 150)) {
                Write-Host "$f line $($i+1): $l"
            }
        }
        if ($l -match '<img(?![^>]*src="assets/)' -and $l -match 'onerror') {
            Write-Host "$f line $($i+1) (onerror): $l"
        }
    }
}
