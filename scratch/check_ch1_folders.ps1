$paths = @(
    "c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\chapter_1.html",
    "c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\‏‏תיקיה חדשה (2)\chapter_1.html",
    "c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\‏‏5תיקיה חדשה (2)\chapter_1.html"
)

foreach ($p in $paths) {
    if (Test-Path $p) {
        $item = Get-Item $p
        Write-Host "File: $p"
        Write-Host "Size: $($item.Length) bytes, LastWriteTime: $($item.LastWriteTime)"
        
        $content = Get-Content $p -Raw
        $svgMatches = [regex]::Matches($content, '<svg').Count
        $mermaidMatches = [regex]::Matches($content, 'mermaid').Count
        $canvasMatches = [regex]::Matches($content, '<canvas').Count
        $diagramMatches = [regex]::Matches($content, 'תרשים').Count
        Write-Host "  svg: $svgMatches, mermaid: $mermaidMatches, canvas: $canvasMatches, 'תרשים': $diagramMatches"
    } else {
        Write-Host "Not found: $p"
    }
}
