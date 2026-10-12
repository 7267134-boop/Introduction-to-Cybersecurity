$path = 'chapter_2.html'
$lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)

$newLines = New-Object System.Collections.Generic.List[string]

$skip = $false
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line.Contains("2. <strong>מנגנוני ביטול תעודות (Revocation):</strong>")) {
        $newLines.Add('                        2. <strong>מנגנון רשימת ביטול תעודות (CRL - Certificate Revocation List):</strong>')
        $newLines.Add('                        אם מפתח פרטי נחשף או חברה פשטה רגל לפני תום תוקף התעודה:')
        $newLines.Add('                        - רשות האישורים (CA) מנפיקה ומפרסמת באופן תקופתי קובץ חתום דיגיטלית המכיל את המספרים הסידוריים (Serial Numbers) של כל התעודות שנפסלו לפני מועד פקיעתן, יחד עם חותמת זמן של העדכון הבא.')
        $newLines.Add('                        - הדפדפן מוריד את קובץ ה-CRL, מאמת את חתימת ה-CA עליו, ומוודא שהתעודה המוצגת אינה מופיעה ברשימת הביטול.')
        $newLines.Add('                        - <em>אתגרים מבניים ב-CRL:</em> קובץ ה-CRL גדל בהתמדה ככל שיותר תעודות מבוטלות, ונוצר חלון פגיעות (Vulnerability Window) בין הרגע שבו מפתח נגנב לבין מועד הפצת קובץ ה-CRL המעודכן הבא.')
        $skip = $true
        continue
    }
    if ($skip) {
        if ($line.Trim() -eq '</p>') {
            $skip = $false
            $newLines.Add($line)
        }
        continue
    }
    $newLines.Add($line)
}

[System.IO.File]::WriteAllLines($path, $newLines.ToArray(), (New-Object System.Text.UTF8Encoding($false)))
Write-Output "Successfully replaced OCSP block in chapter_2.html!"
