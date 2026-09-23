$ch1 = [System.IO.File]::ReadAllText('chapter_1.html', [System.Text.Encoding]::UTF8)
$ch6 = [System.IO.File]::ReadAllText('chapter_6.html', [System.Text.Encoding]::UTF8)
$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)

# Check button HTML in ch1 vs ch6
$m1 = [regex]::Match($ch1, 'class="q-btn-hint[^"]*"[^>]*>')
$m6 = [regex]::Match($ch6, 'class="q-btn-hint[^"]*"[^>]*>')
$m8 = [regex]::Match($ch8, 'class="q-btn-hint[^"]*"[^>]*>')

Write-Host "Ch1 button: $($m1.Value)"
Write-Host "Ch6 button: $($m6.Value)"
Write-Host "Ch8 button: $($m8.Value)"

# Check showQuestions definition in ch1 vs ch6
$mShow1 = [regex]::Match($ch1, '(?s)function showQuestions.*?\{.*?\}')
$mShow6 = [regex]::Match($ch6, '(?s)function showQuestions.*?\{.*?\}')

Write-Host "Ch1 showQuestions length: $($mShow1.Value.Length)"
Write-Host "Ch6 showQuestions length: $($mShow6.Value.Length)"
