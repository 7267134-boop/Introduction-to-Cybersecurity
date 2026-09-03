// sim_17_3_policy_enforcement.js
// -----------------------------------------------------------------------------
// Interactive Simulation: Policy Enforcement Engine (Chapter 17.3)
// The user acts as the IT Security Admin setting up the Corporate Proxy/Email Gateway.
// They toggle rules to Block/Allow/Log different types of traffic.
// Then they run a traffic simulation to see if the policy protected the company from liability.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-17-3');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim173-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #f8fafc;
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 20px;
                color: #334155;
            }
            .sim173-header {
                text-align: center;
                margin-bottom: 10px;
            }
            .sim173-header h3 {
                margin: 0 0 5px 0;
                color: #0f172a;
                font-size: 1.5rem;
            }
            .sim173-header p {
                margin: 0;
                font-size: 0.95rem;
                color: #64748b;
            }
            
            .sim173-layout {
                display: flex;
                gap: 20px;
            }
            @media (max-width: 768px) {
                .sim173-layout { flex-direction: column; }
            }
            
            /* Left Panel: Policy Configuration */
            .sim173-panel-config {
                flex: 1;
                background: white;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                padding: 15px;
                box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
            }
            .sim173-panel-title {
                font-weight: bold;
                font-size: 1.1rem;
                border-bottom: 2px solid #e2e8f0;
                padding-bottom: 10px;
                margin-bottom: 15px;
                display: flex;
                align-items: center;
                gap: 8px;
                color: #4f46e5;
            }
            .sim173-rule-group {
                margin-bottom: 20px;
            }
            .sim173-rule-group-title {
                font-size: 0.85rem;
                text-transform: uppercase;
                color: #94a3b8;
                font-weight: bold;
                margin-bottom: 10px;
                letter-spacing: 0.05em;
            }
            .sim173-rule {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px;
                background: #f1f5f9;
                border-radius: 6px;
                margin-bottom: 8px;
            }
            .sim173-rule-name {
                font-size: 0.95rem;
                font-weight: 500;
            }
            
            /* Toggle Switch styles */
            .sim173-toggles {
                display: flex;
                background: #e2e8f0;
                border-radius: 20px;
                padding: 3px;
                gap: 2px;
            }
            .sim173-toggle-btn {
                border: none;
                background: transparent;
                padding: 4px 12px;
                font-size: 0.8rem;
                border-radius: 16px;
                cursor: pointer;
                transition: all 0.2s;
                color: #64748b;
                font-weight: bold;
            }
            .sim173-toggle-btn.active.allow { background: #10b981; color: white; }
            .sim173-toggle-btn.active.block { background: #ef4444; color: white; }
            .sim173-toggle-btn.active.warn { background: #f59e0b; color: white; }

            /* Right Panel: Traffic Simulation */
            .sim173-panel-traffic {
                flex: 1;
                background: #0f172a;
                border-radius: 8px;
                padding: 15px;
                display: flex;
                flex-direction: column;
                position: relative;
            }
            .sim173-traffic-header {
                color: white;
                font-weight: bold;
                margin-bottom: 10px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .sim173-console {
                flex: 1;
                background: #020617;
                border-radius: 6px;
                padding: 10px;
                font-family: 'Consolas', monospace;
                font-size: 0.85rem;
                overflow-y: auto;
                min-height: 250px;
                max-height: 350px;
                display: flex;
                flex-direction: column;
                gap: 8px;
                border: 1px solid #1e293b;
            }
            .sim173-log {
                padding: 6px 10px;
                border-radius: 4px;
                opacity: 0;
                animation: slideInLog 0.3s forwards;
            }
            @keyframes slideInLog {
                from { opacity: 0; transform: translateX(20px); }
                to { opacity: 1; transform: translateX(0); }
            }
            .sim173-log-time { color: #64748b; margin-left: 8px; font-size: 0.75rem; }
            .sim173-log.allow { border-right: 3px solid #10b981; background: rgba(16, 185, 129, 0.1); color: #a7f3d0; }
            .sim173-log.block { border-right: 3px solid #ef4444; background: rgba(239, 68, 68, 0.1); color: #fecaca; }
            .sim173-log.warn { border-right: 3px solid #f59e0b; background: rgba(245, 158, 11, 0.1); color: #fde68a; }
            .sim173-log.info { color: #94a3b8; }
            
            .sim173-btn-run {
                background: #3b82f6;
                color: white;
                border: none;
                padding: 12px;
                border-radius: 6px;
                font-weight: bold;
                font-size: 1rem;
                cursor: pointer;
                transition: background 0.2s;
                margin-top: 15px;
                width: 100%;
            }
            .sim173-btn-run:hover { background: #2563eb; }
            .sim173-btn-run:disabled { background: #475569; cursor: not-allowed; }
            
            /* Liability Score Widget */
            .sim173-score {
                background: white;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                padding: 15px;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .sim173-score-title { font-weight: bold; font-size: 1.1rem; }
            .sim173-score-val { font-size: 1.5rem; font-weight: 900; }
            .score-good { color: #10b981; }
            .score-bad { color: #ef4444; }
        `;
        document.head.appendChild(style);

        // Data State
        const rules = {
            'social': { state: 'warn', name: 'רשתות חברתיות (Social Media)' },
            'adult': { state: 'block', name: 'תכנים פוגעניים (Adult/Hate)' },
            'p2p': { state: 'block', name: 'הורדות פיראטיות (P2P/Torrents)' },
            'personal_email': { state: 'warn', name: 'מייל אישי (Gmail/Yahoo)' },
            'usb': { state: 'block', name: 'העתקה ל-USB (DLP)' },
        };

        const scenarios = [
            { id: 's1', user: 'emp_a', action: 'ניסיון כניסה לפייסבוק', category: 'social', safeIf: ['warn', 'block'], failMsg: 'העובד ביזבז זמן עבודה יקר, אך אין חבות משפטית.', successMsg: 'גישה נוטרה או נחסמה.' },
            { id: 's2', user: 'emp_b', action: 'הורדת סרט פיראטי', category: 'p2p', safeIf: ['block'], failMsg: 'הארגון חשוף לתביעת זכויות יוצרים!', successMsg: 'ההורדה נחסמה. הארגון מוגן משפטית.' },
            { id: 's3', user: 'emp_c', action: 'גלישה לאתר פוגעני', category: 'adult', safeIf: ['block'], failMsg: 'תביעת הטרדה מינית פוטנציאלית מעובדים שראו את המסך!', successMsg: 'האתר נחסם ברמת ה-Proxy.' },
            { id: 's4', user: 'emp_d', action: 'העתקת מאגר לקוחות', category: 'usb', safeIf: ['block'], failMsg: 'דלף מידע רגיש למתחרים!', successMsg: 'מערכת ה-DLP חסמה העתקה לכונן חיצוני.' },
        ];

        let isRunning = false;

        // Build HTML
        function generateRuleHTML(id, rule) {
            return `
                <div class="sim173-rule">
                    <div class="sim173-rule-name">${rule.name}</div>
                    <div class="sim173-toggles">
                        <button class="sim173-toggle-btn allow ${rule.state === 'allow' ? 'active' : ''}" data-rule="${id}" data-val="allow">אפשר (Allow)</button>
                        <button class="sim173-toggle-btn warn ${rule.state === 'warn' ? 'active' : ''}" data-rule="${id}" data-val="warn">הזהר/נטר (Log)</button>
                        <button class="sim173-toggle-btn block ${rule.state === 'block' ? 'active' : ''}" data-rule="${id}" data-val="block">חסום (Block)</button>
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="sim173-wrapper">
                <div class="sim173-header">
                    <h3>מנוע אכיפת מדיניות (Policy Enforcement)</h3>
                    <p>קבע את הכללים ב-Proxy הארגוני. מטרתך היא לאפשר עבודה תקינה תוך מזעור ה<strong>חבות המשפטית (Liability)</strong> של הארגון.</p>
                </div>
                
                <div class="sim173-layout">
                    <div class="sim173-panel-config">
                        <div class="sim173-panel-title">
                            <span>⚙️ קונפיגורציית Gateway</span>
                        </div>
                        
                        <div class="sim173-rule-group">
                            <div class="sim173-rule-group-title">גלישה באינטרנט (Web Filter)</div>
                            ${generateRuleHTML('social', rules.social)}
                            ${generateRuleHTML('adult', rules.adult)}
                            ${generateRuleHTML('p2p', rules.p2p)}
                        </div>
                        
                        <div class="sim173-rule-group">
                            <div class="sim173-rule-group-title">דלף מידע (DLP)</div>
                            ${generateRuleHTML('personal_email', rules.personal_email)}
                            ${generateRuleHTML('usb', rules.usb)}
                        </div>
                    </div>
                    
                    <div class="sim173-panel-traffic">
                        <div class="sim173-traffic-header">
                            <span>🖥️ מסוף ניטור חסוי (Live Logs)</span>
                        </div>
                        <div class="sim173-console" id="sim173-console">
                            <div class="sim173-log info">המערכת ממתינה לתעבורה... הגדר חוקים ולחץ על התחל.</div>
                        </div>
                        <button class="sim173-btn-run" id="sim173-btn-run">▶️ הפעל סימולציית תעבורה</button>
                    </div>
                </div>
                
                <div class="sim173-score" style="display:none;" id="sim173-score-widget">
                    <div class="sim173-score-title">רמת חשיפה משפטית לארגון:</div>
                    <div class="sim173-score-val" id="sim173-score-val">0%</div>
                </div>
            </div>
        `;

        const consoleEl = document.getElementById('sim173-console');
        const btnRun = document.getElementById('sim173-btn-run');
        const scoreWidget = document.getElementById('sim173-score-widget');
        const scoreVal = document.getElementById('sim173-score-val');

        // Logic
        document.querySelectorAll('.sim173-toggle-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                if (isRunning) return;
                const ruleId = this.getAttribute('data-rule');
                const val = this.getAttribute('data-val');
                
                // Update state
                rules[ruleId].state = val;
                
                // Update UI
                const siblings = this.parentElement.querySelectorAll('.sim173-toggle-btn');
                siblings.forEach(s => s.classList.remove('active'));
                this.classList.add('active');
            });
        });

        function addLog(msg, type) {
            const entry = document.createElement('div');
            entry.className = `sim173-log ${type}`;
            const time = new Date().toISOString().substring(11, 19);
            entry.innerHTML = `<span class="sim173-log-time">[${time}]</span> ${msg}`;
            consoleEl.appendChild(entry);
            consoleEl.scrollTop = consoleEl.scrollHeight;
        }

        btnRun.addEventListener('click', () => {
            isRunning = true;
            btnRun.disabled = true;
            consoleEl.innerHTML = '';
            scoreWidget.style.display = 'none';
            
            addLog('מתחיל ניתוח תעבורת רשת...', 'info');
            
            let i = 0;
            let liabilityViolations = 0;
            
            function processScenario() {
                if (i >= scenarios.length) {
                    // Finish
                    setTimeout(() => {
                        addLog('--- סיום ניתוח ---', 'info');
                        scoreWidget.style.display = 'flex';
                        
                        let exposure = Math.round((liabilityViolations / scenarios.length) * 100);
                        scoreVal.innerText = `${exposure}%`;
                        if (exposure === 0) {
                            scoreVal.className = 'sim173-score-val score-good';
                            scoreVal.innerText += ' - מוגן היטב!';
                        } else {
                            scoreVal.className = 'sim173-score-val score-bad';
                            scoreVal.innerText += ' - סכנה לתביעות!';
                        }
                        
                        isRunning = false;
                        btnRun.disabled = false;
                        btnRun.innerText = '🔄 הרץ סימולציה מחדש';
                    }, 1000);
                    return;
                }
                
                const sc = scenarios[i];
                const ruleState = rules[sc.category].state;
                
                let logType = 'info';
                let actionResult = '';
                
                if (ruleState === 'block') {
                    logType = 'block';
                    actionResult = 'נחסם ע"י חומת האש (BLOCKED)';
                } else if (ruleState === 'warn') {
                    logType = 'warn';
                    actionResult = 'אושר אך תועד בלוג (LOGGED)';
                } else {
                    logType = 'allow';
                    actionResult = 'אושר ועבר (ALLOWED)';
                }
                
                addLog(`[${sc.user}] מבצע: ${sc.action} -> ${actionResult}`, logType);
                
                // Evaluate liability
                setTimeout(() => {
                    if (sc.safeIf.includes(ruleState)) {
                        addLog(`🛡️ ${sc.successMsg}`, 'info');
                    } else {
                        addLog(`⚠️ כשל מדיניות: ${sc.failMsg}`, 'block');
                        liabilityViolations++;
                    }
                    i++;
                    setTimeout(processScenario, 1200);
                }, 600);
            }
            
            setTimeout(processScenario, 1000);
        });

    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
