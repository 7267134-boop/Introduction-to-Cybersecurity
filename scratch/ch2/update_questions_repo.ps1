$ch2Dir = "scratch\ch2"

# 1. Clean tab 5
$asymContent = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "raw_q_asymmetric.html"), [System.Text.Encoding]::UTF8)
$cleanTab5 = @"
        <!-- SUB-CHAPTER 2.5: tab-asymmetric -->
        <div id="questions-tab-asymmetric">
$asymContent
        </div>
"@
[System.IO.File]::WriteAllText((Join-Path $ch2Dir "clean_tab5_q.html"), $cleanTab5, [System.Text.Encoding]::UTF8)
Write-Host "Created clean_tab5_q.html"

# 2. Clean tab 6
$authContent = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "raw_q_auth.html"), [System.Text.Encoding]::UTF8)
$cleanTab6 = @"
        <!-- SUB-CHAPTER 2.6: tab-auth -->
        <div id="questions-tab-auth">
$authContent
        </div>
"@
[System.IO.File]::WriteAllText((Join-Path $ch2Dir "clean_tab6_q.html"), $cleanTab6, [System.Text.Encoding]::UTF8)
Write-Host "Created clean_tab6_q.html"

# 3. Read modal_and_sims.html
$modalPath = Join-Path $ch2Dir "modal_and_sims.html"
$modal = [System.IO.File]::ReadAllText($modalPath, [System.Text.Encoding]::UTF8)

# Find questions-repo start and end
$startMarker = '<div id="questions-repo" class="hidden" style="display: none;">'
$endMarker = '    </div>' + "`r`n`r`n" + '    <!-- ========================================================================= -->' + "`r`n" + '    <!-- QUESTIONS MODAL (Triggered by ❓ button in sidebar)                        -->'

$startIndex = $modal.IndexOf($startMarker)
if ($startIndex -lt 0) {
    Write-Error "Could not find startMarker"
    exit 1
}

$repoCloseIdx = $modal.IndexOf('    </div>', $startIndex + $startMarker.Length)
# Look for questions modal comment
$modalCommentIdx = $modal.IndexOf('<!-- QUESTIONS MODAL (Triggered by ❓ button in sidebar)                        -->', $startIndex)
# The repo close tag is the closing </div> right before the separator comment
$beforeModalComment = $modal.Substring($startIndex, $modalCommentIdx - $startIndex)
$lastDivIdx = $beforeModalComment.LastIndexOf('</div>')
$actualCloseIdx = $startIndex + $lastDivIdx + 6 # length of </div>

$prefix = $modal.Substring(0, $startIndex + $startMarker.Length)
$suffix = $modal.Substring($actualCloseIdx)

# Read all 6 clean tabs
$t1 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab1_q.html"), [System.Text.Encoding]::UTF8)
$t2 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab2_q.html"), [System.Text.Encoding]::UTF8)
$t3 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab3_q.html"), [System.Text.Encoding]::UTF8)
$t4 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab4_q.html"), [System.Text.Encoding]::UTF8)
$t5 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab5_q.html"), [System.Text.Encoding]::UTF8)
$t6 = [System.IO.File]::ReadAllText((Join-Path $ch2Dir "clean_tab6_q.html"), [System.Text.Encoding]::UTF8)

$newRepoContent = "`r`n" + $t1 + "`r`n" + $t2 + "`r`n" + $t3 + "`r`n" + $t4 + "`r`n" + $t5 + "`r`n" + $t6 + "`r`n    </div>"

$updatedModal = $prefix + $newRepoContent + $suffix
[System.IO.File]::WriteAllText($modalPath, $updatedModal, [System.Text.Encoding]::UTF8)
Write-Host "Successfully updated modal_and_sims.html with all 6 clean tabs!"
