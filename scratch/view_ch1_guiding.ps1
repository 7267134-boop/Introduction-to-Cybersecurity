$content = [System.IO.File]::ReadAllText("chapter_1.html", [System.Text.Encoding]::UTF8)
$matches = [regex]::Matches($content, '<!-- GUIDING PRINCIPLE & MENTAL MODEL FOR [^>]+ -->[\s\S]*?</div>\s*</div>')
foreach ($m in $matches) {
    Write-Output $m.Value
    Write-Output "`n==============================================`n"
}
