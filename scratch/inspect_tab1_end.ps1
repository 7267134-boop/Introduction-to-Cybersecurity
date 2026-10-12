$content = [System.IO.File]::ReadAllText("scratch/ch1/tab1_cia.html", [System.Text.Encoding]::UTF8)
$idx = $content.LastIndexOf("</section>")
Write-Host "Index of </section>: $idx"
if ($idx -gt 0) {
    Write-Host "Context before </section>:"
    Write-Host $content.Substring($idx - 200, 200)
}
