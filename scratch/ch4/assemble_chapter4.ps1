# Pure ASCII Assembly script for Chapter 4 - 100% ASCII only
$root = (Get-Location).Path
$baseDir = Join-Path $root "scratch\ch4"
$targetFile = Join-Path $root "chapter_4.html"

$slices = @(
    "sidebar_and_head.html",
    "tab1_intro.html",
    "tab2_matrix_hru.html",
    "tab3_takegrant.html",
    "tab4_rbac.html",
    "tab5_blp.html",
    "tab6_integrity.html",
    "tab7_summary.html",
    "tab8_exercises.html"
)

$modalSlices = @(
    "slice_modal_sims_head.html",
    "slice_unit2_matrix.html",
    "slice_unit3_takegrant.html",
    "slice_unit4_rbac.html",
    "slice_unit5_blp.html",
    "slice_unit6_integrity.html",
    "slice_unit7_summary.html",
    "slice_modal_js.html"
)

$sb = New-Object System.Text.StringBuilder

foreach ($file in $slices) {
    $fullPath = Join-Path $baseDir $file
    if (-not (Test-Path $fullPath)) {
        Write-Error "Missing slice: $fullPath"
        exit 1
    }
    $text = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
    [void]$sb.AppendLine($text)
}

# Close main content containers
[void]$sb.AppendLine("        </div>")
[void]$sb.AppendLine("    </main>")

foreach ($file in $modalSlices) {
    $fullPath = Join-Path $baseDir $file
    if (-not (Test-Path $fullPath)) {
        Write-Error "Missing modal slice: $fullPath"
        exit 1
    }
    $text = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
    [void]$sb.AppendLine($text)
}

$finalContent = $sb.ToString()
[System.IO.File]::WriteAllText($targetFile, $finalContent, [System.Text.Encoding]::UTF8)

Write-Host "Assembly complete! Target file size: $($finalContent.Length) bytes."
