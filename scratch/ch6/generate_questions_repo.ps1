# Pure ASCII script to generate questions_repo.html from build_questions.py
$ErrorActionPreference = "Stop"

$tmplOpen = [System.IO.File]::ReadAllText("$PSScriptRoot\template_open.html", [System.Text.Encoding]::UTF8)
$tmplMcq = [System.IO.File]::ReadAllText("$PSScriptRoot\template_mcq.html", [System.Text.Encoding]::UTF8)
$tmplOpt = [System.IO.File]::ReadAllText("$PSScriptRoot\template_option.html", [System.Text.Encoding]::UTF8)
$pyTxt = [System.IO.File]::ReadAllText("$PSScriptRoot\build_questions.py", [System.Text.Encoding]::UTF8)

# Regex for build_open_q
$patternOpen = 'build_open_q\(\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)"\s*\)'
$matchesOpen = [System.Text.RegularExpressions.Regex]::Matches($pyTxt, $patternOpen)

# Regex for build_mcq
$patternMcq = 'build_mcq\(\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*\[([\s\S]*?)\]\s*,\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)",\s*"((?:\\.|[^"\\])*)"\s*\)'
$matchesMcq = [System.Text.RegularExpressions.Regex]::Matches($pyTxt, $patternMcq)

# Option pattern
$patternOpt = '\(\s*"((?:\\.|[^"\\])*)"\s*,\s*(True|False)\s*,\s*"((?:\\.|[^"\\])*)"\s*\)'

function Clean-PyStr($s) {
    return $s.Replace('\"', '"').Replace("\'", "'")
}

$unitIds = @("tab-bof", "tab-rop", "tab-cmd", "tab-sqli", "tab-xss", "tab-secure-code", "tab-anti-debug")
$letters = @([char]0x05D0, [char]0x05D1, [char]0x05D2, [char]0x05D3)

$repoHtml = [System.Text.StringBuilder]::new()
[void]$repoHtml.AppendLine('<div id="questions-repo" class="hidden" style="display: none;">')

for ($u = 0; $u -lt 7; $u++) {
    $uId = $unitIds[$u]
    [void]$repoHtml.AppendLine("    <div id=""questions-$uId"">")
    [void]$repoHtml.AppendLine('        <div class="open-questions-list space-y-4">')
    
    # 3 open questions per unit
    for ($q = 0; $q -lt 3; $q++) {
        $idx = $u * 3 + $q
        $m = $matchesOpen[$idx]
        $qNum = Clean-PyStr $m.Groups[1].Value
        $title = Clean-PyStr $m.Groups[2].Value
        $dilemma = Clean-PyStr $m.Groups[3].Value
        $intuition = Clean-PyStr $m.Groups[4].Value
        $techAnalysis = Clean-PyStr $m.Groups[5].Value
        $pitfalls = Clean-PyStr $m.Groups[6].Value
        $bottomLine = Clean-PyStr $m.Groups[7].Value
        
        $rendered = $tmplOpen
        $rendered = $rendered.Replace('{{Q_NUM}}', $qNum)
        $rendered = $rendered.Replace('{{TITLE}}', $title)
        $rendered = $rendered.Replace('{{DILEMMA}}', $dilemma)
        $rendered = $rendered.Replace('{{INTUITION}}', $intuition)
        $rendered = $rendered.Replace('{{TECH_ANALYSIS}}', $techAnalysis)
        $rendered = $rendered.Replace('{{PITFALLS}}', $pitfalls)
        $rendered = $rendered.Replace('{{BOTTOM_LINE}}', $bottomLine)
            
        [void]$repoHtml.AppendLine($rendered)
    }
    
    [void]$repoHtml.AppendLine('        </div>')
    [void]$repoHtml.AppendLine('        <div class="mcq-questions-list space-y-6">')
    
    # 4 MCQs per unit
    for ($q = 0; $q -lt 4; $q++) {
        $idx = $u * 4 + $q
        $m = $matchesMcq[$idx]
        $qNum = Clean-PyStr $m.Groups[1].Value
        $qText = Clean-PyStr $m.Groups[2].Value
        $rawOpts = $m.Groups[3].Value
        $guiding = Clean-PyStr $m.Groups[4].Value
        $deep = Clean-PyStr $m.Groups[5].Value
        $bottomLine = Clean-PyStr $m.Groups[6].Value
        
        $optMatches = [System.Text.RegularExpressions.Regex]::Matches($rawOpts, $patternOpt)
        $optsRendered = [System.Text.StringBuilder]::new()
        
        for ($o = 0; $o -lt $optMatches.Count; $o++) {
            $om = $optMatches[$o]
            $optText = Clean-PyStr $om.Groups[1].Value
            $isCorrect = if ($om.Groups[2].Value -eq 'True') { 'true' } else { 'false' }
            $optExp = Clean-PyStr $om.Groups[3].Value
            $safeExp = $optExp.Replace("'", "\'")
            $letter = $letters[$o]
            
            $renderedOpt = $tmplOpt
            $renderedOpt = $renderedOpt.Replace('{{IS_CORRECT}}', $isCorrect)
            $renderedOpt = $renderedOpt.Replace('{{SAFE_EXP}}', $safeExp)
            $renderedOpt = $renderedOpt.Replace('{{LETTER}}', $letter.ToString())
            $renderedOpt = $renderedOpt.Replace('{{TEXT}}', $optText)
                
            [void]$optsRendered.AppendLine($renderedOpt)
        }
        
        $renderedMcq = $tmplMcq
        $renderedMcq = $renderedMcq.Replace('{{Q_NUM}}', $qNum)
        $renderedMcq = $renderedMcq.Replace('{{QUESTION_TEXT}}', $qText)
        $renderedMcq = $renderedMcq.Replace('{{OPTIONS}}', $optsRendered.ToString().TrimEnd())
        $renderedMcq = $renderedMcq.Replace('{{GUIDING_CONCEPT}}', $guiding)
        $renderedMcq = $renderedMcq.Replace('{{DEEP_ANALYSIS}}', $deep)
        $renderedMcq = $renderedMcq.Replace('{{BOTTOM_LINE}}', $bottomLine)
            
        [void]$repoHtml.AppendLine($renderedMcq)
    }
    
    [void]$repoHtml.AppendLine('        </div>')
    [void]$repoHtml.AppendLine('    </div>')
}

[void]$repoHtml.AppendLine('</div>')

$outPath = "$PSScriptRoot\questions_repo.html"
[System.IO.File]::WriteAllText($outPath, $repoHtml.ToString(), [System.Text.Encoding]::UTF8)
Write-Output "Successfully generated $outPath"
Write-Output "File size: $((Get-Item $outPath).Length) bytes"
