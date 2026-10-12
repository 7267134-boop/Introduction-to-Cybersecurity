$workspaceRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$htmlPath = Join-Path $workspaceRoot "chapter_6.html"
$content = [System.IO.File]::ReadAllText($htmlPath, [System.Text.Encoding]::UTF8)

Write-Output "=== FUNCTION & ID COUNTS IN chapter_6.html ==="
Write-Output ("openSingleSim calls: " + ([regex]::Matches($content, 'openSingleSim')).Count)
Write-Output ("showTab calls: " + ([regex]::Matches($content, 'showTab')).Count)
Write-Output ("showQuestions calls: " + ([regex]::Matches($content, 'showQuestions')).Count)
Write-Output ("sim-wrapper IDs: " + ([regex]::Matches($content, 'sim-wrapper')).Count)
Write-Output ("tab-content sections: " + ([regex]::Matches($content, 'class="tab-content')).Count)
Write-Output ("nav-btn buttons: " + ([regex]::Matches($content, 'class="nav-btn')).Count)

# Check script tags
$scripts = [regex]::Matches($content, '(?s)<script\b[^>]*>(.*?)</script>')
Write-Output ("Total <script> tags: " + $scripts.Count)
for ($i = 0; $i -lt $scripts.Count; $i++) {
    Write-Output ("Script #" + ($i+1) + " length: " + $scripts[$i].Groups[1].Value.Length)
}
