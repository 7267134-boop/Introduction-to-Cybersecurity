$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$htmlPath = Join-Path $workspaceRoot "chapter_6.html"
$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)

$matches = [regex]::Matches($content, '(?i)<button[^>]*openSingleSim[^>]*>[\s\S]*?</button>')
Write-Output "Found openSingleSim buttons: $($matches.Count)"
for ($i = 0; $i -lt $matches.Count; $i++) {
    Write-Output "Button #$($i+1):"
    Write-Output $matches[$i].Value
    Write-Output "---"
}
