$p1 = [System.IO.File]::ReadAllText('scratch/ch3_part1.html', [System.Text.Encoding]::UTF8)
$p2 = [System.IO.File]::ReadAllText('scratch/ch3_part2.html', [System.Text.Encoding]::UTF8)

$header = @"
<!-- ========================================================================= -->
<!-- CENTRAL QUESTIONS REPOSITORY FOR CHAPTER 3 -->
<!-- ========================================================================= -->
<div id="questions-repo" class="hidden">
"@

$footer = @"
</div>
<!-- END CENTRAL QUESTIONS REPOSITORY -->
"@

$combined = $header + "`r`n" + $p1 + "`r`n" + $p2 + "`r`n" + $footer
[System.IO.File]::WriteAllText('scratch/ch3_questions.html', $combined, [System.Text.Encoding]::UTF8)
Write-Output "Combined ch3_questions.html created successfully. Length: $($combined.Length)"
