$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$ch5Path = Join-Path $workspaceRoot "chapter_5.html"
$content = [System.IO.File]::ReadAllText($ch5Path, [System.Text.Encoding]::UTF8)

$m = [regex]::Match($content, '(?s)function showTab\b[\s\S]*?function ')
if ($m.Success) {
    Write-Output "--- showTab in chapter_5.html ---"
    Write-Output $m.Value
}

$m2 = [regex]::Match($content, '(?s)function openSingleSim\b[\s\S]*?function ')
if ($m2.Success) {
    Write-Output "--- openSingleSim in chapter_5.html ---"
    Write-Output $m2.Value
}
