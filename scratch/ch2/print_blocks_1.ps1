$html = [System.IO.File]::ReadAllText("chapter_2_backup.html", [System.Text.Encoding]::UTF8)

function Print-Block($term, $maxLen) {
    $idx = $html.IndexOf($term)
    if ($idx -ge 0) {
        $start = [Math]::Max(0, $idx - 100)
        $len = [Math]::Min($maxLen, $html.Length - $start)
        Write-Host "================== [$term] =================="
        Write-Host $html.Substring($start, $len)
        Write-Host "`n"
    }
}

Print-Block "התמונה הגדולה: איך הגענו לכאן" 2000
Print-Block "תרשים מפורט: האנטומיה השלמה" 2500
Print-Block "חמשת המרכיבים של מערכת הצפנה" 2500
