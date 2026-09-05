[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", [System.Text.Encoding]::UTF8)

function Check-Range($name, $startLine, $endLine) {
    $o = 0; $c = 0
    for ($i = $startLine - 1; $i -lt $endLine; $i++) {
        $o += ([regex]::Matches($lines[$i], '<div\b', 'IgnoreCase')).Count
        $c += ([regex]::Matches($lines[$i], '</div>', 'IgnoreCase')).Count
    }
    Write-Output "$name (Lines $startLine-$endLine): Open=$o, Close=$c, Diff=$($o - $c)"
}

Check-Range "Sidebar" 1 254
Check-Range "tab-fundamentals" 255 314
Check-Range "tab-classical" 316 359
Check-Range "tab-symmetric" 361 747
Check-Range "tab-modes" 749 897
Check-Range "tab-asymmetric" 899 1192
Check-Range "tab-auth" 1193 1750
Check-Range "Footer" 1751 1794
