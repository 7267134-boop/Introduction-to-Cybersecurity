# מיפוי קורס: מבוא לאבטחת המרחב המקוון

מסמך זה מהווה את מקור האמת היחיד (Source of Truth) לתוכן הנדרש בכל אחד משמונת פרקי הקורס.
אין להוסיף חומר שאינו מופיע כאן, ואין להחסיר חומר המופיע כאן. כל תת-סעיף ייוצג כלשונית (Tab) או אזור תוכן ייעודי בתוך קובץ ה-HTML המתאים, ויקושר לסימולציה המתאימה במידה וקיימת.

## פרק 1: סכנות ושיטות להגנה על נתונים
1. **שלושת התחומים העיקריים של אבטחת נתונים (The CIA Triad)**: סודיות, שלמות, זמינות (ואמינות/אחריותיות).
2. **הסכנות האורבות למערכת המחשב (Threats, Attacks, and Assets)**: גניבה, הפרעה, פרטיות, שינוי.
3. **שיטות הגנה וניהול (Standards and Management Issues)**: אבטחה פיזית, תוכנית אבטחה, פקטורים אנושיים, מנגנון ניהול יומן (Auditing & Logging/SIEM), בחירה ויישום של כלים ניהוליים.
4. **הגנת הפרטיות ופתרונותיה (Privacy and Internet Privacy)**: אנונימיות, פתרונות ברשת (Anonymizer, Crowds, Tor, LPWA, P3P, TRUSTe).

## פרק 2: כלים קריפטוגרפיים
1. **עקרונות יסוד קריפטוגרפיים (Cryptography Fundamentals)**: עקרון קרקהופס, אסטרטגיות פיצוח (Brute Force/Cryptanalysis), עקרונות שנון (Confusion/Diffusion), בטיחות מלאה מול חישובית.
2. **צפנים היסטוריים/קלאסיים (Classical Ciphers)**: קיסר, ויז'ניר, גליל, תמורה בסיסי.
3. **הצפנה סימטרית מודרנית (Symmetric Encryption)**: צופני זרם מול צופני גוש, DES, 3DES, AES (וסבביו).
4. **הצפנה א-סימטרית ומפתחות ציבוריים (Asymmetric Cryptography)**: RSA, חילוף מפתחות דיפי-הלמן, ECC, תקן חתימה דיגיטלית DSS.
5. **מצבי פעולה של צופני גוש (Modes of Operation)**: ECB, CBC, CFB, OFB.
6. **אימות, שלמות ותעודות (Authentication, Integrity and Certificates)**: פונקציות גיבוב (Hash/SHA), קוד אימות הודעה (MAC/HMAC), חתימה דיגיטלית, תעודות X.509/CA.

## פרק 3: בקרת כניסה (אימות הזיהוי)
1. **ארבעת הממדים (הגורמים) לאימות זיהוי (Means of Authentication)**: מה אתה יודע, יש לך, אתה, עושה (ו-MFA).
2. **מנגנוני שמירה ואחסון סיסמאות במערכות הפעלה (Password Storage)**: קובץ shadow בלינוקס, SAM ו-NTLM ב-Windows.
3. **וקטורי תקיפה נגד סיסמאות ושיטות הגנה (Password Attacks & Defenses)**: התקפה מקוונת מול לא מקוונת (Rainbow Tables), שימוש ב-Salt, Pepper ו-Key Stretching.
4. **שיטת סיסמאות חד-פעמיות (OTP - One-Time Password)**: שרשרת Lamport/פרוטוקול S/KEY.
5. **פרוטוקול אימות זיהוי הדדי ופגיעות Needham-Schroeder**: KDC, שימוש ב-Nonce, וחולשת השידור החוזר (Replay).
6. **פרוטוקול קרברוס (Kerberos)**: רכיבי הליבה (AS, TGS, TGT, Service Ticket, Authenticator) ושלבי הזרימה במלואם.

## פרק 4: בקרת גישה
1. **רכיבי מודל ההגנה הבסיסיים (Access Control Elements)**: נושא (Subject), עצם (Object), זכויות גישה.
2. **מדיניות בקרת גישה מוגדרת-משתמש (DAC - Discretionary Access Control)**: מטריצת גישה, ACL, כרטיסי יכולת (C-List).
3. **בקרת גישה מבוססת תפקידים (RBAC - Role-Based Access Control)**: עקרונות הבטיחות (Least Privilege, Separation of Duty) ומבנה מטריצות.
4. **בקרת גישה חובה (MAC - Mandatory Access Control) ומודלים פורמליים**: מודל סודיות BLP (בל-לפדולה), מודל השלמות של ביבא, מודל קלארק-ווילסון, מודל החומה הסינית.

## פרק 5: הגנה במערכות הפעלה
1. **מנגנוני הגנת יסוד במערכת ההפעלה**: הגנת זיכרון (דפים ומקטעים), תהליכים (מצבי עבודה), I/O וקבצים.
2. **בקרת גישה ב-Unix/Linux (DAC)**: משתמשים/קבוצות, 9 ביטי הגנה, ביט דביק, SetUID/SetGID.
3. **בקרת גישה ב-Windows**: ארכיטקטורת אבטחה (SRM, LSA, SAM), הרג'יסטרי, AD, אסימון אבטחה (Access Token), מתארי אבטחה (DACL/SACL), אלגוריתם הערכת גישה.

## פרק 6: פגיעות
1. **גלישת חוצץ (Buffer Overflow)**: מנגנון, סיכונים (דריסת Return Address), הגנות מובנות (Canary, DEP/NX, ASLR).
2. **Return Oriented Programming (ROP)**: עקיפת DEP באמצעות שרשור Gadgets.
3. **החדרת פקודות (Command Injection)**: העברת קלט זדוני לשורת הפקודה (System Call).
4. **הזרקות SQL (SQL Injections - SQLi)**: תרחיש תקיפה, טאוטולוגיה, והגנה (שאילתות מבוססות פרמטרים).
5. **XSS (Cross-Site Scripting)**: Stored לעומת Reflected XSS, וחשיבות קידוד הפלט.

## פרק 7: תוכנות זדוניות
1. **טרמינולוגיה ומושגי יסוד (Malware Terminology)**: הגדרת תוכנות זדוניות.
2. **מנגנון הפעולה של וירוס (What is a Virus?)**: קוד נגוע, הרצה ורבייה.
3. **סיווג וירוסים וטכניקות התחמקות (Virus Evasion Techniques)**: וירוס חמקן (דחיסה/שינוי פונקציות), וירוס פולימורפי.
4. **מנגנון הפעולה של תולעת (What is a Worm?)**: תוכנה עצמאית המפיצה את עצמה.
5. **מנגנוני התגוננות ולחימה בתוכנות זדוניות (Malware Countermeasures)**: ניטור התנהגותי, ארגזי חול (Sandboxing), שלבי הפעולה (גילוי, זיהוי, הסרה).
6. **שיטות הלחימה המרכזיות של מערכות האנטי-וירוס**: מבוסס חתימות, בדיקת שלמות, מלכודות פעילות.

## פרק 8: הגנה ברשתות תקשורת ובאינטרנט
1. **מתקפות מניעת שירות (DoS - Denial of Service)**: Ping of Death, TCP SYN Flood, זיוף כתובת מקור (Spoofing).
2. **מערכות גילוי חדירות (IDS - Intrusion Detection System)**: HIDS לעומת NIDS, מבוסס חתימה לעומת אנומליה (והתחמקות).
3. **חומות אש (Firewalls)**: סינון סטטי (Stateless), מבוסס מצב (Stateful), סינון עמוק (Active/Passive FTP), WAF/Proxy.
4. **אימות זיהוי ברשת והגנה לפי רמות (Network Authentication & Layered Defense)**: שכבה 2, שכבה 3 (IPsec - ESP, AH, Tunnel/Transport), שכבה 4 (SSL/TLS Handshake), שכבה 7.
