[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_1.html", [System.Text.Encoding]::UTF8)

function Check-Range($name, $startLine, $endLine) {
    $o = 0; $c = 0
    for ($i = $startLine - 1; $i -lt $endLine; $i++) {
        $o += ([regex]::Matches($lines[$i], '<div\b', 'IgnoreCase')).Count
        $c += ([regex]::Matches($lines[$i], '</div>', 'IgnoreCase')).Count
    }
    Write-Output "$name (Lines $startLine-$endLine): Open=$o, Close=$c, Diff=$($o - $c)"
}

Check-Range "Header & Sidebar" 1 105
Check-Range "tab-cia" 106 426
Check-Range "tab-threats" 427 717
Check-Range "tab-standards" 718 941
Check-Range "tab-privacy" 942 1037
Check-Range "Footer" 1038 1067
