$path = "scratch\ch1\tab3_standards.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$va1_3a = [System.IO.File]::ReadAllText("scratch\ch1\va1_3a.html", [System.Text.Encoding]::UTF8)
$va1_3b = [System.IO.File]::ReadAllText("scratch\ch1\va1_3b.html", [System.Text.Encoding]::UTF8)

$t1 = "<!-- 3. MINING COMPANY TABLES (TABLES 1.1 & 1.2) -->"
if ($content.Contains($t1)) {
    $idx1 = $content.IndexOf($t1)
    $content = $content.Substring(0, $idx1) + $va1_3a + "`r`n`r`n                        " + $content.Substring($idx1)
    Write-Host "Inserted Visual Aid 1.3a successfully!"
} else {
    Write-Host "Could not find Target 1 ($t1)!"
}

$t2 = "                    </section>`r`n                </div>`r`n`r`n                <div style=`"clear: both; width: 100%; height: 1px;`"></div>"
# Let's search for the closing section of content-wrapper
$marker = "<!-- 6. AUDITING, LOGGING & SIEM -->"
$mIdx = $content.IndexOf($marker)
if ($mIdx -gt 0) {
    $closeSecIdx = $content.IndexOf("</section>", $mIdx)
    if ($closeSecIdx -gt 0) {
        $content = $content.Substring(0, $closeSecIdx) + $va1_3b + "`r`n`r`n                    " + $content.Substring($closeSecIdx)
        Write-Host "Inserted Visual Aid 1.3b successfully!"
    }
} else {
    Write-Host "Could not find marker for Target 2!"
}

[System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
Write-Host "Saved updated tab3_standards.html!"
