$c = [System.IO.File]::ReadAllText('chapter_6.html', [System.Text.Encoding]::UTF8)

$checks = @("questions-modal", "modal-section-name", "modal-open-section", "modal-mcq-section", "questions-tab-bof", "modal-tab-btn-open", "modal-tab-btn-mcq")

foreach ($id in $checks) {
    $exists = $c.Contains("id=`"$id`"")
    Write-Host "Element id='$id' exists: $exists"
}
