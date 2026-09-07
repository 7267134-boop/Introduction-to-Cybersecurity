[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("chapter_2.html", [System.Text.Encoding]::UTF8)

$anchors = @(
    "1. עקרון קרקהופס",
    "2. אסטרטגיות פיצוח",
    "3. עקרונות שנון",
    "4. סוגי בטיחות",
    "צופן קיסר (Caesar Cipher)",
    "צופן ויז'ניר (Vigenère Cipher)",
    "שלושת דורות האלגוריתמים הבולטים",
    "מצבי פעולה של צופני גוש",
    "ארבעת האלגוריתמים הגדולים",
    "מהי פונקציית גיבוב (Hash Function)?",
    "קוד אימות מסרים (MAC"
)

foreach ($a in $anchors) {
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i].IndexOf($a) -ge 0) {
            Write-Output ("Anchor '{0}' found at line {1}" -f $a, ($i + 1))
            break
        }
    }
}
