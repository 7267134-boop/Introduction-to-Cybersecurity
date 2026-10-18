// sim_18_4_analysis.js
// -----------------------------------------------------------------------------
// Interactive Simulation: Audit Analysis (Chapter 18.4)
// Demonstrates how different analysis approaches (Basic, Thresholding, Windowing)
// detect attacks in an active log stream.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-18-4');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim184-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: #111827; /* Dark gray/black */
                border-radius: 16px;
                padding: 20px;
                color: #e5e7eb;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                display: flex;
                flex-direction: column;
                gap: 20px;
                min-height: 600px;
            }
            
            .sim184-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 15px;
            }
            .sim184-header-titles h3 { margin: 0 0 5px 0; color: #f43f5e; font-size: 1.5rem; }
            .sim184-header-titles p { margin: 0; color: #9ca3af; font-size: 0.95rem; }
            
            .sim184-clock {
                background: #030712;
                border: 1px solid #1f2937;
                padding: 10px 20px;
                border-radius: 8px;
                font-family: monospace;
                font-size: 1.5rem;
                color: #10b981;
                box-shadow: 0 0 15px rgba(16,185,129,0.2) inset;
            }

            .sim184-content {
                display: flex;
                gap: 20px;
                flex: 1;
                overflow: hidden;
            }

            /* Left: Log Stream */
            .sim184-stream-panel {
                flex: 2;
                background: #030712;
                border: 1px solid #374151;
                border-radius: 12px;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }
            .sim184-stream-title {
                background: #1f2937;
                padding: 10px;
                font-weight: bold;
                font-size: 0.9rem;
                color: #d1d5db;
                display: flex;
                justify-content: space-between;
            }
            .sim184-stream {
                flex: 1;
                padding: 10px;
                overflow-y: auto;
                font-family: 'Consolas', monospace;
                font-size: 0.75rem;
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .sim184-log {
                padding: 4px 8px;
                border-radius: 4px;
                display: flex;
                gap: 10px;
                border-left: 2px solid transparent;
            }
            .sim184-log:nth-child(odd) { background: rgba(255,255,255,0.02); }
            .sim184-log-time { color: #6b7280; width: 60px; }
            .sim184-log-user { color: #8b5cf6; width: 60px; }
            .sim184-log-ip { color: #3b82f6; width: 100px; }
            .sim184-log-action { color: #a3e635; flex: 1; }
            
            /* Highlighting detected logs */
            .sim184-log.flagged {
                background: rgba(225, 29, 72, 0.2) !important;
                border-left-color: #e11d48;
                animation: flashLog 1s ease;
            }
            @keyframes flashLog {
                0% { background: rgba(225, 29, 72, 0.8); }
                100% { background: rgba(225, 29, 72, 0.2); }
            }

            /* Right: Analysis Rules */
            .sim184-rules-panel {
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 15px;
                min-width: 250px;
            }
            
            .sim184-rule-card {
                background: #1f2937;
                border: 1px solid #374151;
                border-radius: 10px;
                padding: 15px;
                transition: all 0.3s;
                position: relative;
                overflow: hidden;
            }
            .sim184-rule-card.active {
                border-color: #3b82f6;
                box-shadow: 0 0 15px rgba(59,130,246,0.2);
            }
            .sim184-rule-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
            }
            .sim184-rule-title { font-weight: bold; color: #f3f4f6; }
            .sim184-rule-desc { font-size: 0.75rem; color: #9ca3af; line-height: 1.4; }
            
            /* Toggle Switch */
            .sim184-switch {
                position: relative;
                display: inline-block;
                width: 40px;
                height: 20px;
            }
            .sim184-switch input { opacity: 0; width: 0; height: 0; }
            .sim184-slider {
                position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0;
                background-color: #4b5563; transition: .4s; border-radius: 20px;
            }
            .sim184-slider:before {
                position: absolute; content: ""; height: 16px; width: 16px;
                left: 2px; bottom: 2px; background-color: white; transition: .4s; border-radius: 50%;
            }
            input:checked + .sim184-slider { background-color: #3b82f6; }
            input:checked + .sim184-slider:before { transform: translateX(20px); }

            /* Alerts Panel */
            .sim184-alerts {
                flex: 1;
                background: rgba(225, 29, 72, 0.1);
                border: 1px solid rgba(225, 29, 72, 0.3);
                border-radius: 10px;
                padding: 10px;
                display: flex;
                flex-direction: column;
                gap: 5px;
                overflow-y: auto;
            }
            .sim184-alerts-title { color: #fb7185; font-weight: bold; font-size: 0.9rem; margin-bottom: 5px; text-align: center; }
            .sim184-alert-item {
                background: #e11d48;
                color: white;
                padding: 8px;
                border-radius: 6px;
                font-size: 0.8rem;
                display: flex;
                justify-content: space-between;
                animation: slideIn 0.3s ease-out;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }

            /* Attack Simulator Button */
            .sim184-attack-btn {
                background: #4f46e5;
                color: white;
                border: none;
                padding: 12px;
                border-radius: 8px;
                font-weight: bold;
                cursor: pointer;
                transition: background 0.2s;
                text-align: center;
                margin-top: 10px;
            }
            .sim184-attack-btn:hover { background: #4338ca; }
        `;
        document.head.appendChild(style);

        container.innerHTML = `
            <div class="sim184-wrapper" dir="rtl">
                <div class="sim184-header">
                    <div class="sim184-header-titles">
                        <h3>מנוע ניתוח ולמידה (Analyzer)</h3>
                        <p>הפעילו את הכללים והזריקו מתקפות כדי לראות איך המערכת מזהה אנומליות.</p>
                    </div>
                    <div class="sim184-clock" id="sim184-clock">10:00:00</div>
                </div>
                
                <div class="sim184-content">
                    
                    <div class="sim184-rules-panel">
                        <div class="sim184-rule-card" id="card-basic">
                            <div class="sim184-rule-header">
                                <span class="sim184-rule-title">התרעה בסיסית</span>
                                <label class="sim184-switch">
                                    <input type="checkbox" id="rule-basic">
                                    <span class="sim184-slider"></span>
                                </label>
                            </div>
                            <div class="sim184-rule-desc">
                                זיהוי פעולה ספציפית ומסוכנת: הרצת פקודת מחיקה "rm -rf". מפעיל התרעה מיד.
                            </div>
                        </div>

                        <div class="sim184-rule-card" id="card-thresh">
                            <div class="sim184-rule-header">
                                <span class="sim184-rule-title">סף התרעה (Thresholding)</span>
                                <label class="sim184-switch">
                                    <input type="checkbox" id="rule-thresh">
                                    <span class="sim184-slider"></span>
                                </label>
                            </div>
                            <div class="sim184-rule-desc">
                                סופר אירועים. מפעיל אזעקה רק אם נרשמו יותר מ-4 התחברויות שגויות (Failed Login) בתוך 10 שניות מאותו משתמש.
                            </div>
                        </div>

                        <div class="sim184-rule-card" id="card-window">
                            <div class="sim184-rule-header">
                                <span class="sim184-rule-title">חלון זמנים (Windowing)</span>
                                <label class="sim184-switch">
                                    <input type="checkbox" id="rule-window">
                                    <span class="sim184-slider"></span>
                                </label>
                            </div>
                            <div class="sim184-rule-desc">
                                בודק זמן התרחשות. משתמש 'danny' עובד רק בין 08:00 ל-17:00. כל פעולה שלו בלילה - מחשידה.
                            </div>
                        </div>

                        <button class="sim184-attack-btn" id="btn-inject-attack" dir="ltr">INJECT ATTACK (Random)</button>

                        <div class="sim184-alerts" id="sim184-alerts-container">
                            <div class="sim184-alerts-title">התרעות (Alerts)</div>
                            <!-- Alerts appended here -->
                        </div>
                    </div>

                    <div class="sim184-stream-panel" dir="ltr">
                        <div class="sim184-stream-title">
                            <span>Live Audit Trail (syslog)</span>
                            <span style="color: #10b981;">● RUNNING</span>
                        </div>
                        <div class="sim184-stream" id="sim184-stream">
                            <!-- Logs go here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Logic & State
        let simTime = new Date();
        simTime.setHours(10, 0, 0); // Start at 10 AM
        
        const clockEl = document.getElementById('sim184-clock');
        const streamEl = document.getElementById('sim184-stream');
        const alertsEl = document.getElementById('sim184-alerts-container');
        
        const chkBasic = document.getElementById('rule-basic');
        const chkThresh = document.getElementById('rule-thresh');
        const chkWindow = document.getElementById('rule-window');
        
        // Highlight active cards
        [chkBasic, chkThresh, chkWindow].forEach(chk => {
            chk.addEventListener('change', (e) => {
                const card = e.target.closest('.sim184-rule-card');
                if (e.target.checked) card.classList.add('active');
                else card.classList.remove('active');
            });
        });

        const users = ['alice', 'bob', 'charlie', 'system'];
        const ips = ['192.168.1.10', '192.168.1.11', '10.0.0.5', '127.0.0.1'];
        const normalActions = [
            'Opened file /var/www/index.html', 'Login Successful', 'Logout', 
            'Database query executed', 'sudo apt update', 'Ping 8.8.8.8'
        ];

        // Threat state
        let failedLoginCount = 0;
        let lastFailedLoginTime = 0;

        function addAlert(rule, msg) {
            const div = document.createElement('div');
            div.className = 'sim184-alert-item';
            div.innerHTML = `<span>[${rule}]</span> <span>${msg}</span>`;
            alertsEl.appendChild(div);
            alertsEl.scrollTop = alertsEl.scrollHeight;
        }

        function createLogDiv(timeStr, user, ip, action, isFlagged = false) {
            const div = document.createElement('div');
            div.className = 'sim184-log' + (isFlagged ? ' flagged' : '');
            div.innerHTML = `
                <span class="sim184-log-time">${timeStr}</span>
                <span class="sim184-log-user">${user}</span>
                <span class="sim184-log-ip">${ip}</span>
                <span class="sim184-log-action">${action}</span>
            `;
            streamEl.appendChild(div);
            if (streamEl.children.length > 50) streamEl.removeChild(streamEl.firstChild);
            streamEl.scrollTop = streamEl.scrollHeight;
            return div;
        }

        function generateNormalLog() {
            simTime.setSeconds(simTime.getSeconds() + 1);
            updateClock();
            
            const timeStr = simTime.toTimeString().substring(0, 8);
            const user = users[Math.floor(Math.random() * users.length)];
            const ip = ips[Math.floor(Math.random() * ips.length)];
            const action = normalActions[Math.floor(Math.random() * normalActions.length)];
            
            createLogDiv(timeStr, user, ip, action);
        }

        function triggerAttack() {
            const attacks = ['basic', 'brute', 'night'];
            const type = attacks[Math.floor(Math.random() * attacks.length)];
            
            if (type === 'basic') {
                simTime.setSeconds(simTime.getSeconds() + 1);
                updateClock();
                const timeStr = simTime.toTimeString().substring(0, 8);
                const isFlagged = chkBasic.checked;
                
                createLogDiv(timeStr, 'hacker', '185.10.2.4', 'EXEC rm -rf /var/logs', isFlagged);
                
                if (isFlagged) {
                    addAlert('BASIC', 'Dangerous command execution detected: rm -rf');
                }
            } 
            else if (type === 'brute') {
                // Generate 5 rapid failed logins
                let burst = 0;
                const bruteInterval = setInterval(() => {
                    simTime.setSeconds(simTime.getSeconds() + 1);
                    updateClock();
                    const timeStr = simTime.toTimeString().substring(0, 8);
                    
                    burst++;
                    failedLoginCount++;
                    
                    // Check threshold if rule is on
                    let isFlagged = false;
                    if (chkThresh.checked && failedLoginCount >= 5) {
                        isFlagged = true;
                        if(burst === 5) addAlert('THRESH', 'Brute force: 5 failed logins detected!');
                    }
                    
                    createLogDiv(timeStr, 'admin', '45.33.2.1', 'FAILED LOGIN', isFlagged);
                    
                    if(burst >= 5) {
                        clearInterval(bruteInterval);
                        // reset after attack
                        setTimeout(() => { failedLoginCount = 0; }, 5000);
                    }
                }, 200);
            }
            else if (type === 'night') {
                // Fast forward to 03:00 AM
                simTime.setHours(3, 15, 0);
                updateClock();
                const timeStr = simTime.toTimeString().substring(0, 8);
                
                const isFlagged = chkWindow.checked;
                createLogDiv(timeStr, 'danny', '10.0.0.1', 'LOGIN SUCCESSFUL', isFlagged);
                
                if(isFlagged) {
                    addAlert('WINDOW', 'User "danny" logged in outside working hours (03:15 AM)');
                }
            }
        }

        function updateClock() {
            clockEl.innerText = simTime.toTimeString().substring(0, 8);
        }

        // Loop
        let simLoop = setInterval(generateNormalLog, 1500);

        document.getElementById('btn-inject-attack').addEventListener('click', triggerAttack);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
