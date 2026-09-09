$ids = @(
    'diagram-cia-triangle',
    'diagram-cia-tree',
    'ciso-game-container',
    'deep-sim-cia-container',
    'diagram-attack-vectors',
    'deep-sim-sources-container',
    'diagram-threat-consequences',
    'deep-sim-vectors-container',
    'diagram-standards-map',
    'diagram-assurance-evaluation',
    'deep-sim-risk-container'
)
foreach ($id in $ids) {
    $m = Select-String -Path 'chapter_1.html' -Pattern "id=`"$id`""
    $c = if ($m) { $m.Count } else { 0 }
    Write-Host "$id : $c"
}
