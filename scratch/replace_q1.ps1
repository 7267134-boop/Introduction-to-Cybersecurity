$curr = Get-Location
$f = Join-Path $curr "chapter_1.html"
$content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)

# 1. Replace Q 1.1.1 (FIPS 199 -> CIA Inherent Conflicts)
$oldQ111 = [regex]::Match($content, '(?s)<details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">\s*<summary[^>]*>\s*<span>שאלה 1\.1\.1:.*?<\/details>').Value

$newQ111 = @'
<details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 1.1.1: מהו הקונפליקט המובנה בין יעדי משולש ה-CIA (בדגש על סודיות מול זמינות), וכיצד מנהל אבטחה קובע את נקודת האיזון בעולם האמיתי?</span>
                    <span class="text-emerald-600 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> צוות אבטחה בבנק מקוון דורש להחיל הצפנה כבדה (AES-256 עם מפתחות מתחלפים בכל שאילתה) ואימות רב-שלבי הכולל סיסמה, טוקן חומרתי וטביעת אצבע בכל פעולה. מנהל התשתיות טוען כי המערכת קורסת תחת עומס החישובים, זמן התגובה של האתר עלה מ-0.2 שניות ל-8 שניות, ולקוחות נוטשים בהמוניהם. כיצד מוגדר הקונפליקט המובנה, וכיצד פותרים אותו?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> משולש ה-CIA כולל מתח מתמיד בין קודקודיו. אם ננעל שרת בכספת בונקר מנותקת מכל רשת, השגנו 100% סודיות ו-100% שלמות, אך הזמינות היא אפס. מנגד, אם נפתח את כל הנתונים ללא שום סיסמה כדי לספק זמינות מקסימלית, הסודיות והשלמות מושמדות.
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <em>השפעת הסודיות על הזמינות:</em> מנגנוני הצפנה דורשים מחזורי שעון מעבד (CPU Cycles). הצפנה סימטרית על כל בית נתונים בבסיס הנתונים מעמיסה על ה-I/O. אימות קפדני מחייב שמירת State של Session ומכביד על זיכרון השרת.
                        2. <em>השפעת הזמינות על הסודיות:</em> ארכיטקטורת High Availability מחייבת שכפול נתונים לשרתים נוספים (Replication, Load Balancing). כל עותק נוסף מגדיל פיזית את משטח התקיפה (Attack Surface) ואת הסיכון לדליפת נתונים.
                        3. <em>הפתרון המעשי:</em> סיווג נכסים דיפרנציאלי. מידע רגיש מוצפן בקפדנות; מידע ציבורי מוזן דרך שרתי מטמון (Cache/CDN) ללא מנגנוני נעילה כבדים.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        מלכודת קלאסית היא להניח ש"יותר אבטחה היא תמיד טובה יותר". מערכת שאף משתמש אינו מסוגל לתפעל בשל עומס מנגנוני אבטחה מביאה למעקף אבטחה אנושי (Shadow IT, כתיבת סיסמאות על פתקים) או לקריסה עסקית.
                    </p>
                    <div class="p-2.5 rounded-xl bg-emerald-50 text-emerald-950 text-xs font-semibold border border-emerald-200">
                        🎯 שורה תחתונה ומסקנה טכנית: אבטחת מידע היא אמנות ניהול הפשרות (Trade-offs); לא ניתן למקסם את כל צלעות ה-CIA בו-זמנית, ויש להתאים את הבקרות לרמת הסיכון של הנכס.
                    </div>
                </div>
            </details>
'@

if ($oldQ111.Length -gt 0) {
    $content = $content.Replace($oldQ111, $newQ111)
    Write-Host "Replaced Open Question 1.1.1 successfully."
}

# 2. Replace MCQ 1 on FIPS 199 (lines ~3889)
$oldMcqFips = [regex]::Match($content, '(?s)<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">\s*<div class="mb-3 font-semibold">\s*<strong[^>]*>שאלה 1:.*?<\/div>\s*<\/details>\s*<\/div>').Value

$newMcqFips = @'
<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">
                        <div class="mb-3 font-semibold">
                            <span class="text-xs font-bold text-emerald-600 block mb-1">שאלה 1 • מושגי יסוד</span>
                            <strong class="text-xs md:text-sm text-slate-900">מהו המתח המובנה (Trade-off) המרכזי בין סודיות (Confidentiality) לזמינות (Availability) בארכיטקטורת מערכות מידע?</strong>
                        </div>
                        <div class="space-y-2 text-xs">
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: הצפנה כבדה אינה מגדילה זמינות, אלא מעמיסה על משאבי המערכת ועלולה להאט אותה.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">א</span>
                                <span>הצפנת כל מסדי הנתונים מגדילה את הזמינות משום שהיא מייעלת את גודל הקבצים בדיסק.</span>
                            </button>
                            <button onclick="handleOptionClick(this, true, 'תשובה נכונה! בקרות סודיות מחמירות דורשות משאבי חישוב ואימות המאטים את הגישה, בעוד הגברת זמינות ע''י שכפול מידע מגדילה את משטח התקיפה.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ב</span>
                                <span>בקרות סודיות מחמירות דורשות עיבוד ואימות המאטים את הגישה, בעוד שכפול נתונים להגברת זמינות מרחיב את משטח התקיפה.</span>
                            </button>
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: סודיות וזמינות אינן זהות, ומנגנונים המיועדים לסודיות אינם מספקים מענה אוטומטי למתקפות מניעת שירות (DoS).')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ג</span>
                                <span>אין כל מתח בין השניים, משום שכל מנגנון הצפנה מבטיח באופן אוטומטי שרידות מוחלטת בפני מתקפות DoS.</span>
                            </button>
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: חוקי האבטחה חלים על כל מערכת, ולא ניתן לבטל לחלוטין את מגבלות הזמינות בענן.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ד</span>
                                <span>הקונפליקט קיים אך ורק במערכות ישנות, ואינו רלוונטי כלל למערכות ענן מודרניות.</span>
                            </button>
                        </div>
                        <div class="q-feedback mt-3 p-3 rounded-xl text-xs hidden"></div>
                        <details class="mt-3 text-xs text-slate-600">
                            <summary class="cursor-pointer font-bold text-emerald-700 hover:underline">הרחבה פדגוגית לפתרון 💡</summary>
                            <div class="mt-2 p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-200">
                                <p><strong>הרעיון המנחה:</strong> ניהול פשרות (Trade-offs) הוא ליבת התכנון באבטחת מידע.</p>
                                <p><strong>ניתוח מעמיק:</strong> ככל שמחמירים בבקרות גישה והצפנה כבדה, נדרשים יותר זמני עיבוד ושלבי אימות, המאטים את המשתמשים ומעמיסים על השרתים. מנגד, פיזור נתונים בשרתים מרובים להבטחת זמינות מקשה על הגנת הסודיות.</p>
                                <p><strong>שורה תחתונה:</strong> נקודת האיזון נקבעת לפי הערכת סיכונים וסיווג החשיבות של כל נכס בארגון.</p>
                            </div>
                        </details>
                    </div>
'@

if ($oldMcqFips.Length -gt 0) {
    $content = $content.Replace($oldMcqFips, $newMcqFips)
    Write-Host "Replaced MCQ 1 (FIPS) successfully."
}

# 3. Replace STRIDE in Q 1.2.2 (lines ~4207)
$content = $content.Replace(
    'שאלה 1.2.2: כיצד מודל האיומים STRIDE של מיקרוסופט ממפה איומים לקודקודי ה-CIA, ומהו הערך המוסף של קטגוריית ה-Elevation of Privilege לעומת שאר הקטגוריות?',
    'שאלה 1.2.2: כיצד ארבע הסכנות המרכזיות (גניבה, השבתה, חשיפה, שינוי) ממפות את יעדי התוקפים, ומהי ההבחנה המכרעת בין גניבת משאבים לגניבת מידע?'
)
$content = $content.Replace(
    'מפתח תוכנה נדרש למפות איומים ברכיב תקשורת חדש לפי STRIDE. הוא תוהה מדוע נדרשות 6 קטגוריות שונות כאשר משולש ה-CIA מכיל רק 3 קודקודים, וכיצד Elevation of Privilege משתלב במודל.',
    'מנהל אבטחה בוחן אירוע סייבר שבו שרתי הארגון פעלו בעומס של 100% מבלי שאף קובץ נמחק או דלף. הצוות חלוק: האם מדובר בפגיעה בזמינות (DoS) או בגניבת משאבים (Theft)? כיצד מנתחים זאת?'
)
$content = $content.Replace(
    'מודל STRIDE מרחיב את מושגי ה-CIA ל-6 נקודות מבט של התוקף: Spoofing (התחזות), Tampering (שינוי), Repudiation (הכחשה), Information Disclosure (חשיפת מידע), Denial of Service (מניעת שירות), ו-Elevation of Privilege (הסלמת הרשאות).',
    'ארבע הסכנות המרכזיות מגדירות את ההשלכה הסופית: 1. גניבת משאבים (כריית קריפטו, ניצול רוחב פס); 2. פגיעה בזמינות (DoS); 3. פגיעה בסודיות (יירוט והדלפה); 4. שינוי והשחתה (Integrity).'
)

# 4. Replace Slowloris MCQ (lines ~4516)
$oldSlowloris = [regex]::Match($content, '(?s)<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">\s*<div class="mb-3 font-semibold">\s*<strong[^>]*>מה מייחד את מתקפת ה-Slowloris.*?<\/div>\s*<\/details>\s*<\/div>').Value

$newSlowloris = @'
<div class="border border-slate-200 rounded-2xl bg-white p-4 shadow-sm">
                        <div class="mb-3 font-semibold">
                            <span class="text-xs font-bold text-emerald-600 block mb-1">שאלה 3 • שיטות חדירה ותקיפה</span>
                            <strong class="text-xs md:text-sm text-slate-900">מדוע תקיפת תולעת Stuxnet נחשבת לאבן דרך היסטורית באבטחת מידע, וכיצד הצליחה לחדור לרשת מבודדת פיזית (Air-Gapped)?</strong>
                        </div>
                        <div class="space-y-2 text-xs">
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: Stuxnet לא השתמשה בהצפת DoS פשוטה, אלא הייתה נוזקה מתוחכמת וממוקדת במיוחד.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">א</span>
                                <span>היא הפילה את הרשת באמצעות מתקפת DoS מבוזרת ממיליוני מחשבים ברחבי העולם.</span>
                            </button>
                            <button onclick="handleOptionClick(this, true, 'תשובה נכונה! Stuxnet ניצלה 4 פרצות יום-אפס ודיסק-און-קי פיזיים כדי לעקוף בידוד אווירי, והתמקדה בבקרי PLC של צנטריפוגות תוך זיוף אותות לבקרה.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ב</span>
                                <span>היא עקפה בידוד אוויר באמצעות התקני USB נגועים ו-4 פרצות Zero-Day, ופגעה בבקרי PLC של צנטריפוגות תוך זיוף נתונים למפעילי הבקרה.</span>
                            </button>
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: תקיפת Stuxnet כוונה לתעשייה הגרעינית ולא גנבה כרטיסי אשראי.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ג</span>
                                <span>היא התמקדה בגניבת כרטיסי אשראי של עובדי המפעל באמצעות מיילים של פישינג.</span>
                            </button>
                            <button onclick="handleOptionClick(this, false, 'הסבר שגוי: Stuxnet פעלה בסביבת Windows מול Siemens Step 7 ולא בלינוקס בלבד.')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-start gap-2.5">
                                <span class="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center font-mono text-[10px] text-slate-500 shrink-0 mt-0.5">ד</span>
                                <span>היא פגעה רק במחשבי לינוקס ישנים באמצעות סיסמאות ברירת מחדל של root.</span>
                            </button>
                        </div>
                        <div class="q-feedback mt-3 p-3 rounded-xl text-xs hidden"></div>
                        <details class="mt-3 text-xs text-slate-600">
                            <summary class="cursor-pointer font-bold text-emerald-700 hover:underline">הרחבה פדגוגית לפתרון 💡</summary>
                            <div class="mt-2 p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-200">
                                <p><strong>הרעיון המנחה:</strong> שילוב בין אבטחה דיגיטלית לפיזית וסכנת ה-Rootkit בסביבות SCADA/ICS.</p>
                                <p><strong>ניתוח מעמיק:</strong> Stuxnet שינתה את תדרי הסיבוב של צנטריפוגות הגז בנתנז, ובו-זמנית שידרה למסכי הפיקוח תמונת מצב תקינה לחלוטין (Man-in-the-Middle על הבקרים), מה שמנע גילוי מוקדם.</p>
                                <p><strong>שורה תחתונה:</strong> בידוד רשת אינו מספק אם אין בקרות קפדניות על הכנסת מדיית אחסון פיזית (USB) לארגון.</p>
                            </div>
                        </details>
                    </div>
'@

if ($oldSlowloris.Length -gt 0) {
    $content = $content.Replace($oldSlowloris, $newSlowloris)
    Write-Host "Replaced MCQ 3 (Slowloris -> Stuxnet) successfully."
}

[System.IO.File]::WriteAllText($f, $content, [System.Text.Encoding]::UTF8)
Write-Host "Saved purged questions updates."
