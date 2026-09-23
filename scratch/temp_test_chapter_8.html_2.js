`, מאפייני `onerror`, סכמות `javascript:`).
                        זיהוי Path Traversal (`../../etc/passwd`).
                        זיהוי הזרקת פקודות מערכת (Command Injection: `;`, `&&`, `|`).
                        - <strong>אכיפת הגנות התנהגותיות:</strong> הגבלת קצב בקשות (Rate Limiting להגנה מפני Brute Force על דפי התחברות), זיהוי בוטים וסורקי פגיעות אוטומטיים.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        WAF אינו מחליף כתיבת קוד מאובטח! תוקפים מיומנים עוקפים חוקי WAF בעזרת קידודי תווים מורכבים (Double URL Encoding, Unicode Smuggling, SQL Comment Obfuscation). תיקון החולשה בקוד המקור (כמו שימוש ב-Prepared Statements) הוא הפתרון הדטרמיניסטי היחיד.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: חומת אש רשתית מגנה על פורטים ורשתות; WAF מגן על לוגיקת האפליקציה בשכבה 7 מפני מתקפות Web (SQLi, XSS, RCE) באמצעות פירוק HTTPS ובדיקה סמנטית של בקשות ה-HTTP.
                    </div>
                </div>
            </details>
        </div>

        <!-- MCQ Questions List -->
        <div class="mcq-questions-list space-y-6">
            <div class="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl mb-4 text-xs md:text-sm text-indigo-900 leading-relaxed">
                <strong>🎯 תרגול שאלות אמריקאיות:</strong> בחנו את הבנתכם בסוגי חומות אש (Stateful מול Stateless), שרתי Proxy, ארכיטקטורת DMZ, ו-WAF.
            </div>

            <!-- MCQ 8.3.1 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.3.1">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 1 (8.3.1): מדוע חומת אש מודעת-מצב (Stateful Inspection) מאובטחת בהרבה מחומת אש חסרת-מצב (Stateless Packet Filter)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.3.1</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_3_1_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי היא מצפינה את כל חבילות המידע ב-AES-256.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_3_1_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי היא עוקבת אחר מצב החיבור בטבלת מצבים דינמית, ומאשרת חבילות נכנסות אך ורק אם הן מהוות מענה חוקי לחיבור שיזם מחשב פנימי ברשת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_1_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי היא אינה זקוקה לחיבור חשמל קבוע.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_1_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. כי היא מאפשרת שימוש בסיסמאות קצרות בלבד.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_3_1_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> חומת אש עוסקת בסינון תעבורה ולא בהצפנת כל חבילות הרשת.
                </div>
                <div id="q8_3_1_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> בחומת אש Stateful, פורטים אינם נשארים פתוחים לכל דורש. ה-State Table רושמת כל חיבור יוצא, ומאפשרת תנועה נכנסת אך ורק אם היא תואמת לחיבור שכבר נפתח מתוך הארגון ומספרי הסדרה שלה תקינים. תעבורה יזומה מבחוץ נחסמת כברירת מחדל.
                </div>
                <div id="q8_3_1_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> מכשיר אבטחה הוא חומרה הדורשת הזנת חשמל.
                </div>
                <div id="q8_3_1_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין קשר לאורך סיסמאות.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.3.1</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ניהול מצב (Context & State Tracking) לעומת בדיקה מבודדת של מנות בודדות.</p>
                        <p><strong>ניתוח מעמיק:</strong> חומת אש Stateless מחייבת פתיחה קבועה של כל הפורטים הזמניים ($>1023$) לקבלת תשובות, מה שחושף את הרשת לסריקות וחדירות. Stateful סוגרת את כל הפורטים הרמטית ופותחת "חלון זמן מדויק" אך ורק למענה הספציפי של השרת שאליו פנה הלקוח.</p>
                        <p><strong>שורה תחתונה:</strong> Stateful Firewall מונעת חדירות באמצעות אישור תגובות לחיבורים יזומים בלבד.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.3.2 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.3.2">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 2 (8.3.2): מהו העיקרון המבני המרכזי של שרת תיווך ברמת האפליקציה (Application-Level Gateway / Proxy)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.3.2</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, true, 'q8_3_2_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. שבירה הרמטית של חיבור ה-TCP לשני חיבורים נפרדים (לקוח-פרוקסי ופרוקסי-שרת), ופירוק מלא של שכבת האפליקציה לבדיקת תוכן הפקודות.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_2_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. העברת מנות IP ישירות במהירות המרבית ללא בדיקת תוכן.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_2_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. בדיקת כתובות MAC של כרטיס הרשת בלבד.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_2_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. חסימת כל הגישה לאינטרנט בימי חג.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_3_2_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> בשונה מחומות אש רגילות המעבירות מנות (Forwarding), שרת Proxy קוטע את התקשורת לחלוטין. הוא משמש כשרת מול הלקוח וכרוכש מול היעד, ומפענח את פרוטוקול האפליקציה (L7) כדי לבצע סינון סמנטי של פקודות ותכנים.
                </div>
                <div id="q8_3_2_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זוהי פעולת נתב או חומת אש Stateless פשוטה.
                </div>
                <div id="q8_3_2_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> כתובות MAC שייכות לשכבה 2, בעוד פרוקסי אפליקטיבי פועל בשכבה 7.
                </div>
                <div id="q8_3_2_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין קשר לחגים ומועדים.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.3.2</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> בידוד מוחלט של שכבות הרשת והתחבורה (Network Decoupling).</p>
                        <p><strong>ניתוח מעמיק:</strong> כשתוקף שולח מנות מעוותות או מנסה לבצע מתקפות ברמת ה-IP/TCP stack, הוא פוגע רק ב-Proxy. שרת היעד המוגן מקבל חיבור חדש ונקי שנבנה מחדש ע"י ה-Proxy, מה שמספק רמת בידוד עליונה.</p>
                        <p><strong>שורה תחתונה:</strong> שרת Proxy שובר את חיבור ה-TCP ומנתח את שכבה 7 באופן מלא.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.3.3 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.3.3">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 3 (8.3.3): מהו כלל הברזל של זרימת תקשורת לגבי שרתים המוצבים באזור מפורז (DMZ)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.3.3</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_3_3_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. שרתי ה-DMZ רשאים להתחבר באופן חופשי לכל מחשב ברשת הפנימית בכל שעה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_3_3_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. שרתים ב-DMZ אינם רשאים לעולם ליזום חיבורים לכיוון הרשת הארגונית הפנימית (Inbound to Intranet blocked), כדי שפריצה לשרת Web לא תאפשר חדירה לרשת החברה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_3_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. אסור לאף משתמש באינטרנט לגלוש לשרתי ה-DMZ.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_3_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. שרתי DMZ חייבים לרוץ ללא כתובת IP.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_3_3_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> מתן גישה יזומה מה-DMZ לרשת הפנימית מבטל לחלוטין את מטרת ה-DMZ וחושף את הארגון לפריצה מיידית.
                </div>
                <div id="q8_3_3_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> הכלל החשוב ביותר בארכיטקטורת DMZ הוא: חומת האש הפנימית חוסמת כל יוזמת חיבור שמקורה ב-DMZ כלפי ה-Intranet. אם תוקף משיג שליטה מלאה בשרת ה-Web החשוף, הוא נשאר מבודד ב-DMZ ואינו יכול לפנות למחשבי החברה.
                </div>
                <div id="q8_3_3_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> שרתי DMZ נועדו במפורש לשרת לקוחות מהאינטרנט.
                </div>
                <div id="q8_3_3_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> שרתי רשת חייבים כתובת IP כדי לתקשר.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.3.3</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> כיווניות של יוזמות תקשורת (Initiation Directionality).</p>
                        <p><strong>ניתוח מעמיק:</strong> הרשת הפנימית רשאית לפנות ל-DMZ (למשל לצורך משיכת דואר או עדכון אתר), אך ה-DMZ לעולם אינו רשאי ליזום פניות פנימה. שמירה על עקרון זה מבטיחה שנקודת פריצה ב-DMZ לא תהפוך למסדרון כניסה לרשת הפנימית.</p>
                        <p><strong>שורה תחתונה:</strong> חסימת תעבורה יזומה מ-DMZ ל-Intranet היא לב האבטחה של אזור מפורז.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.3.4 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.3.4">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 4 (8.3.4): מהי המשמעות של מדיניות Default Deny בספר החוקים של חומת אש?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.3.4</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, true, 'q8_3_4_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כל חבילת מידע שלא הוגדר עבורה חוק מפורש המאשר אותה נחסמת ונזרקת (Drop/Reject) ע"י החוק האחרון בטבלה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כל המשתמשים בארגון מוגדרים כאויבים של החברה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. חומת האש פועלת רק אם המנהל מקליד סיסמה פעם בשעה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. חומת האש מאפשרת את כל התעבורה כברירת מחדל אלא אם צויין אחרת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_3_4_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> גישת ה-Default Deny (רשימה לבנה) קובעת ששום תעבורה אינה מורשית למעט מה שהוגדר במפורש כנחוץ. החוק האחרון בכל ספר חוקים הוא חוק חסימה גורף (`DROP ANY ANY`).
                </div>
                <div id="q8_3_4_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זוהי פרשנות שגויה של המונח.
                </div>
                <div id="q8_3_4_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> חומת אש רצה אוטונומית ברקע.
                </div>
                <div id="q8_3_4_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זוהי הגדרה של Default Allow (הפוך לחלוטין).
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.3.4</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> צמצום משטח התקיפה (Attack Surface Minimization).</p>
                        <p><strong>ניתוח מעמיק:</strong> במדיניות Default Deny, כל שירות שאינו מוכר או שנפתח בטעות נחסם אוטומטית. רק תעבורה שעברה תהליך אישור מפורש זוכה לחוק מתיר (Allow), מה שמבטיח שליטה מלאה בנעשה ברשת.</p>
                        <p><strong>שורה תחתונה:</strong> Default Deny חוסמת כל תעבורה שלא אושרה במפורש.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.3.5 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.3.5">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 5 (8.3.5): מדוע חומת אש רשתית רגילה אינה מסוגלת לבלום מתקפות כגון SQL Injection או XSS, ומדוע נדרשת חומת אש אפליקטיבית (WAF)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.3.5</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי חומת אש רגילה אינה פועלת בפרוטוקול IP.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_3_4_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי המתקפות מועברות בתוך תעבורת HTTP/HTTPS חוקית בפורטים 80/443 שחומת האש הרשתית מחויבת לאשר; רק WAF מפענח את שכבה 7 ובודק את הפרמטרים, העוגיות ותוכן הבקשה מפני קוד זדוני.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי SQL Injection מתבצע רק דרך כבלי טלפון ישנים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_3_4_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. חומת אש רגילה דווקא חוסמת SQL Injection באופן מלא כברירת מחדל.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_3_4_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> חומת אש רשתית פועלת בדיוק על גבי פרוטוקול IP.
                </div>
                <div id="q8_3_4_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> חומת אש רשתית רואה חיבור תקין לחלוטין לפורט 443 ומעבירה אותו. היא אינה מבינה שורות SQL או סקריפטים. רק WAF מפענח את פרוטוקול ה-HTTP בשכבה 7 ומנתח את הקלט המועבר בפרמטרים כדי לחסום מטעני תקיפה.
                </div>
                <div id="q8_3_4_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> SQLi מתבצע על גבי תעבורת Web רגילה.
                </div>
                <div id="q8_3_4_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> חומת אש רגילה אינה בודקת תוכן אפליקטיבי ולכן עיוורת לחלוטין ל-SQLi.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.3.5</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההבחנה בין הגנת תשתית (L3/L4) להגנת לוגיקת תוכן (L7).</p>
                        <p><strong>ניתוח מעמיק:</strong> כפי שחומת שער אינה בודקת את תוכן השיחה של אנשים מורשים שנכנסו, כך חומת אש רשתית אינה בודקת מה מועבר בתוך חיבור ה-HTTPS. ה-WAF מתמחה בבדיקה דקדוקית של שפת ה-HTTP ומסוגל לסנן פקודות זדוניות בתוך בקשות תמימות למראה.</p>
                        <p><strong>שורה תחתונה:</strong> WAF מתמחה בהגנה על שכבה 7 מפני מתקפות אפליקטיביות העוברות בפורטים פתוחים.</p>
                    </div>
                </details>
            </div>
        </div>
    </div>

    <!-- SUB-CHAPTER 8.4: tab-ipsec -->
    <div id="questions-tab-ipsec">
        <!-- Open Questions List -->
        <div class="open-questions-list space-y-4">
            <div class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl mb-4 text-xs md:text-sm text-blue-900 leading-relaxed">
                <strong>💡 שאלות מנחות לחידוד והעמקה:</strong> שאלות אלו עוסקות באבטחה בשכבות 2 ו-3: חולשות WEP ברשתות אלחוטיות (IV reuse & FMS attack), לחיצת היד של WPA2/WPA3 (4-Way Handshake, KRACK, Dragonfly), ארכיטקטורת IPsec (פרוטוקולי AH מול ESP), מצבי Transport מול Tunnel, ומנגנוני IKE, SAD ו-SPD.
            </div>

            <!-- Q 8.4.1 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.4.1: מה היו הכשלים הקריפטוגרפיים המובנים בפרוטוקול WEP (Wired Equivalent Privacy), ומדוע וקטור אתחול (IV) קצר של 24 ביט איפשר פריצה של מפתח הרשת בתוך דקות?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> תקן 802.11 המקורי הבטיח רמת אבטחה השקולה לרשת קווית באמצעות צופן הזרם RC4. כיצד שילוב של מפתח סטטי, IV קצרצר ובדיקת שלמות מסוג CRC32 מוטטו את כל מודל האבטחה של WEP?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> צופן זרם (Stream Cipher) הוא כמו מחולל מילות קוד סודיות: בכל פעם שאתה מערבב את המפתח עם מספר אקראי (IV), נוצר זרם סיביות שונה. אך אם המספר האקראי קצר מדי, הוא מתחיל לחזור על עצמו במהירות! ברגע ששתי הודעות מוצפנות באותו זרם בדיוק, חיבור XOR פשוט ביניהן מוחק את ההצפנה וחושף את שני הטקסטים המקוריים!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>מנגנון ההצפנה של WEP:</strong>
                        - מפתח משותף סטטי ($K$) באורך 40 או 104 ביט.
                        - וקטור אתחול גלוי ($IV$) באורך **24 ביט בלבד!**
                        - המפתח המוזן ל-RC4 הוא שרשור פשוט:
                        $$\text{RC4\_Key} = IV \ \Vert \ K$$
                        - ההצפנה: $C = P \oplus \text{RC4}(IV \Vert K)$.
                        2. <strong>כשל 1: חזרתיות IV (Keystream Reuse):</strong>
                        - מספר ה-IV האפשריים הוא רק $2^{24} \approx 16.7 \times 10^6$.
                        - ברשת אלחוטית עמוסה הפועלת בקצב של כמה מגה-ביטים בשנייה, כל מרחב ה-IV מתמצה בתוך פחות מיום עבודה (ועל פי פרדוקס ימי ההולדת, חזרות ראשונות מופיעות כבר אחרי כ-5,000 חבילות!).
                        - אם $C_1 = P_1 \oplus KS$ ו-$C_2 = P_2 \oplus KS$:
                        $$C_1 \oplus C_2 = (P_1 \oplus KS) \oplus (P_2 \oplus KS) = \mathbf{P_1 \oplus P_2}$$
                        זרם המפתח מתבטל, והתוקף מחלץ מידע בקלות.
                        3. <strong>כשל 2: מתקפת FMS (Fluhrer, Mantin, Shamir, 2001):</strong>
                        - חולשה פנימית באלגוריתם ה-KSA (Key Scheduling Algorithm) של RC4: כאשר משתמשים במפתחות המתחילים ב-IV ידוע, הבתים הראשונים של זרם המפתח חושפים מידע סטטיסטי על בתי המפתח הסודי $K$.
                        - איסוף של כמה עשרות אלפי מנות מאפשר שחזור מתמטי מלא של מפתח ה-WEP ללא Brute Force!
                        4. <strong>כשל 3: פגיעות שלמות ב-CRC32:</strong>
                        - WEP השתמש בפונקציית CRC32 (הליניארית מעל $GF(2)$) כבדיקת שלמות במקום ב-HMAC קריפטוגרפי.
                        - תוקף יכול לשנות סיביות בהודעה המוצפנת ולחשב בדיוק אילו סיביות לשנות ב-CRC המקודד, כך שהמנה תתקבל כתקינה ללא ידיעת המפתח!
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        כיום WEP נחשב לפרוטוקול שבור לחלוטין ואסור לשימוש על פי כל תקן אבטחה (כמו PCI-DSS).
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: WEP קרס עקב IV קצר (24 ביט) שגרם לחזרתיות זרם הצפנה, חולשת מפתח ב-RC4 (מתקפת FMS), ושימוש ב-CRC32 ליניארי שאינו מספק שלמות קריפטוגרפית.
                    </div>
                </div>
            </details>

            <!-- Q 8.4.2 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.4.2: כיצד פועלת לחיצת היד המרובעת (4-Way Handshake) ב-WPA2, כיצד מנוצלת חולשת KRACK, וכיצד WPA3 מונע מתקפות מילון לא מקוונות באמצעות פרוטוקול SAE (Dragonfly)?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> ב-WPA2-PSK, תוקף שמאזין באוויר ל-4-Way Handshake אינו רואה את הסיסמה. כיצד הוא בכל זאת מצליח לפצח את הסיסמה במחשב שלו במצב Offline, ומדוע מתקפת KRACK איפשרה איפוס מפתחות ללא ידיעת הסיסמה כלל?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> ב-WPA2, שני הצדדים מוכיחים שהם יודעים את הסיסמה ע"י הצפנת אתגרים הדדיים. אך מכיוון שהאתגרים והתשובות עוברים באוויר, התוקף יכול לקחת את ההקלטה הביתה, לנסות מיליארדי סיסמאות במחשב שלו, ולראות איזו סיסמה מתאימה לחשבון! ב-WPA3, התהליך מבוסס על "הוכחת אפס ידיעה" – אי אפשר לנחש סיסמאות במחשב בבית; כל ניחוש מחייב דיאלוג חי מול הנתב!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>לחיצת היד 4-Way Handshake ב-WPA2:</strong>
                        - שניהם מחזיקים ב-**PMK (Pairwise Master Key)** המופק מהסיסמה: $\text{PMK} = \text{PBKDF2}(\text{Passphrase}, \text{SSID}, 4096, 256)$.
                        - הצדדים מחליפים ערכים אקראיים: הנתב שולח $ANonce$, הלקוח עונה ב-$SNonce$.
                        - שני הצדדים מחשבים באופן עצמאי את מפתח ההפעלה הזמני:
                        $$\mathbf{PTK} = \text{PRF}(\text{PMK}, ANonce, SNonce, MAC_{\text{AP}}, MAC_{\text{Client}})$$
                        - ה-PTK כולל מפתחות הצפנה זמניים להצפנת חבילות ב-AES-CCMP.
                        2. <strong>מתקפת פיצוח סיסמה במצב לא מקוון (Offline Dictionary Attack):</strong>
                        - התוקף לוכד באוויר את הודעות 1 ו-2 של ה-Handshake.
                        - הודעה 2 כוללת חותמת אמינות (MIC - Message Integrity Code) המחושבת באמצעות ה-PTK.
                        - התוקף יכול כעת לנסות מיליוני סיסמאות במחשב חזק עם GPUs ללא שליחת אף חבילה לאוויר:
                        $$\text{Guess } P \to \text{Derive PMK} \to \text{Calculate PTK} \to \text{Compare MIC}$$
                        3. <strong>מתקפת KRACK (Key Reinstallation Attack, Mathy Vanhoef, 2017):</strong>
                        - מתמקדת בהודעה מספר 3 של ה-Handshake שבה ה-AP מורה ללקוח להתקין את ה-PTK.
                        - התוקף חוסם את הודעה 4 (אישור הלקוח). ה-AP שולח שוב את הודעה 3 (Retransmission).
                        - עקב פגם במימוש התקן בלקוחות (כגון Android ו-Linux), הלקוח התקין מחדש את אותו מפתח, מה שגרם **לאיפוס מונה המנות (Packet Nonce / Replay Counter) לאפס!**
                        - איפוס מונה בצופן זרם או ב-AES-GCM/CCMP גורם ל-Nonce Reuse ומאפשר פענוח תעבורה והזרקת מנות.
                        4. <strong>הפתרון ב-WPA3: פרוטוקול SAE (Simultaneous Authentication of Equals / Dragonfly):</strong>
                        - מבוסס על אלגוריתם Zero-Knowledge Proof וחילוף מפתחות Diffie-Hellman מוצמד סיסמה (PAKE).
                        - אין שידור של ערכים המאפשרים חישוב MIC במצב לא מקוון.
                        - תוקף המעוניין לנחש סיסמה חייב לבצע לחיצת יד מלאה ואינטראקטיבית מול הנתב עבור כל ניחוש וניחוש (הנתב נועל את עצמו לאחר כמה ניסיונות שגויים).
                        - מספק **Forward Secrecy**: גם אם הסיסמה נחשפה בעתיד, לא ניתן לפענח תעבורת עבר שהוקלטה!
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        מתקפות מעבר למצב תאימות לאחור (WPA3 Transition Mode): נתבים התומכים ב-WPA2 ו-WPA3 בו-זמנית חשופים למתקפת Downgrade המאלצת את הלקוח להשתמש ב-WPA2 הפגיע.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: WPA2 פגיע לפיצוח סיסמאות לא מקוון ולמתקפת KRACK (איפוס מונים); WPA3 ממגר מתקפות מילון בעזרת פרוטוקול SAE (Dragonfly) ומבטיח Forward Secrecy.
                    </div>
                </div>
            </details>

            <!-- Q 8.4.3 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.4.3: מהו ההבדל המהותי בפרוטוקול IPsec בין פרוטוקול AH (Authentication Header) לפרוטוקול ESP (Encapsulating Security Payload), ומדוע AH שובר תרגום כתובות (NAT)?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> ארכיטקטורת IPsec בשכבה 3 מספקת שני מנגנונים שונים לחלוטין לאבטחת מנות IP. מדוע פרוטוקול AH אינו מצפין נתונים לעולם, ומדוע הוא נכשל וקורס באופן מוחלט בכל פעם שמנה עוברת דרך נתב ביתי המבצע NAT?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על חבילת דואר: פרוטוקול AH הוא כמו חותמת שעווה מיוחדת שנמרחת על כל המעטפה מבחוץ, כולל על כתובת השולח והמקבל. אם פקיד דואר בדרך (ראוטר NAT) מחליף את כתובת השולח כדי להעביר אותה הלאה – חותמת השעווה נשברת והנמען זורק את המכתב כי הוא "זוייף"! פרוטוקול ESP, לעומת זאת, שם את המכתב בתוך תיבה משוריינת אטומה וכותב את הכתובת החדשה על גבי פתק חיצוני נפרד.
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>פרוטוקול AH (Authentication Header - IP Protocol 51):</strong>
                        - <em>שירותים:</em> שלמות נתונים (Integrity), אימות מקור (Data Origin Authentication), ומניעת שידור חוזר (Anti-Replay).
                        - <strong>אינו מספק סודיות לעולם! (Zero Confidentiality / No Encryption)</strong>. כל תוכן המנה גלוי לחלוטין לציתות.
                        - <em>מנגנון החישוב:</em> AH מחשב ערך ICV (Integrity Check Value) בעזרת HMAC על פני **כל חבילת ה-IP**, כולל ה-Payload וכולל שדות קבועים בכותרת ה-IP המקורית (כמו Source IP ו-Destination IP).
                        2. <strong>ההתנגשות הקטלנית בין AH ל-NAT (The NAT Breakdown):</strong>
                        - נתב NAT (תרגום כתובות) משנה בהגדרה את כתובת ה-IP של המקור ($IP_{\text{src}}$) בעת יציאה לאינטרנט.
                        - כאשר המנה מגיעה ליעד, מקלט ה-IPsec מחשב מחדש את ה-HMAC על פני כותרת ה-IP.
                        - מכיוון שה-NAT שינה את שדה ה-$IP_{\text{src}}$, ערך ה-HMAC החדש אינו תואם ל-ICV המקורי!
                        - המקלט קובע שהחבילה עברה חבלה וזיוף וזורק אותה (Packet Drop). **AH אינו תואם NAT בשום אופן!**
                        3. <strong>פרוטוקול ESP (Encapsulating Security Payload - IP Protocol 50):</strong>
                        - <em>שירותים:</em> **סודיות מלאה (הצפנה סימטרית כגון AES)** + שלמות ואימות נתונים (HMAC) + מניעת שידור חוזר.
                        - <em>מנגנון החישוב:</em> ESP מחשב את ה-ICV **אך ורק על כותרת ה-ESP וה-Payload המוצפן**!
                        - כותרת ה-IP החיצונית אינה נכללת בחישוב ה-HMAC של ESP.
                        - לכן, שינוי כתובות ה-IP ע"י נתב NAT אינו פוגע בשלמות המנה של ESP.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        למרות ש-ESP אינו שובר את ה-ICV תחת NAT, נתבי NAT רבים עדיין מתקשים עם ESP כי הוא אינו מכיל מספרי פורטים (TCP/UDP Ports). הפתרון התקני הוא **NAT-Traversal (NAT-T)** העוטף את חבילת ה-ESP בתוך מנת UDP בפורט 4500.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: AH מספק רק אימות ושלמות וחותם גם על כותרת ה-IP, מה ששובר תאימות ל-NAT; ESP מספק הצפנה ואימות מלאים ללא חתימה על כותרת ה-IP החיצונית, ומהווה את הבחירה הבלעדית ב-VPNs מודרניים.
                    </div>
                </div>
            </details>

            <!-- Q 8.4.4 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.4.4: מהו ההבדל המבני בין מצב תעבורה (Transport Mode) למצב מנהרה (Tunnel Mode) ב-IPsec, ובאילו תרחישי רשת משתמשים בכל אחד מהם?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> בחיבור VPN בין שני סניפים של חברה (Site-to-Site), מחשבים ברשתות פנימיות שונות (192.168.1.0/24 ו-10.0.0.0/24) מתקשרים ביניהם דרך האינטרנט הציבורי. מדוע מצב Transport אינו מסוגל לפעול בתרחיש זה ומחייב מעבר למצב Tunnel?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong>
                        - <em>Transport Mode:</em> כמו מנעול אישי שאתה שם על תוכן המזוודה שלך, אך תג הכתובת של המזוודה נשאר גלוי לכולם. המזוודה נעה ישירות ממך אל החבר שלך.
                        - <em>Tunnel Mode:</em> כמו לקחת את כל המזוודה כולה, כולל תג הכתובת המקורי שלה, להכניס אותה לתוך מכולת משא ענקית משוריינת (מנהרה), ולכתוב על המכולה תג כתובת חדש לגמרי בין שני נמלים ראשיים (שערי ה-VPN).
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>מצב תעבורה (Transport Mode - Host-to-Host):</strong>
                        - <em>מבנה המנה:</em>
                        $$\mathbf{\text{Original IP Header}} \ \Vert \ \mathbf{\text{ESP Header}} \ \Vert \ \mathbf{E_K(\text{Payload - L4+})} \ \Vert \ \mathbf{\text{ESP Trailer}} \ \Vert \ \mathbf{\text{ESP Auth}}$$
                        - כותרת ה-IP המקורית נשארת חשופה ומשמשת לניתוב.
                        - מוצפנת אך ורק שכבת התחבורה והאפליקציה (TCP/UDP Data).
                        - <em>תרחיש שימוש:</em> תקשורת ישירה מקצה-לקצה בין שני מחשבים ספציפיים (למשל חיבור מאובטח משרת אפליקציה לשרת מסד נתונים באותו מרכז נתונים).
                        2. <strong>מצב מנהרה (Tunnel Mode - Gateway-to-Gateway / Site-to-Site):</strong>
                        - <em>מבנה המנה:</em>
                        $$\mathbf{\text{New IP Header}} \ \Vert \ \mathbf{\text{ESP Header}} \ \Vert \ \mathbf{E_K(\mathbf{\text{Original IP Header}} \ \Vert \ \text{Payload})} \ \Vert \ \dots$$
                        - **כל חבילת ה-IP המקורית בשלמותה (כולל כותרת ה-IP המקורית!) מוצפנת ונארזת כ-Payload!**
                        - מתווספת **כותרת IP חדשה לחלוטין (New IP Header)** שבה כתובת המקור והיעד הן כתובות ה-IP הציבוריות של שערי ה-VPN (VPN Gateways / Routers).
                        - <em>תרחיש שימוש:</em> חיבור רשתות מרוחקות (Site-to-Site VPN) וחיבור עובדים מרחוק (Remote Access VPN).
                        - <em>יתרונות קריטיים:</em>
                        - הסתרת טופולוגיה (Traffic Flow Confidentiality): מאזין באינטרנט אינו יודע אילו מחשבים ספציפיים מתקשרים ביניהם, אלא רק רואה תקשורת בין שני הנתבים.
                        - ניתוב כתובות פרטיות (RFC 1918): מאפשר העברת חבילות עם כתובות פנימיות דרך האינטרנט הציבורי ללא צורך ב-NAT פנימי.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        Tunnel Mode מוסיף תקורה (Overhead) של כ-40 עד 60 בתים לכל חבילה, מה שעלול לגרום לפיצול מנות (Fragmentation) אם ה-MTU ברשת אינו מותאם מראש.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: Transport Mode מצפין רק את ה-Payload ומשמר את כותרת ה-IP המקורית (לתקשורת Host-to-Host); Tunnel Mode מצפין את כל חבילת ה-IP המקורית ומוסיף כותרת IP חדשה של הנתבים (לתקשורת VPN בין אתרים).
                    </div>
                </div>
            </details>

            <!-- Q 8.4.5 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.4.5: כיצד פועל מנגנון ה-Security Association (SA) ומסד הנתונים SPD מול SAD, וכיצד פרוטוקול IKE מנהל את חילוף המפתחות הדינמי?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> כאשר מנת מידע מגיעה לנתב IPsec, כיצד הנתב יודע האם יש להצפין אותה, להעביר אותה פתוחה, או לחסום אותה? ובאיזה אופן שדה ה-SPI (Security Parameter Index) מאתר את מפתחות הפענוח המתאימים?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על מערכת כספות בבנק: ה-SPD הוא ספר הכללים של הבנקאי שקובע למי מותר לפתוח כספת ואיזה סוג חוזה נדרש. ה-SAD הוא ארון המפתחות האמיתי: על כל מפתח יש תגית עם מספר סידורי (SPI). כשהלקוח מציג את מספר התגית, הבנקאי שולף מיד את המפתח המתאים ופותח את הכספת!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>מושג ה-Security Association (SA):</strong>
                        - חיבור לוגי חד-כיווני (Simplex) המגדיר את פרמטרי האבטחה בין שני צדדים: אלגוריתם הצפנה, אלגוריתם אימות, מפתחות סודיים, ותוקף ה-SA.
                        - מכיוון ש-SA הוא חד-כיווני, תקשורת דו-כיוונית רגילה מחייבת **לפחות 2 SAs נפרדים** (אחד ליוצא ואחד לנכנס).
                        2. <strong>שני מסדי הנתונים של IPsec:</strong>
                        - <strong>SPD (Security Policy Database):</strong> קובע *מה לעשות* עם המנה.
                        עבור כל מנה נבדקים מאפייני ה-Selectors (כתובות, פורטים, פרוטוקול). ההחלטה היא אחת משלוש:
                        $$\mathbf{DISCARD} \ (\text{חסימה}), \quad \mathbf{BYPASS} \ (\text{העברה רגילה ללא הצפנה}), \quad \mathbf{PROTECT} \ (\text{הפעלת IPsec})$$
                        - <strong>SAD (Security Association Database):</strong> מכיל את *פרמטרי ההצפנה הפעילים*.
                        כל רשומה מזוהה ע"י שלישייה ייחודית:
                        $$\{\mathbf{SPI}, \ IP_{\text{dest}}, \ \text{Protocol (AH/ESP)}\}$$
                        כאשר ה-**SPI (Security Parameter Index)** הוא מספר של 32 ביט המשובץ בכותרת ה-ESP/AH ומאפשר למקלט לאתר את מפתח הפענוח המתאים בתוך אלפי חיבורים בו-זמנית.
                        3. <strong>פרוטוקול חילוף המפתחות IKE (Internet Key Exchange):</strong>
                        - מנהל את המשא ומתן והקמת ה-SAs באופן אוטומטי (בפורט UDP 500 / 4500):
                        - <em>IKE Phase 1:</em> הקמת ערוץ מאובטח ומוצפן בין שני הנתבים (ISAKMP SA). משתמש ב-Diffie-Hellman ובאימות הדדי (Pre-Shared Key או תעודות דיגיטליות RSA).
                        - <em>IKE Phase 2 (Quick Mode):</em> שימוש בערוץ המאובטח של שלב 1 כדי לנהל משא ומתן ולהקים את ה-IPsec SAs האמיתיים שישמשו להצפנת תעבורת הנתונים בפועל.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        הפעלת Perfect Forward Secrecy (PFS) ב-IKE Phase 2: מחייבת ביצוע חילוף Diffie-Hellman חדש בכל הקמת IPsec SA, כך שחשיפת מפתח שלב 1 בעתיד לא תאפשר פענוח תעבורת נתונים ישנה.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: SPD קובע את מדיניות האבטחה (Protect/Bypass/Discard); SAD מחזיק את מפתחות הפענוח הממופים ע"י מזהה ה-SPI; ופרוטוקול IKE מנהל את חילוף המפתחות האוטומטי בשני שלבים.
                    </div>
                </div>
            </details>
        </div>

        <!-- MCQ Questions List -->
        <div class="mcq-questions-list space-y-6">
            <div class="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl mb-4 text-xs md:text-sm text-indigo-900 leading-relaxed">
                <strong>🎯 תרגול שאלות אמריקאיות:</strong> בחנו את הבנתכם באבטחה אלחוטית (WEP, WPA2, WPA3), פרוטוקולי IPsec (AH/ESP), ומצבי Tunnel/Transport.
            </div>

            <!-- MCQ 8.4.1 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.4.1">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 1 (8.4.1): מה היה הכשל הקריפטוגרפי המרכזי שגרם לקריסה המוחלטת של תקן האבטחה WEP ברשתות אלחוטיות?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.4.1</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_1_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. שימוש במפתח RSA באורך 512 ביט.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_1_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. וקטור אתחול (IV) קצרצר של 24 ביט בלבד שהוביל לחזרתיות מהירה של זרם ההצפנה (Keystream Reuse) בצופן RC4, בשילוב חולשת FMS בנגזרת המפתח ובדיקת שלמות ליניארית (CRC32).</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_1_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. תקן WEP לא השתמש בהצפנה כלל אלא רק בסיסמת כניסה פשוטה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_1_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. WEP פעל רק בתדר של 5GHz שאינו נתמך במחשבים ניידים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_1_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> WEP השתמש בצופן הזרם הסימטרי RC4 ולא ב-RSA.
                </div>
                <div id="q8_4_1_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> ה-IV של WEP הכיל 24 ביט בלבד, מה שגרם לאותם מפתחות זרם לחזור על עצמם בתוך זמן קצר. בנוסף, חולשת מתקפת FMS ב-RC4 אפשרה שחזור של המפתח הסודי מתוך איסוף מנות פסיבי, ובדיקת CRC32 אפשרה שינוי נתונים ללא גילוי.
                </div>
                <div id="q8_4_1_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> WEP יישם מנגנון הצפנה מלא מבוסס RC4, אך המימוש שלו היה פגום קריפטוגרפית.
                </div>
                <div id="q8_4_1_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> WEP פעל בתקני 802.11b בתדר 2.4GHz.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.4.1</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> הסכנה של שימוש חוזר בזרם סיביות (One-Time Pad / Stream Reuse Trap).</p>
                        <p><strong>ניתוח מעמיק:</strong> בצופן זרם, לעולם אסור להשתמש באותו זוג של (Key, IV) יותר מפעם אחת. WEP כשל כיוון ש-24 ביט הם מרחב קטן מדי, ושרשור ה-IV למפתח פגם באקראיות של RC4. התוצאה היתה שכל תוקף יכול היה לפרוץ את הרשת בתוך דקות.</p>
                        <p><strong>שורה תחתונה:</strong> IV קצר ב-RC4 הוביל לשימוש חוזר בזרם והפך את WEP לשבור לחלוטין.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.4.2 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.4.2">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 2 (8.4.2): מהו השיפור המרכזי של תקן WPA3 בהשוואה ל-WPA2 בכל הנוגע להגנה מפני ניחוש סיסמאות?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.4.2</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_2_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. WPA3 מחייב סיסמה באורך של 100 תווים לפחות.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_2_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. שימוש בפרוטוקול SAE (Dragonfly) המונע מתקפות מילון לא מקוונות (Offline Dictionary Attacks), ומספק Forward Secrecy המגן על תעבורת עבר.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_2_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. ביטול הצפנת הנתונים והסתמכות על כתובות MAC בלבד.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_2_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. WPA3 מיועד רק לרשתות צבאיות ואינו פועל בבתים פרטיים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_2_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אורך הסיסמה נשאר גמיש לבחירת המשתמש.
                </div>
                <div id="q8_4_2_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> ב-WPA2 תוקף שלוכד את ה-Handshake יכול להריץ מיליארדי ניחושים בבית במצב Offline. ב-WPA3, פרוטוקול SAE (Simultaneous Authentication of Equals) מחייב אינטראקציה חיה מול הנתב לכל ניחוש בודד, מה שהופך התקפות מילון לבלתי ישימות ומבטיח הגנה על העבר (Forward Secrecy).
                </div>
                <div id="q8_4_2_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> WPA3 משתמש בהצפנת AES חזקה של 128/192 ביט (GCMP).
                </div>
                <div id="q8_4_2_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> WPA3 הוא התקן הסטנדרטי המודרני בכל נתב ביתי וסלולרי.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.4.2</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> מעבר מאימות מבוסס חתימת גיבוב לאימות מבוסס הוכחת אפס-ידע (Zero-Knowledge Password Proof).</p>
                        <p><strong>ניתוח מעמיק:</strong> נקודת התורפה הגדולה של WPA2 היתה חשיפת ערך ה-MIC בהודעה 2 שאפשרה פיצוח עיוור בבית. פרוטוקול Dragonfly ב-WPA3 שובר תלות זו וכופה בדיקה מקוונת בלבד, ובכך מגן על רשתות גם עם סיסמאות קצרות.</p>
                        <p><strong>שורה תחתונה:</strong> WPA3 SAE מנטרל מתקפות מילון לא-מקוונות ומבטיח סודיות קדימה.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.4.3 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.4.3">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 3 (8.4.3): מדוע פרוטוקול AH (Authentication Header) ב-IPsec אינו מסוגל לעבור דרך נתב המבצע תרגום כתובות (NAT)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.4.3</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי AH מצפין את כתובת ה-IP ולנתב אין מפתח לפענח אותה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_3_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי AH כולל את כתובות ה-IP שבכותרת בחישוב בדיקת השלמות (ICV/HMAC); כאשר נתב ה-NAT משנה את כתובת המקור, חישוב ה-HMAC ביעד נכשל והמנה נזרקת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי נתבי NAT תומכים רק בפרוטוקול UDP.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. AH פועל רק בכבלי נחושת ולא בסיבים אופטיים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_3_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> פרוטוקול AH אינו מצפין דבר לעולם; כל המנה גלויה.
                </div>
                <div id="q8_4_3_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> AH חותם בחתימה קריפטוגרפית גם על שדות כותרת ה-IP הבלתי משתנים (כולל Source IP). נתב NAT מחליף בהגדרה את כתובת ה-IP הפרטית בכתובת ציבורית, מה שמשנה את הבתים וגורם לכישלון אימות ה-ICV בצד המקלט.
                </div>
                <div id="q8_4_3_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> NAT תומך ב-TCP, UDP ו-ICMP.
                </div>
                <div id="q8_4_3_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> IPsec פועל בשכבה 3 ואינו תלוי בסוג התווך הפיזי.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.4.3</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההתנגשות בין שלמות כותרות (Header Integrity) לבין מניפולציית כתובות (NAT Translation).</p>
                        <p><strong>ניתוח מעמיק:</strong> כותבי תקן AH תכננו אותו לפני ש-NAT הפך לנפוץ בעולם, מתוך רצון להגן על כתובות הניתוב מפני זיוף. בדיעבד, תכונה זו הפכה את AH לבלתי שמיש באינטרנט המודרני מול נתבי NAT, והובילה לבלעדיות של פרוטוקול ESP.</p>
                        <p><strong>שורה תחתונה:</strong> חתימת AH על כותרת ה-IP נשברת עקב שינוי הכתובת ב-NAT.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.4.4 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.4.4">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 4 (8.4.4): באיזה תרחיש רשת חובה להשתמש במצב מנהרה (Tunnel Mode) של IPsec במקום במצב תעבורה (Transport Mode)?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.4.4</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_4_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כאשר שני המחשבים מחוברים ישירות באותו כבל רשת מוצלב.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_4_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. בחיבור VPN בין שני אתרים מרוחקים (Gateway-to-Gateway / Site-to-Site), שבו כל חבילת ה-IP המקורית של מחשבי הקצה הפנימיים מוצפנת בשלמותה ונארזת תחת כותרת IP ציבורית חדשה של הנתבים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_4_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כאשר מעבירים קבצי מוזיקה בלבד.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_4_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. Transport Mode עדיף תמיד בכל תרחיש רשת אפשרי.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_4_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> תקשורת ישירה מקצה-לקצה מתאימה דווקא למצב Transport.
                </div>
                <div id="q8_4_4_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> כאשר מחברים שתי רשתות פרטיות דרך האינטרנט, הנתבים אינם יכולים לנתב את כתובות ה-IP הפנימיות. Tunnel Mode מצפין את כל החבילה המקורית ומוסיף כותרת IP חדשה של נתבי הקצה הציבוריים, מה שמאפשר מעבר מאובטח והסתרת טופולוגיה.
                </div>
                <div id="q8_4_4_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> סוג התוכן אינו קובע את מצב ה-IPsec.
                </div>
                <div id="q8_4_4_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> Transport אינו מתאים לחיבורי רשתות ושערי VPN.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.4.4</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> כמוסות רשת (Encapsulation) להסתרת זהות וניתוב בטוח.</p>
                        <p><strong>ניתוח מעמיק:</strong> מצב Tunnel פועל כגשר שקוף למשתמשים: מחשב מקור ומחשב יעד אינם מודעים לקיומו של ה-VPN. הנתבים בקצוות עוטפים את החבילה בכותרת ציבורית חדשה ומפענחים אותה בצד השני.</p>
                        <p><strong>שורה תחתונה:</strong> Tunnel Mode חיוני לחיבורי Site-to-Site VPN מעל רשת ציבורית.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.4.5 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.4.5">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 5 (8.4.5): מהו התפקיד של שדה ה-SPI (Security Parameter Index) בכותרת IPsec?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.4.5</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_5_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. להכיל את הסיסמה הגלויה של המשתמש.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_5_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. לספור את מספר הראוטרים בדרך (TTL).</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_5_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. לשמש כמזהה ייחודי של 32 ביט המאפשר למקלט לאתר במסד הנתונים (SAD) את רשומת ה-SA המדויקת הכוללת את מפתחות הפענוח והאלגוריתמים המתאימים לאותה מנה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_5_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. לקבוע את איכות השידור של קבצי וידאו (QoS).</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_5_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> סיסמאות אינן נשלחות בכותרות ה-IPsec.
                </div>
                <div id="q8_4_5_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> ספירת ראוטרים מתבצעת ע"י שדה ה-TTL בכותרת ה-IP.
                </div>
                <div id="q8_4_5_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> שער VPN עשוי לנהל אלפי ערוצי IPsec מאובטחים במקביל עם מפתחות שונים לכל לקוח. ה-SPI מוטמע בכותרת הגלויה ומאפשר לשער המקבל לאתר ב-SAD את ה-Security Association (SA) הרלוונטי כדי לדעת באיזה מפתח לפענח את הנתונים.
                </div>
                <div id="q8_4_5_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> QoS מנוהל בשדה ה-DiffServ/TOS של כותרת ה-IP.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.4.5</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> מיפוי מהיר של הקשר אבטחה (Security Context Lookup).</p>
                        <p><strong>ניתוח מעמיק:</strong> ללא ה-SPI, הנתב היה נאלץ לנסות לפענח את המנה עם כל המפתחות הקיימים במאגר (Brute-Force Context Search). ה-SPI משמש כמפתח אינדקס ישיר ב-SAD ומבטיח טיפול במהירות חומרה.</p>
                        <p><strong>שורה תחתונה:</strong> ה-SPI ממפה כל חבילה ל-SA ולמפתחות הפענוח המתאימים שלה ב-SAD.</p>
                    </div>
                </details>
            </div>
        </div>
    </div>

    <!-- SUB-CHAPTER 8.5: tab-transport-app -->
    <div id="questions-tab-transport-app">
        <!-- Open Questions List -->
        <div class="open-questions-list space-y-4">
            <div class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl mb-4 text-xs md:text-sm text-blue-900 leading-relaxed">
                <strong>💡 שאלות מנחות לחידוד והעמקה:</strong> שאלות אלו עוסקות באבטחת תשתיות ואפליקציה: מתקפת הרעלת מטמון DNS (Kaminsky Cache Poisoning) והגנת DNSSEC, ארכיטקטורת TLS 1.3 מול 1.2 (קיצור Handshake והסרת אלגוריתמים ישנים), ומודל ההצפנה ההיברידי ורשת האמון (Web of Trust) של PGP/GPG.
            </div>

            <!-- Q 8.5.1 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.5.1: כיצד פועלת מתקפת הרעלת מטמון ה-DNS של קמינסקי (Kaminsky DNS Cache Poisoning Attack), וכיצד מנגנון Source Port Randomization עיכב אותה?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> בעבר, מתקפת DNS Cache Poisoning דרשה לחכות עד שתוקף הרשומה (TTL) יפוג כדי לנסות להרעיל אותה, מה שאיפשר לתוקף ניסיון אחד בכל כמה שעות. כיצד דן קמינסקי (2008) עקף מגבלה זו באמצעות שמות מתחם אקראיים (Subdomains), והצליח להשתלט על דומיינים שלמים בתוך שניות?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על מישהו שמנסה לזכות בהגרלת לוטו עם מספר של 16 ביט (65,536 אפשרויות). בשיטה הישנה, מותר היה לקנות כרטיס אחד בלבד פעם בשבוע (בסיום ה-TTL). קמינסקי גילה טריק: במקום לחכות להגרלה של יום שישי, הוא מייצר הגרלה חדשה בכל מילי-שנייה ע"י שאילתות על שמות בדויים ("מה הכתובת של a1.bank.com?", "מה הכתובת של a2.bank.com?"). הוא יורה אלפי כרטיסים בשנייה – ותוך 10 שניות פוגע במספר המנצח ומרעיל את כל הבנק!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>מנגנון האימות המקורי של DNS:</strong>
                        - פרוטוקול DNS פועל מעל UDP.
                        - כדי ששרת DNS מקומי (Resolving Recursive DNS) יקבל תשובה, התשובה חייבת להתאים לשני ערכים:
                        - שדה ה-**16-bit Transaction ID (TXID)**: ערך מ-0 עד 65,535.
                        - פורט היעד של השאילתה.
                        2. <strong>הפריצה הגאונית של קמינסקי:</strong>
                        - התוקף שולח לשרת ה-DNS המקומי שאילתות לרשומות שאינן קיימות בדומיין היעד:
                        $$\text{Query 1: } \text{fake001.example.com}, \quad \text{Query 2: } \text{fake002.example.com} \dots$$
                        - השרת המקומי אינו מחזיק שמות אלו במטמון (Cache Miss), ולכן הוא פונה מיידית לשרת ה-Authoritative DNS הרשמי של הדומיין.
                        - <em>מתקפת ה-Flooding:</em> במקביל, התוקף משגר לשרת המקומי מאות תשובות UDP מזויפות (Spoofed Responses) עם שמות תואמים וכל מספרי ה-TXID האפשריים ($0 \dots 65535$).
                        - <strong>עוקץ ה-Authority Section:</strong>
                        בתוך התשובה המזויפת שבה התוקף הצליח לנחש את ה-TXID, הוא אינו מסתפק ברישום הכתובת של `fake001`, אלא מוסיף ב-**Authority Section**:
                        $$\text{Nameserver for example.com is: } \mathbf{ns.attacker.com} \ (\text{IP: Attacker IP})$$
                        - שרת ה-DNS המקומי בולע את הפיתיון, שומר את ה-Nameserver המזויף במטמון שלו, ומאותו רגע – **כל פנייה עתידית של כל משתמש בארגון ל-`www.example.com` או למייל של הארגון מנותבת ישירות לשרת התוקף!**
                        3. <strong>מנגנון ה-Source Port Randomization (התיקון המיידי):</strong>
                        - שרתי DNS ישנים שלחו שאילתות מפורט מקור קבוע (פורט 53).
                        - התיקון הגריל באקראי גם את פורט המקור מתוך כ-65,000 פורטים פנויים (16 ביט נוספים):
                        $$\text{Entropy} = 16 \text{ bits (TXID)} + 16 \text{ bits (Source Port)} = \mathbf{32 \text{ bits}} \implies 2^{32} \approx 4.3 \times 10^9 \text{ combinations}$$
                        - ניחוש של 4 מיליארד אפשרויות כבר אינו מעשי בזמן סביר על גבי UDP.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        Port Randomization היה פתרון זמני (Band-Aid). הפתרון הקבוע וההרמטי המבטל לחלוטין את התלות בניחוש מספרי פורט הוא חתימות דיגיטליות ב-**DNSSEC**.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: מתקפת קמינסקי עקפה את ה-TTL בעזרת שאילתות תת-דומיינים אקראיים והזרקת שרתי שמות מזויפים ב-Authority Section. הגרלת פורט המקור (Port Randomization) הגדילה את האנטרופיה ל-32 ביט והאטה את המתקפה.
                    </div>
                </div>
            </details>

            <!-- Q 8.5.2 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.5.2: כיצד פועל מנגנון ה-DNSSEC, מה תפקידן של רשומות RRSIG, DNSKEY, ו-DS, וכיצד נבנית שרשרת האמון (Chain of Trust) משרתי השורש (Root Zone)?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> גם אם תוקף שולח תשובת DNS בעלת TXID ופורט נכונים, כיצד שרת ה-DNS המקבל יכול לוודא מתמטית שהתשובה נחתמה ע"י הבעלים החוקיים של הדומיין ולא שונתה בדרך, ומדוע DNSSEC אינו מצפין את שאילתות ה-DNS?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על תעודת לידה עם חותמת נוטריון: הנוטריון חותם על התעודה. כדי לוודא שהנוטריון אמיתי, פונים ללשכת עורכי הדין שמאשרת את חתימתו. הלשכה מאושרת ע"י משרד המשפטים, ומשרד המשפטים מאושר ע"י חוקת המדינה (שרתי השורש). כל שלב מאשר את השלב שמתחתיו עד לאבן הפינה הראשית!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>עקרון היסוד של DNSSEC:</strong>
                        - DNSSEC מספק **אימות מקור (Data Origin Authentication)** ו**שלמות נתונים (Data Integrity)** באמצעות חתימות דיגיטליות אסימטריות (RSA או ECDSA).
                        - **אינו מספק סודיות לעולם!** כל השאילתות והתשובות נשארות גלויות לעין כל (סודיות ניתנת ע"י DoH/DoT).
                        2. <strong>ארבע רשומות הליבה של DNSSEC:</strong>
                        - <strong>RRset (Resource Record Set):</strong> כל הרשומות מאותו טיפוס ושם (למשל כל כתובות ה-A של `google.com`) מאוגדות לקבוצה אחת.
                        - <strong>RRSIG (Resource Record Signature):</strong> החתימה הדיגיטלית על ה-RRset, שנוצרה באמצעות המפתח הפרטי של האזור (Zone Signing Key - ZSK).
                        - <strong>DNSKEY:</strong> המפתחות הציבוריים של האזור:
                        - $ZSK$ (Zone Signing Key): חותם על הנתונים השוטפים (רשומות ה-A/MX).
                        - $KSK$ (Key Signing Key): חותם על ה-$ZSK$ עצמו כדי לאפשר החלפת מפתחות קלה.
                        - <strong>DS (Delegation Signer):</strong> גיבוב קריפטוגרפי (Hash) של מפתח ה-$KSK$, המשובץ בתוך אזור האב (Parent Zone) ומחבר בין שלבי ההיררכיה.
                        3. <strong>שרשרת האמון (Chain of Trust):</strong>
                        - שרתי ה-Root (`.`) חותמים על רשומת ה-DS של סיומת ה-TLD (כגון `.il`).
                        - שרתי ה-TLD של `.il` חותמים על רשומת ה-DS של `co.il`.
                        - שרתי `co.il` חותמים על רשומת ה-DS של הדומיין `bank.co.il`.
                        - הדפדפן מחזיק מראש את ה-Trust Anchor הציבורי של ה-Root. הוא עוקב אחרי החתימות לאורך כל השרשרת עד לאימות רשומת ה-A הסופית של האתר!
                        - אם תוקף מזריק תשובה מזויפת – אין לו את המפתח הפרטי לייצר RRSIG תקין, והאימות נכשל (SERVFAIL).
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        כיצד מוכיחים ששם מתחם אינו קיים (NXDOMAIN) מבלי לחתום על אינסוף שמות אפשריים? שימוש ברשומות **NSEC / NSEC3** המגדירות טווחים אלפביתיים חתומים של שמות קיימים.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: DNSSEC מאמת את שלמות רשומות ה-DNS בעזרת חתימות אסימטריות (RRSIG) ושרשרת אמון היררכית משרתי השורש (DS $\to$ DNSKEY), מה שמונע הרעלת מטמון באופן מתמטי.
                    </div>
                </div>
            </details>

            <!-- Q 8.5.3 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.5.3: מהם השינויים המהפכניים שהוכנסו בתקן TLS 1.3 בהשוואה ל-TLS 1.2, כיצד קוצר זמן ה-Handshake ל-1-RTT בלבד, ואילו אלגוריתמים הוצאו לחלוטין משימוש מטעמי אבטחה?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> תקן TLS 1.2 היה בטוח ברובו, אך כלל עשרות מנגנונים ישנים שאיפשרו מתקפות Downgrade (כמו POODLE, DROWN, ו-BEAST), ולחיצת היד שלו דרשה 2 מחזורי הלוך-חזור (2-RTT) שגרמו לשיהוי מורגש. כיצד תקן TLS 1.3 שיפר במקביל הן את המהירות והן את האבטחה באופן דרמטי?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על שיחת פתיחה עסקית: ב-TLS 1.2, הלקוח אומר: "שלום, אילו שפות אתה דובר?". השרת עונה: "אני דובר עברית, אנגלית וצרפתית". הלקוח אומר: "בוא נדבר אנגלית". השרת עונה: "בסדר, הנה ההצעה שלי באנגלית" (2 הלוך-חזור). ב-TLS 1.3, הלקוח ניגש ואומר מיד: "שלום! בוא נדבר אנגלית, והנה כבר חצי מפתח ה-Diffie-Hellman שלי!". השרת עונה מיד עם החצי השני של המפתח – והשיחה המוצפנת מתחילה מיד במחזור הראשון (1-RTT)!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>קיצור לחיצת היד ל-1-RTT (ול-0-RTT בחיבור חוזר):</strong>
                        - <em>ב-TLS 1.2 (2-RTT):</em>
                        החלפת רשימות Cipher Suites ב-ClientHello $\to$ בחירת השרת ב-ServerHello $\to$ חילוף מפתחות נפרד $\to$ אישור Finished.
                        - <em>ב-TLS 1.3 (1-RTT בלבד!):</em>
                        מכיוון שמספר האלגוריתמים צומצם למינימום, הלקוח שולח כבר בהודעת ה-ClientHello הראשונה את **חלק ה-Diffie-Hellman שלו (Key Share)** עבור האלגוריתמים המובילים (כמו X25519).
                        השרת מקבל, בוחר את המפתח, מחשב את הסוד המשותף ושולח חזרה את ה-Key Share שלו ואת תעודת השרת **כשהיא כבר מוצפנת!**
                        - <em>מצב 0-RTT (Early Data):</em> לקוח שמתחבר מחדש לאתר שביקר בו לאחרונה יכול לשלוח מידע אפליקטיבי מוצפן כבר במנה הראשונה לחלוטין!
                        2. <strong>הסרה מוחלטת של מנגנונים בלתי בטוחים (Deprecations):</strong>
                        - <em>ביטול מוחלט של Static RSA Key Exchange:</em> RSA ישן אינו מספק Forward Secrecy (אם מפתח השרת הפרטי ייגנב בעתיד – כל תעבורת העבר תפוענח). ב-TLS 1.3 **כל החיבורים חייבים להשתמש ב-Ephemeral Diffie-Hellman (ECDHE)**!
                        - <em>הסרת מצב הצפנה CBC (Cipher Block Chaining):</em> חיסול סופי של מתקפות Padding Oracle (כגון POODLE ו-Lucky 13).
                        - <em>איסור מוחלט על צפנים ישנים:</em> הסרת RC4, 3DES, MD5, ו-SHA-1.
                        - <em>אימוץ בלעדי של צפני AEAD (Authenticated Encryption with Associated Data):</em>
                        תמיכה אך ורק באלגוריתמים מודרניים המשלבים הצפנה ואימות אינהרנטי: AES-GCM, AES-CCM, ו-ChaCha20-Poly1305.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        סכנת מתקפות Replay במצב 0-RTT: מכיוון שהנתונים ב-0-RTT אינם מוגנים מפני שידור חוזר, אסור להעביר בהם בקשות שאינן אידמפוטנטיות (כמו פקודות העברת כספים ב-POST).
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: TLS 1.3 קיצר את ה-Handshake ל-1-RTT, חייב Forward Secrecy באמצעות ECDHE, והסיר אלגוריתמים ישנים (RSA Key Exchange, CBC mode) לטובת צפני AEAD מודרניים בלבד.
                    </div>
                </div>
            </details>

            <!-- Q 8.5.4 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.5.4: כיצד מובנה מודל ההצפנה ההיברידי של PGP (Pretty Good Privacy / GPG), ומדוע דחיסת נתונים (ZIP) מתבצעת תמיד *לפני* ההצפנה?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> כאשר פיל צימרמן פיתח את PGP ב-1991 לאבטחת דואר אלקטרוני, עמדה בפניו בעיה: הצפנה אסימטרית (RSA) היא אטית להחריד עבור קבצים גדולים, והצפנה סימטרית דורשת שיתוף מפתח סודי מראש. כיצד PGP שילב בין השתיים, ומדוע סדר הפעולות (דחיסה לפני הצפנה) הוא קריטי לאבטחה?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על שליחת ספר עב כרס בתיבת נעילה: אם תנעלו את כל הספר במנעול אסימטרי כבד, ייקח לכם חצי יום לסובב את המפתח. במקום זאת, אתם שמים את הספר במזוודה רגילה עם מנעול מספרים פשוט ומהיר (הצפנה סימטרית), ואז לוקחים פתק קטנטן שעליו רשום קוד המספרים, שמים אותו בתוך כספת אסימטרית קטנה ושולחים את שתיהן יחד! הנמען פותח את הכספת הקטנה, לוקח את הקוד, ופותח את המזוודה בשנייה!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>ארכיטקטורת ההצפנה ההיברידית של PGP:</strong>
                        - <em>שלב 1: יצירת מפתח הפעלה חד-פעמי (Session Key):</em>
                        PGP מגריל מפתח סימטרי אקראי חד-פעמי ($K_S$) עבור כל הודעה בנפרד (AES-256).
                        - <em>שלב 2: הצפנת גוף ההודעה:</em>
                        ההודעה מוצפנת באמצעות $K_S$ בצופן סימטרי מהיר:
                        $$C = E_{K_S}(\text{Message})$$
                        - <em>שלב 3: הצפנת מפתח ההפעלה:</em>
                        המפתח $K_S$ (שהוא קצרצר, 256 ביט) מוצפן באמצעות המפתח הציבורי של הנמען ($PK_B$):
                        $$C_K = E_{PK_B}(K_S)$$
                        - החבילה הסופית מכילה את: $C_K \ \Vert \ C$.
                        - הנמען משתמש במפתחו הפרטי ($SK_B$) כדי לחלץ את $K_S$, ובעזרתו מפענח את כל ההודעה.
                        2. <strong>מדוע דוחסים (ZIP) *לפני* ההצפנה ולא להפך?</strong>
                        - <em>סיבה 1: יעילות מתמטית של דחיסה:</em>
                        טקסט רגיל מכיל יתירות (Redundancy) ושכיחות תווים הניתנים לדחיסה. לעומת זאת, **טקסט מוצפן תקין הוא בעל אנטרופיה מקסימלית** ונראה כרצף אקראי לחלוטין. ניסיון לדחוס טקסט שכבר הוצפן יניב 0% דחיסה (ואף עלול להגדיל את גודל הקובץ עקב תקורה)!
                        - <em>סיבה 2: הקשחת האבטחה (Cryptanalysis Resistance):</em>
                        התקפות קריפטואנליזה קלאסיות מבוססות על ניתוח שכיחות אותיות ודפוסי שפה בטקסט המקורי. דחיסה לפני הצפנה מוחקת וממגרת את היתירות ואת דפוסי השפה החוזרים של הטקסט, ובכך מקשה משמעותית על התוקף לחלץ מידע סטטיסטי!
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        חתימה דיגיטלית ב-PGP מתבצעת על הטקסט המקורי *לפני* הדחיסה וההצפנה, כדי שאימות החתימה יהיה תלוי בתוכן ולא בגרסת מנוע הדחיסה.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: PGP משתמש בהצפנה היברידית (מפתח סימטרי חד-פעמי להודעה, מוצפן אסימטרית למקבל). דחיסה חייבת להתבצע לפני ההצפנה כיוון שטקסט מוצפן אינו דחיס, וכדי להסיר יתירות המחלישה את ההצפנה.
                    </div>
                </div>
            </details>

            <!-- Q 8.5.5 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 8.5.5: מהו מודל "רשת האמון" (Web of Trust - WoT) של PGP, וכיצד הוא נבדל מההיררכיה הריכוזית של רשויות אישורים (X.509 PKI / CA)?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> כיצד אדם יודע שמפתח ציבורי של אליס אכן שייך לאליס ולא למתחזה? תקן ה-Web (X.509) נשען על חברות ענק מסחריות (CAs) שמנפיקות תעודות. מדוע פיל צימרמן התנגד למודל ריכוזי זה, וכיצד רשת אמון מבוזרת מעבירה את הכוח למשתמשי הקצה?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong>
                        - <em>מודל X.509 (ריכוזי):</em> משרד הפנים הממשלתי מנפיק תעודת זהות. כולם מאמינים לתעודה כי כולם סומכים על משרד הפנים. אם משרד הפנים מושחת או נפרץ – כל התעודות במדינה חשודות!
                        - <em>מודל Web of Trust (מבוזר):</em> חברות בין בני אדם: ראובן מכיר את שמעון אישית ומאמת את מפתחו. שמעון מכיר את לוי ומאמת אותו. כעת ראובן יכול להאמין שלוי הוא אכן לוי, כי חברו הנאמן שמעון ערב לו!
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>ההיררכיה הריכוזית של X.509 (Hierarchical PKI):</strong>
                        - נשענת על רשויות אישורים עליונות (Root CAs) המשובצות מראש בדפדפן.
                        - היררכיה חד-כיוונית נוקשה: Root CA $\to$ Intermediate CA $\to$ End-Entity Certificate.
                        - <em>נקודת תורפה:</em> אם רשות אחת (כדוגמת DigiNotar ב-2011) נפרצת ע"י האקרים, התוקף יכול להנפיק תעודות מזויפות לכל דומיין בעולם (כולל גוגל ומיקרוסופט) וכל מחשבי העולם יסמכו עליהן בעיניים עצומות!
                        2. <strong>מודל רשת האמון של PGP (Decentralized Web of Trust):</strong>
                        - **אין שום רשות מרכזית ואין שרת מוסמך יחיד!**
                        - כל משתמש במערכת הוא גם לקוח וגם רשות אישורים פוטנציאלית.
                        - <em>חתימה הדדית על מפתחות (Key Signing):</em> משתמשים נפגשים פנים אל פנים (Key Signing Parties), בודקים תעודות זהות פיזיות, וחותמים קריפטוגרפית על ה-Key Fingerprint אחד של השני.
                        3. <strong>רמות אמון וחישוב מהימנות (Trust Metrics):</strong>
                        - PGP מגדיר שני מושגים נפרדים:
                        - <em>Validity:</em> האם המפתח שייך לאדם הטוען לו? (הוכח באמצעות חתימות).
                        - <em>Trust:</em> עד כמה אני סומך על אותו אדם שכאשר הוא חותם על אחרים, הוא עושה זאת בזהירות ואמינות? (Full Trust, Marginal Trust, Untrusted).
                        - <em>נוסחת ההכרעה:</em> מפתח נחשב לתקף במלואו אם הוא נחתם ישירות על ידיך, או ע"י חותם אחד שאתה נותן בו אמון מלא (Full Trust), או ע"י לפחות 3 חותמים שאתה נותן בהם אמון חלקי (Marginal Trust).
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        החיסרון של WoT: בעיית קנה מידה (Scalability). מודל זה מצוין לקבוצות אידיאולוגיות וקהילות קוד פתוח (Linux Kernel Developers), אך אינו מתאים למיליארדי משתמשי אינטרנט רגילים שאינם נפגשים לאימות מפתחות.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: X.509 הוא מודל ריכוזי הנשען על CAs מסחריים (עקב אכילס בפריצת CA); Web of Trust של PGP הוא מודל מבוזר שבו משתמשים חותמים זה על מפתחותיו של זה ומחשבים אמון על סמך רשת קשרים אישית.
                    </div>
                </div>
            </details>
        </div>

        <!-- MCQ Questions List -->
        <div class="mcq-questions-list space-y-6">
            <div class="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl mb-4 text-xs md:text-sm text-indigo-900 leading-relaxed">
                <strong>🎯 תרגול שאלות אמריקאיות:</strong> בחנו את הבנתכם באבטחת DNS ו-DNSSEC, שיפורי פרוטוקול TLS 1.3, ומודל האבטחה של PGP/GPG.
            </div>

            <!-- MCQ 8.5.1 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.5.1">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 1 (8.5.1): כיצד הצליחה מתקפת הרעלת המטמון של קמינסקי (Kaminsky Attack) לעקוף את זמן התפוגה (TTL) של רשומות DNS?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.5.1</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_5_1_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. באמצעות פריצה פיזית לחוות השרתים של ספק האינטרנט.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_5_1_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. שליחת שאילתות בלתי פוסקות עבור תת-דומיינים אקראיים שאינם קיימים במטמון (כגון `x123.example.com`), ושיבוץ שרת שמות מזויף לכל הדומיין בתוך ה-Authority Section של התשובה שבה נוחש ה-TXID בהצלחה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_1_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. באמצעות החלפת כבלי ה-DNS של שרתי השורש.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_1_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. שינוי תאריך המחשב לשנת 1970.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_5_1_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> המתקפה מתבצעת כולה מרחוק ברמת הרשת.
                </div>
                <div id="q8_5_1_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> קמינסקי ייצר שאילתות על שמות פיקטיביים כדי לכפות על השרת המקומי לפנות מחדש ל-Authoritative DNS ללא הגבלת TTL. ברגע שתשובה מזויפת אחת תאמה ל-TXID, הוא שתל שרת שמות זדוני לכל מרחב הדומיין בחלק ה-Authority של המנה.
                </div>
                <div id="q8_5_1_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין קשר לתשתיות פיזיות.
                </div>
                <div id="q8_5_1_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> השרת שומר על זמני שעון רגילים.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.5.1</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> עקיפת מנגנון שימור זיכרון (Cache Hit Bypass) לצורך מתקפת ניחוש רציפה.</p>
                        <p><strong>ניתוח מעמיק:</strong> הברק במתקפת קמינסקי היה השילוב בין יצירת Cache Misses בלתי פוסקים לבין שימוש במנגנון ההאצלה (Delegation) של שרתי שמות ב-Authority Section, מה שאיפשר השתלטות על כל הדומיין בניחוש מוצלח יחיד.</p>
                        <p><strong>שורה תחתונה:</strong> שאילתות תת-דומיינים אקראיים אפשרו לקמינסקי להרעיל דומיין שלם בתוך שניות.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.5.2 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.5.2">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 2 (8.5.2): מהו התפקיד של רשומת RRSIG במערך ה-DNSSEC?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.5.2</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_5_2_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. להצפין את תוכן הדואר האלקטרוני של הארגון.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_5_2_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. להכיל את החתימה הדיגיטלית הקריפטוגרפית שנוצרה באמצעות המפתח הפרטי של האזור עבור קבוצת רשומות (RRset), כדי להוכיח את שלמותן ואמינות מקורן.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_2_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. לחבר את המחשב לנתב ה-Wi-Fi.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_2_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. לקבוע את מחיר הדומיין ברשם האינטרנט.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_5_2_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> DNSSEC אינו עוסק בהצפנת מיילים (זהו תפקידם של PGP או S/MIME).
                </div>
                <div id="q8_5_2_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> RRSIG (Resource Record Signature) היא החתימה הדיגיטלית עצמה. מנהל הדומיין חותם בעזרת ה-ZSK הפרטי שלו על רשומות ה-DNS, והמקבל מוודא את החתימה בעזרת המפתח הציבורי שב-DNSKEY כדי להבטיח שהנתונים לא זויפו במעבר.
                </div>
                <div id="q8_5_2_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> רשומות DNSSEC אינן עוסקות בקישוריות Wi-Fi.
                </div>
                <div id="q8_5_2_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין קשר לעניינים מסחריים.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.5.2</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> חתימה דיגיטלית של אובייקטים שלמים (Signed RRsets).</p>
                        <p><strong>ניתוח מעמיק:</strong> RRSIG מוצמדת לכל תשובת DNSSEC ומכילה תאריכי תוקף מדויקים למניעת התקפות שידור חוזר (Replay Attacks). השרת המאמת מאשר את התשובה מול ה-RRSIG התואם.</p>
                        <p><strong>שורה תחתונה:</strong> רשומת RRSIG נושאת את החתימה הדיגיטלית שמוכיחה את מהימנות המענה.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.5.3 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.5.3">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 3 (8.5.3): מדוע תקן TLS 1.3 ביטל לחלוטין את מנגנון חילוף המפתחות המבוסס על Static RSA שהיה נפוץ ב-TLS 1.2?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.5.3</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי חברת RSA פשטה את הרגל.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_4_3_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי Static RSA אינו מספק סודיות קדימה (Forward Secrecy); אם מפתח ה-RSA הפרטי של השרת ייגנב בעתיד, התוקף יוכל לפענח את כל תעבורת העבר שהוקלטה ברשת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי RSA פועל רק באותיות קטנות.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_4_3_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. כי דפדפנים מודרניים אינם תומכים במספרים ראשוניים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_4_3_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> האלגוריתם נקרא ע"ש ריבסט, שמיר ואדלמן ואינו קשור לחברה מסחרית בהקשר התקן.
                </div>
                <div id="q8_4_3_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> בחילוף מפתחות RSA סטטי, הלקוח מצפין את ה-Pre-Master Secret עם המפתח הציבורי של תעודת השרת. אם בעוד 5 שנים תוקף יגנוב את מפתח השרת, הוא יוכל לפענח את כל מיליוני החיבורים שהוקלטו אי פעם! ב-TLS 1.3 נאכף שימוש בלעדי ב-Ephemeral Diffie-Hellman (ECDHE) המבטיח שכל חיבור נושא מפתחות זמניים שנמחקים מיד.
                </div>
                <div id="q8_4_3_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אלגוריתמים קריפטוגרפיים מעבדים בתים בינאריים ולא אותיות.
                </div>
                <div id="q8_4_3_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> מספרים ראשוניים הם אבן היסוד של כל הקריפטוגרפיה המודרנית.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.5.3</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההכרח של סודיות קדימה (Forward Secrecy as a Non-Negotiable Requirement).</p>
                        <p><strong>ניתוח מעמיק:</strong> ארגוני מודיעין נוהגים להקליט תעבורה מוצפנת בכמויות עתק מתוך תקווה לשים את ידם על המפתח הפרטי בעתיד ("Store now, decrypt later"). ביטול Static RSA והפיכת ה-ECDHE לחובה ב-TLS 1.3 מנטרלים לחלוטין איום אסטרטגי זה.</p>
                        <p><strong>שורה תחתונה:</strong> TLS 1.3 ביטל את Static RSA כדי לחייב Forward Secrecy בכל חיבור.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.5.4 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.5.4">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 4 (8.5.4): מדוע מודל ההצפנה של PGP/GPG מבצע דחיסת נתונים (ZIP) תמיד *לפני* שלב ההצפנה הסימטרית ולא לאחריו?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.5.4</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_5_4_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי דחיסה לאחר הצפנה מוחקת את מפתח ה-RSA.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_5_4_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי טקסט מוצפן תקין הוא בעל אנטרופיה מקסימלית ואינו ניתן לדחיסה כלל; בנוסף, הדחיסה מראש מסירה יתירות ודפוסי שפה בטקסט ובכך מחזקת את העמידות בפני ניתוח קריפטוגרפי.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_4_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי חברות האינטרנט חוסמות קובצי ZIP מוצפנים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_4_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. אין שום הבדל; מדובר בהעדפת עיצוב שרירותית של המתכנת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_5_4_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> דחיסה אינה מוחקת מפתחות אסימטריים.
                </div>
                <div id="q8_5_4_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> דחיסה מנצלת יתירות בטקסט (דפוסים שחוזרים על עצמם). אלגוריתם הצפנה טוב הופך את הקלט לערכים הנראים אקראיים לחלוטין (רעש לבן), ולכן טקסט מוצפן אינו ניתן לדחיסה בשום אופן. בנוסף, הסרת היתירות לפני ההצפנה מקשה מאוד על התקפות פיצוח סטטיסטיות.
                </div>
                <div id="q8_5_4_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין שום חסימה כזו.
                </div>
                <div id="q8_5_4_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> סדר הפעולות מבוסס על חוקי תורת האינפורמציה (Shannon Entropy).
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.5.4</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> היחס בין יתירות (Redundancy), אנטרופיה וקריפטואנליזה.</p>
                        <p><strong>ניתוח מעמיק:</strong> ככל שלטקסט מקור יש פחות יתירות ופחות דפוסים חוזרים, כך ה-Ciphertext עמיד יותר. הדחיסה "משטיחת" את התפלגות התווים ומייצרת קלט קשה יותר לפיצוח, לצד חיסכון משמעותי ברוחב הפס.</p>
                        <p><strong>שורה תחתונה:</strong> דחיסה מתבצעת לפני הצפנה כי טקסט מוצפן אינו דחיס, וכדי להקטין יתירות.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 8.5.5 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="8.5.5">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 5 (8.5.5): מה מייחד את מודל "רשת האמון" (Web of Trust) של PGP בהשוואה למודל ה-X.509 PKI המשמש ב-HTTPS?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 8.5.5</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q8_5_5_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. PGP משתמש רק ברשות אישורים ממשלתית מרכזית יחידה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q8_5_5_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. מודל מבוזר לחלוטין ללא שום רשות אישורים מרכזית (CA); כל משתמש יכול לאמת ולחתום על מפתחות של משתמשים אחרים, והאמון מחושב על בסיס רשת קשרים אישית.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_5_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. PGP אינו מאפשר חתימות דיגיטליות כלל.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q8_5_5_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. Web of Trust מנוהל כולו על גבי שרתי ה-DNS של גוגל.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q8_5_5_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> PGP פותח במפורש כדי לחסל את התלות ברשויות מרכזיות.
                </div>
                <div id="q8_5_5_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> בעוד X.509 הוא מודל ריכוזי והיררכי הנשען על CAs מסחריים, רשת האמון של PGP מבוזרת (Peer-to-Peer). המשתמשים חותמים זה על מפתחותיו של זה (חבר מביא חבר), ומהימנות של מפתח מחושבת על פי שרשרת ערבים בלתי-תלויה.
                </div>
                <div id="q8_5_5_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> חתימות דיגיטליות הן לב לבו של PGP.
                </div>
                <div id="q8_5_5_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> מודל האמון אינו קשור לשירותי DNS של חברה מסחרית.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 8.5.5</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ביזור סמכויות והימנעות מנקודת כשל יחידה ברמת האמון (Decentralized Trust Architecture).</p>
                        <p><strong>ניתוח מעמיק:</strong> ב-X.509 פריצה ל-CA יחיד מאפשרת הנפקת תעודות זדוניות לכל העולם. ב-Web of Trust, גם אם משתמש אחד מתגלה כרמאי, הוא אינו יכול לערער את מהימנותם של מפתחות אחרים שאינם קשורים אליו ישירות ברשת החתימות.</p>
                        <p><strong>שורה תחתונה:</strong> Web of Trust מבזר את אימות המפתחות בין המשתמשים ללא תלות ב-CAs מרכזיים.</p>
                    </div>
                </details>
            </div>
        </div>
    </div>

</div>

    <!-- ========================================================================= -->
    <!-- QUESTIONS MODAL (Triggered by ❓ button in sidebar) -->
    <!-- ========================================================================= -->
    <div id="questions-modal"
        onclick="if(event.target === this) closeQuestionsModal()"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300">
        <div onclick="event.stopPropagation()"
            class="bg-white border border-slate-200/90 w-[85vw] h-[85vh] max-w-[1400px] mx-auto rounded-3xl shadow-2xl flex flex-col transform scale-95 transition-all duration-300 overflow-hidden text-right" dir="rtl">
            <!-- Modal Header -->
            <div class="px-6 py-4.5 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm shrink-0">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-black text-lg shadow-sm">❓</div>
                    <div>
                        <h3 id="modal-title" class="text-base md:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span id="modal-section-name">שאלות מנחות ותרגול</span>
                        </h3>
                        <p class="text-xs text-slate-500 font-medium">מאגר שאלות עיוניות ורב-ברירה לחידוד, העמקה והכנה למבחן</p>
                    </div>
                </div>
                <button onclick="closeQuestionsModal()"
                    class="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-2xl font-bold" title="סגור חלון">&times;</button>
            </div>

            <!-- Modal Sub-Tabs Switcher (Pill Design) -->
            <div class="px-6 pt-3 pb-3 bg-slate-50/80 border-b border-slate-200 flex justify-center shrink-0">
                <div class="flex p-1 bg-slate-200/80 rounded-2xl w-full max-w-md shadow-inner">
                    <button id="modal-tab-btn-open" onclick="switchModalTab('open')"
                        class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-blue-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer">
                        <span>📝</span>
                        <span>שאלות פתוחות להעמקה</span>
                    </button>
                    <button id="modal-tab-btn-mcq" onclick="switchModalTab('mcq')"
                        class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>🎯</span>
                        <span>שאלות אמריקאיות</span>
                    </button>
                </div>
            </div>

            <!-- Modal Body Content -->
            <div class="flex-1 overflow-y-auto p-6 space-y-6 dark-scroll bg-slate-50/50">
                <!-- Open Questions Section -->
                <div id="modal-open-section" class="space-y-4 max-w-5xl mx-auto">
                    <!-- Injected via JS -->
                </div>

                <!-- MCQ Section -->
                <div id="modal-mcq-section" class="space-y-6 max-w-5xl mx-auto hidden">
                    <!-- Injected via JS -->
                </div>
            </div>
        </div>
    </div>




    <script>
        function toggleSidebar() {
            document.body.classList.toggle('sidebar-collapsed');
        }

        function showTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            const targetTab = document.getElementById(tabId);
            if (targetTab) {
                targetTab.classList.add('active');
            }

            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active-nav');
            });
            const activeBtn = document.getElementById('btn-' + tabId);
            if (activeBtn) {
                activeBtn.classList.add('active-nav');
            }

            document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });

            if (window.innerWidth < 1024) {
                document.body.classList.add('sidebar-collapsed');
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.substring(1);
            if (hash && document.getElementById(hash)) {
                showTab(hash);
            }
        });

        function switchModalTab(tabType) {
            const btnOpen = document.getElementById('modal-tab-btn-open');
            const btnMcq = document.getElementById('modal-tab-btn-mcq');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!btnOpen || !btnMcq || !secOpen || !secMcq) return;

            if (tabType === 'open') {
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-blue-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secOpen.classList.remove('hidden');
                secMcq.classList.add('hidden');
            } else {
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-blue-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secMcq.classList.remove('hidden');
                secOpen.classList.add('hidden');
            }
        }

        function showQuestions(tabId, sectionName, event) {
            if (event) event.stopPropagation();

            const repo = document.getElementById('questions-' + tabId);
            const modal = document.getElementById('questions-modal');
            const modalSectionName = document.getElementById('modal-section-name');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!modal || !secOpen || !secMcq || !modalSectionName) return;

            modalSectionName.textContent = 'שאלות מנחות ותרגול - ' + sectionName;

            secOpen.innerHTML = '';
            secMcq.innerHTML = '';

            if (repo) {
                // Collect open questions (details only inside .open-questions-list)
                const openList = repo.querySelectorAll('.open-questions-list > details');
                if (openList.length > 0) {
                    openList.forEach(el => {
                        secOpen.appendChild(el.cloneNode(true));
                    });
                } else {
                    secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות פתוחות זמינות כעת עבור יחידה זו.</div>';
                }

                // Collect MCQ items (.q-item-box only inside .mcq-questions-list)
                const mcqList = repo.querySelectorAll('.mcq-questions-list > .q-item-box');
                if (mcqList.length > 0) {
                    mcqList.forEach(el => {
                        secMcq.appendChild(el.cloneNode(true));
                    });
                } else {
                    secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות אמריקאיות זמינות כעת עבור יחידה זו.</div>';
                }
            } else {
                secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
                secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
            }

            // Switch to open by default
            switchModalTab('open');

            // Open modal
            modal.classList.remove('opacity-0', 'pointer-events-none');
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-95');
                innerModal.classList.add('scale-100');
            }

            // Re-render MathJax
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));
            }
        }

        function closeQuestionsModal() {
            const modal = document.getElementById('questions-modal');
            if (!modal) return;
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-100');
                innerModal.classList.add('scale-95');
            }
            modal.classList.add('opacity-0', 'pointer-events-none');
        }

        function handleOptionClick(button, isCorrect, expText) {
            const parent = button.closest('.q-item-box');
            if (!parent) return;

            const buttons = parent.querySelectorAll('.q-option-btn');
            const feedbackEl = parent.querySelector('.q-feedback-box');

            if (isCorrect) {
                buttons.forEach(btn => {
                    btn.disabled = true;
                    if (btn !== button) btn.style.opacity = '0.5';
                });
                button.className = 'q-option-btn correct';
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>כל הכבוד, תשובה נכונה! 🎉</b><br>' + expText;
                }
            } else {
                button.className = 'q-option-btn incorrect';
                button.disabled = true;
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>תשובה לא נכונה. נסו שוב או עיינו בהסבר:</b><br>' + expText;
                }
            }
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([feedbackEl]).catch(err => console.log(err.message));
            }
        }

    