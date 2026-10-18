// sim_18_3_logging.js
// -----------------------------------------------------------------------------
// Interactive Simulation: Logging Implementation (Chapter 18.3)
// Demonstrates Syslog, Windows Event Log, and Interposable Libraries.
// Length: ~520 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-18-3');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim183-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: #0f172a;
                border-radius: 16px;
                padding: 20px;
                color: #e2e8f0;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                display: flex;
                flex-direction: column;
                gap: 20px;
            }
            
            .sim183-header {
                text-align: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 15px;
            }
            .sim183-header h3 { margin: 0 0 5px 0; color: #10b981; font-size: 1.5rem; }
            .sim183-header p { margin: 0; color: #94a3b8; font-size: 0.95rem; }

            .sim183-layout {
                display: flex;
                gap: 20px;
                min-height: 400px;
            }
            @media (max-width: 900px) {
                .sim183-layout { flex-direction: column; }
            }

            /* Left: App Source */
            .sim183-source {
                flex: 1;
                background: #1e293b;
                border: 1px solid #334155;
                border-radius: 12px;
                padding: 15px;
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            .sim183-title { font-weight: bold; color: #38bdf8; margin-bottom: 10px; border-bottom: 1px solid #334155; padding-bottom: 5px; }
            
            .sim183-app-btn {
                background: rgba(0,0,0,0.3);
                border: 1px solid #475569;
                color: #cbd5e1;
                padding: 12px;
                border-radius: 8px;
                cursor: pointer;
                text-align: right;
                transition: all 0.2s;
            }
            .sim183-app-btn.active {
                background: #3b82f6;
                color: white;
                border-color: #60a5fa;
                box-shadow: 0 0 15px rgba(59,130,246,0.4);
            }
            
            .sim183-raw-action {
                margin-top: auto;
                background: #020617;
                padding: 10px;
                border-radius: 8px;
                font-family: monospace;
                font-size: 0.8rem;
                color: #a3e635;
                min-height: 40px;
            }

            /* Middle: Logging Mechanism */
            .sim183-mechanism {
                flex: 1;
                background: #1e293b;
                border: 1px solid #334155;
                border-radius: 12px;
                padding: 15px;
                display: flex;
                flex-direction: column;
                gap: 15px;
                position: relative;
            }
            
            .sim183-mech-btn {
                background: rgba(0,0,0,0.3);
                border: 1px solid #475569;
                color: #cbd5e1;
                padding: 12px;
                border-radius: 8px;
                cursor: pointer;
                text-align: right;
                transition: all 0.2s;
            }
            .sim183-mech-btn.active {
                background: #10b981;
                color: white;
                border-color: #34d399;
                box-shadow: 0 0 15px rgba(16,185,129,0.4);
            }
            
            /* The Interposer visual */
            .sim183-interposer {
                display: none;
                margin-top: auto;
                background: rgba(245,158,11,0.2);
                border: 1px dashed #f59e0b;
                padding: 10px;
                border-radius: 8px;
                text-align: center;
                font-size: 0.8rem;
                color: #fcd34d;
                animation: pulseBorder 2s infinite;
            }
            @keyframes pulseBorder {
                0% { border-color: rgba(245,158,11,0.3); }
                50% { border-color: rgba(245,158,11,1); }
                100% { border-color: rgba(245,158,11,0.3); }
            }

            /* Right: Output Log */
            .sim183-output {
                flex: 1.5;
                background: #000;
                border: 1px solid #334155;
                border-radius: 12px;
                padding: 15px;
                display: flex;
                flex-direction: column;
            }
            
            .sim183-code-block {
                flex: 1;
                font-family: 'Consolas', monospace;
                font-size: 0.8rem;
                overflow-y: auto;
                white-space: pre-wrap;
                padding: 10px;
                border-radius: 6px;
                background: #020617;
            }
            
            /* Formatting */
            .syslog-fmt { color: #f472b6; }
            .win-xml { color: #60a5fa; }
            .json-fmt { color: #fbbf24; }
            
            /* Action Button */
            .sim183-btn-trigger {
                width: 100%;
                padding: 15px;
                background: #3b82f6;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 1.1rem;
                font-weight: bold;
                cursor: pointer;
                transition: background 0.2s;
                margin-top: 15px;
            }
            .sim183-btn-trigger:hover { background: #2563eb; }
            .sim183-btn-trigger:disabled { background: #475569; color: #94a3b8; cursor: not-allowed; }
            
            /* Toast */
            .sim183-toast {
                position: absolute;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #ef4444;
                color: white;
                padding: 10px 20px;
                border-radius: 20px;
                font-weight: bold;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.3s;
                z-index: 50;
            }
        `;
        document.head.appendChild(style);

        container.innerHTML = `
            <div class="sim183-wrapper">
                <div class="sim183-header">
                    <h3>יישום מנגנוני הרישום</h3>
                    <p>בחרו אפליקציה, בחרו מנגנון רישום, וראו כיצד פעולת מערכת גולמית מתורגמת ללוג תקני.</p>
                </div>
                
                <div class="sim183-layout" dir="rtl">
                    <!-- Apps -->
                    <div class="sim183-source">
                        <div class="sim183-title">1. אפליקציה מקורית</div>
                        <div class="sim183-app-btn active" data-app="web">
                            <strong>שרת Web מודרני (Apache)</strong>
                            <div style="font-size: 0.75rem; color: #94a3b8;">אפליקציה שכותבת לוגים בעצמה.</div>
                        </div>
                        <div class="sim183-app-btn" data-app="legacy">
                            <strong>תוכנת הנה"ח ישנה (Legacy)</strong>
                            <div style="font-size: 0.75rem; color: #94a3b8;">לא נכתבה עם תמיכה בלוגים, קוראת ישירות למערכת ההפעלה (libc).</div>
                        </div>
                        
                        <div class="sim183-title" style="margin-top: 20px; border: none;">קריאת מערכת גולמית (Syscall):</div>
                        <div class="sim183-raw-action" id="sim183-raw-output">...</div>
                    </div>
                    
                    <!-- Mechanism -->
                    <div class="sim183-mechanism">
                        <div class="sim183-title">2. מנגנון איסוף</div>
                        <div class="sim183-mech-btn active" data-mech="syslog">
                            <strong>Syslog (Linux)</strong>
                            <div style="font-size: 0.75rem; color: #94a3b8;">פורמט טקסטואלי עם Facility ו-Severity.</div>
                        </div>
                        <div class="sim183-mech-btn" data-mech="winevent">
                            <strong>Windows Event Log</strong>
                            <div style="font-size: 0.75rem; color: #94a3b8;">פורמט XML מובנה עם מזהי אירוע.</div>
                        </div>
                        <div class="sim183-mech-btn" data-mech="interposer">
                            <strong>ספריית תיווך (Interposable)</strong>
                            <div style="font-size: 0.75rem; color: #94a3b8;">מתלבש על קריאות המערכת בתוכנות שלא יודעות לדווח.</div>
                        </div>
                        
                        <div class="sim183-interposer" id="sim183-interposer">
                            🔄 ספריית התיווך (libaudit_hook.so) פעילה.<br>
                            תופסת פונקציות פתוחות כמו open() ו-write().
                        </div>
                    </div>
                    
                    <!-- Output -->
                    <div class="sim183-output" dir="ltr">
                        <div class="sim183-title" style="text-align: right;" dir="rtl">3. תוצר סופי ביומן:</div>
                        <div class="sim183-code-block" id="sim183-final-log">
                            // The generated log will appear here
                        </div>
                    </div>
                </div>
                
                <button class="sim183-btn-trigger" id="sim183-btn-run">הרץ פעולה (Trigger Event)</button>
                <div class="sim183-toast" id="sim183-toast"></div>
            </div>
        `;

        // Logic
        let currentApp = 'web';
        let currentMech = 'syslog';
        
        const rawOutput = document.getElementById('sim183-raw-output');
        const finalLog = document.getElementById('sim183-final-log');
        const btnRun = document.getElementById('sim183-btn-run');
        const interposerBox = document.getElementById('sim183-interposer');
        const toast = document.getElementById('sim183-toast');
        
        // App Selection
        document.querySelectorAll('.sim183-app-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.sim183-app-btn').forEach(b => b.classList.remove('active'));
                const el = e.currentTarget;
                el.classList.add('active');
                currentApp = el.getAttribute('data-app');
                clearSim();
            });
        });
        
        // Mech Selection
        document.querySelectorAll('.sim183-mech-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.sim183-mech-btn').forEach(b => b.classList.remove('active'));
                const el = e.currentTarget;
                el.classList.add('active');
                currentMech = el.getAttribute('data-mech');
                
                interposerBox.style.display = currentMech === 'interposer' ? 'block' : 'none';
                clearSim();
            });
        });
        
        function clearSim() {
            rawOutput.innerHTML = '...';
            finalLog.innerHTML = '// The generated log will appear here';
        }
        
        function showToast(msg) {
            toast.innerText = msg;
            toast.style.opacity = '1';
            setTimeout(() => { toast.style.opacity = '0'; }, 3000);
        }

        btnRun.addEventListener('click', () => {
            // Validation
            if (currentApp === 'legacy' && currentMech !== 'interposer') {
                showToast('תוכנת Legacy לא יודעת לדבר עם Syslog/Windows! חובה להשתמש בספריית תיווך.');
                return;
            }
            if (currentApp === 'web' && currentMech === 'interposer') {
                showToast('שרת Web כבר כולל מערכת לוגים מובנית, אין צורך בספריית תיווך.');
                return;
            }

            const now = new Date();
            const timeStr = now.toISOString().substring(11, 19);
            const dateStr = now.toISOString();
            
            // 1. Raw action
            if(currentApp === 'web') {
                rawOutput.innerText = `sys_write(fd=3, "GET /admin HTTP/1.1", 19) = 19;`;
            } else {
                rawOutput.innerText = `open("/var/finance/salaries.db", O_RDWR) = 4;`;
            }
            
            // 2. Generate Format
            setTimeout(() => {
                let logHtml = '';
                
                if (currentMech === 'syslog') {
                    // Syslog Format (PRI: <14> = Facility 1(user) * 8 + Severity 6(info))
                    logHtml = `<span class="syslog-fmt"><14>${now.toDateString().substring(4, 10)} ${timeStr} srv01 apache2[1423]: [client 192.168.1.5] GET /admin HTTP/1.1 403 Forbidden</span>`;
                } 
                else if (currentMech === 'winevent') {
                    // Windows XML Format
                    const xml = `
<span class="win-xml">&lt;Event xmlns="http://schemas.microsoft.com/win/2004/08/events/event"&gt;
  &lt;System&gt;
    &lt;Provider Name="Apache Web Server"/&gt;
    &lt;EventID&gt;4624&lt;/EventID&gt;
    &lt;Level&gt;4&lt;/Level&gt;
    &lt;TimeCreated SystemTime="${dateStr}"/&gt;
    &lt;Channel&gt;Security&lt;/Channel&gt;
  &lt;/System&gt;
  &lt;EventData&gt;
    &lt;Data Name="Request"&gt;GET /admin&lt;/Data&gt;
    &lt;Data Name="IpAddress"&gt;192.168.1.5&lt;/Data&gt;
  &lt;/EventData&gt;
&lt;/Event&gt;</span>`.trim();
                    logHtml = xml;
                }
                else if (currentMech === 'interposer') {
                    // JSON format injected by wrapper
                    const json = `
<span class="json-fmt">{
  "timestamp": "${dateStr}",
  "interposer_version": "1.4.2",
  "app": "legacy_finance.exe",
  "pid": 5892,
  "euid": 1000,
  "intercepted_call": "open()",
  "target_resource": "/var/finance/salaries.db",
  "flags": "O_RDWR",
  "security_result": "ALLOWED"
}</span>`.trim();
                    logHtml = json;
                    
                    // Flash interposer box to show it worked
                    interposerBox.style.background = 'rgba(16,185,129,0.3)';
                    interposerBox.style.borderColor = '#10b981';
                    setTimeout(() => {
                        interposerBox.style.background = 'rgba(245,158,11,0.2)';
                        interposerBox.style.borderColor = '#f59e0b';
                    }, 500);
                }
                
                finalLog.innerHTML = logHtml;
            }, 600);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
