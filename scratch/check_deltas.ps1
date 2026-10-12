$baseDir = "scratch\ch3"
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

foreach ($s in $slices) {
    $path = Join-Path $baseDir $s
    $text = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $open = ([regex]::Matches($text, "<div\b", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $close = ([regex]::Matches($text, "</div>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
    $delta = $open - $close
    Write-Output "$s : open=$open close=$close delta=$delta"
}
