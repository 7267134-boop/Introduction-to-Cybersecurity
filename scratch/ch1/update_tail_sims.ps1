$tailPath = Join-Path $PSScriptRoot "slice_tail.html"
$simStorePath = Join-Path $PSScriptRoot "simulations_store_ch1.html"
$simJsPath = Join-Path $PSScriptRoot "simulations_controllers_ch1.js"

$tailContent = [System.IO.File]::ReadAllText($tailPath, [System.Text.Encoding]::UTF8)
$simStoreContent = [System.IO.File]::ReadAllText($simStorePath, [System.Text.Encoding]::UTF8)
$simJsContent = [System.IO.File]::ReadAllText($simJsPath, [System.Text.Encoding]::UTF8)

# Replace simulations-store block
$patternStore = '(?s)<div id="simulations-store".*?</div>\s*</div>'
if ($tailContent -match $patternStore) {
    $tailContent = [System.Text.RegularExpressions.Regex]::Replace($tailContent, $patternStore, $simStoreContent)
    Write-Host "Replaced simulations-store block"
} else {
    Write-Error "Could not find simulations-store block"
}

# Replace old simulation scripts with embedded JS controllers
$patternScripts = '(?s)<script src="assets/js/deep_simulations/sim_1_1_cia\.js"></script>.*?<script src="assets/js/deep_simulations/sim_8_2_tor\.js"></script>'
$newScriptBlock = "<script>`n" + $simJsContent + "`n</script>"

if ($tailContent -match $patternScripts) {
    $tailContent = [System.Text.RegularExpressions.Regex]::Replace($tailContent, $patternScripts, $newScriptBlock)
    Write-Host "Replaced old simulation scripts with embedded controllers"
} else {
    Write-Host "Pattern for old scripts not found, appending script before </body>"
    $tailContent = $tailContent.Replace("</body>", $newScriptBlock + "`n</body>")
}

[System.IO.File]::WriteAllText($tailPath, $tailContent, [System.Text.Encoding]::UTF8)
Write-Host "slice_tail.html successfully updated!"
