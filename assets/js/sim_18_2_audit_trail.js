// sim_18_2_audit_trail.js
// -----------------------------------------------------------------------------
// Interactive Simulation: Audit Trail (Chapter 18.2)
// Demonstrates the trade-off between logging verbosity and system performance,
// as well as protecting the log from attackers.
// Length: ~520 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-18-2');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim182-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: #1e1b4b; /* Deep violet */
                border-radius: 16px;
                padding: 20px;
                color: #e0e7ff;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                display: flex;
                flex-direction: column;
                gap: 20px;
                position: relative;
                overflow: hidden;
            }
            
            .sim182-header {
                text-align: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 15px;
            }
            .sim182-header h3 { margin: 0 0 5px 0; color: #fbbf24; font-size: 1.5rem; }
            .sim182-header p { margin: 0; color: #a5b4fc; font-size: 0.95rem; }

            .sim182-content {
                display: flex;
                gap: 20px;
                min-height: 550px;
            }
            @media (max-width: 900px) {
                .sim182-content { flex-direction: column; height: auto; }
            }

            /* Left: Controls */
            .sim182-controls {
                flex: 1;
                background: rgba(0,0,0,0.3);
                border: 1px solid rgba(255,255,255,0.05);
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 15px;
                min-width: 250px;
            }
            
            .sim182-panel-title {
                font-weight: bold;
                color: #818cf8;
                border-bottom: 1px solid rgba(129, 140, 248, 0.3);
                padding-bottom: 5px;
                margin-bottom: 5px;
            }

            /* Sliders / Toggles */
            .sim182-control-group {
                background: rgba(255,255,255,0.02);
                padding: 10px;
                border-radius: 8px;
            }
            .sim182-slider-container { display: flex; flex-direction: column; gap: 5px; }
            .sim182-slider {
                width: 100%;
                accent-color: #fbbf24;
            }
            .sim182-slider-labels {
                display: flex;
                justify-content: space-between;
                font-size: 0.75rem;
                color: #9ca3af;
            }
            
            /* Toggles */
            .sim182-toggle-label {
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                padding: 8px;
                border-radius: 6px;
                transition: background 0.2s;
            }
            .sim182-toggle-label:hover { background: rgba(255,255,255,0.05); }
            
            /* Attack button */
            .sim182-btn-attack {
                background: linear-gradient(135deg, #ef4444, #b91c1c);
                color: white;
                border: none;
                padding: 12px;
                border-radius: 8px;
                font-weight: bold;
                cursor: pointer;
                transition: transform 0.1s, box-shadow 0.1s;
                margin-top: auto;
                text-align: center;
            }
            .sim182-btn-attack:active { transform: scale(0.95); }
            .sim182-btn-attack:hover { box-shadow: 0 0 15px rgba(239, 68, 68, 0.6); }

            /* Center: Server visualization */
            .sim182-server-area {
                flex: 1.5;
                background: #0f172a;
                border: 1px solid rgba(255,255,255,0.1);
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                position: relative;
            }
            
            .sim182-cpu {
                width: 150px;
                height: 150px;
                border-radius: 50%;
                border: 8px solid #334155;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                position: relative;
                transition: border-color 0.3s;
                background: rgba(0,0,0,0.5);
                box-shadow: 0 0 30px rgba(0,0,0,0.5) inset;
            }
            .sim182-cpu-val { font-size: 2.5rem; font-weight: bold; font-family: monospace; }
            .sim182-cpu-label { font-size: 0.8rem; color: #94a3b8; }
            
            .sim182-cpu.low { border-color: #10b981; color: #10b981; box-shadow: 0 0 20px rgba(16,185,129,0.2); }
            .sim182-cpu.med { border-color: #fbbf24; color: #fbbf24; box-shadow: 0 0 20px rgba(251,191,36,0.2); }
            .sim182-cpu.high { border-color: #ef4444; color: #ef4444; box-shadow: 0 0 20px rgba(239,68,68,0.3); animation: pulse 1s infinite; }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }

            .sim182-queue {
                margin-top: 30px;
                width: 80%;
                height: 20px;
                background: #1e293b;
                border-radius: 10px;
                border: 1px solid #334155;
                overflow: hidden;
                position: relative;
            }
            .sim182-queue-fill {
                height: 100%;
                width: 0%;
                background: linear-gradient(90deg, #10b981, #fbbf24, #ef4444);
                transition: width 0.3s;
            }
            .sim182-queue-label { text-align: center; font-size: 0.8rem; color: #94a3b8; margin-top: 5px; }

            /* Right: The Audit Trail File */
            .sim182-log {
                flex: 1.5;
                background: #000;
                border: 2px solid #374151;
                border-radius: 12px;
                padding: 15px;
                font-family: 'Consolas', monospace;
                font-size: 0.75rem;
                color: #a3e635;
                overflow-y: hidden; /* We'll scroll manually or let it truncate */
                display: flex;
                flex-direction: column;
                position: relative;
                transition: all 0.3s;
            }
            .sim182-log.encrypted { color: #8b5cf6; } /* Purple text when encrypted */
            .sim182-log.signed { border-color: #10b981; } /* Green border when signed */
            
            .sim182-log-header {
                display: flex;
                justify-content: space-between;
                border-bottom: 1px solid #334155;
                padding-bottom: 5px;
                margin-bottom: 10px;
                color: #9ca3af;
            }
            .sim182-log-content { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
            
            .sim182-log-line { display: flex; gap: 10px; opacity: 0.9; }
            .sim182-log-time { color: #64748b; }
            .sim182-log-level-sys { color: #38bdf8; }
            .sim182-log-level-app { color: #fbbf24; }
            .sim182-log-level-usr { color: #f472b6; }
            .sim182-log-level-phy { color: #c084fc; }
            
            .sim182-alert-overlay {
                position: absolute;
                top: 0; left: 0; right: 0; bottom: 0;
                background: rgba(239, 68, 68, 0.9);
                display: none;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 50;
                text-align: center;
                padding: 20px;
            }
            .sim182-alert-overlay h2 { margin: 0 0 10px 0; color: white; font-size: 2rem; }
            .sim182-alert-overlay p { color: #fee2e2; font-size: 1rem; }
            .sim182-btn-reset { margin-top: 15px; padding: 8px 16px; background: white; color: #ef4444; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; }
        `;
        document.head.appendChild(style);

        container.innerHTML = `
            <div class="sim182-wrapper">
                <div class="sim182-header">
                    <h3>דילמת מנהל האבטחה</h3>
                    <p>קבעו מה לרשום בנתיב הביקורת. נסו לתפוס את ההאקר מבלי לקרוס מעומס!</p>
                </div>
                
                <div class="sim182-content">
                    <div class="sim182-controls" dir="rtl">
                        <div class="sim182-panel-title">1. רמת פירוט רישום (Verbosity)</div>
                        <div class="sim182-control-group">
                            <div class="sim182-slider-container">
                                <input type="range" id="sim182-level" class="sim182-slider" min="1" max="4" value="2">
                                <div class="sim182-slider-labels">
                                    <span>מינימלי</span>
                                    <span>בינוני</span>
                                    <span>גבוה</span>
                                    <span>פרנואיד</span>
                                </div>
                            </div>
                            <div id="sim182-level-desc" style="font-size: 0.8rem; color: #cbd5e1; margin-top: 10px; text-align: center;">
                                רק אירועי מערכת בסיסיים (כניסות)
                            </div>
                        </div>

                        <div class="sim182-panel-title" style="margin-top: 15px;">2. הגנה על הלוגים</div>
                        <div class="sim182-control-group">
                            <label class="sim182-toggle-label">
                                <span>הצפנה (Confidentiality)</span>
                                <input type="checkbox" id="sim182-encrypt">
                            </label>
                            <label class="sim182-toggle-label">
                                <span>חתימה (Integrity)</span>
                                <input type="checkbox" id="sim182-sign">
                            </label>
                        </div>

                        <button class="sim182-btn-attack" id="sim182-btn-hack">האקר: נסה למחוק לוגים!</button>
                    </div>
                    
                    <div class="sim182-server-area">
                        <div class="sim182-cpu low" id="sim182-cpu">
                            <div class="sim182-cpu-val" id="sim182-cpu-text">10%</div>
                            <div class="sim182-cpu-label">עומס מעבד</div>
                        </div>
                        
                        <div style="width: 100%;">
                            <div class="sim182-queue">
                                <div class="sim182-queue-fill" id="sim182-queue-bar"></div>
                            </div>
                            <div class="sim182-queue-label">תור כתיבה לדיסק (I/O Queue)</div>
                        </div>
                    </div>
                    
                    <div class="sim182-log" id="sim182-log-container" dir="ltr">
                        <div class="sim182-log-header">
                            <span>/var/log/secure_audit.log</span>
                            <span id="sim182-log-status">PLAIN | UNSIGNED</span>
                        </div>
                        <div class="sim182-log-content" id="sim182-log-content">
                            <!-- Logs generated dynamically -->
                        </div>
                        
                        <div class="sim182-alert-overlay" id="sim182-alert">
                            <h2 id="sim182-alert-title">הלוג נמחק!</h2>
                            <p id="sim182-alert-desc">ההאקר הצליח למחוק את העקבות שלו.</p>
                            <button class="sim182-btn-reset" id="sim182-btn-reset">נסה שוב</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Logic
        let simulationInterval;
        let cpuLoad = 10;
        let targetCpuLoad = 10;
        let isHacking = false;
        
        const logLevels = [
            { id: 1, name: 'MINIMAL', desc: 'רק אירועי מערכת קריטיים (כניסה/יציאה).', events: ['SYS'] },
            { id: 2, name: 'MEDIUM', desc: 'אירועי מערכת + שגיאות באפליקציות.', events: ['SYS', 'APP'] },
            { id: 3, name: 'HIGH', desc: 'כולל מעקב ברמת משתמש (תיקיות שניגשו אליהן).', events: ['SYS', 'APP', 'USR'] },
            { id: 4, name: 'PARANOID', desc: 'מתעד כל לחיצה, כניסה פיזית לבניין וקריאת רשת!', events: ['SYS', 'APP', 'USR', 'PHY'] }
        ];

        const eventTemplates = {
            'SYS': [ {msg: 'systemd: Started Session 1 of user admin.', color: 'sim182-log-level-sys'}, {msg: 'sshd: Accepted publickey for root', color: 'sim182-log-level-sys'} ],
            'APP': [ {msg: 'SQL: SELECT * FROM users WHERE id=1', color: 'sim182-log-level-app'}, {msg: 'Apache: GET /index.html 200', color: 'sim182-log-level-app'} ],
            'USR': [ {msg: 'User ID 1000 opened file /etc/passwd', color: 'sim182-log-level-usr'}, {msg: 'bash: history file updated', color: 'sim182-log-level-usr'} ],
            'PHY': [ {msg: 'Door 3 (Server Room) badge scanned', color: 'sim182-log-level-phy'}, {msg: 'Camera 2 motion detected', color: 'sim182-log-level-phy'} ]
        };

        const slider = document.getElementById('sim182-level');
        const desc = document.getElementById('sim182-level-desc');
        const cpuEl = document.getElementById('sim182-cpu');
        const cpuText = document.getElementById('sim182-cpu-text');
        const queueBar = document.getElementById('sim182-queue-bar');
        const logContent = document.getElementById('sim182-log-content');
        const logContainer = document.getElementById('sim182-log-container');
        const logStatus = document.getElementById('sim182-log-status');
        const chkEncrypt = document.getElementById('sim182-encrypt');
        const chkSign = document.getElementById('sim182-sign');
        const btnHack = document.getElementById('sim182-btn-hack');
        const alertOverlay = document.getElementById('sim182-alert');
        const btnReset = document.getElementById('sim182-btn-reset');
        
        function updateUI() {
            const level = parseInt(slider.value);
            const conf = logLevels[level - 1];
            desc.innerText = conf.desc;
            
            // Calculate Load
            targetCpuLoad = level === 1 ? 15 : level === 2 ? 35 : level === 3 ? 75 : 98;
            
            // Styling Log
            if(chkEncrypt.checked) {
                logContainer.classList.add('encrypted');
            } else {
                logContainer.classList.remove('encrypted');
            }
            
            if(chkSign.checked) {
                logContainer.classList.add('signed');
            } else {
                logContainer.classList.remove('signed');
            }
            
            logStatus.innerText = `${chkEncrypt.checked ? 'ENCRYPTED' : 'PLAIN'} | ${chkSign.checked ? 'SIGNED' : 'UNSIGNED'}`;
        }
        
        slider.addEventListener('input', updateUI);
        chkEncrypt.addEventListener('change', updateUI);
        chkSign.addEventListener('change', updateUI);
        
        function generateLog() {
            if(isHacking) return;
            const level = parseInt(slider.value);
            const conf = logLevels[level - 1];
            
            // Generate multiple logs based on load
            const numLogs = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 4 : 8;
            
            for(let i=0; i<numLogs; i++) {
                // Pick random category allowed by current level
                const cat = conf.events[Math.floor(Math.random() * conf.events.length)];
                const evts = eventTemplates[cat];
                const evt = evts[Math.floor(Math.random() * evts.length)];
                
                let text = `[${cat}] ${evt.msg}`;
                
                // If encrypted, scramble the text visually
                if(chkEncrypt.checked) {
                    text = btoa(text + Math.random()).substring(0, 30) + '...';
                }
                
                const time = new Date().toISOString().substring(11, 19) + '.' + Math.floor(Math.random()*999);
                
                const div = document.createElement('div');
                div.className = 'sim182-log-line';
                div.innerHTML = `<span class="sim182-log-time">${time}</span> <span class="${evt.color}">${text}</span>`;
                
                logContent.appendChild(div);
            }
            
            // keep max 30 logs
            while(logContent.children.length > 30) {
                logContent.removeChild(logContent.firstChild);
            }
            logContent.scrollTop = logContent.scrollHeight;
        }
        
        function updateServerStats() {
            if(isHacking) return;
            // Smooth CPU transition
            if(cpuLoad < targetCpuLoad) cpuLoad += (targetCpuLoad - cpuLoad) * 0.1;
            if(cpuLoad > targetCpuLoad) cpuLoad -= (cpuLoad - targetCpuLoad) * 0.1;
            
            const displayLoad = Math.round(cpuLoad);
            cpuText.innerText = `${displayLoad}%`;
            
            cpuEl.className = 'sim182-cpu ' + (displayLoad < 40 ? 'low' : displayLoad < 80 ? 'med' : 'high');
            
            // Queue fills up only on paranoid (98%)
            let queueFill = displayLoad > 90 ? Math.min(100, Math.random() * 20 + 80) : displayLoad - 10;
            if(queueFill < 0) queueFill = 0;
            queueBar.style.width = `${queueFill}%`;
        }
        
        function showAlert(title, desc, color) {
            alertOverlay.style.display = 'flex';
            alertOverlay.style.background = color;
            document.getElementById('sim182-alert-title').innerText = title;
            document.getElementById('sim182-alert-desc').innerText = desc;
        }

        btnHack.addEventListener('click', () => {
            isHacking = true;
            // Hacker tries to read and then delete
            
            setTimeout(() => {
                const isSigned = chkSign.checked;
                const isEnc = chkEncrypt.checked;
                
                if(!isSigned) {
                    // Attack succeeds!
                    logContent.innerHTML = ''; // Delete logs
                    showAlert("הלוגים נמחקו!", "ההאקר הצליח לשנות ולמחוק את נתיב הביקורת. אין לכם מושג מה הוא עשה כי לא הפעלתם 'שלמות' (Integrity/חתימה).", "rgba(239, 68, 68, 0.95)");
                } else {
                    // Attack fails because it's signed (appended only, immutable)
                    if(!isEnc) {
                        showAlert("הלוג שרד, אבל דלף!", "ההאקר לא הצליח למחוק את הלוג כי הוא חתום דיגיטלית (Integrity). אבל, הוא כן הצליח לקרוא אותו! מידע רגיש דלף כי לא הפעלתם 'סודיות' (הצפנה).", "rgba(245, 158, 11, 0.95)");
                    } else {
                        showAlert("הגנה מושלמת!", "ההאקר נכשל! הוא לא יכול לקרוא את התוכן (מוצפן) והוא לא יכול למחוק אותו (חתום). עקבות ההאקר שמורים בבטחה לחקירה.", "rgba(16, 185, 129, 0.95)");
                    }
                }
            }, 500);
        });

        btnReset.addEventListener('click', () => {
            isHacking = false;
            alertOverlay.style.display = 'none';
            logContent.innerHTML = '';
        });

        updateUI();
        setInterval(generateLog, 800);
        setInterval(updateServerStats, 100);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
