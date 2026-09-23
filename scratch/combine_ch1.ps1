$p1 = [System.IO.File]::ReadAllText('scratch/ch1_part1.html', [System.Text.Encoding]::UTF8)
$p2 = [System.IO.File]::ReadAllText('scratch/ch1_part2.html', [System.Text.Encoding]::UTF8)

$header = @"
<!-- ========================================================================= -->
<!-- CENTRAL QUESTIONS REPOSITORY FOR CHAPTER 1 -->
<!-- ========================================================================= -->
<div id="questions-repo" class="hidden">
"@

$footer = @"
</div>
<!-- END CENTRAL QUESTIONS REPOSITORY -->
"@

$combined = $header + "`r`n" + $p1 + "`r`n" + $p2 + "`r`n" + $footer
[System.IO.File]::WriteAllText('scratch/ch1_questions.html', $combined, [System.Text.Encoding]::UTF8)
Write-Output "Combined ch1_questions.html created successfully. Length: $($combined.Length)"
