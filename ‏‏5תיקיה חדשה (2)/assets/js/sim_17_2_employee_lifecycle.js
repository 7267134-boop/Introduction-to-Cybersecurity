// sim_17_2_employee_lifecycle.js
// -----------------------------------------------------------------------------
// Interactive Simulation: Employee Lifecycle Security (Chapter 17.2)
// Guides the user through the 3 phases of employment (Gain, Maintain, Leave).
// The user must complete specific security actions at each phase to "secure" 
// the organization.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-17-2');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim172-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #f8fafc;
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 20px;
                color: #334155;
            }
            .sim172-header {
                text-align: center;
            }
            .sim172-header h3 {
                margin: 0 0 5px 0;
                color: #0f172a;
                font-size: 1.5rem;
            }
            .sim172-header p {
                margin: 0;
                font-size: 0.95rem;
                color: #64748b;
            }
            
            /* Timeline Nav */
            .sim172-timeline {
                display: flex;
                justify-content: space-between;
                position: relative;
                margin-bottom: 20px;
                padding: 0 20px;
            }
            .sim172-timeline::before {
                content: '';
                position: absolute;
                top: 20px;
                left: 40px;
                right: 40px;
                height: 4px;
                background-color: #cbd5e1;
                z-index: 1;
            }
            .sim172-timeline-progress {
                position: absolute;
                top: 20px;
                left: 40px;
                height: 4px;
                background-color: #10b981;
                z-index: 2;
                transition: width 0.4s ease;
                width: 0%;
            }
            .sim172-step {
                position: relative;
                z-index: 3;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 8px;
                cursor: pointer;
                opacity: 0.5;
                transition: opacity 0.3s;
            }
            .sim172-step.active, .sim172-step.completed {
                opacity: 1;
            }
            .sim172-step-icon {
                width: 44px;
                height: 44px;
                background-color: #fff;
                border: 4px solid #cbd5e1;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                color: #64748b;
                transition: all 0.3s;
                font-size: 1.2rem;
            }
            .sim172-step.active .sim172-step-icon {
                border-color: #3b82f6;
                color: #3b82f6;
                box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
            }
            .sim172-step.completed .sim172-step-icon {
                border-color: #10b981;
                background-color: #10b981;
                color: white;
            }
            .sim172-step-label {
                font-size: 0.9rem;
                font-weight: 600;
            }

            /* Content Area */
            .sim172-content {
                background-color: white;
                border-radius: 12px;
                padding: 25px;
                box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
                border: 1px solid #e2e8f0;
                min-height: 280px;
            }
            .sim172-phase {
                display: none;
                animation: fadeIn 0.4s ease-out;
            }
            .sim172-phase.active {
                display: block;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .sim172-phase-title {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-top: 0;
                margin-bottom: 20px;
                color: #0f172a;
            }
            .sim172-phase-desc {
                color: #475569;
                margin-bottom: 20px;
                font-size: 0.95rem;
                line-height: 1.5;
            }
            
            /* Task Checklist */
            .sim172-task-list {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            .sim172-task {
                display: flex;
                align-items: center;
                gap: 15px;
                padding: 12px 15px;
                background-color: #f1f5f9;
                border-radius: 8px;
                border: 1px solid #cbd5e1;
                transition: all 0.2s;
                cursor: pointer;
            }
            .sim172-task:hover {
                background-color: #e2e8f0;
            }
            .sim172-task.done {
                background-color: #ecfdf5;
                border-color: #a7f3d0;
            }
            .sim172-checkbox {
                width: 24px;
                height: 24px;
                border-radius: 6px;
                border: 2px solid #94a3b8;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                transition: all 0.2s;
            }
            .sim172-task.done .sim172-checkbox {
                background-color: #10b981;
                border-color: #10b981;
            }
            .sim172-task-info {
                flex: 1;
            }
            .sim172-task-title {
                font-weight: bold;
                font-size: 1rem;
                margin-bottom: 2px;
            }
            .sim172-task-desc {
                font-size: 0.8rem;
                color: #64748b;
            }

            /* Security Status Widget */
            .sim172-status-widget {
                background-color: #0f172a;
                border-radius: 8px;
                padding: 15px;
                margin-top: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                color: white;
            }
            .sim172-risk-bar-container {
                flex: 1;
                margin: 0 20px;
                height: 10px;
                background-color: #334155;
                border-radius: 5px;
                overflow: hidden;
            }
            .sim172-risk-bar {
                height: 100%;
                width: 100%;
                background: linear-gradient(90deg, #10b981, #f59e0b, #ef4444);
                transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
                transform-origin: right;
            }
            .sim172-btn-next {
                background-color: #3b82f6;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                font-weight: bold;
                cursor: pointer;
                transition: background 0.2s;
                opacity: 0.5;
                pointer-events: none;
            }
            .sim172-btn-next.enabled {
                opacity: 1;
                pointer-events: auto;
            }
            .sim172-btn-next.enabled:hover {
                background-color: #2563eb;
            }
            
            /* Celebration */
            .sim172-celebration {
                text-align: center;
                padding: 40px 20px;
                display: none;
            }
            .sim172-celebration h2 {
                color: #10b981;
                margin-bottom: 10px;
            }
        `;
        document.head.appendChild(style);

        // Data Models
        const phases = [
            {
                id: 'phase-1',
                title: 'שלב 1: גיוס (Gain)',
                icon: '🤝',
                desc: 'תהליך קליטת עובד חדש. מנהלי גיוס חייבים לוודא שהמועמד אמין ואינו מהווה סיכון ביטחוני לפני כניסתו לארגון.',
                tasks: [
                    { id: 't1_1', title: 'בדיקת רקע (Background Check)', desc: 'אימות קורות חיים, בדיקת היעדר רישום פלילי במשרות אמון, ושיחה עם ממליצים.' },
                    { id: 't1_2', title: 'חתימה על NDA', desc: 'החתמת המועמד על הסכם סודיות בטרם חשיפה למידע רגיש.' },
                    { id: 't1_3', title: 'הגדרת הרשאות ע"פ תפקיד', desc: 'יישום עקרון "ההרשאה המינימלית" (Least Privilege) בבקשת הגישה מה-IT.' }
                ]
            },
            {
                id: 'phase-2',
                title: 'שלב 2: העסקה (Maintain)',
                icon: '💻',
                desc: 'התקופה בה העובד פעיל בארגון. נדרשת תחזוקה שוטפת של רמת המודעות כדי למנוע "הפרה בשוגג".',
                tasks: [
                    { id: 't2_1', title: 'הדרכת אבטחה ביום הראשון', desc: 'יישור קו בנוהלי אבטחת מידע, מדיניות סיסמאות וזיהוי פישינג.' },
                    { id: 't2_2', title: 'חתימה על מדיניות שימוש', desc: 'הסכמה כתובה של העובד לניטור רשת החברה והיעדר ציפייה לפרטיות בדוא"ל.' },
                    { id: 't2_3', title: 'הדרכות רענון תקופתיות', desc: 'ביצוע סדנאות ועדכונים שנתיים כדי להתמודד עם איומי סייבר משתנים.' }
                ]
            },
            {
                id: 'phase-3',
                title: 'שלב 3: סיום העסקה (Leave)',
                icon: '🚪',
                desc: 'השלב הרגיש ביותר, במיוחד בפיטורים. עובד ממורמר בעל גישה למערכות הוא איום פנימי חמור (הפרה במזיד).',
                tasks: [
                    { id: 't3_1', title: 'שלילת גישה מיידית', desc: 'ביטול סיסמאות לוגיות והסרה מרשימות הגישה (Active Directory) באופן מיידי.' },
                    { id: 't3_2', title: 'החזרת ציוד קצה', desc: 'איסוף הלפטופ, הטלפון הנייד, כרטיס הגישה המגנטי (Access Card) ומפתחות פיזיים.' },
                    { id: 't3_3', title: 'ראיון עזיבה (Exit Interview)', desc: 'תזכורת משפטית לעובד לגבי הסכם הסודיות (NDA) שעדיין בתוקף גם לאחר עזיבתו.' }
                ]
            }
        ];

        let currentPhaseIndex = 0;
        let completedTasks = new Set();
        let currentRisk = 100; // Starts at 100%, goes down as tasks are completed

        // Build HTML
        let stepsHTML = '';
        let contentHTML = '';

        phases.forEach((phase, index) => {
            // Timeline step
            stepsHTML += `
                <div class="sim172-step ${index === 0 ? 'active' : ''}" id="step-${index}">
                    <div class="sim172-step-icon">${index + 1}</div>
                    <div class="sim172-step-label">${phase.title.split(':')[0]}</div>
                </div>
            `;

            // Phase Content
            let tasksHTML = phase.tasks.map(t => `
                <div class="sim172-task" data-task-id="${t.id}" data-phase-index="${index}">
                    <div class="sim172-checkbox">✓</div>
                    <div class="sim172-task-info">
                        <div class="sim172-task-title">${t.title}</div>
                        <div class="sim172-task-desc">${t.desc}</div>
                    </div>
                </div>
            `).join('');

            contentHTML += `
                <div class="sim172-phase ${index === 0 ? 'active' : ''}" id="phase-${index}">
                    <h3 class="sim172-phase-title">
                        <span style="font-size: 2rem;">${phase.icon}</span> 
                        ${phase.title}
                    </h3>
                    <p class="sim172-phase-desc">${phase.desc}</p>
                    <div class="sim172-task-list">
                        ${tasksHTML}
                    </div>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="sim172-wrapper">
                <div class="sim172-header">
                    <h3>ניהול אבטחה לאורך מחזור חיי העובד</h3>
                    <p>השלם את משימות האבטחה הנדרשות בכל שלב כדי להוריד את רמת הסיכון הארגונית.</p>
                </div>
                
                <div class="sim172-timeline">
                    <div class="sim172-timeline-progress" id="sim172-progress"></div>
                    ${stepsHTML}
                </div>
                
                <div class="sim172-content">
                    ${contentHTML}
                    <div class="sim172-celebration" id="sim172-celebration">
                        <div style="font-size: 4rem; margin-bottom: 20px;">🛡️✅</div>
                        <h2>תהליך ניהול חיי עובד הושלם במלואו!</h2>
                        <p style="color: #64748b; margin-bottom: 20px;">יישמת את הנהלים הנדרשים משלב הגיוס ועד סיום ההעסקה. הסיכון הארגוני צומצם למינימום.</p>
                        <button class="sim172-btn-next enabled" onclick="location.reload()" style="padding: 10px 20px;">התחל מחדש</button>
                    </div>
                </div>
                
                <div class="sim172-status-widget" id="sim172-widget">
                    <div>
                        <div style="font-size: 0.8rem; color: #94a3b8;">סיכון אבטחה ארגוני</div>
                        <div style="font-weight: bold; font-size: 1.2rem;" id="sim172-risk-val">100%</div>
                    </div>
                    <div class="sim172-risk-bar-container">
                        <div class="sim172-risk-bar" id="sim172-risk-bar"></div>
                    </div>
                    <button class="sim172-btn-next" id="sim172-btn-next">לשלב הבא ⬅️</button>
                </div>
            </div>
        `;

        // Logic
        const progressLine = document.getElementById('sim172-progress');
        const riskBar = document.getElementById('sim172-risk-bar');
        const riskVal = document.getElementById('sim172-risk-val');
        const btnNext = document.getElementById('sim172-btn-next');
        const widget = document.getElementById('sim172-widget');
        const celebration = document.getElementById('sim172-celebration');
        const totalTasks = phases.reduce((acc, p) => acc + p.tasks.length, 0);

        function updateRisk() {
            const riskReductionPerTask = 100 / totalTasks;
            currentRisk = 100 - (completedTasks.size * riskReductionPerTask);
            currentRisk = Math.max(0, Math.floor(currentRisk));
            
            riskVal.innerText = `${currentRisk}%`;
            // Decrease the width of the gradient bar by scaling X from right (rtl context, but we use transform-origin)
            // Wait, standard scaleX from right: 
            riskBar.style.transform = `scaleX(${currentRisk / 100})`;
        }

        function checkPhaseCompletion() {
            const currentPhaseTasks = phases[currentPhaseIndex].tasks.map(t => t.id);
            const allCompleted = currentPhaseTasks.every(id => completedTasks.has(id));
            
            if (allCompleted) {
                btnNext.classList.add('enabled');
            } else {
                btnNext.classList.remove('enabled');
            }
        }

        // Add event listeners to tasks
        document.querySelectorAll('.sim172-task').forEach(taskEl => {
            taskEl.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task-id');
                
                if (completedTasks.has(taskId)) {
                    completedTasks.delete(taskId);
                    this.classList.remove('done');
                } else {
                    completedTasks.add(taskId);
                    this.classList.add('done');
                }
                
                updateRisk();
                checkPhaseCompletion();
            });
        });

        // Next Button Logic
        btnNext.addEventListener('click', () => {
            if (!btnNext.classList.contains('enabled')) return;
            
            // Mark current timeline step as completed
            document.getElementById(`step-${currentPhaseIndex}`).classList.remove('active');
            document.getElementById(`step-${currentPhaseIndex}`).classList.add('completed');
            
            // Hide current phase
            document.getElementById(`phase-${currentPhaseIndex}`).classList.remove('active');
            
            currentPhaseIndex++;
            
            if (currentPhaseIndex < phases.length) {
                // Show next phase
                document.getElementById(`phase-${currentPhaseIndex}`).classList.add('active');
                document.getElementById(`step-${currentPhaseIndex}`).classList.add('active');
                
                // Update progress line (rough percentages for 3 steps)
                const progressPct = (currentPhaseIndex / (phases.length - 1)) * 100;
                progressLine.style.width = `${progressPct}%`;
                
                btnNext.classList.remove('enabled');
                
                if (currentPhaseIndex === phases.length - 1) {
                    btnNext.innerText = "סיום התהליך 🏁";
                }
            } else {
                // All done!
                progressLine.style.width = `100%`;
                widget.style.display = 'none';
                celebration.style.display = 'block';
            }
        });

    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
