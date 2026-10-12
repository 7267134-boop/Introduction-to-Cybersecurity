$content = [System.IO.File]::ReadAllText("scratch/ch3/modal_and_sims.html", [System.Text.Encoding]::UTF8)
$matches = [regex]::Matches($content, '<div id="(sim-[^"]+)"')
foreach ($m in $matches) {
    Write-Output $m.Groups[1].Value
}
