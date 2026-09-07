$orig = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)

$mainIdx = $orig.IndexOf('</main>')
$lastSectionBeforeMain = $orig.LastIndexOf('</section>', $mainIdx)

Write-Host "mainIdx: $mainIdx"
Write-Host "lastSectionBeforeMain: $lastSectionBeforeMain"
$between = $orig.Substring($lastSectionBeforeMain, $mainIdx - $lastSectionBeforeMain)
Write-Host "Between last </section> and </main>:`n$between"
