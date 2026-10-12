$ch1_bak = Get-Content -Raw -Encoding utf8 "chapter_1.html.bak"
$ch1_cur = Get-Content -Raw -Encoding utf8 "chapter_1.html"

$tabs = @('questions-tab-cia', 'questions-tab-threats', 'questions-tab-standards', 'questions-tab-privacy')

function Extract-Questions($html, $tabId) {
    if ($html -match "(?s)<div id=""$tabId"">(.*?)</div>\s*(?:<!-- SUB-CHAPTER|<div id=""questions-tab-|</div>\s*<!-- =+)") {
        $sec = $matches[1]
        $openMatches = [regex]::Matches($sec, '(?s)<details[^>]*>(.*?)</details>')
        $mcqMatches = [regex]::Matches($sec, '(?s)<div class="q-item-box[^"]*">(.*?)</div>\s*(?=<div class="q-item-box"|</div>\s*</div>)')
        return @{
            Open = ($openMatches | ForEach-Object { 
                if ($_.Value -match '<summary[^>]*>.*?<span>(.*?)</span>') { $matches[1] } else { "Open Q" }
            })
            MCQs = ($mcqMatches | ForEach-Object {
                if ($_.Value -match '<strong[^>]*>(.*?)</strong>') { $matches[1] } else { "MCQ" }
            })
        }
    }
    return $null
}

foreach ($t in $tabs) {
    $b = Extract-Questions $ch1_bak $t
    $c = Extract-Questions $ch1_cur $t
    Write-Output "================ $t ================"
    Write-Output "BAK Open ($($b.Open.Count)): "
    $b.Open | ForEach-Object { Write-Output "   - $_" }
    Write-Output "CUR Open ($($c.Open.Count)): "
    $c.Open | ForEach-Object { Write-Output "   - $_" }
    Write-Output "BAK MCQs ($($b.MCQs.Count)): "
    $b.MCQs | ForEach-Object { Write-Output "   * $_" }
    Write-Output "CUR MCQs ($($c.MCQs.Count)): "
    $c.MCQs | ForEach-Object { Write-Output "   * $_" }
}
