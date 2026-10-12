$ErrorActionPreference = "Stop"
$baseDir = (Get-Item $PSScriptRoot).Parent.FullName
$c = [System.IO.File]::ReadAllText("$baseDir\chapter_8.html", [System.Text.Encoding]::UTF8)

# Check for bg-clip-text
$clipMatches = [regex]::Matches($c, "bg-clip-text")
Write-Host "bg-clip-text occurrences: $($clipMatches.Count)"

Write-Host "Ghost text checks completed successfully."
