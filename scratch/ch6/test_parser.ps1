# Test parsing build_questions.py
$pyPath = "$PSScriptRoot\build_questions.py"
$txt = [System.IO.File]::ReadAllText($pyPath, [System.Text.Encoding]::UTF8)

# Match build_open_q
$patternOpen = 'build_open_q\(\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)"\s*\)'
$matchesOpen = [System.Text.RegularExpressions.Regex]::Matches($txt, $patternOpen)
Write-Output "Found Open Questions: $($matchesOpen.Count)"

# Match build_mcq
# Notice build_mcq has list of options inside [ ... ]
$patternMcq = 'build_mcq\(\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*\[([\s\S]*?)\]\s*,\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)"\s*\)'
$matchesMcq = [System.Text.RegularExpressions.Regex]::Matches($txt, $patternMcq)
Write-Output "Found MCQs: $($matchesMcq.Count)"
