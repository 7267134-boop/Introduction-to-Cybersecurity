$files = Get-ChildItem -Path "scratch" -Recurse -Filter "*.html"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    if ($c.Contains("deep-sim-needham") -or $c.Contains("sim-needham") -or $c.Contains("sim_3_3_needham")) {
        Write-Output "Found in: $($f.FullName)"
    }
}
$jsFiles = Get-ChildItem -Path "scratch" -Recurse -Filter "*.js"
foreach ($f in $jsFiles) {
    Write-Output "JS File: $($f.FullName)"
}
