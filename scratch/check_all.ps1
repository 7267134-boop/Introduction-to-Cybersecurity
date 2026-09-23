1..8 | ForEach-Object {
    $f = "chapter_$_.html"
    powershell -ExecutionPolicy Bypass -File "scratch\check_balance.ps1" -filePath $f
}
