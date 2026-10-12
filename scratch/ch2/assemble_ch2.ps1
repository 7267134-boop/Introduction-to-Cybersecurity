$baseDir = "."
$ch2Dir = Join-Path $baseDir "scratch\ch2"

$files = @(
    "sidebar_and_head.html",
    "tab1_fundamentals.html",
    "tab2_classical.html",
    "tab3_symmetric.html",
    "tab4_modes.html",
    "tab5_asymmetric.html",
    "tab6_auth.html",
    "tab7_exercises.html"
)

$sb = New-Object System.Text.StringBuilder

foreach ($f in $files) {
    $filePath = Join-Path $ch2Dir $f
    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    [void]$sb.AppendLine($content)
}

# Close container div and main tag
[void]$sb.AppendLine("        </div>")
[void]$sb.AppendLine("    </main>")

# Append modal and scripts
$modalPath = Join-Path $ch2Dir "modal_and_sims.html"
$modalContent = [System.IO.File]::ReadAllText($modalPath, [System.Text.Encoding]::UTF8)
[void]$sb.AppendLine($modalContent)

$finalHtml = $sb.ToString()
$outPath = Join-Path $baseDir "chapter_2.html"
[System.IO.File]::WriteAllText($outPath, $finalHtml, [System.Text.Encoding]::UTF8)

Write-Host "Successfully assembled chapter_2.html! Total length: " $finalHtml.Length
