$filePath = "chapter_1.html"
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# Regex to find each nav-btn
# Pattern: (<button onclick="showTab\('(tab-[^']+)'\)" id="btn-[^']+" class="nav-btn([^"]*)">(<span>[^<]+</span>)</button>)

$pattern = '(?s)<button onclick="showTab\(''(tab-[^'']+)''\)" id="btn-([^"]+)" class="nav-btn([^"]*)">\s*<span>(.*?)</span>\s*</button>'
$matches = [regex]::Matches($content, $pattern)
Write-Output "Found matches: $($matches.Count)"
foreach ($m in $matches) {
    Write-Output "Tab: $($m.Groups[1].Value), Title: $($m.Groups[4].Value)"
}
