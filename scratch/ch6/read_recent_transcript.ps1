$lines = Get-Content 'C:\Users\72671\.gemini\antigravity-ide\brain\b122742f-301a-4871-85a7-2e9edf104d8d\.system_generated\logs\transcript.jsonl' -Tail 10 -Encoding UTF8
foreach ($line in $lines) {
    if ($line.Contains('"SUBAGENT"')) {
        Write-Output "SUBAGENT: $line"
    } elseif ($line.Contains('"browser_subagent"')) {
        Write-Output "BROWSER_CALL: $line"
    } else {
        Write-Output "LOG: $line"
    }
}
