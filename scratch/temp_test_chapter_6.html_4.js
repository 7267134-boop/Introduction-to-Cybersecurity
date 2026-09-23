` דרך פגיעות XSS, הוא אינו יודע את ה-Nonce הסודי של אותה בקשה (מכיוון שהוא נוצר אקראית בכל פעם מחדש). הסקריפט המוזרק ירוץ ללא Nonce או עם Nonce שגוי, והדפדפן יחסום את ביצועו!
                        4. <strong>מנגנון ה-Script Hash (חלופה ל-Nonces):</strong>
                        - חישוב גיבוב קריפטוגרפי של תוכן הסקריפט המדויק:
                        $$\text{CSP: script-src 'sha256-qznLcsROx4GACP2dm0UCK3NzsLUKKA8IS28qAZnjHv0=';}$$
                        - אם תוקף ישנה אפילו אות אחת בסקריפט, ערך ה-Hash ישתנה והדפדפן יסרב להריץ אותו.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        שימוש במילת המפתח `'unsafe-inline'` מבטל לחלוטין את הגנת ה-CSP מפני XSS ומחזיר את האתר למצב פגיע.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: CSP מהווה רשת ביטחון ברמת הדפדפן (Defense in Depth). באמצעות שלילת Inline Scripts ושימוש ב-Nonces קריפטוגרפיים חד-פעמיים, הדפדפן מסרב להריץ קוד שלא אושר במפורש ע"י השרת.
                    </div>
                </div>
            </details>

            <!-- Q 6.5.5 -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה 6.5.5: מהו ההבדל המהותי בין DOM-Based XSS לבין Reflected XSS מבחינת נקודות ה-Source וה-Sink, וכיצד תכונות מודרניות כמו `textContent` מונעות פגיעות זו?</span>
                    <span class="text-blue-500 group-open:rotate-180 transition-transform font-mono text-sm">▼</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> מפתח Front-End כותב קוד JavaScript שקולט את שם המשתמש מה-URL ומציג אותו על המסך. מדוע שימוש במאפיין `element.innerHTML = name` מהווה פתח לפריצה, בעוד שימוש ב-`element.textContent = name` חסין לחלוטין?
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> חשבו על ההבדל בין מעצב פנים שיוצר חלון אמיתי בקיר לבין צייר שמצייר ציור של חלון על הקיר. כשאתה משתמש ב-`innerHTML`, אתה אומר לדפדפן: "תבנה כאן אלמנטים אמיתיים – חלונות, דלתות, סקריפטים". כשאתה משתמש ב-`textContent`, אתה אומר לו: "רק תכתוב פה טקסט – כמו טפט על הקיר, אל תבנה שום אלמנט פעיל!".
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong>
                        1. <strong>ארכיטקטורת ה-DOM XSS: מקורות (Sources) ומבלעים (Sinks):</strong>
                        - <em>Sources:</em> נקודות כניסה של קלט שאינו בשליטת האפליקציה:
                        $$location.search, \quad location.hash, \quad document.referrer, \quad window.name, \quad postMessage$$
                        - <em>Sinks:</em> פונקציות או מאפייני DOM המפרשים מחרוזות כקוד בר-ביצוע:
                        $$element.innerHTML, \quad document.write(), \quad eval(), \quad setTimeout(), \quad element.src$$
                        2. <strong>הכשל בשימוש ב-`innerHTML`:</strong>
                        - הקוד: `document.getElementById('welcome').innerHTML = location.hash.substring(1);`.
                        - כאשר הקורבן גולש לכתובת:
                        $$http://site.com/#<img \ src=x \ onerror=alert(document.domain)>$$
                        - ה-Property `innerHTML` מפעיל את ה-HTML Parser של הדפדפן. המפרש יוצר אלמנט תמונה חדש. מכיוון שהתמונה `x` אינה קיימת, אירוע השגיאה `onerror` מופעל מיד ומריץ את הסקריפט!
                        3. <strong>החסינות של `textContent` (או `innerText`):</strong>
                        - הקוד: `document.getElementById('welcome').textContent = location.hash.substring(1);`.
                        - ה-Property `textContent` יוצר צומת טקסט פשוט ב-DOM (`TextNode`).
                        - מנוע הדפדפן **אינו מפעיל את ה-HTML Parser כלל**.
                        - על המסך יוצגו התווים המדויקים: `<img src=x onerror=...>`, אך הם יטופלו כגרפיקה טקסטואלית בלבד ללא שום ביצוע לוגי.
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong>
                        בספריות מודרניות כגון React, שימוש בתחביר הסטנדרטי `{username}` מקודד אוטומטית כ-TextNode. הפגיעות נוצרת רק כאשר מפתח משתמש במכוון בפונקציה המסוכנת `dangerouslySetInnerHTML`.
                    </p>
                    <div class="p-2.5 rounded-xl bg-blue-100/60 text-blue-900 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: DOM-Based XSS מתרחש כאשר מידע מ-Source בלתי מבוקר זורם ל-Sink מסוכן (`innerHTML`). הפתרון ההרמטי בצד הלקוח הוא שימוש ב-`textContent` או ב-Safe APIs המייצרים TextNodes בלבד.
                    </div>
                </div>
            </details>
        </div>

        <!-- MCQ Questions List -->
        <div class="mcq-questions-list space-y-6">
            <div class="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl mb-4 text-xs md:text-sm text-indigo-900 leading-relaxed">
                <strong>🎯 תרגול שאלות אמריקאיות:</strong> בחנו את הבנתכם בסוגי XSS שונים, מנגנוני הגנה בדפדפן, והגדרות אבטחה של עוגיות.
            </div>

            <!-- MCQ 6.5.1 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="6.5.1">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 1 (6.5.1): מה מאפיין מתקפת DOM-Based XSS בהשוואה ל-Reflected XSS?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 6.5.1</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q6_5_1_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. היא מתרחשת תמיד במסד הנתונים ומשפיעה על כל משתמשי המערכת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q6_5_1_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. המטען הזדוני מעובד כולו בצד הלקוח (Client-Side) ע"י סקריפט מקומי המעביר מידע מ-Source ל-Sink, לעתים מבלי שהשרת יראה את המטען כלל.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_1_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. היא מחייבת את התוקף להשיג הרשאות כתיבה לקובץ ה-HTML הראשי של השרת.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_1_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. היא פוגעת רק במכשירים סלולריים עקב היעדר מנוע JavaScript מלא.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q6_5_1_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זוהי הגדרה של Stored XSS.
                </div>
                <div id="q6_5_1_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> ב-DOM-Based XSS, תגובת ה-HTML מהשרת יכולה להיות סטטית ותמימה לחלוטין. הפגיעות מתרחשת כאשר קוד ה-JavaScript שרץ בדפדפן קורא מידע מה-DOM (כמו `location.hash`) וכותב אותו ל-Sink מסוכן (כמו `element.innerHTML`) מבלי לבצע סינון.
                </div>
                <div id="q6_5_1_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> אין צורך בהרשאות שרת; התוקף פשוט שולח קישור לקורבן.
                </div>
                <div id="q6_5_1_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> DOM-Based XSS מתרחש בכל דפדפן סטנדרטי (מחשבים נייחים וניידים כאחד).
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 6.5.1</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההבחנה בין פגיעות שמקורה בצד שרת (Server-Side Template Reflection) לבין פגיעות בצד לקוח (Client-Side DOM Manipulation).</p>
                        <p><strong>ניתוח מעמיק:</strong> כאשר המטען נמצא בחלק ה-Fragment של ה-URL (אחרי הסימן `#`), פרוטוקול HTTP אינו שולח חלק זה לשרת. השרת כלל אינו רואה את הקלט הזדוני, ואינו יכול לסנן אותו. רק קוד ה-Client-Side JS שקורא את ה-DOM מפעיל את הפגיעות.</p>
                        <p><strong>שורה תחתונה:</strong> DOM XSS היא פגיעות Client-Side טהורה.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 6.5.2 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="6.5.2">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 2 (6.5.2): איזה מהאיומים הבאים עדיין אפשרי לביצוע באמצעות XSS גם כאשר עוגיית ההזדהות (Session Cookie) מוגנת במלואה באמצעות הדגל `HttpOnly`?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 6.5.2</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q6_5_2_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. קריאת ערך העוגייה ישירות באמצעות `document.cookie`.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q6_5_2_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. ביצוע פעולות רגישות בשם המשתמש (כמו העברת כספים או שינוי סיסמה) באמצעות שליחת בקשות `fetch()` מתוך הדפדפן המותקף.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_2_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. שליפת מפתח ההצפנה הפרטי של ה-HTTPS של שרת ה-Web.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_2_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. הדגל `HttpOnly` מבטל לחלוטין כל יכולת ניצול של XSS.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q6_5_2_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זו בדיוק הפעולה שנחסמת הרמטית ע"י `HttpOnly`.
                </div>
                <div id="q6_5_2_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> אף על פי שהתוקף אינו יכול לקרוא את ערך העוגייה, הסקריפט הזדוני שלו רץ בהקשר המלא של האתר (Origin). כאשר הסקריפט שולח בקשת `fetch('/api/transfer')`, הדפדפן מצרף את עוגיית ה-HttpOnly באופן אוטומטי! התוקף יכול לבצע כל פעולה שהמשתמש מורשה לבצע.
                </div>
                <div id="q6_5_2_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> מפתח ה-HTTPS שמור בשרת ולדפדפן אין גישה אליו.
                </div>
                <div id="q6_5_2_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> `HttpOnly` מגן רק על קריאת העוגייה, אך אינו מגן מפני השתלטות על ממשק המשתמש, גניבת סיסמאות דרך Phishing, או ביצוע פעולות בשם המשתמש.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 6.5.2</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> הגבולות המדויקים של אמצעי הגנה ממוקדים.</p>
                        <p><strong>ניתוח מעמיק:</strong> כשתוקף משיג הרצת קוד (XSS), הוא שולט בדומיין. גם ללא ידיעת הטוקן, כל בקשת רשת שהוא יוזם מהדפדפן נושאת עמה את ההרשאות המלאות של הקורבן. בנוסף הוא יכול לרשום Keyloggers, לקרוא נתונים פרטיים מהמסך, ועוד.</p>
                        <p><strong>שורה תחתונה:</strong> `HttpOnly` מקטין נזק של גניבת סשן סטטית, אך אינו מחליף תיקון שורש של חולשת ה-XSS.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 6.5.3 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="6.5.3">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 3 (6.5.3): אתר אינטרנט מקודד קלט משתמש באמצעות HTML Entity Encoding ומציב אותו בתוך תגית קישור: `<a href="$input">פרופיל</a>`. כיצד יכול תוקף להריץ JavaScript למרות הקידוד?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 6.5.3</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, true, 'q6_5_3_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. באמצעות הזנת כתובת עם פסבדו-פרוטוקול: `javascript:alert(document.domain)`.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_3_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. באמצעות הזנת תגית סגירה `</a><script>`.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_3_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. באמצעות הזנת קובץ תמונה בפורמט SVG.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_3_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. לא ניתן להריץ קוד; קידוד HTML Entities חוסם הרצה בכל מיקום ב-HTML.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q6_5_3_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> קידוד HTML Entities מקודד תווים כמו `<` או `"`. אולם המחרוזת `javascript:alert(1)` אינה דורשת אף אחד מתווים אלו! כאשר המשתמש לוחץ על הקישור, הדפדפן מזהה את סכמת ה-`javascript:` ומריץ את הקוד מיד. קידוד הקשר של URL מחייב אימות שהפרוטוקול הוא `http://` או `https://`.
                </div>
                <div id="q6_5_3_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> תגית הסגירה מכילה את התו `<` שיקודד ל-`&lt;` ולכן לא תסגור את הקישור.
                </div>
                <div id="q6_5_3_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> קובץ תמונה המקושר ב-href אינו מריץ קוד בעת לחיצה בנסיבות אלו.
                </div>
                <div id="q6_5_3_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> זוהי בדיוק הדוגמה הקלאסית לכך שקידוד שאינו מודע להקשר (Context-Agnostic) נכשל.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 6.5.3</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההבדל בין קידוד תחביר (Syntax Escaping) לבין אימות סמנטי (Semantic Validation).</p>
                        <p><strong>ניתוח מעמיק:</strong> מאפיין `href` מעובד ע"י מנוע ה-URL של הדפדפן. מנוע ה-URL תומך בסכמות כגון `javascript:` ו-`data:`. קידוד תווים אינו מונע מסכמה זו להתבצע. ההגנה הנדרשת בהקשר URL היא אימות רשימה לבנה של סכמות מותרות.</p>
                        <p><strong>שורה תחתונה:</strong> במאפייני קישור (`href`, `src`), קידוד אינו מספיק וחובה לבצע Whitelisting לפרוטוקול.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 6.5.4 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="6.5.4">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 4 (6.5.4): כיצד מדיניות Content Security Policy (CSP) המוגדרת עם Cryptographic Nonce מבדילה בין סקריפט מורשה לסקריפט שהוזרק ע"י תוקף?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 6.5.4</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q6_5_4_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. הדפדפן סורק את קוד ה-JavaScript ומזהה פקודות חשודות כמו `alert` או `fetch`.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q6_5_4_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. השרת מייצר ערך אקראי וחד-פעמי בכל בקשה ומשבץ אותו בכותרת ה-CSP ובתגיות הסקריפט המורשות; הדפדפן מסרב להריץ סקריפט שאינו נושא ערך זה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_4_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. ה-Nonce מצפין את קוד ה-JavaScript כך שרק תהליך ה-GPU של המעבד יכול לפענח אותו.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_4_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. הדפדפן שולח כל סקריפט לאישור בשרתי Google Safe Browsing לפני הרצתו.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q6_5_4_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> CSP אינו מבצע ניתוח היוריסטי או סריקת קוד של תוכן הסקריפט.
                </div>
                <div id="q6_5_4_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> ה-Nonce (Number used once) הוא סוד אקראי הנוצר מחדש בכל טעינת דף. תוקף שמזריק קוד דרך פרמטר או מסד נתונים אינו יודע מה יהיה ה-Nonce של בקשת הקורבן, ולכן הסקריפט המוזרק שלו ייחסם ע"י הדפדפן.
                </div>
                <div id="q6_5_4_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> Nonce הוא מזהה אימות ולא אלגוריתם הצפנה.
                </div>
                <div id="q6_5_4_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> CSP נאכף מקומית על ידי מנוע הדפדפן ללא פניות חיצוניות.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 6.5.4</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> שימוש בסוד דינמי קריפטוגרפי להוכחת מקוריות קוד (Code Provenance).</p>
                        <p><strong>ניתוח מעמיק:</strong> חסימת סקריפטים מובנים (Inline Scripts) היא אבן הפינה של CSP. שימוש ב-Nonce מאפשר למפתח להריץ סקריפטים לגיטימיים מבלי להזדקק ל-`unsafe-inline`. מכיוון שה-Nonce משתנה בכל בקשה, שום תוקף אינו יכול לחזות אותו מראש.</p>
                        <p><strong>שורה תחתונה:</strong> CSP Nonce הוא מנגנון ההגנה החזק ביותר ברמת הדפדפן כנגד הזרקת סקריפטים.</p>
                    </div>
                </details>
            </div>

            <!-- MCQ 6.5.5 -->
            <div class="q-item-box bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all" data-qid="6.5.5">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <span class="font-bold text-slate-800 text-sm md:text-base">שאלה 5 (6.5.5): מדוע שימוש במאפיין `element.textContent` מונע XSS בצד הלקוח, בעוד שימוש ב-`element.innerHTML` פגיע לו?</span>
                    <span class="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono shrink-0">מזהה: 6.5.5</span>
                </div>
                <div class="space-y-2.5 mb-4">
                    <button onclick="handleOptionClick(this, false, 'q6_5_5_opt0')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>א. כי `textContent` ממיר אוטומטית את כל התווים לאותיות גדולות (Uppercase).</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_5_opt1')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ב. כי `textContent` שולח את המחרוזת לסריקה בשרת לפני הצגתה.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'q6_5_5_opt2')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ג. כי `textContent` יוצר צומת טקסט גולמי (TextNode) ללא הפעלת מפרש ה-HTML, בעוד `innerHTML` מפעיל את מפרש ה-HTML המייצר אלמנטים ומאזיני אירועים.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'q6_5_5_opt3')" class="q-option-btn w-full text-right p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-xs md:text-sm flex items-center justify-between">
                        <span>ד. כי `innerHTML` נתמך רק ב-Internet Explorer הישן.</span>
                        <span class="opt-icon opacity-0"></span>
                    </button>
                </div>
                <div id="q6_5_5_opt0" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> `textContent` אינו משנה אותיות או מילים כלל.
                </div>
                <div id="q6_5_5_opt1" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> הפעולה מתבצעת כולה בזיכרון הדפדפן המקומי.
                </div>
                <div id="q6_5_5_opt2" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800">
                    ✅ <strong>תשובה נכונה!</strong> `textContent` מגדיר את הטקסט הישיר של הצומת מבלי לנתח תגיות HTML. גם אם המשתמש מזין `<script>` או `<img onerror=...>`, הדפדפן מציג את התווים בדיוק כפי שהם על המסך כטקסט בלבד, ולא מייצר שום אלמנט DOM פעיל.
                </div>
                <div id="q6_5_5_opt3" class="hidden p-4 rounded-xl text-xs md:text-sm mb-3 bg-rose-50 border border-rose-200 text-rose-800">
                    ❌ <strong>תשובה שגויה:</strong> שני המאפיינים נתמכים בכל הדפדפנים המודרניים.
                </div>
                <details class="group mt-4 border-t border-slate-100 pt-3">
                    <summary class="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between list-none">
                        <span>📖 הרחבה והסבר מעמיק לשאלה 6.5.5</span>
                        <span class="group-open:rotate-180 transition-transform font-mono">▼</span>
                    </summary>
                    <div class="mt-2 text-xs leading-relaxed text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                        <p><strong>הרעיון המנחה:</strong> ההבדל בין כתיבה מבוססת ניתוח תחבירי (Parsing) לבין כתיבה ישירה של צומתי טקסט ב-DOM.</p>
                        <p><strong>ניתוח מעמיק:</strong> הזרקת DOM XSS נובעת משימוש ב-Sinks המפרשים טקסט כעץ HTML. שימוש ב-`textContent` או ב-`document.createTextNode()` עוקף לחלוטין את ה-Parser ומבטיח שהקלט לעולם לא יהפוך לקוד חי.</p>
                        <p><strong>שורה תחתונה:</strong> `textContent` היא הדרך הבטוחה והנכונה ביותר להצגת מחרוזות דינמיות ב-DOM.</p>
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

    