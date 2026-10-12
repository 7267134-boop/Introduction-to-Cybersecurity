$tabs = @(
    "sidebar_and_head.html",
    "tab1_fundamentals.html",
    "tab2_classical.html",
    "tab3_symmetric.html",
    "tab4_modes.html",
    "tab5_asymmetric.html",
    "tab6_auth.html",
    "tab7_exercises.html",
    "modal_and_sims.html"
)

$terms = @("Galois", "Shor", "Sponge", "Keccak", "OCSP")

foreach ($t in $tabs) {
    $p = "scratch\ch2\" + $t
    if (Test-Path $p) {
        $lines = [System.IO.File]::ReadAllLines($p, [System.Text.Encoding]::UTF8)
        for ($i=0; $i -lt $lines.Length; $i++) {
            $line = $lines[$i]
            foreach ($term in $terms) {
                if ($line -match "(?i)\b$term\b") {
                    Write-Host "$t : Line $($i+1) : $term : $($line.Trim())"
                }
            }
        }
    }
}
