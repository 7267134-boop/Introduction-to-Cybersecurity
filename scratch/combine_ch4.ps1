$p1 = [System.IO.File]::ReadAllText('scratch/ch4_part1.html', [System.Text.Encoding]::UTF8)
$p2 = [System.IO.File]::ReadAllText('scratch/ch4_part2.html', [System.Text.Encoding]::UTF8)

$header = @"
<!-- ========================================================================= -->
<!-- CENTRAL QUESTIONS REPOSITORY FOR CHAPTER 4 -->
<!-- ========================================================================= -->
<div id="questions-repo" class="hidden">
"@

$footer = @"
</div>
<!-- END CENTRAL QUESTIONS REPOSITORY -->
"@

$combined = $header + "`r`n" + $p1 + "`r`n" + $p2 + "`r`n" + $footer
[System.IO.File]::WriteAllText('scratch/ch4_questions.html', $combined, [System.Text.Encoding]::UTF8)
Write-Output "Combined ch4_questions.html created successfully. Length: $($combined.Length)"
