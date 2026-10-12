$jsPath = "$PSScriptRoot\slice_modal_js.html"
$content = [System.IO.File]::ReadAllText($jsPath, [System.Text.Encoding]::UTF8)

# Strip <script> and </script>
$js = $content.Replace("<script>", "").Replace("</script>", "")
Write-Output "Extracted JS length: $($js.Length) characters"

$openBraces = ($js.ToCharArray() | Where-Object { $_ -eq '{' }).Count
$closeBraces = ($js.ToCharArray() | Where-Object { $_ -eq '}' }).Count
Write-Output "Braces: { = $openBraces, } = $closeBraces, Delta = $($openBraces - $closeBraces)"

$openParens = ($js.ToCharArray() | Where-Object { $_ -eq '(' }).Count
$closeParens = ($js.ToCharArray() | Where-Object { $_ -eq ')' }).Count
Write-Output "Parentheses: ( = $openParens, ) = $closeParens, Delta = $($openParens - $closeParens)"

$openBrackets = ($js.ToCharArray() | Where-Object { $_ -eq '[' }).Count
$closeBrackets = ($js.ToCharArray() | Where-Object { $_ -eq ']' }).Count
Write-Output "Square Brackets: [ = $openBrackets, ] = $closeBrackets, Delta = $($openBrackets - $closeBrackets)"
