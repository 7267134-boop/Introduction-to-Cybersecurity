const fs = require('fs');

const filePath = 'scratch/ch2/modal_and_sims.html';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Shor
const targetShor = "אם מחשב קוונטי יריץ את אלגוריתם שור (Shor's Algorithm), $n$ יפורק בזמן פולינומיאלי ו-RSA יקרוס לחלוטין.";
const replaceShor = "פירוק מספר ענק לגורמיו הוא בעיה חישובית קשה ביותר (קצב תת-מעריכי במחשבים קלאסיים), וללא ידיעת הגורמים הראשוניים $p, q$ לא ניתן לחשב את \\phi(n) ולחלץ את המפתח הפרטי $d$.";
if (!content.includes(targetShor)) console.error("targetShor not found");
content = content.replace(targetShor, replaceShor);

// 2. Sponge / Keccak
const targetSponge = "פונקציות ממשפחת SHA-3 אינן פגיעות למתקפה זו משום שהן מבוססות על מודל ספוג (Sponge Construction - Keccak), שבו חלק ניכר מהמצב הפנימי (Capacity) נשמר בסוד ואינו נחשף בפלט.";
const replaceSponge = "תקן HMAC תוכנן במיוחד כדי לנטרל מתקפה זו על ידי עטיפת המפתח בשני מעברי גיבוב נפרדים, וכן פונקציות גיבוב מודרניות מתקדמות חסינות מבנית למתקפה זו.";
if (!content.includes(targetSponge)) console.error("targetSponge not found");
content = content.replace(targetSponge, replaceSponge);

// 3. עמודים / ספר
const targetAmudim1 = "משרד ממשלתי מעוניין לחתום דיגיטלית על חוזים של מאות עמודים וקובצי PDF ענקיים.";
const replaceAmudim1 = "משרד ממשלתי מעוניין לחתום דיגיטלית על חוזים עבי כרס וקובצי PDF ענקיים.";
if (!content.includes(targetAmudim1)) console.error("targetAmudim1 not found");
content = content.replace(targetAmudim1, replaceAmudim1);

const targetAmudim2 = 'חתימה ידנית על מסמך של 500 עמודים אינה דורשת ממך לחתום על כל אות ואות בספר. אתה חותם במקום מיועד אחד בתחתית החוזה. בעולם הדיגיטלי, אנו "ממצים" את כל 500 העמודים לטביעת אצבע דיגיטלית ייחודית אחת (Hash), וחותמים אך ורק על טביעת האצבע הזו.';
const replaceAmudim2 = 'חתימה ידנית על מסמך ארוך של מאות דפים אינה דורשת ממך לחתום על כל אות ואות במסמך. אתה חותם במקום מיועד אחד בתחתית החוזה. בעולם הדיגיטלי, אנו "ממצים" את כל מאות הדפים לטביעת אצבע דיגיטלית ייחודית אחת (Hash), וחותמים אך ורק על טביעת האצבע הזו.';
if (!content.includes(targetAmudim2)) console.error("targetAmudim2 not found");
content = content.replace(targetAmudim2, replaceAmudim2);

// 4. OCSP in Q 2.6.5
const targetQ265Title = "שאלה 2.6.5: כיצד מבנה שרשרת האמון בתשתית PKI ובתעודות X.509 מאמת מפתחות פומביים, ומה ההבדל בין מנגנוני ביטול תעודות (CRL, OCSP, ו-OCSP Stapling)?";
const replaceQ265Title = "שאלה 2.6.5: כיצד מבנה שרשרת האמון בתשתית PKI ובתעודות X.509 מאמת מפתחות פומביים, וכיצד פועל מנגנון רשימת ביטול התעודות (CRL)?";
if (!content.includes(targetQ265Title)) console.error("targetQ265Title not found");
content = content.replace(targetQ265Title, replaceQ265Title);

const targetQ265Bg = "ומה קורה אם המפתח הפרטי של הבנק נגנב אתמול בלילה (מנגנוני ביטול תעודות)?";
const replaceQ265Bg = "ומה קורה אם המפתח הפרטי של הבנק נגנב אתמול בלילה (מנגנון ביטול תעודות CRL)?";
if (!content.includes(targetQ265Bg)) console.error("targetQ265Bg not found");
content = content.replace(targetQ265Bg, replaceQ265Bg);

const targetQ265Intuition = "אך אם תעודת הזהות נגנבה, חייבת להיות דרך מהירה לבטל אותה.";
const replaceQ265Intuition = "אך אם תעודת הזהות נגנבה, חייבת להיות דרך תקופתית לבטל אותה.";
if (!content.includes(targetQ265Intuition)) console.error("targetQ265Intuition not found");
content = content.replace(targetQ265Intuition, replaceQ265Intuition);

// Normalized CRL & OCSP replacement
const oldNorm = `2. <strong>מנגנוני ביטול תעודות (Revocation):</strong>
                        אם מפתח פרטי נחשף או חברה פשטה רגל לפני תום תוקף התעודה:
                        - <strong>רשימת ביטול תעודות (CRL - Certificate Revocation List):</strong>
                        קובץ חתום שמפרסמת ה-CA המכיל את המספרים הסידוריים של כל התעודות שבוטלו.
                        <em>חסרונות:</em> הקובץ תופח לעשרות מגה-בייט, מוריד ביצועים, ומתעדכן רק אחת ליום (חלון פגיעות).
                        - <strong>פרוטוקול בדיקת סטטוס מקוון (OCSP - Online Certificate Status Protocol):</strong>
                        הדפדפן שולח שאילתא בזמן אמת לשרת ה-CA: "האם תעודה מספר X בתוקף?".
                        <em>חסרונות:</em> פגיעה קשה בפרטיות (ה-CA יודע לאיזה אתר כל משתמש גולש בכל רגע), והאטה בזמן טעינת עמודים. בנוסף, אם שרת ה-OCSP נופל, דפדפנים נאלצים לבחור במצב "Soft Fail" ולהתעלם מהבדיקה, מה שמבטל את ההגנה.
                        - <strong>הידוק OCSP (OCSP Stapling - הפתרון המודרני):</strong>
                        במקום שהדפדפן יפנה ל-CA, שרת האינטרנט של הבנק פונה בעצמו ל-CA פעם בכמה שעות, מקבל תשובת OCSP חתומה קריפטוגרפית עם חותמת זמן, ו"מהדק" (Staples) אותה ישירות אל לחיצת היד (TLS Handshake) עם הדפדפן! הדפדפן מאמת את התשובה ללא פגיעה בפרטיות וללא שום השהיית רשת.`;

const newNorm = `2. <strong>מנגנון רשימת ביטול תעודות (CRL - Certificate Revocation List):</strong>
                        אם מפתח פרטי נחשף או חברה פשטה רגל לפני תום תוקף התעודה:
                        - רשות האישורים (CA) מנפיקה ומפרסמת באופן תקופתי קובץ חתום דיגיטלית המכיל את המספרים הסידוריים (Serial Numbers) של כל התעודות שנפסלו לפני מועד פקיעתן, יחד עם חותמת זמן של העדכון הבא.
                        - הדפדפן מוריד את קובץ ה-CRL, מאמת את חתימת ה-CA עליו, ומוודא שהתעודה המוצגת אינה מופיעה ברשימת הביטול.
                        - <em>אתגרים מבניים ב-CRL:</em> קובץ ה-CRL גדל בהתמדה ככל שיותר תעודות מבוטלות, ונוצר חלון פגיעות (Vulnerability Window) בין הרגע שבו מפתח נגנב לבין מועד הפצת קובץ ה-CRL המעודכן הבא.`;

content = content.replace(/\r\n/g, '\n');
const oldNormUnix = oldNorm.replace(/\r\n/g, '\n');
const newNormUnix = newNorm.replace(/\r\n/g, '\n');

if (!content.includes(oldNormUnix)) {
    console.error("oldNormUnix not found");
} else {
    content = content.replace(oldNormUnix, newNormUnix);
}

const targetQ265Bottom = "🎯 שורה תחתונה ומסקנה טכנית: PKI נשען על חתימות היררכיות בתקן X.509 המגיעות ל-Root CA; ביטול תעודות מודרני מיושם באמצעות OCSP Stapling המשפר ביצועים ושומר על פרטיות הגולש.";
const replaceQ265Bottom = "🎯 שורה תחתונה ומסקנה טכנית: PKI נשען על חתימות היררכיות בתקן X.509 המגיעות ל-Root CA; ביטול תעודות שנחשפו לפני מועד פקיעתן מנוהל באמצעות רשימות ביטול תקופתיות חתומות (CRL).";
if (!content.includes(targetQ265Bottom)) console.error("targetQ265Bottom not found");
content = content.replace(targetQ265Bottom, replaceQ265Bottom);

// 5. MCQ 2.6.4 (OCSP Stapling -> CRL)
const targetMcqQ = '<strong class="text-xs md:text-sm text-slate-900">איזה יתרון קריטי מעניק מנגנון ה-OCSP Stapling בהשוואה לבדיקת OCSP רגילה שבה הדפדפן פונה ישירות לשרת ה-CA?</strong>';
const replaceMcqQ = '<strong class="text-xs md:text-sm text-slate-900">כיצד פועל מנגנון רשימת ביטול התעודות (CRL - Certificate Revocation List) בתשתית PKI, ומהו האתגר המבני המרכזי שלו?</strong>';
if (!content.includes(targetMcqQ)) console.error("targetMcqQ not found");
content = content.replace(targetMcqQ, replaceMcqQ);

const oldOptBlock = `<button onclick="handleOptionClick(this, false, 'מסיח שגוי: תוקף תעודת הבנק אינו מוארך על ידי OCSP Stapling.')" class="q-option-btn">
                        <span>הוא מאריך את תוקף התעודה הדיגיטלית ל-10 שנים נוספות.</span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'מדויק! ב-OCSP Stapling שרת היעד פונה ל-CA מראש, מקבל תשובה חתומה ומצרף אותה ללחיצת היד (TLS Handshake). הדבר מונע מה-CA לעקוב אחר הרגלי הגלישה של המשתמש (הגנת פרטיות), ומבטל את השהיית הרשת של פניית הדפדפן ל-CA!')" class="q-option-btn">
                        <span>הוא מגן על פרטיות הגולש (ה-CA אינו יכול לדעת לאילו אתרים המשתמש גולש) ומאיץ את זמן טעינת העמוד על ידי ביטול פניית הדפדפן ל-CA.</span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'מסיח שגוי: OCSP Stapling אינו מייתר את הצורך ב-Root CA.')" class="q-option-btn">
                        <span>הוא מבטל את הצורך ברשויות אישורים (Root CAs) ברחבי העולם.</span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'מסיח שגוי: OCSP Stapling משתמש בהצפנת TLS רגילה ואינו ממיר לקוונטי.')" class="q-option-btn">
                        <span>הוא ממיר את תעודת ה-X.509 לקוד בינארי חסין מחשוב קוונטי.</span>
                    </button>`;

const newOptBlock = `<button onclick="handleOptionClick(this, false, 'מסיח שגוי: CRL אינו מוחק תעודות מראש אלא מפרסם רשימת מספרים סידוריים של תעודות שנפסלו.')" class="q-option-btn">
                        <span>הוא שולח פקודת מחיקה מרחוק לכל מחשב בעולם ברגע שתעודה נפסלת.</span>
                    </button>
                    <button onclick="handleOptionClick(this, true, 'מדויק! רשות האישורים (CA) מפיצה קובץ חתום תקופתית המפרט את כל התעודות שבוטלו לפני פקיעתן. האתגר המרכזי הוא קיומו של חלון פגיעות בין מועדי הפצת הרשימה, לצד התנפחות גודל הקובץ עם הזמן!')" class="q-option-btn">
                        <span>רשות ה-CA מפיצה קובץ חתום תקופתית המכיל את המספרים הסידוריים של התעודות שבוטלו; האתגר הוא חלון הפגיעות שנוצר בין מועדי פרסום הרשימה והגידול בנפחה.</span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'מסיח שגוי: CRL אינו מבטל את הצורך ב-Root CA אלא מופק ונחתם על ידי ה-CA עצמה.')" class="q-option-btn">
                        <span>הוא מבטל את הצורך ברשויות אישורים (Root CAs) ומאפשר אימות ללא מפתחות פומביים.</span>
                    </button>
                    <button onclick="handleOptionClick(this, false, 'מסיח שגוי: תעודות שפג תוקפן נפסלות אוטומטית על פי תאריך התפוגה ואינן מצריכות מנגנון הצפנה חדש ב-CRL.')" class="q-option-btn">
                        <span>הוא מצפין מחדש את תעודות ה-X.509 בכל 24 שעות באמצעות מפתח סימטרי ייעודי.</span>
                    </button>`;

content = content.replace(oldOptBlock.replace(/\r\n/g, '\n'), newOptBlock.replace(/\r\n/g, '\n'));

const oldDetailsBlock = `<p><strong>הרעיון המנחה:</strong> פתרון בעיות הביצועים והפרטיות של OCSP ישיר.</p>
                        <p><strong>ניתוח מעמיק:</strong> OCSP Stapling מעביר את נטל הפנייה לשרת האתר, שומר על פרטיות הלקוח ומבטיח תגובה חתומה ומהירה.</p>
                        <p><strong>שורה תחתונה:</strong> OCSP Stapling מגן על פרטיות הגולש ומבטל השהיית חיבור ב-TLS.</p>`;

const newDetailsBlock = `<p><strong>הרעיון המנחה:</strong> ניהול ביטול תעודות שנחשפו לפני מועד פקיעתן באמצעות רשימות CRL חתומות.</p>
                        <p><strong>ניתוח מעמיק:</strong> כאשר מפתח פרטי של אתר או ארגון נחשף, לא ניתן לחכות עד שיפוג תוקף התעודה (שיכול להימשך חודשים). רשות האישורים מוסיפה את המספר הסידורי לקובץ CRL חתום. עם זאת, מכיוון שה-CRL מופץ באופן תקופתי (למשל פעם ביממה), קיים חלון זמן שבו תוקף עדיין עלול לנצל את התעודה הפגומה אצל לקוח שטרם עדכן את הרשימה.</p>
                        <p><strong>שורה תחתונה:</strong> מנגנון CRL מפרסם תקופתית מספרי תעודות מבוטלות; חסרונו העיקרי הוא חלון הפגיעות בין עדכונים וגידול בנפח הרשימה.</p>`;

content = content.replace(oldDetailsBlock.replace(/\r\n/g, '\n'), newDetailsBlock.replace(/\r\n/g, '\n'));

fs.writeFileSync(filePath, content, 'utf8');
console.log('SUCCESS: modal_and_sims.html cleaned completely!');
