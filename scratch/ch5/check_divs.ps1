$slices = @(
    'sidebar_and_head.html',
    'tab1_os_basics.html',
    'tab2_linux_dac.html',
    'tab3_windows_nt.html',
    'tab4_access_matrix_capabilities.html',
    'tab5_trusted_systems_hardening.html',
    'slice_modal_sims_head.html',
    'slice_unit1_questions.html',
    'slice_unit2_questions.html',
    'slice_unit3_questions.html',
    'slice_unit4_questions.html',
    'slice_unit5_questions.html',
    'slice_modal_js.html'
)

foreach ($s in $slices) {
    $path = Join-Path 'scratch\ch5\' $s
    $content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
    $open = ([regex]::Matches($content, '<div(\s+[^>]*)?>')).Count
    $close = ([regex]::Matches($content, '</div>')).Count
    $d = $open - $close
    Write-Host "$s : open=$open, close=$close, delta=$d"
}
