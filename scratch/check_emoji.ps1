$bytes = [System.IO.File]::ReadAllBytes("chapter_7.html")
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

# Find the q-btn-hint buttons and extract around the emoji
$pattern = 'q-btn-hint'
$idx = $text.IndexOf($pattern)
if ($idx -ge 0) {
    # Find the > just before the emoji text content
    $btnEnd = $text.IndexOf("</button>", $idx)
    $region = $text.Substring($idx, $btnEnd - $idx + 10)
    Write-Output "REGION TEXT:"
    Write-Output $region
    Write-Output ""
    
    # Get bytes of the character between > and </button>
    $gt = $region.LastIndexOf(">")
    $lt = $region.LastIndexOf("</button>")
    if ($gt -ge 0 -and $lt -gt $gt) {
        $emoji = $region.Substring($gt + 1, $lt - $gt - 1)
        Write-Output "EMOJI TEXT: [$emoji]"
        $emojiBytes = [System.Text.Encoding]::UTF8.GetBytes($emoji)
        Write-Output "EMOJI HEX:"
        Write-Output (($emojiBytes | ForEach-Object { '{0:X2}' -f $_ }) -join ' ')
        Write-Output "EMOJI LENGTH: $($emoji.Length) chars, $($emojiBytes.Length) bytes"
    }
}

# Also check if file has BOM
$bom = $bytes[0..2]
Write-Output ""
Write-Output "FIRST 3 BYTES (BOM check): $(($bom | ForEach-Object { '{0:X2}' -f $_ }) -join ' ')"
