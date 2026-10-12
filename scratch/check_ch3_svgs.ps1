$files = @(
    "tab1_passwords.html",
    "tab2_protocols.html",
    "tab2_challenge_response.html",
    "tab3_additional_methods.html",
    "tab4_threats_mfa.html",
    "tab5_entropy_information.html",
    "tab6_exercises.html"
)

foreach ($f in $files) {
    $path = Join-Path "scratch\ch3" $f
    if (Test-Path $path) {
        $c = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
        $svgs = ([regex]::Matches($c, '<svg\s', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
        $vaMarkers = ([regex]::Matches($c, '<!-- VISUAL AID', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
        Write-Output ("$f : Length=$($c.Length), SVGs=$svgs, VA_Markers=$vaMarkers")
    } else {
        Write-Output ("$f NOT FOUND")
    }
}
