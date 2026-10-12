$files = Get-ChildItem "scratch/ch8/tab*.html"
foreach ($f in $files) {
    $matches = Select-String -Path $f.FullName -Pattern "openSimModal"
    foreach ($m in $matches) {
        Write-Host "$($f.Name):$($m.LineNumber): $($m.Line.Trim())"
    }
}
