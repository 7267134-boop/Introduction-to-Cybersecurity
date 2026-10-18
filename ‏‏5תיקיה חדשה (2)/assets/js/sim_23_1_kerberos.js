(function() {
    window.initKerberosSim = function() {
        const container = document.getElementById('sim_container_23_1_kerberos');
        if (!container) return;
        container.innerHTML = ''; // Clear existing

        // Create main layout
        const uiHtml = `
            <style>
                .kerb-node {
                    position: absolute;
                    border-radius: 16px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.5);
                    transition: all 0.3s ease;
                    z-index: 10;
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255,255,255,0.1);
                }
                .kerb-node.active-node {
                    box-shadow: 0 0 30px rgba(59, 130, 246, 0.8);
                    border-color: rgba(96, 165, 250, 1);
                    transform: scale(1.05);
                }
                .kerb-packet {
                    position: absolute;
                    width: 40px;
                    height: 30px;
                    background: linear-gradient(135deg, #fbbf24, #d97706);
                    border-radius: 6px;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
                    z-index: 20;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    color: white;
                    font-weight: bold;
                    opacity: 0;
                    transform: translate(-50%, -50%);
                }
                .kerb-packet i { font-size: 14px; }
                
                .svg-path {
                    stroke: rgba(255,255,255,0.1);
                    stroke-width: 3;
                    fill: none;
                    stroke-dasharray: 8 8;
                    transition: stroke 0.3s;
                }
                .svg-path.active-path {
                    stroke: rgba(59, 130, 246, 0.8);
                    animation: dash 1s linear infinite;
                }
                @keyframes dash {
                    to { stroke-dashoffset: -16; }
                }
                
                .terminal-log {
                    background: rgba(15, 23, 42, 0.9);
                    border-top: 1px solid rgba(255,255,255,0.1);
                    height: 200px;
                    overflow-y: auto;
                    padding: 1rem;
                    font-family: 'Courier New', monospace;
                    font-size: 13px;
                    color: #a7f3d0;
                }
                
                .info-panel {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    width: 250px;
                    background: rgba(30, 41, 59, 0.8);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    padding: 15px;
                    backdrop-filter: blur(5px);
                    color: white;
                    font-size: 13px;
                    z-index: 5;
                }
                
                .key-badge {
                    display: inline-block;
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-family: monospace;
                    font-size: 11px;
                    margin: 2px;
                }
                
                .btn-control {
                    background: rgba(59, 130, 246, 0.2);
                    border: 1px solid rgba(59, 130, 246, 0.5);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: bold;
                    font-size: 14px;
                }
                .btn-control:hover:not(:disabled) {
                    background: rgba(59, 130, 246, 0.5);
                }
                .btn-control:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
            </style>
            
            <div class="absolute inset-0 bg-slate-900 overflow-hidden">
                <svg id="kerb-svg" class="absolute inset-0 w-full h-full pointer-events-none" style="z-index: 1;">
                    <!-- Paths will be drawn here -->
                </svg>
                
                <!-- Nodes -->
                <div id="node-client" class="kerb-node bg-slate-800" style="width: 120px; height: 120px; top: 50%; left: 10%; transform: translateY(-50%);">
                    <i class="fas fa-laptop text-4xl text-blue-400 mb-2"></i>
                    <span class="font-bold text-white">Alice (Client)</span>
                </div>
                
                <div id="node-as" class="kerb-node bg-slate-800" style="width: 120px; height: 120px; top: 15%; left: 40%; transform: translate(-50%, 0);">
                    <i class="fas fa-server text-4xl text-purple-400 mb-2"></i>
                    <span class="font-bold text-white">AS</span>
                    <span class="text-[10px] text-slate-400">Auth Server</span>
                </div>
                
                <div id="node-tgs" class="kerb-node bg-slate-800" style="width: 120px; height: 120px; top: 85%; left: 40%; transform: translate(-50%, -100%);">
                    <i class="fas fa-ticket-alt text-4xl text-pink-400 mb-2"></i>
                    <span class="font-bold text-white">TGS</span>
                    <span class="text-[10px] text-slate-400">Ticket Server</span>
                </div>
                
                <div id="node-server" class="kerb-node bg-slate-800" style="width: 120px; height: 120px; top: 50%; left: 80%; transform: translateY(-50%);">
                    <i class="fas fa-database text-4xl text-emerald-400 mb-2"></i>
                    <span class="font-bold text-white">File Server</span>
                    <span class="text-[10px] text-slate-400">(V)</span>
                </div>
                
                <!-- Info Panel -->
                <div class="info-panel">
                    <h4 class="font-bold border-b border-slate-600 pb-2 mb-2 text-blue-300">הצפנות מפתחות סודיים</h4>
                    <div class="space-y-2">
                        <div><span class="key-badge bg-purple-900 text-purple-200 border border-purple-500">AS-TGS Key</span><br><span class="text-xs text-slate-400">מוכר רק ל-AS ול-TGS</span></div>
                        <div><span class="key-badge bg-pink-900 text-pink-200 border border-pink-500">TGS-V Key</span><br><span class="text-xs text-slate-400">מוכר רק ל-TGS ולשרת V</span></div>
                        <div id="ui-session1" class="hidden"><span class="key-badge bg-blue-900 text-blue-200 border border-blue-500">Session Key 1</span><br><span class="text-xs text-slate-400">אליס ↔ TGS</span></div>
                        <div id="ui-session2" class="hidden"><span class="key-badge bg-emerald-900 text-emerald-200 border border-emerald-500">Session Key 2</span><br><span class="text-xs text-slate-400">אליס ↔ שרת V</span></div>
                    </div>
                </div>

                <!-- Controls -->
                <div class="absolute top-4 left-4 z-20 flex gap-2">
                    <button id="kerb-btn-prev" class="btn-control"><i class="fas fa-step-forward mr-1"></i> הקודם</button>
                    <button id="kerb-btn-next" class="btn-control">הבא <i class="fas fa-step-backward ml-1"></i></button>
                    <button id="kerb-btn-auto" class="btn-control bg-indigo-600 border-indigo-400"><i class="fas fa-play mr-1"></i> הרצה אוטומטית</button>
                </div>
                
                <div class="absolute top-20 left-4 z-20 bg-slate-800/80 p-3 rounded-xl border border-slate-600 text-white w-64">
                    <h4 id="step-title" class="font-bold text-blue-400 mb-1">שלב 0: המתנה</h4>
                    <p id="step-desc" class="text-sm text-slate-300">לחץ הבא כדי להתחיל את תהליך ההתחברות.</p>
                </div>

                <!-- Terminal Log -->
                <div class="absolute bottom-0 left-0 w-full z-20 flex flex-col">
                    <div class="bg-slate-800 px-4 py-1 text-xs text-slate-400 border-t border-slate-700 flex justify-between">
                        <span>Kerberos Transaction Log</span>
                        <span id="log-time">00:00:00</span>
                    </div>
                    <div id="kerb-log" class="terminal-log" dir="ltr" style="direction:ltr; text-align:left;">
                        > System initialized. Waiting for user login...<br>
                    </div>
                </div>
            </div>
        `;
        
        container.innerHTML = uiHtml;

        // Elements
        const svg = document.getElementById('kerb-svg');
        const nodes = {
            client: document.getElementById('node-client'),
            as: document.getElementById('node-as'),
            tgs: document.getElementById('node-tgs'),
            server: document.getElementById('node-server')
        };
        const log = document.getElementById('kerb-log');
        const stepTitle = document.getElementById('step-title');
        const stepDesc = document.getElementById('step-desc');
        const btnNext = document.getElementById('kerb-btn-next');
        const btnPrev = document.getElementById('kerb-btn-prev');
        const btnAuto = document.getElementById('kerb-btn-auto');

        // Draw Paths
        const paths = {};
        function drawLine(id, n1, n2, curveFactor=0) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.id = `path-${id}`;
            path.setAttribute("class", "svg-path");
            svg.appendChild(path);
            paths[id] = { elem: path, n1: nodes[n1], n2: nodes[n2], curve: curveFactor };
        }
        
        drawLine('c-as', 'client', 'as', -50);
        drawLine('c-tgs', 'client', 'tgs', 50);
        drawLine('c-s', 'client', 'server', 0);
        
        function updatePaths() {
            const containerRect = container.getBoundingClientRect();
            
            for (let k in paths) {
                const p = paths[k];
                const r1 = p.n1.getBoundingClientRect();
                const r2 = p.n2.getBoundingClientRect();
                
                const x1 = r1.left - containerRect.left + r1.width/2;
                const y1 = r1.top - containerRect.top + r1.height/2;
                const x2 = r2.left - containerRect.left + r2.width/2;
                const y2 = r2.top - containerRect.top + r2.height/2;
                
                if (p.curve === 0) {
                    p.elem.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2);
                } else {
                    const cx = (x1 + x2) / 2;
                    const cy = (y1 + y2) / 2 + p.curve;
                    p.elem.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' Q ' + cx + ' ' + cy + ' ' + x2 + ' ' + y2);
                }
            }
        }
        
        window.addEventListener('resize', updatePaths);
        // Delay initial draw to ensure layout is ready
        setTimeout(updatePaths, 100);

        // Animation logic
        function animatePacket(pathId, direction, iconClass, colorClass, duration=1000) {
            return new Promise(resolve => {
                const p = paths[pathId];
                const r1 = p.n1.getBoundingClientRect();
                const r2 = p.n2.getBoundingClientRect();
                const containerRect = container.getBoundingClientRect();
                
                const x1 = r1.left - containerRect.left + r1.width/2;
                const y1 = r1.top - containerRect.top + r1.height/2;
                const x2 = r2.left - containerRect.left + r2.width/2;
                const y2 = r2.top - containerRect.top + r2.height/2;
                
                const startX = direction === 'forward' ? x1 : x2;
                const startY = direction === 'forward' ? y1 : y2;
                const endX = direction === 'forward' ? x2 : x1;
                const endY = direction === 'forward' ? y2 : y1;
                
                const packet = document.createElement('div');
                packet.className = 'kerb-packet ' + colorClass;
                packet.innerHTML = '<i class="' + iconClass + '"></i>';
                packet.style.left = startX + 'px';
                packet.style.top = startY + 'px';
                container.appendChild(packet);
                
                // Trigger reflow
                packet.offsetHeight;
                
                packet.style.transition = 'all ' + duration + 'ms cubic-bezier(0.4, 0, 0.2, 1)';
                packet.style.opacity = '1';
                
                if (p.curve === 0) {
                    packet.style.left = endX + 'px';
                    packet.style.top = endY + 'px';
                } else {
                    // For curved paths, we approximate with transition to target for simplicity in CSS,
                    // To do true curve animation requires requestAnimationFrame or SVG animateMotion.
                    // We'll just use linear CSS for packets for now, but path looks curved.
                    packet.style.left = endX + 'px';
                    packet.style.top = endY + 'px';
                }
                
                p.elem.classList.add('active-path');
                
                setTimeout(() => {
                    packet.style.opacity = '0';
                    setTimeout(() => {
                        packet.remove();
                        p.elem.classList.remove('active-path');
                        resolve();
                    }, 300);
                }, duration);
            });
        }
        
        function appendLog(msg, type='info') {
            const time = new Date().toLocaleTimeString();
            document.getElementById('log-time').innerText = time;
            const color = type === 'error' ? '#fca5a5' : type === 'success' ? '#86efac' : '#93c5fd';
            log.innerHTML += '<div style="color: ' + color + '; margin-top:4px;">[' + time + '] ' + msg + '</div>';
            log.scrollTop = log.scrollHeight;
        }

        // Steps definitions
        let currentStep = 0;
        let isAnimating = false;
        
        const steps = [
            {
                title: "שלב 0: המתנה",
                desc: "המערכת מופעלת. אליס רוצה לגשת לשרת הקבצים אך אינה מאומתת.",
                run: async () => {
                    document.getElementById('ui-session1').classList.add('hidden');
                    document.getElementById('ui-session2').classList.add('hidden');
                    Object.values(nodes).forEach(n => n.classList.remove('active-node'));
                }
            },
            {
                title: "שלב 1: אימות ראשוני מול ה-AS",
                desc: "אליס מקלידה סיסמה. המחשב שולח בקשה גלויה (Cleartext) לשרת ה-AS לקבלת TGT.",
                run: async () => {
                    nodes.client.classList.add('active-node');
                    nodes.as.classList.add('active-node');
                    appendLog("Client: Sending AS_REQ to Authentication Server for user 'Alice'...");
                    await animatePacket('c-as', 'forward', 'fas fa-envelope', '');
                }
            },
            {
                title: "שלב 2: קבלת ה-TGT (צמיד כללי)",
                desc: "ה-AS מייצר TGT וכרטיס שיחה (Session Key). ה-TGT מוצפן במפתח שרק ה-AS וה-TGS מכירים. ההודעה נשלחת חזרה לאליס, מוצפנת בסיסמה שלה.",
                run: async () => {
                    appendLog("AS: Validated user. Generating Ticket-Granting Ticket (TGT).", "success");
                    appendLog("AS: Encrypting TGT with [AS-TGS Secret Key].");
                    appendLog("AS: Sending AS_REP back to Client.");
                    await animatePacket('c-as', 'backward', 'fas fa-ticket-alt', 'bg-purple-600');
                    nodes.as.classList.remove('active-node');
                    document.getElementById('ui-session1').classList.remove('hidden');
                    appendLog("Client: Decrypted AS_REP. Stored TGT and Session Key 1.");
                }
            },
            {
                title: "שלב 3: בקשת Service Ticket מה-TGS",
                desc: "כעת אליס רוצה לגשת לשרת הקבצים. היא שולחת את ה-TGT ל-TGS ומבקשת כרטיס מתאים לשרת המסוים הזה.",
                run: async () => {
                    nodes.tgs.classList.add('active-node');
                    appendLog("Client: Sending TGS_REQ. Target: File Server (V).");
                    appendLog("Client: Attaching TGT and Authenticator (encrypted with Session Key 1).");
                    await animatePacket('c-tgs', 'forward', 'fas fa-envelope-open', '');
                }
            },
            {
                title: "שלב 4: הנפקת ה-Service Ticket",
                desc: "ה-TGS פותח את ה-TGT (כי הוא מזהה את המפתח), מאשר את הבקשה, ומנפיק כרטיס שירות (מוצפן במפתח של שרת הקבצים) ומפתח שיחה חדש.",
                run: async () => {
                    appendLog("TGS: Decrypted TGT successfully.", "success");
                    appendLog("TGS: Generating Service Ticket for V. Encrypting with [TGS-V Secret Key].");
                    appendLog("TGS: Sending TGS_REP back to Client.");
                    await animatePacket('c-tgs', 'backward', 'fas fa-ticket-alt', 'bg-pink-600');
                    nodes.tgs.classList.remove('active-node');
                    document.getElementById('ui-session2').classList.remove('hidden');
                    appendLog("Client: Stored Service Ticket and Session Key 2.");
                }
            },
            {
                title: "שלב 5: גישה לשרת הקבצים (V)",
                desc: "אליס שולחת את הכרטיס המוצפן לשרת הקבצים, יחד עם מאמת. שרת הקבצים פותח את הכרטיס, מזהה את אליס, ופותח את השער.",
                run: async () => {
                    nodes.server.classList.add('active-node');
                    appendLog("Client: Sending AP_REQ to File Server (V).");
                    await animatePacket('c-s', 'forward', 'fas fa-unlock-alt', '');
                    appendLog("Server V: Decrypted Service Ticket. Identity verified.", "success");
                    appendLog("Server V: Access Granted.", "success");
                    await animatePacket('c-s', 'backward', 'fas fa-check-circle', 'bg-emerald-600');
                    nodes.server.classList.remove('active-node');
                    nodes.client.classList.remove('active-node');
                }
            }
        ];

        async function gotoStep(stepIdx) {
            if (isAnimating) return;
            isAnimating = true;
            
            // If jumping backwards, we just reset and instantly go to state
            if (stepIdx < currentStep) {
                container.innerHTML = uiHtml; // Complete reset of UI state
                window.initKerberosSim(); // rebind
                // the new initialized instance will handle the UI
                return;
            }
            
            // Moving forward
            while(currentStep < stepIdx) {
                currentStep++;
                stepTitle.innerText = steps[currentStep].title;
                stepDesc.innerText = steps[currentStep].desc;
                
                btnPrev.disabled = currentStep === 0;
                btnNext.disabled = currentStep === steps.length - 1;
                
                await steps[currentStep].run();
            }
            
            isAnimating = false;
        }

        btnNext.addEventListener('click', () => {
            if (currentStep < steps.length - 1) gotoStep(currentStep + 1);
        });
        
        btnPrev.addEventListener('click', () => {
            if (currentStep > 0) gotoStep(0); // For simplicity, prev resets to 0. Real back-stepping requires state history.
        });
        
        btnAuto.addEventListener('click', async () => {
            if (isAnimating) return;
            btnNext.disabled = true;
            btnPrev.disabled = true;
            btnAuto.disabled = true;
            
            if (currentStep === steps.length - 1) await gotoStep(0); // reset if at end
            
            for (let i = currentStep + 1; i < steps.length; i++) {
                await gotoStep(i);
                await new Promise(r => setTimeout(r, 1500)); // Pause between steps
            }
            
            btnPrev.disabled = false;
            btnAuto.disabled = false;
        });
        
        // Initial state
        btnPrev.disabled = true;
        
        // Expose instance if needed for cleanup
        container.simInstance = {
            stop: () => { isAnimating = false; }
        };
    };
    
    // Auto-init if DOM is ready
    if(document.readyState === 'complete') {
        window.initKerberosSim();
    } else {
        window.addEventListener('load', window.initKerberosSim);
    }
})();
