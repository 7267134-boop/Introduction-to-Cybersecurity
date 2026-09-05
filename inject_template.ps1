$tpl = [System.IO.File]::ReadAllText((Resolve-Path 'template_index.html'), [System.Text.Encoding]::UTF8)
$b64 = [System.IO.File]::ReadAllText((Resolve-Path 'hero_b64.txt'), [System.Text.Encoding]::UTF8).Trim()
$out = $tpl.Replace('__HERO_B64__', $b64)
[System.IO.File]::WriteAllText((Resolve-Path 'index.html'), $out, [System.Text.Encoding]::UTF8)
Write-Output "index.html regenerated with pristine Hebrew! Length: $($out.Length)"
