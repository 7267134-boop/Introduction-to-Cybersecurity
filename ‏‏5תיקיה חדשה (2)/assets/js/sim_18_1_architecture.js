// sim_18_1_architecture.js
// -----------------------------------------------------------------------------
// Interactive Simulation: ITU-T X.816 Audit Architecture (Chapter 18.1)
// The user triggers events and watches them flow through the discriminator,
// recorder, alarm processor, and analyzer.
// Length: ~520 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-18-1');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim181-wrapper {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                border-radius: 16px;
                padding: 20px;
                color: #e2e8f0;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                display: flex;
                flex-direction: column;
                gap: 20px;
                position: relative;
                overflow: hidden;
            }
            
            .sim181-header {
                text-align: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 15px;
            }
            .sim181-header h3 { margin: 0 0 5px 0; color: #38bdf8; font-size: 1.5rem; }
            .sim181-header p { margin: 0; color: #94a3b8; font-size: 0.95rem; }

            /* Main Layout */
            .sim181-content {
                display: flex;
                gap: 20px;
                min-height: 500px;
            }
            @media (max-width: 900px) {
                .sim181-content { flex-direction: column; height: auto; }
            }

            /* Left: Controls */
            .sim181-controls {
                flex: 1;
                background: rgba(0,0,0,0.2);
                border: 1px solid rgba(255,255,255,0.05);
                border-radius: 12px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            .sim181-btn {
                background: #334155;
                color: #f8fafc;
                border: 1px solid #475569;
                padding: 12px 15px;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s;
                text-align: right;
                display: flex;
                flex-direction: column;
            }
            .sim181-btn:hover { background: #475569; transform: translateX(-5px); }
            .sim181-btn strong { font-size: 1rem; color: #60a5fa; }
            .sim181-btn span { font-size: 0.8rem; color: #94a3b8; margin-top: 4px; }
            
            /* Center: Diagram */
            .sim181-diagram {
                flex: 2;
                background: #020617;
                border: 1px solid rgba(255,255,255,0.1);
                border-radius: 12px;
                position: relative;
                padding: 20px;
            }
            
            /* Nodes */
            .sim181-node {
                position: absolute;
                background: #1e293b;
                border: 2px solid #3b82f6;
                border-radius: 10px;
                padding: 10px;
                width: 28%;
                text-align: center;
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                transition: all 0.3s;
                z-index: 10;
            }
            .sim181-node.active {
                background: #3b82f6;
                color: white;
                box-shadow: 0 0 20px rgba(59,130,246,0.6);
                transform: scale(1.05);
            }
            .sim181-node.alarm {
                border-color: #ef4444;
                background: rgba(239, 68, 68, 0.2);
            }
            .sim181-node.alarm.active {
                background: #ef4444;
                box-shadow: 0 0 20px rgba(239, 68, 68, 0.6);
            }
            .sim181-node-title { font-weight: bold; font-size: 0.85rem; margin-bottom: 5px; }
            .sim181-node-desc { font-size: 0.7rem; color: #cbd5e1; line-height: 1.2; }
            .active .sim181-node-desc { color: #f1f5f9; }

            /* Responsive Positioning nodes */
            #node-source { top: 20px; left: 2%; border-color: #64748b; }
            #node-discriminator { top: 120px; left: 35%; }
            #node-recorder { top: 240px; left: 35%; }
            #node-trail { top: 380px; left: 35%; border-color: #10b981; border-radius: 50%; height: 80px; display:flex; flex-direction:column; justify-content:center; }
            #node-alarm { top: 180px; right: 2%; }
            #node-analyzer { top: 300px; right: 2%; border-color: #8b5cf6; }

            /* Paths */
            .sim181-path {
                position: absolute;
                background: rgba(255,255,255,0.1);
                z-index: 1;
                transform-origin: left center;
            }
            /* Packet Animation */
            .sim181-packet {
                position: absolute;
                width: 12px;
                height: 12px;
                background: #38bdf8;
                border-radius: 50%;
                box-shadow: 0 0 10px #38bdf8;
                z-index: 20;
                display: none;
                transition: top 0.5s linear, left 0.5s linear;
            }

            /* Right: Log Output */
            .sim181-log {
                flex: 1;
                background: #000;
                border: 1px solid #334155;
                border-radius: 12px;
                padding: 15px;
                font-family: 'Consolas', monospace;
                font-size: 0.8rem;
                color: #a3e635;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
            }
            .sim181-log-title {
                color: #94a3b8;
                border-bottom: 1px solid #334155;
                padding-bottom: 5px;
                margin-bottom: 10px;
                text-align: left;
            }
            .sim181-log-entry { margin-bottom: 8px; border-left: 2px solid #4ade80; padding-left: 8px; }
            .sim181-log-entry.error { border-left-color: #ef4444; color: #fca5a5; }
            .sim181-log-entry.warn { border-left-color: #f59e0b; color: #fcd34d; }
            
            /* Status overlay */
            .sim181-status {
                position: absolute;
                top: 20px;
                right: 20px;
                background: rgba(15,23,42,0.9);
                border: 1px solid #3b82f6;
                padding: 15px;
                border-radius: 8px;
                z-index: 30;
                display: none;
                max-width: 250px;
                text-align: right;
            }
            .sim181-status h4 { margin: 0 0 5px 0; color: #3b82f6; }
            .sim181-status p { margin: 0; font-size: 0.85rem; color: #cbd5e1; }
        `;
        document.head.appendChild(style);

        container.innerHTML = `
            <div class="sim181-wrapper">
                <div class="sim181-header">
                    <h3>מודל ביקורת האבטחה (ITU-T X.816)</h3>
                    <p>בחר אירוע ממערכת ההפעלה וצפה בשרשרת הטיפול שלו בארכיטקטורת הביקורת.</p>
                </div>
                
                <div class="sim181-content">
                    <div class="sim181-controls" dir="rtl">
                        <div style="color: #94a3b8; font-size: 0.9rem; margin-bottom: 10px;">מחולל אירועים (Event Source):</div>
                        
                        <button class="sim181-btn" id="btn-normal">
                            <strong>התחברות שגרתית</strong>
                            <span>משתמש 'admin' מתחבר בשעה 09:00 מכתובת ה-IP הקבועה שלו.</span>
                        </button>
                        
                        <button class="sim181-btn" id="btn-brute">
                            <strong>10 שגיאות סיסמה ברצף</strong>
                            <span>משתמש אלמוני מנסה לנחש את סיסמת ה-root. זהו 'אירוע אזעקה' מוגדר מראש.</span>
                        </button>
                        
                        <button class="sim181-btn" id="btn-stealth">
                            <strong>העלאת הרשאות חשאית</strong>
                            <span>משתמש 'guest' מצליח לקבל הרשאות root. האם מנתח הביקורת יעלה על זה?</span>
                        </button>
                        
                        <button class="sim181-btn" id="btn-noise">
                            <strong>לחיצת עכבר</strong>
                            <span>אירוע מערכת רגיל (GUI). האם המפלה בכלל יעביר אותו הלאה?</span>
                        </button>
                    </div>
                    
                    <div class="sim181-diagram" id="diagram-area">
                        <!-- Connecting Lines (Drawn via JS or static CSS) -->
                        
                        <!-- Nodes -->
                        <div class="sim181-node" id="node-source">
                            <div class="sim181-node-title">מקור האירוע</div>
                            <div class="sim181-node-desc">מערכת הפעלה</div>
                        </div>
                        
                        <div class="sim181-node" id="node-discriminator">
                            <div class="sim181-node-title">מפלה אירועים</div>
                            <div class="sim181-node-desc">מסנן מה רלוונטי</div>
                        </div>
                        
                        <div class="sim181-node" id="node-recorder">
                            <div class="sim181-node-title">מקליט ביקורת</div>
                            <div class="sim181-node-desc">מעצב את הלוג</div>
                        </div>
                        
                        <div class="sim181-node" id="node-trail">
                            <div class="sim181-node-title">נתיב ביקורת</div>
                            <div class="sim181-node-desc">DB (אחסון)</div>
                        </div>
                        
                        <div class="sim181-node alarm" id="node-alarm">
                            <div class="sim181-node-title">מעבד אזעקות</div>
                            <div class="sim181-node-desc">תגובה מיידית</div>
                        </div>
                        
                        <div class="sim181-node" id="node-analyzer">
                            <div class="sim181-node-title">מנתח ביקורת</div>
                            <div class="sim181-node-desc">מחפש אנומליות ב-DB</div>
                        </div>
                        
                        <div class="sim181-packet" id="packet"></div>
                        
                        <div class="sim181-status" id="status-overlay" dir="rtl">
                            <h4 id="status-title">סטטוס</h4>
                            <p id="status-desc">תיאור...</p>
                        </div>
                    </div>
                    
                    <div class="sim181-log" dir="ltr" id="log-panel">
                        <div class="sim181-log-title">/var/log/audit.log</div>
                        <!-- Logs here -->
                    </div>
                </div>
            </div>
        `;

        // Engine
        let isAnimating = false;
        const packet = document.getElementById('packet');
        const logPanel = document.getElementById('log-panel');
        const statusOverlay = document.getElementById('status-overlay');
        
        function logMsg(msg, type = 'info') {
            const time = new Date().toISOString().substring(11, 19);
            const div = document.createElement('div');
            div.className = `sim181-log-entry ${type}`;
            div.innerText = `[${time}] ${msg}`;
            logPanel.appendChild(div);
            logPanel.scrollTop = logPanel.scrollHeight;
        }
        
        function clearNodes() {
            document.querySelectorAll('.sim181-node').forEach(n => n.classList.remove('active'));
            statusOverlay.style.display = 'none';
        }
        
        function showStatus(title, desc, color) {
            statusOverlay.style.display = 'block';
            statusOverlay.style.borderColor = color;
            document.getElementById('status-title').innerText = title;
            document.getElementById('status-title').style.color = color;
            document.getElementById('status-desc').innerText = desc;
        }

        // Helper to get center of a node relative to diagram
        function getCenter(nodeId) {
            const diagram = document.getElementById('diagram-area').getBoundingClientRect();
            const node = document.getElementById(nodeId).getBoundingClientRect();
            return {
                x: node.left - diagram.left + node.width / 2,
                y: node.top - diagram.top + node.height / 2
            };
        }

        // Move packet
        function movePacket(fromId, toId, duration, color) {
            return new Promise(resolve => {
                const from = getCenter(fromId);
                const to = getCenter(toId);
                
                packet.style.display = 'block';
                packet.style.background = color;
                packet.style.boxShadow = `0 0 10px ${color}`;
                packet.style.transition = 'none';
                
                packet.style.left = (from.x - 6) + 'px';
                packet.style.top = (from.y - 6) + 'px';
                
                // Force reflow
                packet.offsetHeight;
                
                packet.style.transition = `top ${duration}ms linear, left ${duration}ms linear`;
                packet.style.left = (to.x - 6) + 'px';
                packet.style.top = (to.y - 6) + 'px';
                
                setTimeout(() => {
                    packet.style.display = 'none';
                    resolve();
                }, duration);
            });
        }
        
        function activateNode(nodeId, duration = 1000) {
            return new Promise(resolve => {
                const node = document.getElementById(nodeId);
                node.classList.add('active');
                setTimeout(() => {
                    node.classList.remove('active');
                    resolve();
                }, duration);
            });
        }

        const wait = ms => new Promise(res => setTimeout(res, ms));

        // Scenarios
        async function runNormal() {
            logMsg("Event triggered: User 'admin' logged in.", "info");
            await movePacket('node-source', 'node-discriminator', 500, '#38bdf8');
            
            showStatus("מפלה האירועים", "אירוע התחברות הוא רלוונטי לאבטחה. מועבר למקליט.", "#3b82f6");
            document.getElementById('node-discriminator').classList.add('active');
            await wait(1000);
            
            await movePacket('node-discriminator', 'node-recorder', 500, '#38bdf8');
            document.getElementById('node-discriminator').classList.remove('active');
            
            document.getElementById('node-recorder').classList.add('active');
            showStatus("מקליט ביקורת", "מפרמט את האירוע לרשומת לוג מסודרת (JSON) ושומר ב-DB.", "#10b981");
            logMsg("{ type: 'LOGIN', user: 'admin', ip: '192.168.1.100', status: 'SUCCESS' }", "info");
            await wait(1000);
            
            await movePacket('node-recorder', 'node-trail', 500, '#10b981');
            document.getElementById('node-recorder').classList.remove('active');
            document.getElementById('node-trail').classList.add('active');
            
            await wait(800);
            document.getElementById('node-trail').classList.remove('active');
            showStatus("הושלם", "האירוע נשמר בשלמותו בנתיב הביקורת (DB).", "#94a3b8");
        }
        
        async function runBrute() {
            logMsg("Event triggered: 10 Failed Logins detected.", "warn");
            await movePacket('node-source', 'node-discriminator', 500, '#f59e0b');
            
            showStatus("מפלה האירועים", "מזהה שזהו אירוע חמור המוגדר כ'אירוע אזעקה' (Alarm Event).", "#f59e0b");
            document.getElementById('node-discriminator').classList.add('active');
            await wait(1000);
            
            // Splits to both Recorder and Alarm
            showStatus("פיצול", "המידע נשלח במקביל לשמירה (Recorder) ולתגובה מיידית (Alarm).", "#ef4444");
            
            const p1 = movePacket('node-discriminator', 'node-recorder', 500, '#38bdf8');
            
            // Fake second packet for visual split
            const fakePkt = document.createElement('div');
            fakePkt.className = 'sim181-packet';
            document.getElementById('diagram-area').appendChild(fakePkt);
            
            const from = getCenter('node-discriminator');
            const to = getCenter('node-alarm');
            fakePkt.style.display = 'block';
            fakePkt.style.background = '#ef4444';
            fakePkt.style.left = (from.x - 6) + 'px';
            fakePkt.style.top = (from.y - 6) + 'px';
            fakePkt.style.transition = `top 500ms linear, left 500ms linear`;
            
            setTimeout(() => {
                fakePkt.style.left = (to.x - 6) + 'px';
                fakePkt.style.top = (to.y - 6) + 'px';
            }, 10);
            
            await Promise.all([p1, wait(510)]);
            document.getElementById('node-discriminator').classList.remove('active');
            fakePkt.remove();
            
            document.getElementById('node-recorder').classList.add('active');
            document.getElementById('node-alarm').classList.add('active');
            
            logMsg("ALARM TRIGGERED: IP Blocked for 15 minutes.", "error");
            logMsg("{ type: 'FAILED_LOGIN', count: 10, ip: 'unknown', action: 'BLOCK' }", "warn");
            
            await wait(1200);
            
            await movePacket('node-recorder', 'node-trail', 500, '#10b981');
            document.getElementById('node-recorder').classList.remove('active');
            document.getElementById('node-alarm').classList.remove('active');
            document.getElementById('node-trail').classList.add('active');
            
            await wait(800);
            document.getElementById('node-trail').classList.remove('active');
            showStatus("הושלם", "האזעקה טופלה, והאירוע תועד למטרות חקירה עתידית.", "#94a3b8");
        }
        
        async function runStealth() {
            logMsg("Event triggered: 'guest' executes /bin/bash as root.", "info");
            await movePacket('node-source', 'node-discriminator', 500, '#8b5cf6');
            
            showStatus("מפלה האירועים", "האירוע אינו מוגדר כאזעקה מיידית, מועבר לשמירה שגרתית.", "#3b82f6");
            document.getElementById('node-discriminator').classList.add('active');
            await wait(800);
            
            await movePacket('node-discriminator', 'node-recorder', 500, '#38bdf8');
            document.getElementById('node-discriminator').classList.remove('active');
            
            document.getElementById('node-recorder').classList.add('active');
            logMsg("{ type: 'EXEC', user: 'guest', cmd: '/bin/bash', euid: 0 }", "info");
            await wait(800);
            
            await movePacket('node-recorder', 'node-trail', 500, '#10b981');
            document.getElementById('node-recorder').classList.remove('active');
            document.getElementById('node-trail').classList.add('active');
            await wait(800);
            document.getElementById('node-trail').classList.remove('active');
            
            showStatus("מנתח ביקורת (Analyzer)", "המנתח סורק את ה-DB ברקע ומזהה ש-guest הפך ל-root! זוהי אנומליה חמורה.", "#8b5cf6");
            await movePacket('node-trail', 'node-analyzer', 600, '#8b5cf6');
            
            document.getElementById('node-analyzer').classList.add('active');
            logMsg("ANALYZER ALERT: Privilege Escalation Anomaly Detected!", "error");
            await wait(1200);
            
            showStatus("מנתח -> אזעקה", "המנתח מייצר אירוע אזעקה חדש בעקבות הגילוי.", "#ef4444");
            await movePacket('node-analyzer', 'node-alarm', 500, '#ef4444');
            document.getElementById('node-analyzer').classList.remove('active');
            document.getElementById('node-alarm').classList.add('active');
            
            logMsg("ALARM TRIGGERED: Revoking 'guest' access immediately.", "error");
            await wait(1000);
            
            // Loop back to recorder
            await movePacket('node-alarm', 'node-recorder', 500, '#f59e0b');
            document.getElementById('node-alarm').classList.remove('active');
            
            showStatus("תיעוד התגובה", "פעולת האזעקה עצמה מתועדת בנתיב הביקורת.", "#10b981");
            document.getElementById('node-recorder').classList.add('active');
            logMsg("{ type: 'ALARM_ACTION', action: 'REVOKE_USER', target: 'guest' }", "info");
            await wait(1000);
            
            await movePacket('node-recorder', 'node-trail', 500, '#10b981');
            document.getElementById('node-recorder').classList.remove('active');
            document.getElementById('node-trail').classList.add('active');
            
            await wait(800);
            document.getElementById('node-trail').classList.remove('active');
            showStatus("הושלם", "האנומליה זוהתה ותועדה בהצלחה.", "#94a3b8");
        }
        
        async function runNoise() {
            logMsg("Event triggered: MOUSE_CLICK at x:150, y:200", "info");
            await movePacket('node-source', 'node-discriminator', 500, '#64748b');
            
            showStatus("מפלה האירועים", "אירוע זה אינו רלוונטי לאבטחת המידע. הוא מושלך (Dropped) כדי לחסוך מקום בשרת.", "#64748b");
            document.getElementById('node-discriminator').classList.add('active');
            
            logMsg("Discriminator: Event dropped (not security relevant).", "warn");
            await wait(1500);
            document.getElementById('node-discriminator').classList.remove('active');
            
            showStatus("הושלם", "האירוע סונן.", "#94a3b8");
        }

        async function handleBtnClick(scenarioFn) {
            if (isAnimating) return;
            isAnimating = true;
            clearNodes();
            logPanel.innerHTML = '<div class="sim181-log-title">/var/log/audit.log</div>';
            
            await scenarioFn();
            
            setTimeout(() => {
                isAnimating = false;
                statusOverlay.style.display = 'none';
            }, 2000);
        }

        document.getElementById('btn-normal').addEventListener('click', () => handleBtnClick(runNormal));
        document.getElementById('btn-brute').addEventListener('click', () => handleBtnClick(runBrute));
        document.getElementById('btn-stealth').addEventListener('click', () => handleBtnClick(runStealth));
        document.getElementById('btn-noise').addEventListener('click', () => handleBtnClick(runNoise));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
