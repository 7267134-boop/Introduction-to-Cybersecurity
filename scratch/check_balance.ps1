$baseDir = (Get-Item $PSScriptRoot).FullName
$files = Get-ChildItem "$baseDir\ch8\*.html"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $o = [regex]::Matches($c, '<div(\s|>)').Count
    $cl = [regex]::Matches($c, '</div>').Count
    $delta = $o - $cl
    if ($delta -ne 0) {
        Write-Host "FILE: $($f.Name) | Open: $o | Close: $cl | Delta: $delta"
    }
}
