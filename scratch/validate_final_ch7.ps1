$cur = (Get-Location).Path
$html = [System.IO.File]::ReadAllText("$cur\chapter_7.html", [System.Text.Encoding]::UTF8)

Write-Host "=== TAG BALANCE CHECK ==="
$tags = @('div', 'section', 'details', 'main', 'script')
foreach ($t in $tags) {
    $openCount = ([regex]::Matches($html, "<$t\b")).Count
    $closeCount = ([regex]::Matches($html, "</$t>")).Count
    $delta = $openCount - $closeCount
    Write-Host "$t - Open: $openCount, Close: $closeCount, Delta: $delta"
}

Write-Host "`n=== CRITICAL ID CHECK ==="
$ids = @(
    'tab-malware-intro',
    'tab-backdoors-trojans',
    'tab-infection-masking',
    'tab-antivirus-evasion',
    'tab-worms-practice',
    'simulations-store',
    'single-sim-modal',
    'single-sim-title',
    'single-sim-mount-point',
    'questions-modal',
    'questions-repo',
    'modal-open-section',
    'modal-mcq-section',
    'questions-tab-malware-intro',
    'questions-tab-backdoors-trojans',
    'questions-tab-infection-masking',
    'questions-tab-antivirus-evasion',
    'questions-tab-worms-practice',
    'sim-wrapper-malware-types',
    'sim-wrapper-morris',
    'sim-wrapper-av',
    'sim-wrapper-codered',
    'deep-sim-malware-types-container',
    'deep-sim-morris-container',
    'deep-sim-av-container',
    'deep-sim-codered-container'
)

foreach ($id in $ids) {
    $found = $html.Contains("id=`"$id`"")
    Write-Host "ID '$id': $found"
}

Write-Host "`n=== SIMULATION LAUNCHERS CHECK ==="
$launcherMatches = [regex]::Matches($html, "openSingleSim\('[^']+', '[^']+'\)")
Write-Host "Total openSingleSim button calls found: $($launcherMatches.Count)"
foreach ($m in $launcherMatches) {
    Write-Host "  -> $($m.Value)"
}
