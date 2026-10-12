$ch2Dir = "scratch\ch2"
$modalPath = Join-Path $ch2Dir "modal_and_sims.html"

# Read original modal
$modal = [System.IO.File]::ReadAllText($modalPath, [System.Text.Encoding]::UTF8)

# Find start of questions-repo
$startTag = '<div id="questions-repo" class="hidden" style="display: none;">'
$idx1 = $modal.IndexOf($startTag)
if ($idx1 -lt 0) {
    Write-Error "Start tag not found!"
    exit 1
}

# Find questions-modal start
$modalMarker = '<div id="questions-modal"'
$idx2 = $modal.IndexOf($modalMarker)
if ($idx2 -lt 0) {
    Write-Error "Questions modal marker not found!"
    exit 1
}

# The repo ends before the questions modal
# Let's find the separator comment right before <div id="questions-modal"
$sepComment = "<!-- ========================================================================= -->"
$idxSep = $modal.LastIndexOf($sepComment, $idx2)

$prefix = $modal.Substring(0, $idx1 + $startTag.Length)
$suffix = $modal.Substring($idxSep)

# Read the 6 clean question tabs
$t1 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab1_q.html"), [System.Text.Encoding]::UTF8)
$t2 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab2_q.html"), [System.Text.Encoding]::UTF8)
$t3 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab3_q.html"), [System.Text.Encoding]::UTF8)
$t4 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab4_q.html"), [System.Text.Encoding]::UTF8)
$t5 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab5_q.html"), [System.Text.Encoding]::UTF8)
$t6 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab6_q.html"), [System.Text.Encoding]::UTF8)

$repoBody = "`r`n" + $t1.Trim() + "`r`n`r`n" + $t2.Trim() + "`r`n`r`n" + $t3.Trim() + "`r`n`r`n" + $t4.Trim() + "`r`n`r`n" + $t5.Trim() + "`r`n`r`n" + $t6.Trim() + "`r`n    </div>`r`n`r`n    "

$newModal = $prefix + $repoBody + $suffix
[System.IO.File]::WriteAllText($modalPath, $newModal, [System.Text.Encoding]::UTF8)

Write-Host "Rebuild modal successful! Total length: " $newModal.Length
