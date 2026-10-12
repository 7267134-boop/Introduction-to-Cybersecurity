$text = [System.IO.File]::ReadAllText("scratch\ch1\slice_tail.html", [System.Text.Encoding]::UTF8)
$opens = [regex]::Matches($text, '<div[\s>]').Count
$closes = [regex]::Matches($text, '</div>').Count
Write-Host "slice_tail.html: opens=$opens closes=$closes delta=$($opens - $closes)"
