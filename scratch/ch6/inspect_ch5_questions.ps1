$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$ch5Path = Join-Path $workspaceRoot "chapter_5.html"
$content = [System.IO.File]::ReadAllText($ch5Path, [System.Text.Encoding]::UTF8)

$m = [regex]::Match($content, '(?s)function showQuestions\b[\s\S]*?function ')
if ($m.Success) {
    Write-Output "--- showQuestions in chapter_5.html ---"
    Write-Output $m.Value
}
