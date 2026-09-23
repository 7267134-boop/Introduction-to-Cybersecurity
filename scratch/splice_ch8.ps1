$utf8 = [System.Text.Encoding]::UTF8
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$workDir = Split-Path -Parent $scriptDir

$ch8Path = Join-Path $workDir "chapter_8.html"
$jsonPath = Join-Path $scriptDir "ch8_replacements.json"
$wirelessPath = Join-Path $scriptDir "ch8_wireless_addition.html"
$nattPath = Join-Path $scriptDir "ch8_natt_addition.html"
$dnsPath = Join-Path $scriptDir "ch8_dns_addition.html"

$ch8 = [System.IO.File]::ReadAllText($ch8Path, $utf8)
$wireless = [System.IO.File]::ReadAllText($wirelessPath, $utf8)
$natt = [System.IO.File]::ReadAllText($nattPath, $utf8)
$dns = [System.IO.File]::ReadAllText($dnsPath, $utf8)

$jsonText = [System.IO.File]::ReadAllText($jsonPath, $utf8)
$replacements = ConvertFrom-Json $jsonText

foreach ($item in $replacements) {
    if ($ch8.Contains($item.target)) {
        $ch8 = $ch8.Replace($item.target, $item.replacement)
        Write-Host "Replaced: $($item.id)"
    } else {
        Write-Host "Warning: $($item.id) target not found"
    }
}

# Insert Wireless into Tab 4
$tab4Idx = $ch8.IndexOf('id="tab-ipsec"')
if ($tab4Idx -ge 0) {
    $coreExpIdx = $ch8.IndexOf('<!-- Core Explanations -->', $tab4Idx)
    if ($coreExpIdx -gt $tab4Idx) {
        $ch8 = $ch8.Substring(0, $coreExpIdx) + $wireless + "`r`n`r`n                    " + $ch8.Substring($coreExpIdx)
        Write-Host "Inserted Wireless into Tab 4 successfully"
    } else {
        Write-Error "Could not find Core Explanations after tab-ipsec"
    }
} else {
    Write-Error "Could not find id=tab-ipsec"
}

# Insert NAT-T into Tab 4
$ahAnchor = 'AH (Authentication Header)'
$ahIdx = $ch8.IndexOf($ahAnchor)
if ($ahIdx -ge 0) {
    $pClose = $ch8.IndexOf('</p>', $ahIdx)
    $div1Close = $ch8.IndexOf('</div>', $pClose)
    $div2Close = $ch8.IndexOf('</div>', $div1Close + 6)
    $insertPos = $div2Close + 6

    $ch8 = $ch8.Substring(0, $insertPos) + "`r`n`r`n" + $natt + $ch8.Substring($insertPos)
    Write-Host "Inserted NAT-T into Tab 4 successfully"
} else {
    Write-Error "Could not find AH anchor in Tab 4"
}

# Insert DNS into Tab 5
$tab5Idx = $ch8.IndexOf('id="tab-transport-app"')
if ($tab5Idx -ge 0) {
    $coreExpIdx5 = $ch8.IndexOf('<!-- Core Explanations -->', $tab5Idx)
    if ($coreExpIdx5 -gt $tab5Idx) {
        $ch8 = $ch8.Substring(0, $coreExpIdx5) + $dns + "`r`n`r`n                    " + $ch8.Substring($coreExpIdx5)
        Write-Host "Inserted DNS into Tab 5 successfully"
    } else {
        Write-Error "Could not find Core Explanations after tab-transport-app"
    }
} else {
    Write-Error "Could not find id=tab-transport-app"
}

[System.IO.File]::WriteAllText($ch8Path, $ch8, $utf8)
Write-Host "SUCCESS: Chapter 8 saved successfully!"
