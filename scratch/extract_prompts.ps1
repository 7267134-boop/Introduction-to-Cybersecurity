$path = 'C:\Users\72671\.gemini\antigravity-ide\brain\e3db5990-96b5-42f3-951c-161c3f9d4723\.system_generated\logs\transcript_full.jsonl'
$lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)

$userInputs = @()
foreach ($l in $lines) {
    if ($l.Contains('"type":"USER_INPUT"')) {
        $obj = ConvertFrom-Json $l
        $userInputs += $obj.content
    }
}

Write-Host "Total user inputs found: $($userInputs.Count)"
for ($i = 0; $i -lt $userInputs.Count; $i++) {
    $outPath = "scratch/user_prompt_$($i+1).txt"
    [System.IO.File]::WriteAllText($outPath, $userInputs[$i], [System.Text.Encoding]::UTF8)
    Write-Host "Saved user prompt $($i+1) to $outPath (length: $($userInputs[$i].Length))"
}
