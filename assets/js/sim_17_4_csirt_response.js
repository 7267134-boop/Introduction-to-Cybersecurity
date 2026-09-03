// sim_17_4_csirt_response.js
// -----------------------------------------------------------------------------
// Interactive Simulation: CSIRT Response Cycle (Chapter 17.4)
// The user acts as the CSIRT Commander. They must manage an incoming incident
// by clicking through the 4 stages: Identify -> Triage -> Response -> Feedback.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-17-4');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim174-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #0f172a;
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 20px;
                color: #e2e8f0;
            }
            .sim174-header {
                text-align: center;
                margin-bottom: 10px;
                border-bottom: 1px solid #1e293b;
                padding-bottom: 15px;
            }
            .sim174-header h3 {
                margin: 0 0 5px 0;
                color: #f8fafc;
                font-size: 1.5rem;
            }
            .sim174-header p {
                margin: 0;
                font-size: 0.95rem;
                color: #94a3b8;
            }
            
            /* Main Dashboard */
            .sim174-dashboard {
                display: flex;
                gap: 20px;
            }
            @media (max-width: 768px) {
                .sim174-dashboard { flex-direction: column; }
            }
            
            /* Left Panel: Cycle Stages */
            .sim174-stages {
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            .sim174-stage-btn {
                background-color: #1e293b;
                border: 2px solid #334155;
                border-radius: 8px;
                padding: 15px;
                text-align: right;
                cursor: pointer;
                transition: all 0.3s;
                position: relative;
                display: flex;
                flex-direction: column;
                color: #94a3b8;
            }
            .sim174-stage-btn:hover {
                border-color: #475569;
                background-color: #273549;
            }
            .sim174-stage-btn.active {
                border-color: #3b82f6;
                background-color: rgba(59, 130, 246, 0.1);
                color: #f8fafc;
                box-shadow: 0 0 15px rgba(59, 130, 246, 0.2);
            }
            .sim174-stage-btn.completed {
                border-color: #10b981;
                background-color: rgba(16, 185, 129, 0.05);
                color: #f8fafc;
            }
            .sim174-stage-btn.disabled {
                opacity: 0.5;
                cursor: not-allowed;
                pointer-events: none;
            }
            .sim174-stage-title {
                font-weight: bold;
                font-size: 1.1rem;
                margin-bottom: 5px;
            }
            .sim174-stage-desc {
                font-size: 0.8rem;
            }
            .sim174-stage-icon {
                position: absolute;
                left: 15px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 1.5rem;
            }
            .sim174-stage-btn.completed .sim174-stage-icon {
                color: #10b981;
            }

            /* Right Panel: Active Screen */
            .sim174-screen {
                flex: 2;
                background-color: #020617;
                border: 1px solid #1e293b;
                border-radius: 8px;
                padding: 20px;
                min-height: 350px;
                display: flex;
                flex-direction: column;
                position: relative;
                overflow: hidden;
            }
            
            /* Screen contents */
            .sim174-screen-content {
                display: none;
                animation: fadeInScreen 0.4s ease;
                height: 100%;
                flex-direction: column;
            }
            .sim174-screen-content.active {
                display: flex;
            }
            @keyframes fadeInScreen {
                from { opacity: 0; transform: scale(0.98); }
                to { opacity: 1; transform: scale(1); }
            }
            
            .sim174-screen-title {
                color: #38bdf8;
                border-bottom: 1px solid #1e293b;
                padding-bottom: 10px;
                margin-bottom: 15px;
                font-weight: bold;
            }
            
            /* Incident Alerts */
            .sim174-alert {
                background: rgba(239, 68, 68, 0.1);
                border: 1px solid #ef4444;
                border-radius: 6px;
                padding: 15px;
                margin-bottom: 10px;
                position: relative;
                overflow: hidden;
            }
            .sim174-alert::before {
                content: '';
                position: absolute;
                top: 0; bottom: 0; right: 0; width: 4px;
                background-color: #ef4444;
            }
            .sim174-alert-title { color: #fca5a5; font-weight: bold; margin-bottom: 5px; }
            .sim174-alert-body { font-size: 0.9rem; color: #cbd5e1; }
            
            /* Action Buttons */
            .sim174-action-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-top: 15px;
            }
            .sim174-action-btn {
                background: #1e293b;
                border: 1px solid #334155;
                color: #e2e8f0;
                padding: 12px;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s;
                font-size: 0.9rem;
            }
            .sim174-action-btn:hover { background: #334155; border-color: #475569; }
            .sim174-action-btn.correct { background: #064e3b; border-color: #10b981; color: #a7f3d0; }
            .sim174-action-btn.wrong { background: #7f1d1d; border-color: #ef4444; color: #fecaca; }
            
            .sim174-next-btn {
                margin-top: auto;
                background: #3b82f6;
                color: white;
                border: none;
                padding: 12px;
                border-radius: 6px;
                font-weight: bold;
                cursor: pointer;
                display: none; /* hidden until current stage is solved */
            }
            .sim174-next-btn:hover { background: #2563eb; }
            
            /* Console Output */
            .sim174-term {
                background: #000;
                border: 1px solid #334155;
                border-radius: 6px;
                padding: 10px;
                font-family: 'Consolas', monospace;
                font-size: 0.85rem;
                color: #a3e635;
                margin-top: 15px;
                min-height: 100px;
                flex: 1;
                overflow-y: auto;
            }
        `;
        document.head.appendChild(style);

        // Stages Data
        const stages = [
            { id: 'ident', title: '1. זיהוי (Identification)', desc: 'קבלת התרעות ראשוניות והחלטה האם זהו אירוע.' },
            { id: 'triage', title: '2. טריאז\' (Triage)', desc: 'מיון, סיווג חומרה ווידוא (False Positive?).' },
            { id: 'response', title: '3. תגובה (Response)', desc: 'פעולות בשטח: הכלה (Containment) והטלאה.' },
            { id: 'feedback', title: '4. הפקת לקחים (Feedback)', desc: 'חקירת סיבת השורש (Root Cause) ועדכון נהלים.' }
        ];

        let currentStage = 0;

        container.innerHTML = `
            <div class="sim174-wrapper">
                <div class="sim174-header">
                    <h3>עמדת פיקוד CSIRT (Incident Commander)</h3>
                    <p>נהל את אירוע האבטחה על פי מחזור התגובה התקני. קבל החלטות בזמן אמת כדי למזער נזקים.</p>
                </div>
                
                <div class="sim174-dashboard">
                    <div class="sim174-stages" id="sim174-stage-list">
                        <!-- Stages generated here -->
                    </div>
                    
                    <div class="sim174-screen">
                        
                        <!-- Stage 0: Identification -->
                        <div class="sim174-screen-content active" id="screen-0">
                            <div class="sim174-screen-title">שלב 1: זיהוי אנומליה</div>
                            
                            <div class="sim174-alert">
                                <div class="sim174-alert-title">התרעה מ-IDS/IPS:</div>
                                <div class="sim174-alert-body">
                                    תעבורה חריגה (Outbound Traffic) בפורט 4444 משרת מסד הנתונים (DB_PROD_1) לכתובת IP חיצונית ברוסיה.
                                </div>
                            </div>
                            
                            <p style="font-size: 0.95rem; margin-top: 10px;">כיצד תגיב לדיווח הראשוני?</p>
                            
                            <div class="sim174-action-grid">
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! אין לדווח לתקשורת לפני שיודעים מה קרה באמת.">הוצאת הודעה מידית לעיתונות</button>
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! כיבוי שרת פרודקשן יגרום להשבתת הארגון ללא בירור מינימלי.">כיבוי חשמל מיידי לכל שרתי הארגון</button>
                                <button class="sim174-action-btn" data-correct="true" data-msg="נכון! יש להכריז על 'אירוע בחקירה' ולהעביר לטריאז'.">הכרזה על 'חשד לאירוע' והקפצת צוות CSIRT</button>
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! התעלמות מהתרעות היא גורם מוביל לדלף מידע מתמשך.">התעלמות - זו בטח תקלת רשת</button>
                            </div>
                            
                            <div class="sim174-term" id="term-0">waiting for command...</div>
                            <button class="sim174-next-btn" id="next-0">המשך לטריאז' ⬅️</button>
                        </div>
                        
                        <!-- Stage 1: Triage -->
                        <div class="sim174-screen-content" id="screen-1">
                            <div class="sim174-screen-title">שלב 2: טריאז' וסיווג</div>
                            
                            <p style="font-size: 0.9rem; margin-bottom: 10px;">הצוות הוקפץ. כעת עליך לוודא שלא מדובר באזעקת שווא (False Positive) ולהעריך את חומרת האירוע.</p>
                            
                            <div class="sim174-action-grid">
                                <button class="sim174-action-btn" data-correct="true" data-msg="נכון! אימתנו שהתעבורה אינה עדכון לגיטימי של המערכת. מדובר בדלף מידע פעיל (Severity: High).">בדיקת לוגים בשרת ה-DB מול ה-IP החיצוני</button>
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! בשלב זה מתמקדים בהבנת האירוע וסיווגו, הטלאה מגיעה לאחר מכן.">התקנת עדכוני אבטחה (Patches) לשרת</button>
                            </div>
                            
                            <div class="sim174-term" id="term-1">waiting for command...</div>
                            <button class="sim174-next-btn" id="next-1">המשך לתגובה ⬅️</button>
                        </div>
                        
                        <!-- Stage 2: Response -->
                        <div class="sim174-screen-content" id="screen-2">
                            <div class="sim174-screen-title">שלב 3: תגובה מעשית (הכלה)</div>
                            
                            <p style="font-size: 0.9rem; margin-bottom: 10px;">סיווגנו את האירוע: מתקפת חילוץ מידע (Exfiltration) פעילה. מהי פעולת <strong>ההכלה (Containment)</strong> המיידית?</p>
                            
                            <div class="sim174-action-grid">
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! פרמוט ישמיד את הראיות הדיגיטליות ויקשה על החקירה (Forensics).">פרמוט מלא של שרת ה-DB</button>
                                <button class="sim174-action-btn" data-correct="true" data-msg="נכון! ניתוק מהרשת מונע את המשך גניבת המידע, תוך שמירת הזיכרון לבדיקת צוות פורנזיקה.">ניתוק השרת (לוגית/פיזית) מהרשת החיצונית</button>
                            </div>
                            
                            <div class="sim174-term" id="term-2">waiting for command...</div>
                            <button class="sim174-next-btn" id="next-2">המשך להפקת לקחים ⬅️</button>
                        </div>
                        
                        <!-- Stage 3: Feedback -->
                        <div class="sim174-screen-content" id="screen-3">
                            <div class="sim174-screen-title">שלב 4: הפקת לקחים (Root Cause)</div>
                            
                            <p style="font-size: 0.9rem; margin-bottom: 10px;">האירוע נבלם! השרת נוקה והוחזר לעבודה. כעת, אנו חוקרים כיצד התוקף חדר.</p>
                            
                            <div class="sim174-action-grid">
                                <button class="sim174-action-btn" data-correct="false" data-msg="שגוי! איתור התוקף הוא עבודת המשטרה/מודיעין, המטרה שלנו היא לשפר את ההגנה.">יציאה למתקפת נגד (Hack Back) על התוקף</button>
                                <button class="sim174-action-btn" data-correct="true" data-msg="נכון! גילינו שהתוקף ניצל שרת Web פגיע שחסרו לו עדכונים. הפקנו לקח והזנו זאת למערכת ניהול הסיכונים.">ביצוע חקירת Root Cause ועדכון נהלי עדכוני אבטחה</button>
                            </div>
                            
                            <div class="sim174-term" id="term-3">waiting for command...</div>
                            <button class="sim174-next-btn" id="next-3" onclick="location.reload()" style="background:#10b981;">סיום אירוע בהצלחה ✅</button>
                        </div>

                    </div>
                </div>
            </div>
        `;

        const stageListEl = document.getElementById('sim174-stage-list');
        
        function renderStages() {
            stageListEl.innerHTML = '';
            stages.forEach((s, idx) => {
                let statusClass = 'disabled';
                let icon = '🔒';
                
                if (idx < currentStage) {
                    statusClass = 'completed';
                    icon = '✅';
                } else if (idx === currentStage) {
                    statusClass = 'active';
                    icon = '▶️';
                }
                
                stageListEl.innerHTML += `
                    <div class="sim174-stage-btn ${statusClass}">
                        <div class="sim174-stage-icon">${icon}</div>
                        <div class="sim174-stage-title">${s.title}</div>
                        <div class="sim174-stage-desc">${s.desc}</div>
                    </div>
                `;
            });
        }

        renderStages();

        // Setup Logic for each screen
        for (let i = 0; i < stages.length; i++) {
            const screen = document.getElementById(`screen-${i}`);
            if (!screen) continue;
            
            const btns = screen.querySelectorAll('.sim174-action-btn');
            const term = document.getElementById(`term-${i}`);
            const nextBtn = document.getElementById(`next-${i}`);
            
            btns.forEach(btn => {
                btn.addEventListener('click', function() {
                    // Reset others
                    btns.forEach(b => { b.classList.remove('correct', 'wrong'); });
                    
                    const isCorrect = this.getAttribute('data-correct') === 'true';
                    const msg = this.getAttribute('data-msg');
                    
                    if (isCorrect) {
                        this.classList.add('correct');
                        term.innerHTML += `<br><span style="color:#a7f3d0;">> ACTION ACCEPTED: ${msg}</span>`;
                        term.scrollTop = term.scrollHeight;
                        nextBtn.style.display = 'block'; // Show next step button
                    } else {
                        this.classList.add('wrong');
                        term.innerHTML += `<br><span style="color:#fecaca;">> ACTION DENIED: ${msg}</span>`;
                        term.scrollTop = term.scrollHeight;
                    }
                });
            });
            
            if (nextBtn && i < stages.length - 1) {
                nextBtn.addEventListener('click', () => {
                    // Hide current screen
                    document.getElementById(`screen-${currentStage}`).classList.remove('active');
                    
                    currentStage++;
                    renderStages();
                    
                    // Show next screen
                    document.getElementById(`screen-${currentStage}`).classList.add('active');
                });
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
