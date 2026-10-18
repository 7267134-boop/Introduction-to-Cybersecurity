// sim_17_1_learning_continuum.js
// -----------------------------------------------------------------------------
// Interactive Simulation: The Security Learning Continuum (Chapter 17.1)
// This simulation provides a visual drag-and-drop pyramid for assigning 
// employees to different training levels (Awareness, Basics, Training, Education).
// After assignment, the user can trigger a "Phishing Attack" and observe how 
// each employee reacts based on their specific training level.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    // 1. Initialization and CSS Injection
    function init() {
        const container = document.getElementById('sim-container-17-1');
        if (!container) return;

        // Inject Styles
        const style = document.createElement('style');
        style.innerHTML = `
            .sim171-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #f8fafc;
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 20px;
                user-select: none;
                color: #334155;
            }
            .sim171-header {
                text-align: center;
            }
            .sim171-header h3 {
                margin: 0 0 5px 0;
                color: #0f172a;
                font-size: 1.5rem;
            }
            .sim171-header p {
                margin: 0;
                font-size: 0.95rem;
                color: #64748b;
            }
            .sim171-main-area {
                display: flex;
                gap: 20px;
                flex-wrap: wrap;
                justify-content: center;
            }
            /* Pyramid Section */
            .sim171-pyramid-container {
                flex: 1;
                min-width: 300px;
                max-width: 500px;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 10px;
                position: relative;
            }
            .sim171-level {
                width: 100%;
                border-radius: 8px;
                padding: 15px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 80px;
                border: 2px dashed rgba(255,255,255,0.4);
                transition: all 0.3s ease;
                position: relative;
                box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            }
            .sim171-level.drag-over {
                border-color: #fff;
                transform: scale(1.02);
                box-shadow: 0 10px 15px -3px rgba(0,0,0,0.2);
            }
            .sim171-level-title {
                font-weight: bold;
                font-size: 1.1rem;
                margin-bottom: 5px;
                text-align: center;
                pointer-events: none;
            }
            .sim171-level-desc {
                font-size: 0.8rem;
                opacity: 0.9;
                text-align: center;
                pointer-events: none;
                margin-bottom: 10px;
            }
            .sim171-drop-zone {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                justify-content: center;
                width: 100%;
                min-height: 50px;
            }
            
            /* Specific Level Colors */
            .sim171-lvl-4 { background: linear-gradient(135deg, #0f172a, #1e293b); color: #fff; width: 40%; }
            .sim171-lvl-3 { background: linear-gradient(135deg, #3730a3, #4f46e5); color: #fff; width: 60%; }
            .sim171-lvl-2 { background: linear-gradient(135deg, #0369a1, #0ea5e9); color: #fff; width: 80%; }
            .sim171-lvl-1 { background: linear-gradient(135deg, #166534, #22c55e); color: #fff; width: 100%; }

            /* Employees Section */
            .sim171-employees-container {
                width: 250px;
                background-color: #e2e8f0;
                border-radius: 12px;
                padding: 15px;
                display: flex;
                flex-direction: column;
                gap: 10px;
                border: 2px solid #cbd5e1;
            }
            .sim171-employees-container h4 {
                margin: 0 0 10px 0;
                text-align: center;
                color: #334155;
            }
            .sim171-employee {
                background-color: #fff;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                padding: 10px;
                display: flex;
                align-items: center;
                gap: 10px;
                cursor: grab;
                transition: transform 0.2s, box-shadow 0.2s;
                box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            }
            .sim171-employee:active {
                cursor: grabbing;
                transform: scale(0.95);
            }
            .sim171-employee.dragging {
                opacity: 0.5;
            }
            .sim171-emp-icon {
                font-size: 1.5rem;
                background-color: #f1f5f9;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .sim171-emp-info {
                display: flex;
                flex-direction: column;
            }
            .sim171-emp-name {
                font-weight: bold;
                font-size: 0.95rem;
            }
            .sim171-emp-role {
                font-size: 0.75rem;
                color: #64748b;
            }

            /* Control Panel */
            .sim171-controls {
                background-color: #1e293b;
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 15px;
                color: #f8fafc;
                margin-top: 10px;
            }
            .sim171-controls-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .sim171-btn {
                padding: 10px 20px;
                border-radius: 6px;
                border: none;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 1rem;
            }
            .sim171-btn-attack {
                background-color: #ef4444;
                color: white;
            }
            .sim171-btn-attack:hover {
                background-color: #dc2626;
                box-shadow: 0 0 15px rgba(239, 68, 68, 0.5);
            }
            .sim171-btn-attack:disabled {
                background-color: #94a3b8;
                cursor: not-allowed;
                box-shadow: none;
            }
            .sim171-btn-reset {
                background-color: #475569;
                color: white;
            }
            .sim171-btn-reset:hover {
                background-color: #334155;
            }

            /* Simulation Results Log */
            .sim171-log {
                background-color: #0f172a;
                border-radius: 8px;
                padding: 15px;
                min-height: 150px;
                max-height: 250px;
                overflow-y: auto;
                font-family: monospace;
                font-size: 0.9rem;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .sim171-log-entry {
                padding: 8px;
                border-radius: 4px;
                animation: fadeInLog 0.3s ease-out forwards;
                opacity: 0;
                transform: translateX(-10px);
            }
            @keyframes fadeInLog {
                to { opacity: 1; transform: translateX(0); }
            }
            .log-info { border-left: 3px solid #3b82f6; background-color: rgba(59, 130, 246, 0.1); color: #93c5fd; }
            .log-success { border-left: 3px solid #22c55e; background-color: rgba(34, 197, 94, 0.1); color: #86efac; }
            .log-fail { border-left: 3px solid #ef4444; background-color: rgba(239, 68, 68, 0.1); color: #fca5a5; }
            .log-attack { border-left: 3px solid #f59e0b; background-color: rgba(245, 158, 11, 0.1); color: #fcd34d; font-weight: bold; }

            /* Employee Status indicators (during attack) */
            .emp-status-overlay {
                position: absolute;
                top: -5px;
                right: -5px;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                display: none;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: white;
                box-shadow: 0 0 5px rgba(0,0,0,0.3);
                z-index: 10;
            }
            .status-safe { background-color: #22c55e; display: flex; }
            .status-breach { background-color: #ef4444; display: flex; }
            
            /* Responsive */
            @media (max-width: 768px) {
                .sim171-main-area {
                    flex-direction: column;
                }
                .sim171-employees-container {
                    width: 100%;
                    flex-direction: row;
                    flex-wrap: wrap;
                }
            }
        `;
        document.head.appendChild(style);

        // 2. Data Models
        const employees = [
            { id: 'emp_1', name: 'גלית', role: 'מנקה קבלן', icon: '🧹', baseRisk: 0.9, reqLevel: 1 },
            { id: 'emp_2', name: 'דני', role: 'נציג שירות לקוחות', icon: '🎧', baseRisk: 0.7, reqLevel: 2 },
            { id: 'emp_3', name: 'מאיה', role: 'מנהלת משאבי אנוש', icon: '📁', baseRisk: 0.6, reqLevel: 2 },
            { id: 'emp_4', name: 'אבי', role: 'מפתח תוכנה', icon: '💻', baseRisk: 0.4, reqLevel: 3 },
            { id: 'emp_5', name: 'יעל', role: 'מנהלת אבטחת מידע (CISO)', icon: '🛡️', baseRisk: 0.1, reqLevel: 4 },
        ];

        const levels = [
            { id: 'lvl_4', num: 4, title: '4. Education (חינוך)', desc: 'אסטרטגיה, ראייה רוחבית (למומחי אבטחה)', class: 'sim171-lvl-4' },
            { id: 'lvl_3', num: 3, title: '3. Training (הדרכה מעשית)', desc: 'כישורים טכניים ספציפיים (לאנשי IT)', class: 'sim171-lvl-3' },
            { id: 'lvl_2', num: 2, title: '2. Basics (אוריינות ויסודות)', desc: 'הבנת מושגי יסוד (למשתמשי מחשב)', class: 'sim171-lvl-2' },
            { id: 'lvl_1', num: 1, title: '1. Awareness (מודעות כללית)', desc: 'כולם בלי יוצא מן הכלל', class: 'sim171-lvl-1' }
        ];

        let employeeState = {};
        employees.forEach(e => {
            employeeState[e.id] = { ...e, currentLevel: null };
        });

        // 3. HTML Structure
        container.innerHTML = `
            <div class="sim171-wrapper">
                <div class="sim171-header">
                    <h3>סימולטור רצף הלמידה (Learning Continuum)</h3>
                    <p>גרור את העובדים אל רמת ההכשרה המתאימה להם, ולאחר מכן הפעל מתקפת דיוג (Phishing) כדי לבחון את התגובה שלהם!</p>
                </div>
                
                <div class="sim171-main-area">
                    <div class="sim171-employees-container" id="sim171-pool">
                        <h4>עובדים ממתינים להכשרה</h4>
                        <!-- Employees injected here -->
                    </div>
                    
                    <div class="sim171-pyramid-container" id="sim171-pyramid">
                        <!-- Levels injected here -->
                    </div>
                </div>

                <div class="sim171-controls">
                    <div class="sim171-controls-header">
                        <button class="sim171-btn sim171-btn-reset" id="btn-reset-17-1">
                            <span>🔄 איפוס מערכת</span>
                        </button>
                        <button class="sim171-btn sim171-btn-attack" id="btn-attack-17-1">
                            <span>🎣 שלח מתקפת פישינג ארגונית</span>
                        </button>
                    </div>
                    <div class="sim171-log" id="sim171-log">
                        <div class="sim171-log-entry log-info">המערכת מוכנה. אנא שייך את כל העובדים לרמות ההדרכה.</div>
                    </div>
                </div>
            </div>
        `;

        const poolContainer = document.getElementById('sim171-pool');
        const pyramidContainer = document.getElementById('sim171-pyramid');
        const logContainer = document.getElementById('sim171-log');
        const btnAttack = document.getElementById('btn-attack-17-1');
        const btnReset = document.getElementById('btn-reset-17-1');

        // 4. Render Functions
        function renderPyramid() {
            levels.forEach(lvl => {
                const lvlDiv = document.createElement('div');
                lvlDiv.className = `sim171-level ${lvl.class}`;
                lvlDiv.id = lvl.id;
                lvlDiv.dataset.levelNum = lvl.num;
                
                lvlDiv.innerHTML = `
                    <div class="sim171-level-title">${lvl.title}</div>
                    <div class="sim171-level-desc">${lvl.desc}</div>
                    <div class="sim171-drop-zone" id="drop-${lvl.id}"></div>
                `;
                
                // Drag and Drop events for level
                lvlDiv.addEventListener('dragover', e => {
                    e.preventDefault();
                    lvlDiv.classList.add('drag-over');
                });
                
                lvlDiv.addEventListener('dragleave', e => {
                    lvlDiv.classList.remove('drag-over');
                });
                
                lvlDiv.addEventListener('drop', e => {
                    e.preventDefault();
                    lvlDiv.classList.remove('drag-over');
                    const empId = e.dataTransfer.getData('text/plain');
                    if (empId) {
                        assignEmployee(empId, lvl.num, lvl.id);
                    }
                });

                pyramidContainer.appendChild(lvlDiv);
            });
        }

        function createEmployeeElement(emp) {
            const el = document.createElement('div');
            el.className = 'sim171-employee';
            el.id = emp.id;
            el.draggable = true;
            
            el.innerHTML = `
                <div class="sim171-emp-icon">${emp.icon}</div>
                <div class="sim171-emp-info">
                    <span class="sim171-emp-name">${emp.name}</span>
                    <span class="sim171-emp-role">${emp.role}</span>
                </div>
                <div class="emp-status-overlay" id="status-${emp.id}"></div>
            `;
            
            el.addEventListener('dragstart', e => {
                e.dataTransfer.setData('text/plain', emp.id);
                el.classList.add('dragging');
            });
            
            el.addEventListener('dragend', e => {
                el.classList.remove('dragging');
            });
            
            return el;
        }

        function renderEmployees() {
            poolContainer.innerHTML = '<h4>עובדים ממתינים להכשרה</h4>';
            employees.forEach(emp => {
                if (!employeeState[emp.id].currentLevel) {
                    poolContainer.appendChild(createEmployeeElement(emp));
                }
            });
            
            // Allow dropping back to pool
            poolContainer.addEventListener('dragover', e => {
                e.preventDefault();
            });
            poolContainer.addEventListener('drop', e => {
                e.preventDefault();
                const empId = e.dataTransfer.getData('text/plain');
                if (empId) {
                    assignEmployee(empId, null, 'pool');
                }
            });
        }

        // 5. Logic Functions
        function assignEmployee(empId, levelNum, targetId) {
            const empEl = document.getElementById(empId);
            if (!empEl) return;
            
            employeeState[empId].currentLevel = levelNum;
            
            if (levelNum === null) {
                poolContainer.appendChild(empEl);
                addLog(`העובד/ת ${employeeState[empId].name} חזר/ה למאגר ההמתנה.`, 'info');
            } else {
                const dropZone = document.getElementById(`drop-${targetId}`);
                dropZone.appendChild(empEl);
                addLog(`העובד/ת ${employeeState[empId].name} הוקצה לרמת הכשרה ${levelNum}.`, 'info');
            }
            
            resetStatuses();
        }

        function addLog(msg, type) {
            const entry = document.createElement('div');
            entry.className = `sim171-log-entry log-${type}`;
            const time = new Date().toLocaleTimeString('he-IL', {hour12: false});
            entry.innerHTML = `<span style="opacity:0.7; font-size:0.8rem; margin-left:8px;">[${time}]</span> ${msg}`;
            logContainer.appendChild(entry);
            logContainer.scrollTop = logContainer.scrollHeight;
        }

        function resetStatuses() {
            employees.forEach(emp => {
                const statusEl = document.getElementById(`status-${emp.id}`);
                if (statusEl) {
                    statusEl.style.display = 'none';
                    statusEl.className = 'emp-status-overlay';
                }
            });
        }

        function runPhishingAttack() {
            btnAttack.disabled = true;
            addLog("מתחיל מתקפת פישינג (Spear Phishing) נגד כלל עובדי הארגון...", "attack");
            
            let allSafe = true;
            let i = 0;
            
            // Process each employee with a small delay for dramatic effect
            function processNext() {
                if (i >= employees.length) {
                    // Attack finished
                    setTimeout(() => {
                        if (allSafe) {
                            addLog("✅ כל העובדים זיהו את המתקפה! הארגון מאובטח בהצלחה בזכות תוכנית ההדרכה.", "success");
                        } else {
                            addLog("❌ חלק מהעובדים נפלו במתקפה. יש לבחון מחדש את הקצאת רמות ההדרכה (וודא שכולם מקבלים לפחות את הרמה הנדרשת עבורם).", "fail");
                        }
                        btnAttack.disabled = false;
                    }, 1000);
                    return;
                }
                
                const empId = employees[i].id;
                const state = employeeState[empId];
                const statusEl = document.getElementById(`status-${empId}`);
                
                if (statusEl) {
                    // Calculate risk based on current training level vs required level
                    let risk = state.baseRisk;
                    if (state.currentLevel === null) {
                        // No training at all
                        risk = 0.95;
                    } else {
                        const levelDiff = state.currentLevel - state.reqLevel;
                        if (levelDiff >= 0) {
                            // Trained properly or over-trained
                            risk = 0.05; 
                        } else {
                            // Under-trained
                            risk = state.baseRisk - (state.currentLevel * 0.15);
                            if (risk < 0.2) risk = 0.2; // Floor
                        }
                    }
                    
                    // Random roll against risk
                    const roll = Math.random();
                    const failed = roll < risk;
                    
                    statusEl.style.display = 'flex';
                    if (failed) {
                        statusEl.classList.add('status-breach');
                        statusEl.innerHTML = '❌';
                        allSafe = false;
                        
                        let reason = state.currentLevel === null ? "ללא הכשרה כלל" : `רמת הכשרה נוכחית (${state.currentLevel}) נמוכה מהנדרש לתפקיד (${state.reqLevel})`;
                        addLog(`${state.name} (${state.role}) לחץ/ה על הקישור הזדוני! (${reason})`, 'fail');
                    } else {
                        statusEl.classList.add('status-safe');
                        statusEl.innerHTML = '✔️';
                        addLog(`${state.name} זיהה/תה את הפישינג ודיווח/ה לצוות האבטחה.`, 'success');
                    }
                }
                
                i++;
                setTimeout(processNext, 800);
            }
            
            setTimeout(processNext, 500);
        }

        // 6. Init Event Listeners
        btnAttack.addEventListener('click', runPhishingAttack);
        btnReset.addEventListener('click', () => {
            logContainer.innerHTML = '<div class="sim171-log-entry log-info">המערכת אופסה. אנא שייך מחדש את העובדים.</div>';
            employees.forEach(emp => {
                employeeState[emp.id].currentLevel = null;
            });
            // Clear drop zones
            levels.forEach(lvl => {
                document.getElementById(`drop-${lvl.id}`).innerHTML = '';
            });
            renderEmployees();
            resetStatuses();
        });

        // First render
        renderPyramid();
        renderEmployees();
    }

    // Run on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
