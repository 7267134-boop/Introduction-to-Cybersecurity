$files = Get-ChildItem -Path (Join-Path $PSScriptRoot "..") -Recurse -Filter "*chapter_1*"

foreach ($f in $files) {
    if ($f.PSIsContainer) { continue }
    $txt = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $m = [regex]::Matches($txt, "<!DOCTYPE html", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    Write-Host "$($f.FullName) : $($m.Count) DOCTYPE tags, size: $($f.Length)"
}
