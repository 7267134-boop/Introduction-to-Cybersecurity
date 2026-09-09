$patterns = @('קרכ', 'קרק', 'Kerck', 'ספר', 'עמוד', 'עמ''')
foreach ($p in $patterns) {
    Write-Host "=== Pattern: $p ==="
    $res = Select-String -Path 'chapter_2.html' -Pattern $p
    foreach ($r in $res | Select-Object -First 10) {
        Write-Host "$($r.LineNumber): $($r.Line.Trim())"
    }
}
