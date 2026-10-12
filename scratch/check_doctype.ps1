$files = Get-ChildItem -Path (Join-Path $PSScriptRoot "..") -Filter "*.html"

foreach ($f in $files) {
    $txt = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $matches = [regex]::Matches($txt, "<!DOCTYPE html", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    Write-Host "$($f.Name) : $($matches.Count) DOCTYPE tags, size: $($f.Length) bytes, lines: $(( $txt -split "`n" ).Length)"
}
