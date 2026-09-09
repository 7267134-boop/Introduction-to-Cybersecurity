$term = (-join [char[]]@(0x05E1, 0x05E4, 0x05E8, 0x20, 0x05D4, 0x05DC, 0x05D9, 0x05DE, 0x05D5, 0x05D3))
$path = "chapter_1.html"
$lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)
$results = [System.Collections.ArrayList]::new()
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i].Contains($term)) {
        [void]$results.Add(($i + 1).ToString() + " : " + $lines[$i].Trim())
    }
}
[System.IO.File]::WriteAllLines("scratch\book_results.txt", $results, [System.Text.Encoding]::UTF8)
[System.Console]::WriteLine("Found matches: " + $results.Count)
