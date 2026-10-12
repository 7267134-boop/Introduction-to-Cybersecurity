$files = @("chapter_7.html")
foreach ($fName in $files) {
    $content = Get-Content -Raw -Encoding UTF8 -Path $fName
    $divOpen = ([regex]::Matches($content, '<div[\s>]')).Count
    $divClose = ([regex]::Matches($content, '</div>')).Count
    $secOpen = ([regex]::Matches($content, '<section[\s>]')).Count
    $secClose = ([regex]::Matches($content, '</section>')).Count
    $detOpen = ([regex]::Matches($content, '<details[\s>]')).Count
    $detClose = ([regex]::Matches($content, '</details>')).Count
    $mainOpen = ([regex]::Matches($content, '<main[\s>]')).Count
    $mainClose = ([regex]::Matches($content, '</main>')).Count
    $dDiv = $divOpen - $divClose
    $dSec = $secOpen - $secClose
    $dDet = $detOpen - $detClose
    $dMain = $mainOpen - $mainClose
    Write-Host "$($fName) - DIV: $divOpen / $divClose (delta: $dDiv) | SEC: $secOpen / $secClose (delta: $dSec) | DET: $detOpen / $detClose (delta: $dDet) | MAIN: $mainOpen / $mainClose (delta: $dMain)"
}
