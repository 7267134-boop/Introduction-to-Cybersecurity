$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$htmlPath = Join-Path $workspaceRoot "chapter_6.html"
$lines = [System.IO.File]::ReadAllLines($htmlPath, [System.Text.Encoding]::UTF8)

for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match '<script') {
        Write-Output "OPEN Line $($i+1): $line"
    }
    if ($line -match '</script>') {
        Write-Output "CLOSE Line $($i+1): $line"
    }
}
