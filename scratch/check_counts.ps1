$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', [System.Text.Encoding]::UTF8)
$mShow8 = [regex]::Match($ch8, '(?s)function showQuestions.*?\{.*?\}')
Write-Host "Ch8 showQuestions length: $($mShow8.Value.Length)"

# Count occurrences of function showQuestions
$countShow6 = ([regex]::Matches([System.IO.File]::ReadAllText('chapter_6.html', [System.Text.Encoding]::UTF8), 'function showQuestions')).Count
$countShow8 = ([regex]::Matches($ch8, 'function showQuestions')).Count
Write-Host "countShow6: $countShow6"
Write-Host "countShow8: $countShow8"

# Check if there are other scripts after showQuestions
$idxScriptEnd = $ch6.LastIndexOf('</script>')
Write-Host "Last </script> in ch6: $idxScriptEnd"
