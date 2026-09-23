$c = [System.IO.File]::ReadAllText("chapter_6.html")
# Find all tab-content IDs
$tabMatches = [regex]::Matches($c, 'class="tab-content[^"]*" id="([^"]*)"')
Write-Host "Tabs found:"
foreach ($m in $tabMatches) {
    Write-Host "Tab ID: $($m.Groups[1].Value)"
}

# Find all sidebar nav buttons
$navMatches = [regex]::Matches($c, 'id="btn-([^"]*)"')
Write-Host "`nNav buttons found:"
foreach ($m in $navMatches) {
    Write-Host "Nav btn: $($m.Groups[1].Value)"
}

# Find all question repo IDs
$qRepoMatches = [regex]::Matches($c, 'id="(questions-[^"]*)"')
Write-Host "`nQuestion repos found:"
foreach ($m in $qRepoMatches) {
    Write-Host "Repo ID: $($m.Groups[1].Value)"
}
