$utf8 = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText("chapter_2.html", $utf8)

$a1 = "<!-- EXPANDED CONTENT: FUNDAMENTALS, ATTACK MODELS, SHANNON & SECURITY TYPES -->"
$a2 = "<!-- SNIPPET 1: SCYTALE & TRANSPOSITION SPECIFIC DETAILS (TAB-CLASSICAL) -->"
$a3 = "<!-- CUSTOM VISUAL DIAGRAM 2.3 -->"
$a4 = "<!-- CUSTOM VISUAL DIAGRAM 2.4 -->"
$a5 = "<!-- CUSTOM VISUAL DIAGRAM 2.5 -->"
$a6_start = "<!-- CHAPTER 2 TAB-AUTH & ASYMMETRIC DEEP ENRICHMENT -->"
$a6_end = "<!-- NARRATIVE BRIDGE TO CHAPTER 3 -->"

Write-Output ("Anchor 1 found at index: " + $content.IndexOf($a1))
Write-Output ("Anchor 2 found at index: " + $content.IndexOf($a2))
Write-Output ("Anchor 3 found at index: " + $content.IndexOf($a3))
Write-Output ("Anchor 4 found at index: " + $content.IndexOf($a4))
Write-Output ("Anchor 5 found at index: " + $content.IndexOf($a5))
Write-Output ("Anchor 6 start found at index: " + $content.IndexOf($a6_start))
Write-Output ("Anchor 6 end found at index: " + $content.IndexOf($a6_end))
