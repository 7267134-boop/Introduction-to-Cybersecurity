$utf8 = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText("chapter_2.html", $utf8)

$a3 = "<!-- CUSTOM VISUAL DIAGRAM 2.3 -->"
$sec3End = $content.IndexOf("</section>", $content.IndexOf($a3))
Write-Output "--- SEC 3 END CONTEXT ---"
Write-Output $content.Substring($sec3End - 60, 80)

$a4 = "<!-- CUSTOM VISUAL DIAGRAM 2.4 -->"
$sec4End = $content.IndexOf("</section>", $content.IndexOf($a4))
Write-Output "--- SEC 4 END CONTEXT ---"
Write-Output $content.Substring($sec4End - 60, 80)

$a5 = "<!-- CUSTOM VISUAL DIAGRAM 2.5 -->"
$sec5End = $content.IndexOf("</section>", $content.IndexOf($a5))
Write-Output "--- SEC 5 END CONTEXT ---"
Write-Output $content.Substring($sec5End - 60, 80)
