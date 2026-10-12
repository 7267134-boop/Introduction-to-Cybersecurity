# Pure ASCII script to assemble chapter_6.html
$ErrorActionPreference = "Stop"

$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$outPath = Join-Path $workspaceRoot "chapter_6.html"

$slices = @(
    "$PSScriptRoot\sidebar_and_head.html",
    "$PSScriptRoot\tab1_bof.html",
    "$PSScriptRoot\tab2_rop.html",
    "$PSScriptRoot\tab3_cmd.html",
    "$PSScriptRoot\tab4_sqli.html",
    "$PSScriptRoot\tab5_xss.html",
    "$PSScriptRoot\tab6_secure_code.html",
    "$PSScriptRoot\tab7_anti_debug.html"
)

$sb = [System.Text.StringBuilder]::new()

foreach ($s in $slices) {
    if (-not (Test-Path $s)) {
        throw "Slice missing: $s"
    }
    $c = [System.IO.File]::ReadAllText($s, [System.Text.Encoding]::UTF8)
    [void]$sb.AppendLine($c)
}

# Close main-content wrapper
[void]$sb.AppendLine("        </div>")
[void]$sb.AppendLine("    </main>")

# Append questions repository
$repoPath = "$PSScriptRoot\questions_repo.html"
if (-not (Test-Path $repoPath)) {
    throw "Questions repo missing: $repoPath"
}
[void]$sb.AppendLine([System.IO.File]::ReadAllText($repoPath, [System.Text.Encoding]::UTF8))

# Append modal simulation stores and modals
$modalSimsPath = "$PSScriptRoot\slice_modal_sims_head.html"
if (-not (Test-Path $modalSimsPath)) {
    throw "Modal sims slice missing: $modalSimsPath"
}
[void]$sb.AppendLine([System.IO.File]::ReadAllText($modalSimsPath, [System.Text.Encoding]::UTF8))

# Append modal scripts
$modalJsPath = "$PSScriptRoot\slice_modal_js.html"
if (-not (Test-Path $modalJsPath)) {
    throw "Modal JS slice missing: $modalJsPath"
}
[void]$sb.AppendLine([System.IO.File]::ReadAllText($modalJsPath, [System.Text.Encoding]::UTF8))

# Close body and html if not already closed
[void]$sb.AppendLine("</body>")
[void]$sb.AppendLine("</html>")

[System.IO.File]::WriteAllText($outPath, $sb.ToString(), [System.Text.Encoding]::UTF8)
Write-Output "Successfully assembled chapter_6.html!"
Write-Output "File size: $((Get-Item $outPath).Length) bytes"
