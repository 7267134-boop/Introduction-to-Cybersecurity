# Pure ASCII Assembly script for Chapter 5 - 100% ASCII only
$root = (Get-Location).Path
$baseDir = Join-Path $root "scratch\ch5"
$targetFile = Join-Path $root "chapter_5.html"

$slices = @(
    "sidebar_and_head.html",
    "tab1_os_basics.html",
    "tab2_linux_dac.html",
    "tab3_windows_nt.html",
    "tab4_access_matrix_capabilities.html",
    "tab5_trusted_systems_hardening.html"
)

$modalSlices = @(
    "slice_modal_sims_head.html",
    "slice_unit1_questions.html",
    "slice_unit2_questions.html",
    "slice_unit3_questions.html",
    "slice_unit4_questions.html",
    "slice_unit5_questions.html",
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

Write-Host "Assembly of Chapter 5 complete! Target file size: $($finalContent.Length) bytes."
