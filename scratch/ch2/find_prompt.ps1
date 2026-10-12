$path = 'C:\Users\72671\.gemini\antigravity-ide\brain\26142189-16f8-4e60-8b6e-4e020eac6e1c\.system_generated\logs\transcript_full.jsonl'
$lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)
for ($i = $lines.Length - 1; $i -ge 0; $i--) {
    $line = $lines[$i]
    if ($line.Contains('"type":"USER_INPUT"') -and $line.Length -gt 50000) {
        [System.IO.File]::WriteAllText('scratch\ch2\prompt6_extracted.txt', $line, [System.Text.Encoding]::UTF8)
        Write-Output "Found prompt 6 in transcript_full with length $($line.Length)"
        break
    }
}
