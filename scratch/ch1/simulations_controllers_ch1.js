// =========================================================================
// CHAPTER 1 LIGHTWEIGHT SIMULATION CONTROLLERS (Golden Design Vanilla JS)
// =========================================================================

// --- 1. CIA Trade-offs Simulation ---
function setCiaScenario(mode) {
    const btnIds = ['cia-btn-balanced', 'cia-btn-conf', 'cia-btn-integ', 'cia-btn-avail'];
    btnIds.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer';
        }
    });

    const activeBtn = document.getElementById('cia-btn-' + mode);
    if (activeBtn) {
        activeBtn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all bg-emerald-600 text-white shadow-sm cursor-pointer';
    }

    const valConf = document.getElementById('cia-val-conf');
    const barConf = document.getElementById('cia-bar-conf');
    const descConf = document.getElementById('cia-desc-conf');
    const badgeConf = document.getElementById('cia-badge-conf');

    const valInteg = document.getElementById('cia-val-integ');
    const barInteg = document.getElementById('cia-bar-integ');
    const descInteg = document.getElementById('cia-desc-integ');
    const badgeInteg = document.getElementById('cia-badge-integ');

    const valAvail = document.getElementById('cia-val-avail');
    const barAvail = document.getElementById('cia-bar-avail');
    const descAvail = document.getElementById('cia-desc-avail');
    const badgeAvail = document.getElementById('cia-badge-avail');

    const statFriction = document.getElementById('cia-stat-friction');
    const statCost = document.getElementById('cia-stat-cost');
    const takeawayText = document.getElementById('cia-takeaway-text');
    const takeawayRule = document.getElementById('cia-takeaway-rule');

    if (mode === 'conf') {
        if (valConf) valConf.textContent = '99%';
        if (barConf) barConf.style.width = '99%';
        if (descConf) descConf.textContent = 'הצפנה רב-שכבתית (AES-256-GCM), חומות אש מבודדות, אימות רב-שלבי מחמיר וסיווג מידע.';
        if (badgeConf) badgeConf.textContent = 'מנגנון: Air-Gap + Hardware Tokens + HSM';

        if (valInteg) valInteg.textContent = '85%';
        if (barInteg) barInteg.style.width = '85%';
        if (descInteg) descInteg.textContent = 'חתימות קוד ובדיקות Hash קפדניות.';
        if (badgeInteg) badgeInteg.textContent = 'מנגנון: SHA-512 + Strict ACLs';

        if (valAvail) valAvail.textContent = '50%';
        if (barAvail) barAvail.style.width = '50%';
        if (descAvail) descAvail.textContent = 'זמינות מוגבלת עקב נהלי גישה איטיים, נעילת חשבונות מהירה והשבתות לאימותים ביטחוניים.';
        if (badgeAvail) badgeAvail.textContent = 'מנגנון: Strict Maintenance Windows';

        if (statFriction) {
            statFriction.textContent = 'נמוכה (סרבול משתמשים כבד)';
            statFriction.className = 'text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200';
        }
        if (statCost) {
            statCost.textContent = 'גבוהה מאוד (תקורת אבטחה כבדה)';
            statCost.className = 'text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200';
        }
        if (takeawayText) takeawayText.textContent = 'במערכות ביטחוניות ומודיעיניות, דליפת מידע היא אסון בלתי הפיך. לכן מקריבים במודע את נוחות המשתמש ואת הזמינות המיידית כדי להבטיח 0% דליפת סודות.';
        if (takeawayRule) takeawayRule.textContent = 'לקח: ככל שהסודיות מוחמרת, השימושיות נפגעת והתפעול מתייקר משמעותית.';
    } else if (mode === 'integ') {
        if (valConf) valConf.textContent = '80%';
        if (barConf) barConf.style.width = '80%';
        if (descConf) descConf.textContent = 'הצפנת נתונים בתנועה ובמנוחה.';
        if (badgeConf) badgeConf.textContent = 'מנגנון: TLS 1.3 + DB Field Encryption';

        if (valInteg) valInteg.textContent = '99.9%';
        if (barInteg) barInteg.style.width = '99.9%';
        if (descInteg) descInteg.textContent = 'בדיקת עקביות עסקאות כפולה (Double-Entry Ledger), חתימות דיגיטליות, אי-הכחשה (Non-repudiation) ויומני Audit חסיני מחיקה (WORM).';
        if (badgeInteg) badgeInteg.textContent = 'מנגנון: Dual-Key Authorization + Blockchain Audit';

        if (valAvail) valAvail.textContent = '75%';
        if (barAvail) barAvail.style.width = '75%';
        if (descAvail) descAvail.textContent = 'השהיות קלות לעיבוד עסקאות עקב בדיקות אימות כפולות ונעילת רשומות למניעת Double Spending.';
        if (badgeAvail) badgeAvail.textContent = 'מנגנון: Two-Phase Commit Locks';

        if (statFriction) {
            statFriction.textContent = 'בינונית (אימותים כפולים על כל פעולה)';
            statFriction.className = 'text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200';
        }
        if (statCost) {
            statCost.textContent = 'גבוהה (עלות מנגנוני ביקורת ו-Hash כפולים)';
            statCost.className = 'text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200';
        }
        if (takeawayText) takeawayText.textContent = 'במערכות פיננסיות ובנקאיות, שינוי של שקל אחד בחשבון ללא הרשאה מהווה אסון שלמות. המערכת מעדיפה לעכב עסקה עד שתוודא ב-100% שאיש לא שינה את הנתונים בדרך.';
        if (takeawayRule) takeawayRule.textContent = 'לקח: שלמות מחייבת מנגנוני אימות כפולים ויומני ביקורת ללא פשרות.';
    } else if (mode === 'avail') {
        if (valConf) valConf.textContent = '40%';
        if (barConf) barConf.style.width = '40%';
        if (descConf) descConf.textContent = 'הצפנה מינימלית בלבד כדי למנוע השהיות חישוב (Latency) בקווי תקשורת בזמן אמת.';
        if (badgeConf) badgeConf.textContent = 'מנגנון: Cleartext Industrial Protocols (Modbus/DNP3)';

        if (valInteg) valInteg.textContent = '60%';
        if (barInteg) barInteg.style.width = '60%';
        if (descInteg) descInteg.textContent = 'בדיקות שלמות קלות (Checksum בסיסי בלבד) למניעת צווארי בקבוק.';
        if (badgeInteg) badgeInteg.textContent = 'מנגנון: CRC32 / Parity';

        if (valAvail) valAvail.textContent = '99.999%';
        if (barAvail) barAvail.style.width = '99.999%';
        if (descAvail) descAvail.textContent = 'חמש תשיעיות (High Availability): יתירות חומרה מלאה, שרתים כפולים פעילים בו-זמנית (Active-Active), אפס השבתה.';
        if (badgeAvail) badgeAvail.textContent = 'מנגנון: Triple Modular Redundancy (TMR)';

        if (statFriction) {
            statFriction.textContent = 'גבוהה מאוד (אפס חיכוך, תגובה תוך מילי-שניות)';
            statFriction.className = 'text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200';
        }
        if (statCost) {
            statCost.textContent = 'גבוהה מאוד (עלות חומרה כפולה וקווי תמסורת מקבילים)';
            statCost.className = 'text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200';
        }
        if (takeawayText) takeawayText.textContent = 'במערכות תשתית קריטית (בקרת רמזורים, מכונות הנשמה בבית חולים, רשת חשמל), עיכוב של שבריר שנייה לצורך אימות סיסמה או הצפנה עלול לעלות בחיי אדם!';
        if (takeawayRule) takeawayRule.textContent = 'לקח: במערכות זמן אמת, זמינות היא ערך עליון שדוחה שיקולי סודיות.';
    } else {
        // Balanced
        if (valConf) valConf.textContent = '85%';
        if (barConf) barConf.style.width = '85%';
        if (descConf) descConf.textContent = 'הצפנה מקצה לקצה, ניהול מפתחות תקני ואימות דו-שלבי מאוזן.';
        if (badgeConf) badgeConf.textContent = 'מנגנון: AES-256 + RBAC';

        if (valInteg) valInteg.textContent = '85%';
        if (barInteg) barInteg.style.width = '85%';
        if (descInteg) descInteg.textContent = 'חתימות דיגיטליות, בדיקת Hash לכל קובץ ויומני פעילות מוגנים.';
        if (badgeInteg) badgeInteg.textContent = 'מנגנון: SHA-256 + HMAC';

        if (valAvail) valAvail.textContent = '90%';
        if (barAvail) barAvail.style.width = '90%';
        if (descAvail) descAvail.textContent = 'שרתי גיבוי, איזון עומסים וזמני השבתה מינימליים בתחזוקה שוטפת.';
        if (badgeAvail) badgeAvail.textContent = 'מנגנון: Active-Passive Failover';

        if (statFriction) {
            statFriction.textContent = 'גבוהה (סרבול נמוך)';
            statFriction.className = 'text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200';
        }
        if (statCost) {
            statCost.textContent = 'בינונית (תקציב סביר)';
            statCost.className = 'text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200';
        }
        if (takeawayText) takeawayText.textContent = 'במערכת ארגונית מאוזנת, ההגנות מכוילות כך שאינן יוצרות סרבול יתר למשתמשים, בעוד שנכסי המידע מוגנים ברמה סבירה. אין שום שאיפה להגיע ל-100% הגנה כי העלות השולית מזנקת והשימושיות צונחת.';
        if (takeawayRule) takeawayRule.textContent = 'כלל מנחה: בחירת הארכיטקטורה נקבעת לפי ייעוד המערכת (Mission Objective) ולא לפי שאיפה עיוורת למקסום כל המדדים.';
    }
}

// --- 2. Vectors & Air-Gap Kill-Chain Simulation ---
function setVectorPhase(phase) {
    const btnIds = ['vec-btn-1', 'vec-btn-2', 'vec-btn-3', 'vec-btn-4'];
    btnIds.forEach((id, idx) => {
        const btn = document.getElementById(id);
        if (btn) {
            if (idx + 1 === phase) {
                btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all bg-emerald-600 text-white shadow-sm cursor-pointer';
            } else {
                btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer';
            }
        }
    });

    const stepIds = ['vec-step-1', 'vec-step-2', 'vec-step-3', 'vec-step-4'];
    stepIds.forEach((id, idx) => {
        const step = document.getElementById(id);
        if (step) {
            if (idx + 1 === phase) {
                step.className = 'p-4 rounded-2xl bg-white border-2 border-emerald-500 shadow-sm transition-all text-center';
            } else {
                step.className = 'p-4 rounded-2xl bg-white border border-slate-200 transition-all text-center opacity-70';
            }
        }
    });

    const titleEl = document.getElementById('vec-telemetry-title');
    const badgeEl = document.getElementById('vec-telemetry-badge');
    const descEl = document.getElementById('vec-telemetry-desc');
    const takeawayText = document.getElementById('vec-takeaway-text');
    const takeawayRule = document.getElementById('vec-takeaway-rule');

    if (phase === 1) {
        if (titleEl) titleEl.textContent = 'שלב 1: איסוף מודיעין ומיפוי ספקי קבלן (Reconnaissance)';
        if (badgeEl) badgeEl.textContent = 'Open-Source Intelligence (OSINT)';
        if (descEl) descEl.textContent = 'התוקפים הבינו כי מתקן נתנז מבודד פיזית מהאינטרנט. בוצע מיפוי ממוקד של 5 חברות קבלניות באיראן המתחזקות את מערכות הבקרה של סימנס במתקן.';
        if (takeawayText) takeawayText.textContent = 'בשלב המודיעין, התוקף מחפש את החוליה החלשה בשרשרת – קבלני משנה עם רמת אבטחה נמוכה בהרבה מזו של ארגון המטרה.';
        if (takeawayRule) takeawayRule.textContent = 'מסקנה: אבטחת הארגון שלכם תלויה לחלוטין ברמת האבטחה של הספקים החיצוניים שלכם.';
    } else if (phase === 2) {
        if (titleEl) titleEl.textContent = 'שלב 2: הדבקת שרשרת האספקה (Supply Chain Compromise)';
        if (badgeEl) badgeEl.textContent = 'Waterhole & Laptop Infection';
        if (descEl) descEl.textContent = 'התוקפים החדירו את הנוזקה ללפטופים של מהנדסי הקבלן התמימים בעת שגלשו ברשת החיצונית או קיבלו אימיילים נגועים.';
        if (takeawayText) takeawayText.textContent = 'מהנדסי הקבלן שימשו כסוס טרויאני בלתי-מודע. המחשבים שלהם קיבלו אישור כניסה מורשה למתקן המבודד כדי לבצע עדכוני תוכנה ותחזוקה שוטפת.';
        if (takeawayRule) takeawayRule.textContent = 'מסקנה: ספקי צד ג\' הם וקטור החדירה המועדף לעקיפת חומות היקפיות.';
    } else if (phase === 3) {
        if (titleEl) titleEl.textContent = 'שלב 3: חציית ה-Air-Gap באמצעות התקן USB ו-Zero-Day';
        if (badgeEl) badgeEl.textContent = 'LNK Vulnerability (CVE-2010-2568)';
        if (descEl) descEl.textContent = 'המהנדס חיבר דיסק-און-קי תמים למחשב בתוך המתקן המבודד. ברגע שהתיקייה נפתחה, חולשת קיצור הדרך (LNK) הפעילה את הקוד הזדוני ללא צורך בהקלקה על קובץ EXE!';
        if (takeawayText) takeawayText.textContent = 'התוקף ניצל 4 חולשות יום-אפס (Zero-Day) שונות במקביל, כולל חתימות דיגיטליות גנובות מחברות חומרה לגיטימיות (Realtek ו-JMicron) כדי לעקוף את בקרות ה-Windows.';
        if (takeawayRule) takeawayRule.textContent = 'מסקנה: בידוד רשתי פיזי (Air-Gap) נופל ברגע שמחברים מדיית אחסון פיזית ניידת.';
    } else if (phase === 4) {
        if (titleEl) titleEl.textContent = 'שלב 4: חבלה פיזית מתוחכמת בבקרי ה-PLC של הצנטריפוגות';
        if (badgeEl) badgeEl.textContent = 'PLC Frequency Manipulation (1,410Hz)';
        if (descEl) descEl.textContent = 'הנוזקה שינתה את קוד הבקר (Step 7) והאיצה את סיבוב הצנטריפוגות עד לשבירתן הפיזית, תוך כדי שהיא מזייפת אותות תקינים לצגי הבקרה של המפעילים (Replay Attack).';
        if (takeawayText) takeawayText.textContent = 'המתקפה הדגימה לראשונה בעולם סייבר-קינטי: קוד מחשב הפך לנשק פיזי שהרס מתקנים תעשייתיים אמיתיים, מבלי שהמפעילים הבחינו בכך בזמן אמת.';
        if (takeawayRule) takeawayRule.textContent = 'מסקנה: בעולם ה-OT והתשתיות הקריטיות, נדרשת הגנה על שלמות פקודות הבקרה עצמן ולא רק על הרשת.';
    }
}

// --- 3. Threat Sources & Time Gap Simulation ---
function setSourcesMode(mode) {
    const btnIds = ['src-btn-matrix', 'src-btn-time', 'src-btn-motives'];
    btnIds.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer';
        }
    });

    const activeBtn = document.getElementById('src-btn-' + mode);
    if (activeBtn) {
        activeBtn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all bg-emerald-600 text-white shadow-sm cursor-pointer';
    }

    const viewMatrix = document.getElementById('src-view-matrix');
    const viewTime = document.getElementById('src-view-time');
    const viewMotives = document.getElementById('src-view-motives');

    if (viewMatrix) viewMatrix.classList.add('hidden');
    if (viewTime) viewTime.classList.add('hidden');
    if (viewMotives) viewMotives.classList.add('hidden');

    const takeawayText = document.getElementById('src-takeaway-text');
    const takeawayRule = document.getElementById('src-takeaway-rule');

    if (mode === 'matrix') {
        if (viewMatrix) viewMatrix.classList.remove('hidden');
        if (takeawayText) takeawayText.textContent = 'תוקפים חיצוניים אחראים לרוב המכריע של הפריצות (73%), אך איומי פנים (18%) גורמים לנזק החמור ביותר פר תקרית עקב הרשאות גישה טבעיות.';
        if (takeawayRule) takeawayRule.textContent = 'לקח: חומת אש מגנה מפני זרים, אך רק עקרון הרשאה מינימלית (Least Privilege) מגן מפני עובדים פנימיים ושותפים.';
    } else if (mode === 'time') {
        if (viewTime) viewTime.classList.remove('hidden');
        if (takeawayText) takeawayText.textContent = 'פער הזמנים של דוח Verizon DBIR: פריצה מתרחשת תוך שניות ודקות ספורות (87%), בעוד שגילויה לוקח שבועות וחודשים (68%). ברוב המקרים, הארגון כלל אינו מגלה את הפריצה בעצמו!';
        if (takeawayRule) takeawayRule.textContent = 'לקח: ההנחה שניתן למנוע 100% מהפריצות נכשלה. חובה להשקיע ב-Detection & Response לקיצור זמן השהייה (Dwell Time).';
    } else if (mode === 'motives') {
        if (viewMotives) viewMotives.classList.remove('hidden');
        if (takeawayText) takeawayText.textContent = 'הרוב המכריע של מתקפות הסייבר מונע מבצע כסף (86%). רק מיעוט מונע מריגול מדינתי (10%) או אידאולוגיה/האקטיביזם (4%).';
        if (takeawayRule) takeawayRule.textContent = 'לקח: רוב הפריצות אינן ממוקדות בכם אישית, אלא תקיפות אופורטוניסטיות המחפשות רווח כלכלי קל.';
    }
}

// --- 4. Quantitative Risk Calculation Simulation ---
function setRiskScenario(scen) {
    const btnIds = ['risk-btn-none', 'risk-btn-opt', 'risk-btn-over'];
    btnIds.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer';
        }
    });

    const activeBtn = document.getElementById('risk-btn-' + scen);
    if (activeBtn) {
        activeBtn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all bg-emerald-600 text-white shadow-sm cursor-pointer';
    }

    const valEf = document.getElementById('risk-val-ef');
    const descEf = document.getElementById('risk-desc-ef');
    const valSle = document.getElementById('risk-val-sle');
    const valAro = document.getElementById('risk-val-aro');
    const descAro = document.getElementById('risk-desc-aro');
    const valAle = document.getElementById('risk-val-ale');
    const valCost = document.getElementById('risk-val-cost');
    const descCost = document.getElementById('risk-desc-cost');
    const valRoi = document.getElementById('risk-val-roi');
    const descRoi = document.getElementById('risk-desc-roi');
    const takeawayText = document.getElementById('risk-takeaway-text');
    const takeawayRule = document.getElementById('risk-takeaway-rule');

    if (scen === 'none') {
        if (valEf) valEf.textContent = '70%';
        if (descEf) descEf.textContent = 'חשיפה קטסטרופלית ללא בקרות';
        if (valSle) valSle.textContent = '$700,000';
        if (valAro) valAro.textContent = '0.5';
        if (descAro) descAro.textContent = 'אירוע פעם בשנתיים בממוצע';
        if (valAle) {
            valAle.textContent = '$350,000';
            valAle.className = 'text-xl font-black text-rose-700 mt-1 font-mono';
        }
        if (valCost) valCost.textContent = '$0';
        if (descCost) descCost.textContent = 'אין הוצאה על בקרות אבטחה';
        if (valRoi) {
            valRoi.textContent = '$0';
            valRoi.className = 'text-xl font-black text-slate-600 mt-1 font-mono';
        }
        if (descRoi) descRoi.textContent = 'ספיגת סיכון מלאה וחסרת אחריות';
        if (takeawayText) takeawayText.textContent = 'ללא בקרות מגן, הארגון סופג נזק שנתי צפוי עתק של $350,000. כל ניסיון לחסוך באבטחה מוביל להפסדים הרסניים.';
        if (takeawayRule) takeawayRule.textContent = 'נוסחה: ALE = SLE x ARO = ($1,000,000 x 0.7) x 0.5 = $350,000 לשנה.';
    } else if (scen === 'opt') {
        if (valEf) valEf.textContent = '10%';
        if (descEf) descEf.textContent = 'הצפנה + אימות כפול מצמצמים חשיפה';
        if (valSle) valSle.textContent = '$100,000';
        if (valAro) valAro.textContent = '0.1';
        if (descAro) descAro.textContent = 'אירוע פעם בעשור בממוצע';
        if (valAle) {
            valAle.textContent = '$10,000';
            valAle.className = 'text-xl font-black text-emerald-700 mt-1 font-mono';
        }
        if (valCost) valCost.textContent = '$40,000';
        if (descCost) descCost.textContent = 'רישוי שנתי לכלי אבטחה והדרכות';
        if (valRoi) {
            valRoi.textContent = '+$300,000';
            valRoi.className = 'text-xl font-black text-emerald-600 mt-1 font-mono';
        }
        if (descRoi) descRoi.textContent = 'חיסכון כלכלי נטו לאחר ניכוי הבקרה!';
        if (takeawayText) takeawayText.textContent = 'זהו תרחיש ההשקעה האופטימלי: הוצאת $40,000 חסכה נזק שנתי צפוי של $340,000, מה שמניב רווח כלכלי טהור של $300,000 בכל שנה!';
        if (takeawayRule) takeawayRule.textContent = 'נוסחת כדאיות: Net Value = ALE_before - ALE_after - Cost = $350k - $10k - $40k = +$300,000.';
    } else if (scen === 'over') {
        if (valEf) valEf.textContent = '2%';
        if (descEf) descEf.textContent = 'הגנת יתר מטורפת';
        if (valSle) valSle.textContent = '$20,000';
        if (valAro) valAro.textContent = '0.05';
        if (descAro) descAro.textContent = 'אירוע פעם ב-20 שנה';
        if (valAle) {
            valAle.textContent = '$1,000';
            valAle.className = 'text-xl font-black text-emerald-700 mt-1 font-mono';
        }
        if (valCost) valCost.textContent = '$400,000';
        if (descCost) descCost.textContent = 'צוותי SOC 24/7 + חומרות ייעודיות עתירות מחיר';
        if (valRoi) {
            valRoi.textContent = '-$51,000';
            valRoi.className = 'text-xl font-black text-rose-600 mt-1 font-mono';
        }
        if (descRoi) descRoi.textContent = 'הפסד כספי נקי – האבטחה יקרה מהנזק!';
        if (takeawayText) takeawayText.textContent = 'דוגמה קלאסית להשקעת יתר בלתי כלכלית: הארגון הוציא $400,000 כדי למנוע נזק של $349,000. הארגון מפסיד $51,000 בשנה מעצם ההשקעה באבטחה!';
        if (takeawayRule) takeawayRule.textContent = 'כלל גורדון-לוב: לעולם אין להשקיע בבקרה סכום העולה על הנזק הצפוי שהיא מונעת!';
    }
}

// --- 5. Tor Onion Routing vs Crowds Simulation ---
function setTorMode(mode) {
    const btnIds = ['tor-btn-direct', 'tor-btn-tor', 'tor-btn-crowds'];
    btnIds.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer';
        }
    });

    const activeBtn = document.getElementById('tor-btn-' + mode);
    if (activeBtn) {
        activeBtn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all bg-emerald-600 text-white shadow-sm cursor-pointer';
    }

    const boxGuard = document.getElementById('tor-box-guard');
    const boxMiddle = document.getElementById('tor-box-middle');
    const boxExit = document.getElementById('tor-box-exit');

    const statusAlice = document.getElementById('tor-status-alice');
    const statusGuard = document.getElementById('tor-status-guard');
    const statusMiddle = document.getElementById('tor-status-middle');
    const statusExit = document.getElementById('tor-status-exit');
    const statusBob = document.getElementById('tor-status-bob');

    const titleEl = document.getElementById('tor-telemetry-title');
    const badgeEl = document.getElementById('tor-telemetry-badge');
    const descEl = document.getElementById('tor-telemetry-desc');
    const takeawayText = document.getElementById('tor-takeaway-text');
    const takeawayRule = document.getElementById('tor-takeaway-rule');

    if (mode === 'direct') {
        if (statusAlice) statusAlice.textContent = 'שולחת בקשת IP ישירה';
        if (boxGuard) boxGuard.className = 'p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-xs opacity-40';
        if (statusGuard) statusGuard.textContent = 'אינו פעיל (מעקף ישיר)';
        if (boxMiddle) boxMiddle.className = 'p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-xs opacity-40';
        if (statusMiddle) statusMiddle.textContent = 'אינו פעיל (מעקף ישיר)';
        if (boxExit) boxExit.className = 'p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-xs opacity-40';
        if (statusExit) statusExit.textContent = 'אינו פעיל (מעקף ישיר)';
        if (statusBob) {
            statusBob.textContent = 'רואה את ה-IP האמיתי של אליס!';
            statusBob.className = 'mt-2 text-[10px] font-bold text-rose-800 bg-rose-50 p-1 rounded-md border border-rose-200';
        }

        if (titleEl) titleEl.textContent = 'גלישה ישירה רגילה (Direct HTTP/TCP)';
        if (badgeEl) badgeEl.textContent = 'אפס פרטיות (Zero Privacy)';
        if (descEl) descEl.textContent = 'אליס מתחברת ישירות לשרת היעד בוב. ספק האינטרנט (ISP), שרת היעד, וכל מאזין בדרך רואים בדיוק מיהי אליס ולאיזה אתר היא גולשת.';
        if (takeawayText) takeawayText.textContent = 'ברשת רגילה ללא פרוטוקולי פרטיות, כתובת ה-IP של המשתמש גלויה לכל צומת בדרך, מה שמאפשר פרופילינג מלא, מעקב ממשלתי וצנזורה.';
        if (takeawayRule) takeawayRule.textContent = 'לקח: שרת היעד תמיד יודע מי המקור אלא אם כן משתמשים במנגנון ניתוב אנונימי.';
    } else if (mode === 'tor') {
        if (statusAlice) statusAlice.textContent = 'יוצרת 3 שכבות הצפנה';
        if (boxGuard) boxGuard.className = 'p-3.5 rounded-2xl bg-white border-2 border-indigo-400 text-center shadow-xs';
        if (statusGuard) statusGuard.textContent = 'יודע מי אליס, לא יודע יעד!';
        if (boxMiddle) boxMiddle.className = 'p-3.5 rounded-2xl bg-white border-2 border-slate-400 text-center shadow-xs';
        if (statusMiddle) statusMiddle.textContent = 'לא מכיר אליס ולא יעד!';
        if (boxExit) boxExit.className = 'p-3.5 rounded-2xl bg-white border-2 border-amber-400 text-center shadow-xs';
        if (statusExit) statusExit.textContent = 'רואה יעד, לא יודע מי אליס!';
        if (statusBob) {
            statusBob.textContent = 'רואה רק את צומת היציאה';
            statusBob.className = 'mt-2 text-[10px] font-bold text-slate-700 bg-slate-100 p-1 rounded-md border border-slate-200';
        }

        if (titleEl) titleEl.textContent = 'ניתוב בצל רב-שכבתי (Tor Onion Routing)';
        if (badgeEl) badgeEl.textContent = 'אנונימיות חזקה (3-Hop Circuits)';
        if (descEl) descEl.textContent = 'אליס בונה מעגל וירטואלי של 3 שרתים. כל שרת מקלף שכבת הצפנה אחת (כמו בצל) ומגלה רק את הכתובת של התחנה הבאה. אף שרת בודד אינו יודע גם מי המקור וגם מה היעד!';
        if (takeawayText) takeawayText.textContent = 'הגנת Tor מבוססת על הפרדת ידע: צומת הכניסה מכיר את אליס אך לא את היעד, בעוד צומת היציאה מכיר את היעד אך חושב שצומת הביניים הוא המקור.';
        if (takeawayRule) takeawayRule.textContent = 'נקודת תורפה: אם תעבורת ה-Exit אינה HTTPS, צומת היציאה יכול לצפות בהודעה הגלויה (אך עדיין אינו יודע מי שלח אותה).';
    } else if (mode === 'crowds') {
        if (statusAlice) statusAlice.textContent = 'מטילה מטבע (הסתברות pf)';
        if (boxGuard) boxGuard.className = 'p-3.5 rounded-2xl bg-white border-2 border-emerald-400 text-center shadow-xs';
        if (statusGuard) statusGuard.textContent = 'חבר רשת: אולי מקור, אולי מעביר!';
        if (boxMiddle) boxMiddle.className = 'p-3.5 rounded-2xl bg-white border-2 border-emerald-400 text-center shadow-xs';
        if (statusMiddle) statusMiddle.textContent = 'חבר רשת: מעביר אקראי';
        if (boxExit) boxExit.className = 'p-3.5 rounded-2xl bg-white border border-slate-200 text-center shadow-xs opacity-60';
        if (statusExit) statusExit.textContent = 'החבר האחרון פונה ישירות ל-Bob';
        if (statusBob) {
            statusBob.textContent = 'רואה את החבר שהטיל פלי';
            statusBob.className = 'mt-2 text-[10px] font-bold text-slate-700 bg-slate-100 p-1 rounded-md border border-slate-200';
        }

        if (titleEl) titleEl.textContent = 'רשת המונים (Crowds - Probabilistic Forwarding)';
        if (badgeEl) badgeEl.textContent = 'הכחשה סבירה (Plausible Deniability)';
        if (descEl) descEl.textContent = 'בכל תחנה מוטל מטבע עם סיכוי pf להעביר לחבר אקראי נוסף בקהל, או 1-pf לשלוח ישירות לשרת היעד. כאשר חבר מקבל הודעה, אין לו מושג האם השולח יצר אותה או רק העביר אותה!';
        if (takeawayText) takeawayText.textContent = 'רשת Crowds אינה דורשת מעגלים וירטואליים מורכבים והצפנה רב-שכבתית. העיקרון המנחה הוא "היטמעות בהמון" המעניקה הכחשה סבירה (Plausible Deniability) לכל משתתף.';
        if (takeawayRule) takeawayRule.textContent = 'מגבלה: פחות חסינה מ-Tor מפני צמתים משתפי פעולה (Collaborating Corrupt Jondos).';
    }
}
