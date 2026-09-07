$prevId = "2ce5a0c1-15a6-4828-aa54-ab46880e9d17"
$currId = "e3db5990-96b5-42f3-951c-161c3f9d4723"

$prevTranscript = "C:\Users\72671\.gemini\antigravity-ide\brain\$prevId\.system_generated\logs\transcript.jsonl"
$currTranscript = "C:\Users\72671\.gemini\antigravity-ide\brain\$currId\.system_generated\logs\transcript.jsonl"

Write-Host "Prev transcript exists: $(Test-Path $prevTranscript)"
Write-Host "Curr transcript exists: $(Test-Path $currTranscript)"

if (Test-Path $prevTranscript) {
    Get-Content $prevTranscript | Where-Object { $_ -match '"type":"USER_INPUT"' } | ForEach-Object {
        Write-Host "PREV USER INPUT: $_"
    }
}
