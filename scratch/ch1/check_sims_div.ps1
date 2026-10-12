$text = [System.IO.File]::ReadAllText("scratch\ch1\simulations_store_ch1.html", [System.Text.Encoding]::UTF8)
$opens = [regex]::Matches($text, '<div[\s>]').Count
$closes = [regex]::Matches($text, '</div>').Count
Write-Host "simulations_store_ch1.html: opens=$opens closes=$closes delta=$($opens - $closes)"
