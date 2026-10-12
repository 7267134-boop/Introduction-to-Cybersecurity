$ErrorActionPreference = "Stop"

function InsertBridge($filePath, $bridgeHtml) {
    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    $marker = '<div style="clear: both; width: 100%; height: 1px;"></div>'
    $idx = $content.IndexOf($marker)
    if ($idx -lt 0) {
        throw "Marker not found in $filePath"
    }
    
    # Check if already inserted
    if ($content.Contains("Summary Takeaway & Narrative Bridge")) {
        Write-Host "Bridge already present in $filePath, skipping."
        return
    }
    
    $before = $content.Substring(0, $idx).TrimEnd()
    $after = $content.Substring($idx)
    
    $newContent = $before + "`r`n`r`n" + $bridgeHtml + "`r`n`r`n" + $after
    [System.IO.File]::WriteAllText($filePath, $newContent, [System.Text.Encoding]::UTF8)
    Write-Host "Successfully inserted bridge into $filePath"
}

# 1. Tab 1
$bridge1 = @'
                        <!-- Summary Takeaway & Narrative Bridge to Tab 1.2 -->
                        <div class="mt-8 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-r-4 border-emerald-500 p-6 rounded-l-2xl shadow-xs">
                            <h4 class="font-black text-emerald-950 text-base mb-2 flex items-center gap-2">
                                <span>🎯</span>
                                <span>סיכום היחידה והגשר לסעיף 1.2 (עולם האיומים ושיטות חדירה)</span>
                            </h4>
                            <p class="text-slate-700 text-sm leading-relaxed">
                                לאחר שהגדרנו את יעדי האבטחה (משולש ה-CIA והנגזרות שלו) וראינו כיצד דרישות אלו מתנגשות עם ביצועים, פתיחות עסקית ופרטיות, עולה השאלה הקריטית: <strong>מי עומד בצד השני של המתרס ומנסה לנפץ את שיווי המשקל הזה?</strong> בסעיף הבא נכיר את שדה הקרב: ארבעת נכסי המערכת, ארבע הסכנות המרכזיות, שמונה שיטות החדירה, ומקרה הבוחן המכונן של תולעת <strong>Stuxnet</strong> שהמחישה כיצד תוקפים עוקפים אפילו בידוד פיזי מוחלט (Air-Gap).
                            </p>
                        </div>
'@
InsertBridge("scratch/ch1/tab1_cia.html", $bridge1)

# 2. Tab 2
$bridge2 = @'
                        <!-- Summary Takeaway & Narrative Bridge to Tab 1.3 -->
                        <div class="mt-8 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-r-4 border-emerald-500 p-6 rounded-l-2xl shadow-xs">
                            <h4 class="font-black text-emerald-950 text-base mb-2 flex items-center gap-2">
                                <span>🎯</span>
                                <span>סיכום היחידה והגשר לסעיף 1.3 (דוח Verizon וניהול סיכונים)</span>
                            </h4>
                            <p class="text-slate-700 text-sm leading-relaxed">
                                ראינו את שמונה שיטות החדירה וכיצד תוקפים מנצלים את החוליה האנושית וחולשות תוכנה (כפי שהומחש ב-Stuxnet). אך ארגון אינו יכול להתגונן מפני כל איום אפשרי בתקציב בלתי מוגבל. כיצד מנהל אבטחה מקבל החלטות מושכלות היכן להשקיע את כספו? בסעיף הבא (1.3) נבחן את דוח הפריצות האמפירי של <strong>Verizon</strong> ואת ארבע הגישות המדעיות להערכת סיכונים וחישוב כדאיות בקרות.
                            </p>
                        </div>
'@
InsertBridge("scratch/ch1/tab2_threats.html", $bridge2)

# 3. Tab 3
$bridge3 = @'
                        <!-- Summary Takeaway & Narrative Bridge to Tab 1.4 -->
                        <div class="mt-8 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-r-4 border-emerald-500 p-6 rounded-l-2xl shadow-xs">
                            <h4 class="font-black text-emerald-950 text-base mb-2 flex items-center gap-2">
                                <span>🎯</span>
                                <span>סיכום היחידה והגשר לסעיף 1.4 (חקיקה, אתיקה ופרטיות)</span>
                            </h4>
                            <p class="text-slate-700 text-sm leading-relaxed">
                                למדנו לחשב את הכדאיות הכלכלית של כל בקרת אבטחה ולמדוד סיכונים באופן כמותי. אך האבטחה אינה פועלת בוואקום טכנולוגי וכלכלי: היא כפופה לחוקי המדינה, לזכויות האזרח ולסטנדרטים אתיים. בסעיף הבא (1.4) נבחן את המסגרת המשפטית, חוק הפרטיות 1974, קניין רוחני, ואת הטכנולוגיות המאפשרות שמירה על אנונימיות הגולשים ברשת (Tor ו-Crowds).
                            </p>
                        </div>
'@
InsertBridge("scratch/ch1/tab3_standards.html", $bridge3)

# 4. Tab 4
$bridge4 = @'
                        <!-- Summary Takeaway & Narrative Bridge to Chapter 2 -->
                        <div class="mt-8 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-r-4 border-emerald-500 p-6 rounded-l-2xl shadow-xs">
                            <h4 class="font-black text-emerald-950 text-base mb-2 flex items-center gap-2">
                                <span>🎯</span>
                                <span>סיכום פרק 1 והגשר לפרק 2 (הכלים הקריפטוגרפיים)</span>
                            </h4>
                            <p class="text-slate-700 text-sm leading-relaxed">
                                השלמנו את מיפוי שדה הקרב: הגדרנו מה מגינים (CIA), מי תוקף (סכנות ושיטות חדירה), כיצד מתמחרים הגנה (דוח Verizon וניהול סיכונים), ומהם גבולות החוק והפרטיות. אך כדי ליישם את כל ההגנות הללו בפועל, אנו זקוקים לנשק החזק ביותר במדע אבטחת המידע: <strong>הקריפטוגרפיה</strong>. בפרק 2 נצלול אל השפה הסודית של המתמטיקה: מצפנים קלאסיים ועד צפני בלוק מודרניים (AES), מפתח ציבורי (RSA) ותשתיות אמון דיגיטליות (PKI).
                            </p>
                        </div>
'@
InsertBridge("scratch/ch1/tab4_privacy.html", $bridge4)

Write-Host "All Chapter 1 bridges successfully injected!"
