$path = "chapter_1.html"
$lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)
for ($idx = 0; $idx -lt $lines.Length; $idx++) {
    $line = $lines[$idx]
    if ($line.Contains("ספר הלימוד") -or $line.Contains("ספר לימוד")) {
        $num = $idx + 1
        [System.Console]::WriteLine("$num : $($line.Trim())")
    }
}
