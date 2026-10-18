// sim_18_5_siem.js
// -----------------------------------------------------------------------------
// Interactive Simulation: SIEM (Chapter 18.5)
// Demonstrates Normalization and Correlation in a SIEM architecture.
// Length: ~550 lines.
// -----------------------------------------------------------------------------

(function() {
    function init() {
        const container = document.getElementById('sim-container-18-5');
        if (!container) return;

        const style = document.createElement('style');
        style.innerHTML = `
            .sim185-wrapper {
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
            
            .sim185-header {
                text-align: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 15px;
            }
            .sim185-header h3 { margin: 0 0 5px 0; color: #d946ef; font-size: 1.5rem; }
            .sim185-header p { margin: 0; color: #94a3b8; font-size: 0.95rem; }

            .sim185-content {
                display: flex;
                flex-direction: column;
                gap: 20px;
            }

            /* Top: Sources */
            .sim185-sources-container {
                display: flex;
                justify-content: space-around;
                gap: 15px;
            }
            
            .sim185-source {
                flex: 1;
                background: #1e293b;
                border: 1px solid #334155;
                border-radius: 12px;
                padding: 15px;
                text-align: center;
                position: relative;
            }
            .sim185-source-icon { font-size: 2.5rem; margin-bottom: 10px; }
            .sim185-source-title { font-weight: bold; color: #f8fafc; margin-bottom: 5px; }
            .sim185-source-format { font-size: 0.75rem; color: #94a3b8; background: rgba(0,0,0,0.3); padding: 4px; border-radius: 4px; }
            
            /* Middle: Central SIEM Engine */
            .sim185-siem-engine {
                background: #1e1b4b; /* Deep purple */
                border: 2px solid #8b5cf6;
                border-radius: 16px;
                padding: 20px;
                position: relative;
                display: flex;
                flex-direction: column;
                align-items: center;
                box-shadow: 0 0 30px rgba(139, 92, 246, 0.2);
            }
            
            .sim185-siem-title {
                font-size: 1.2rem;
                font-weight: bold;
                color: #c084fc;
                margin-bottom: 15px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            /* Animations / Connections */
            .sim185-flow-area {
                height: 80px;
                width: 100%;
                position: relative;
            }
            .sim185-packet {
                position: absolute;
                background: #fff;
                padding: 5px 10px;
                border-radius: 4px;
                font-size: 0.7rem;
                font-family: monospace;
                box-shadow: 0 0 10px rgba(255,255,255,0.5);
                white-space: nowrap;
                opacity: 0;
                z-index: 10;
            }
            /* Colors by source */
            .sim185-packet.fw { border: 1px solid #ef4444; color: #ef4444; }
            .sim185-packet.win { border: 1px solid #3b82f6; color: #3b82f6; }
            .sim185-packet.web { border: 1px solid #10b981; color: #10b981; }

            /* Bottom: Normalized Table */
            .sim185-table-container {
                width: 100%;
                background: #020617;
                border: 1px solid #334155;
                border-radius: 8px;
                overflow: hidden;
            }
            .sim185-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 0.8rem;
                text-align: left;
            }
            .sim185-table th {
                background: #1e293b;
                color: #94a3b8;
                padding: 10px;
                border-bottom: 1px solid #334155;
            }
            .sim185-table td {
                padding: 8px 10px;
                border-bottom: 1px solid #1e293b;
                color: #e2e8f0;
                font-family: 'Consolas', monospace;
            }
            .sim185-table tr.highlight {
                background: rgba(139, 92, 246, 0.2);
                animation: highlightRow 1.5s ease;
            }
            @keyframes highlightRow {
                0% { background: rgba(139, 92, 246, 0.6); }
                100% { background: rgba(139, 92, 246, 0.2); }
            }
            
            /* Correlation Alert */
            .sim185-correlation-box {
                margin-top: 15px;
                background: rgba(239, 68, 68, 0.1);
                border: 1px solid #ef4444;
                border-radius: 8px;
                padding: 15px;
                width: 100%;
                display: none;
                flex-direction: column;
                align-items: center;
                animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            }
            @keyframes popIn {
                0% { transform: scale(0.8); opacity: 0; }
                100% { transform: scale(1); opacity: 1; }
            }
            .sim185-correlation-box h4 { margin: 0 0 10px 0; color: #ef4444; font-size: 1.2rem; }
            .sim185-correlation-rule { background: rgba(0,0,0,0.5); padding: 10px; border-radius: 6px; font-family: monospace; color: #fca5a5; width: 100%; text-align: center; }

            .sim185-btn-start {
                background: linear-gradient(135deg, #d946ef, #a855f7);
                color: white;
                border: none;
                padding: 15px;
                border-radius: 8px;
                font-size: 1.1rem;
                font-weight: bold;
                cursor: pointer;
                transition: transform 0.2s, box-shadow 0.2s;
                text-align: center;
                margin-top: 10px;
            }
            .sim185-btn-start:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(168, 85, 247, 0.4);
            }
            .sim185-btn-start:disabled { background: #475569; cursor: not-allowed; transform: none; box-shadow: none; }
        `;
        document.head.appendChild(style);

        container.innerHTML = `
            <div class="sim185-wrapper" dir="rtl">
                <div class="sim185-header">
                    <h3>מערכת SIEM: נרמול וקורלציה</h3>
                    <p>הדמיית התקפה רב-שלבית. צפו כיצד הלוגים השונים מתורגמים לשפה אחידה ומוצלבים יחד להתרעה.</p>
                </div>
                
                <div class="sim185-content">
                    
                    <!-- Sources -->
                    <div class="sim185-sources-container">
                        <div class="sim185-source" id="src-fw">
                            <div class="sim185-source-icon">🧱</div>
                            <div class="sim185-source-title">Firewall</div>
                            <div class="sim185-source-format">Cisco Syslog</div>
                        </div>
                        <div class="sim185-source" id="src-win">
                            <div class="sim185-source-icon">🖥️</div>
                            <div class="sim185-source-title">Windows AD</div>
                            <div class="sim185-source-format">XML EventLog</div>
                        </div>
                        <div class="sim185-source" id="src-web">
                            <div class="sim185-source-icon">🌐</div>
                            <div class="sim185-source-title">Web App</div>
                            <div class="sim185-source-format">JSON API Log</div>
                        </div>
                    </div>

                    <!-- Flow Area -->
                    <div class="sim185-flow-area" id="flow-area" dir="ltr">
                        <!-- Packets animated here -->
                    </div>

                    <!-- SIEM Engine -->
                    <div class="sim185-siem-engine">
                        <div class="sim185-siem-title">
                            <span>🧠 מנוע SIEM מרכזי</span>
                        </div>
                        
                        <div style="width: 100%; text-align: right; color: #cbd5e1; font-size: 0.8rem; margin-bottom: 5px;">
                            <strong>שלב 1: Normalization (נרמול)</strong> - סידור בטבלה אחידה
                        </div>
                        <div class="sim185-table-container" dir="ltr">
                            <table class="sim185-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Source IP</th>
                                        <th>User</th>
                                        <th>Action</th>
                                        <th>Status</th>
                                        <th>Device</th>
                                    </tr>
                                </thead>
                                <tbody id="siem-table-body">
                                    <!-- Rows added dynamically -->
                                </tbody>
                            </table>
                        </div>

                        <div class="sim185-correlation-box" id="correlation-box">
                            <h4>🚨 קורלציה זוהתה! (Correlation Match)</h4>
                            <div class="sim185-correlation-rule">
                                RULE: IF (Port Scan from IP X) AND (Failed Login from IP X) THEN (Brute Force Alert)
                            </div>
                            <p style="margin-top: 10px; color: #cbd5e1; font-size: 0.9rem; text-align: center;">
                                כתובת ה-IP 134.20.1.5 ביצעה סריקת רשת ב-Firewall ושניות לאחר מכן ניסתה לפרוץ ל-Windows. 
                                <br>ה-SIEM חיבר את שני האירועים ממקורות שונים!
                            </p>
                        </div>
                    </div>
                    
                    <button class="sim185-btn-start" id="btn-start">▶ הפעל סימולציית תקיפה</button>
                </div>
            </div>
        `;

        // Logic
        const btnStart = document.getElementById('btn-start');
        const flowArea = document.getElementById('flow-area');
        const tbody = document.getElementById('siem-table-body');
        const corrBox = document.getElementById('correlation-box');
        
        let isRunning = false;

        function wait(ms) {
            return new Promise(res => setTimeout(res, ms));
        }

        function createPacket(sourceId, rawText, typeClass) {
            const pkt = document.createElement('div');
            pkt.className = `sim185-packet ${typeClass}`;
            pkt.innerText = rawText;
            
            // Positioning based on source
            const srcEl = document.getElementById(sourceId);
            const containerRect = flowArea.getBoundingClientRect();
            const srcRect = srcEl.getBoundingClientRect();
            
            // Start position (bottom of source element)
            const startX = srcRect.left - containerRect.left + (srcRect.width / 2) - 50; // roughly center
            const startY = -20; 
            
            pkt.style.left = startX + 'px';
            pkt.style.top = startY + 'px';
            
            flowArea.appendChild(pkt);
            return pkt;
        }

        function animatePacket(pkt) {
            return new Promise(resolve => {
                pkt.style.transition = 'all 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
                
                // Force reflow
                pkt.offsetHeight; 
                
                pkt.style.opacity = '1';
                // Move down to SIEM
                pkt.style.top = '100px'; 
                
                setTimeout(() => {
                    pkt.style.opacity = '0';
                    setTimeout(() => {
                        pkt.remove();
                        resolve();
                    }, 300);
                }, 1500);
            });
        }

        function addTableRow(data) {
            const tr = document.createElement('tr');
            tr.className = 'highlight';
            tr.innerHTML = `
                <td>${data.time}</td>
                <td>${data.ip}</td>
                <td>${data.user}</td>
                <td>${data.action}</td>
                <td style="color: ${data.statusColor}">${data.status}</td>
                <td>${data.device}</td>
            `;
            tbody.prepend(tr);
            if(tbody.children.length > 5) {
                tbody.removeChild(tbody.lastChild);
            }
        }

        async function runSimulation() {
            if(isRunning) return;
            isRunning = true;
            btnStart.disabled = true;
            tbody.innerHTML = '';
            corrBox.style.display = 'none';
            
            // Event 1: Web Login (Normal Noise)
            const pkt1 = createPacket('src-web', '{"evt":"login", "usr":"bob", "ip":"10.0.0.1"}', 'web');
            animatePacket(pkt1).then(() => {
                addTableRow({
                    time: '14:02:10', ip: '10.0.0.1', user: 'bob', action: 'Web Login', status: 'SUCCESS', statusColor: '#10b981', device: 'Web App'
                });
            });
            
            await wait(2000);
            
            // Event 2: Firewall Port Scan (Attacker footprint)
            const pkt2 = createPacket('src-fw', '%SEC-6-IPACCESSLOGP: list IN denied tcp 134.20.1.5 -> 10.0.0.2', 'fw');
            animatePacket(pkt2).then(() => {
                addTableRow({
                    time: '14:02:15', ip: '134.20.1.5', user: '-', action: 'Port Scan', status: 'BLOCKED', statusColor: '#ef4444', device: 'Firewall'
                });
            });
            
            await wait(2500);
            
            // Event 3: Windows Failed Login (Attacker attempts Brute Force)
            const pkt3 = createPacket('src-win', '<Event><EvtID>4625</EvtID><IP>134.20.1.5</IP><User>admin</User></Event>', 'win');
            await animatePacket(pkt3);
            
            addTableRow({
                time: '14:02:16', ip: '134.20.1.5', user: 'admin', action: 'Auth', status: 'FAILED', statusColor: '#ef4444', device: 'Windows AD'
            });
            
            await wait(1000);
            
            // Trigger Correlation
            corrBox.style.display = 'flex';
            
            await wait(3000);
            isRunning = false;
            btnStart.disabled = false;
            btnStart.innerText = "▶ הפעל שוב";
        }

        btnStart.addEventListener('click', runSimulation);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
