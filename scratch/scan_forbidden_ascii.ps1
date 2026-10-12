$content = [System.IO.File]::ReadAllText("chapter_8.html", [System.Text.Encoding]::UTF8)

$terms = @("Slowloris", "BCP 38", "uRPF", "Kaminsky", "DNSSEC", "KRACK", "NAT-T", "DMZ")
$found = 0
foreach ($t in $terms) {
    $c = ([regex]::Matches($content, $t, "IgnoreCase")).Count
    Write-Host "$t : $c"
    $found += $c
}
Write-Host "Total forbidden English terms: $found"
