$targetChar = [char]0x05E2 + [char]0x05DE + [char]0x05D5 + [char]0x05D3 + [char]0x05D9 + [char]0x05DD
Get-ChildItem -Path 'scratch\ch2\*.html' | ForEach-Object {
    $file = $_.FullName
    $lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i].Contains($targetChar)) {
            Write-Output ($_.Name + ' : Line ' + ($i + 1) + ' : ' + $lines[$i].Trim())
        }
    }
}
