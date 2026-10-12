# Pure ASCII PowerShell script to assemble chapter_3.html from scratch slices

$baseDir = "scratch\ch3"
$targetFile = "chapter_3.html"

$slices = @(
    "sidebar_and_head.html",
    "tab1_passwords.html",
    "tab2_protocols.html",
    "tab2_challenge_response.html",
    "tab3_additional_methods.html",
    "tab4_threats_mfa.html",
    "tab5_entropy_information.html",
    "tab6_exercises.html",
    "questions_part1.html",
    "questions_protocols.html",
    "questions_challenge.html",
    "questions_part2.html",
    "questions_part3.html",
    "modal_and_sims.html"
)

$sb = New-Object System.Text.StringBuilder

foreach ($slice in $slices) {
    $slicePath = Join-Path $baseDir $slice
    if (Test-Path $slicePath) {
        $content = [System.IO.File]::ReadAllText($slicePath, [System.Text.Encoding]::UTF8)
        [void]$sb.AppendLine($content)
        Write-Host "Appended: $slice ($($content.Length) chars)"
    } else {
        Write-Error "Slice missing: $slicePath"
        exit 1
    }
}

[System.IO.File]::WriteAllText($targetFile, $sb.ToString(), [System.Text.Encoding]::UTF8)
$fileInfo = Get-Item $targetFile
Write-Host "SUCCESS: Assembled $targetFile - Total size: $($fileInfo.Length) bytes"
