$html = [System.IO.File]::ReadAllText('chapter_2_backup_before_all_enrich.html', [System.Text.Encoding]::UTF8)

$sections = @(
    @{ Id = 'tab-fundamentals'; Out = 'scratch/orig_tab1.html' },
    @{ Id = 'tab-classical'; Out = 'scratch/orig_tab2.html' },
    @{ Id = 'tab-symmetric'; Out = 'scratch/orig_tab3.html' },
    @{ Id = 'tab-modes'; Out = 'scratch/orig_tab4.html' },
    @{ Id = 'tab-asymmetric'; Out = 'scratch/orig_tab5.html' },
    @{ Id = 'tab-auth'; Out = 'scratch/orig_tab6.html' }
)

for ($i = 0; $i -lt $sections.Count; $i++) {
    $id = $sections[$i].Id
    $m = [regex]::Match($html, "<section\b[^>]*id=['""]" + $id + "['""][^>]*>")
    $start = $m.Index
    if ($i -lt $sections.Count - 1) {
        $nextId = $sections[$i+1].Id
        $nextM = [regex]::Match($html, "<section\b[^>]*id=['""]" + $nextId + "['""][^>]*>")
        $end = $nextM.Index
    } else {
        $end = $html.IndexOf('</main>', $start)
    }
    $content = $html.Substring($start, $end - $start)
    [System.IO.File]::WriteAllText($sections[$i].Out, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Extracted $id : $($content.Length) bytes to $($sections[$i].Out)"
}
