$file = Join-Path $PSScriptRoot "..\chapter_5.html"
$lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match "function\s+showTab|function\s+toggleSidebar|btn-tab-|id=""btn-|class=""nav-btn|sidebar-toggle") {
        Write-Output "Line $($i+1): $line"
    }
}
