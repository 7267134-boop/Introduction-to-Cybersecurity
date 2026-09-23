1..8 | ForEach-Object {
    $name = "chapter_$_.html"
    $lines = (git show "066a3f0:$name" | Measure-Object -Line).Lines
    Write-Host "$name has $lines lines in git commit 066a3f0"
}
