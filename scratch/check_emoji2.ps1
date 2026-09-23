# Check the actual button content around the question mark buttons
$bytes = [System.IO.File]::ReadAllBytes("chapter_7.html")
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

# Find ALL q-btn-hint button elements (not CSS)
$pattern = 'class="q-btn-hint'
$startIdx = 0
$count = 0

while ($true) {
    $idx = $text.IndexOf($pattern, $startIdx)
    if ($idx -lt 0) { break }
    $count++
    
    # Find the closing </button> for this
    $btnEnd = $text.IndexOf("</button>", $idx)
    $fullBtn = $text.Substring($idx - 30, $btnEnd - $idx + 40)
    
    # Get the text content between last > and </button>
    $lastGt = $fullBtn.LastIndexOf(">", $fullBtn.Length - 12)
    $ltBtn = $fullBtn.IndexOf("</button>")
    $content = $fullBtn.Substring($lastGt + 1, $ltBtn - $lastGt - 1)
    
    $contentBytes = [System.Text.Encoding]::UTF8.GetBytes($content)
    $hex = ($contentBytes | ForEach-Object { '{0:X2}' -f $_ }) -join ' '
    
    Write-Output "Button #$count content: [$content]"
    Write-Output "  Hex: $hex"
    Write-Output "  Bytes: $($contentBytes.Length)"
    Write-Output ""
    
    $startIdx = $btnEnd + 9
}

Write-Output "Total q-btn-hint buttons found: $count"

# Also check what chars are at the specific location
Write-Output ""
Write-Output "--- Checking around the first button ---"
$idx = $text.IndexOf('class="q-btn-hint')
$chunk = $text.Substring($idx, 500)
Write-Output $chunk
