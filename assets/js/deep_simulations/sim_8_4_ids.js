(function() {
    const container = document.getElementById('deep-sim-ids-container');
    if (!container) return;

    let state = {
        mode: 'ids', // 'ids' or 'ips'
        payload: 'normal', // 'normal', 'sqli'
        isAnimating: false,
        serverHacked: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Toggles */
                    .tg-btn { padding: 10px; border-radius: 6px; border: 1px solid #475569; background: #1e293b; cursor: pointer; transition: all 0.3s; font-size: 13px; font-weight: bold; }
                    .tg-btn.active { background: #059669; border-color: #10b981; color: white; }
                    
                    /* Network Canvas */
                    .ids-net-area { display: flex; align-items: center; justify-content: space-between; position: relative; height: 250px; background: #0f172a; border-radius: 8px; border: 1px solid #334155; padding: 0 40px; }
                    
                    .net-node { display: flex; flex-direction: column; align-items: center; z-index: 10; width: 80px; position: relative; }
                    .net-icon { width: 60px; height: 60px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white; margin-bottom: 5px; border: 2px solid; background: #1e293b; }
                    
                    .icon-att { border-color: #ef4444; color: #ef4444; }
                    .icon-srv { border-color: #10b981; color: #10b981; transition: all 0.3s; }
                    .icon-srv.hacked { border-color: #ef4444; color: #ef4444; background: #450a0a; animation: pulseRed 1s infinite; }
                    .icon-app { border-color: #10b981; color: #10b981; }
                    .icon-sw { border-color: #94a3b8; color: #94a3b8; border-radius: 50%; }
                    
                    /* Topology Lines */
                    .line-main { position: absolute; height: 4px; background: #334155; top: 50%; left: 90px; right: 90px; transform: translateY(-50%); z-index: 5; }
                    .line-ids { position: absolute; width: 4px; background: #334155; top: 50%; left: 50%; height: 80px; transform: translateX(-50%); z-index: 5; }
                    
                    .line-main.inline { background: linear-gradient(to right, #334155 45%, transparent 45%, transparent 55%, #334155 55%); }
                    
                    /* Packet */
                    .ids-packet { position: absolute; width: 30px; height: 20px; background: #fff; border-radius: 4px; z-index: 15; opacity: 0; display: flex; items-center; justify-content: center; font-size: 10px; color: black; font-weight: bold; }
                    .ids-packet.mal { background: #ef4444; color: white; }
                    
                    /* Alerts Log */
                    .alerts-log { background: #000; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 12px; height: 120px; overflow-y: auto; border: 1px solid #334155; }
                    .al-row { padding: 4px 8px; margin-bottom: 4px; border-radius: 4px; border-left: 3px solid; }
                    .al-row.info { background: rgba(16,185,129,0.1); border-color: #10b981; color: #6ee7b7; }
                    .al-row.alert { background: rgba(239,68,68,0.1); border-color: #ef4444; color: #fca5a5; }
                    
                    @keyframes pulseRed { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-eye text-indigo-500"></i> השוואה: IDS לעומת IPS
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Controls -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-slate-600 flex-1 flex flex-col">
                            
                            <div class="mb-6">
                                <h4 class="font-bold text-white mb-2 text-sm border-b border-slate-700 pb-1">1. בחר תצורת התקנה (Architecture):</h4>
                                <div class="flex flex-col gap-2">
                                    <button class="tg-btn mode-btn active text-left" data-mode="ids">
                                        <div class="flex items-center gap-2 mb-1"><i class="fas fa-search text-emerald-400"></i> מודל IDS (זיהוי בלבד)</div>
                                        <div class="text-[10px] text-slate-400 font-normal">מחובר מחוץ לנתיב התעבורה (Out-of-band / Port Mirror). רק רואה עותק של המידע ומייצר התראות.</div>
                                    </button>
                                    <button class="tg-btn mode-btn text-left" data-mode="ips">
                                        <div class="flex items-center gap-2 mb-1"><i class="fas fa-shield-alt text-emerald-400"></i> מודל IPS (זיהוי ומניעה)</div>
                                        <div class="text-[10px] text-slate-400 font-normal">מחובר בטור (Inline). התעבורה עוברת דרכו. יכול לחסום תעבורה זדונית בזמן אמת.</div>
                                    </button>
                                </div>
                            </div>
                            
                            <div class="mb-6">
                                <h4 class="font-bold text-white mb-2 text-sm border-b border-slate-700 pb-1">2. בחר תעבורה לשליחה:</h4>
                                <div class="flex gap-2">
                                    <button class="tg-btn payload-btn active flex-1" data-payload="normal">
                                        <i class="fas fa-user mb-1"></i><br><span class="text-xs">משתמש רגיל</span>
                                    </button>
                                    <button class="tg-btn payload-btn flex-1" data-payload="sqli">
                                        <i class="fas fa-user-ninja mb-1 text-rose-400"></i><br><span class="text-xs">הזרקת SQL</span>
                                    </button>
                                </div>
                            </div>
                            
                            <div class="mt-auto">
                                <button id="ids-btn-send" class="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold transition-colors flex items-center justify-center gap-2 shadow-lg">
                                    <i class="fas fa-paper-plane"></i> שלח בקשה לשרת
                                </button>
                            </div>
                            
                        </div>
                    </div>

                    <!-- Right: Visualization -->
                    <div class="lg:w-2/3 flex flex-col gap-4">
                        
                        <!-- Topology -->
                        <div class="ids-net-area" id="ids-topology">
                            <div class="line-main" id="line-main"></div>
                            <div class="line-ids" id="line-ids"></div>
                            
                            <div class="net-node">
                                <div class="net-icon icon-att"><i class="fas fa-laptop-code"></i></div>
                                <div class="font-bold text-sm">Internet</div>
                            </div>
                            
                            <div class="net-node relative" style="margin-top: -30px;" id="node-center">
                                <!-- IPS places appliance here -->
                                <div class="net-icon icon-sw" id="icon-center"><i class="fas fa-random"></i></div>
                                <div class="font-bold text-xs" id="label-center">Switch (SPAN)</div>
                                
                                <!-- IDS places appliance here -->
                                <div class="net-node absolute" style="top: 100px; left: 0;" id="node-ids">
                                    <div class="net-icon icon-app"><i class="fas fa-eye"></i></div>
                                    <div class="font-bold text-xs whitespace-nowrap">IDS Appliance</div>
                                </div>
                            </div>
                            
                            <div class="net-node">
                                <div class="net-icon icon-srv" id="icon-srv"><i class="fas fa-server"></i></div>
                                <div class="font-bold text-sm">Web Server</div>
                            </div>
                            
                            <!-- Packets -->
                            <div id="pkt-main" class="ids-packet"><i class="fas fa-envelope"></i></div>
                            <div id="pkt-copy" class="ids-packet"><i class="fas fa-envelope"></i></div>
                        </div>
                        
                        <!-- Logs -->
                        <div class="glass-panel p-3 rounded-xl border border-slate-600 flex flex-col flex-1">
                            <h4 class="font-bold text-white mb-2 text-xs"><i class="fas fa-list-alt text-indigo-400 mr-1"></i> IDS/IPS Management Console (Logs)</h4>
                            <div class="alerts-log" id="ids-logs">
                                <div class="al-row info">[System] Engine started. Signatures loaded.</div>
                            </div>
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.modeBtns = document.querySelectorAll('.mode-btn');
        dom.payloadBtns = document.querySelectorAll('.payload-btn');
        dom.btnSend = document.getElementById('ids-btn-send');
        
        dom.topology = document.getElementById('ids-topology');
        dom.lineMain = document.getElementById('line-main');
        dom.lineIds = document.getElementById('line-ids');
        dom.iconCenter = document.getElementById('icon-center');
        dom.labelCenter = document.getElementById('label-center');
        dom.nodeIds = document.getElementById('node-ids');
        dom.iconSrv = document.getElementById('icon-srv');
        
        dom.pktMain = document.getElementById('pkt-main');
        dom.pktCopy = document.getElementById('pkt-copy');
        dom.logs = document.getElementById('ids-logs');
    }

    function bindEvents() {
        dom.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(state.isAnimating) return;
                dom.modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                setMode(btn.dataset.mode);
            });
        });
        
        dom.payloadBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(state.isAnimating) return;
                dom.payloadBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.payload = btn.dataset.payload;
            });
        });
        
        dom.btnSend.addEventListener('click', runSimulation);
    }
    
    function setMode(mode) {
        state.mode = mode;
        
        // Reset server state
        state.serverHacked = false;
        dom.iconSrv.classList.remove('hacked');
        dom.iconSrv.innerHTML = '<i class="fas fa-server"></i>';
        
        if (mode === 'ids') {
            // IDS: Switch in middle, IDS off to side
            dom.iconCenter.innerHTML = '<i class="fas fa-random"></i>';
            dom.iconCenter.className = 'net-icon icon-sw';
            dom.labelCenter.innerText = 'Switch (SPAN)';
            
            dom.nodeIds.style.display = 'flex';
            dom.lineIds.style.display = 'block';
            dom.lineMain.classList.remove('inline');
            
            addLog('[System] Mode changed to IDS (Out-of-band detection)', 'info');
        } else {
            // IPS: IPS in middle, nothing off to side
            dom.iconCenter.innerHTML = '<i class="fas fa-shield-alt"></i>';
            dom.iconCenter.className = 'net-icon icon-app';
            dom.labelCenter.innerText = 'IPS Appliance (Inline)';
            
            dom.nodeIds.style.display = 'none';
            dom.lineIds.style.display = 'none';
            dom.lineMain.classList.add('inline');
            
            addLog('[System] Mode changed to IPS (Inline prevention)', 'info');
        }
    }
    
    function addLog(msg, type) {
        let div = document.createElement('div');
        div.className = `al-row ${type}`;
        div.innerText = msg;
        dom.logs.appendChild(div);
        dom.logs.scrollTop = dom.logs.scrollHeight;
    }
    
    function runSimulation() {
        if(state.isAnimating) return;
        state.isAnimating = true;
        dom.btnSend.disabled = true;
        dom.btnSend.classList.add('opacity-50');
        
        // Setup packet visuals
        dom.pktMain.className = `ids-packet ${state.payload === 'sqli' ? 'mal' : ''}`;
        dom.pktCopy.className = `ids-packet ${state.payload === 'sqli' ? 'mal' : ''}`;
        
        // Reset positions
        let topCenter = dom.topology.getBoundingClientRect();
        dom.pktMain.style.top = '50%';
        dom.pktMain.style.left = '80px';
        dom.pktMain.style.transform = 'translateY(-50%)';
        dom.pktMain.style.opacity = '1';
        
        dom.pktCopy.style.opacity = '0';
        
        let isMalicious = state.payload === 'sqli';
        
        if (state.mode === 'ids') {
            runIDSSim(isMalicious);
        } else {
            runIPSSim(isMalicious);
        }
    }
    
    function runIDSSim(isMalicious) {
        // 1. Packet moves to switch
        setTimeout(() => {
            dom.pktMain.style.left = 'calc(50% - 15px)'; // Middle
        }, 50);
        
        // 2. Switch duplicates packet (Port Mirroring)
        setTimeout(() => {
            dom.pktCopy.style.top = '50%';
            dom.pktCopy.style.left = 'calc(50% - 15px)';
            dom.pktCopy.style.transform = 'translateY(-50%)';
            dom.pktCopy.style.opacity = '1';
            
            // Main packet continues to server
            dom.pktMain.style.left = 'calc(100% - 110px)';
            
            // Copy goes down to IDS
            dom.pktCopy.style.top = 'calc(50% + 80px)';
            
        }, 1050);
        
        // 3. Arrival & Evaluation
        setTimeout(() => {
            // Main hits server
            dom.pktMain.style.opacity = '0';
            if (isMalicious) {
                dom.iconSrv.classList.add('hacked');
                dom.iconSrv.innerHTML = '<i class="fas fa-skull"></i>';
                state.serverHacked = true;
            }
            
            // Copy hits IDS
            dom.pktCopy.style.opacity = '0';
            if (isMalicious) {
                addLog('[ALERT] SQL Injection detected! (Sig: 2004561). Target: Web Server', 'alert');
                addLog('[System] NOTE: IDS only detected the attack. It could not block it.', 'alert');
            } else {
                addLog('[INFO] Normal HTTP traffic analyzed. Status: Clean.', 'info');
            }
            
            finishSim();
        }, 2050);
    }
    
    function runIPSSim(isMalicious) {
        // 1. Packet moves to IPS
        setTimeout(() => {
            dom.pktMain.style.left = 'calc(50% - 15px)'; // Middle
        }, 50);
        
        // 2. IPS Evaluates inline
        setTimeout(() => {
            if (isMalicious) {
                // Drop packet
                dom.pktMain.innerHTML = '<i class="fas fa-times"></i>';
                dom.pktMain.style.transform = 'translateY(-50%) scale(1.5)';
                
                addLog('[ALERT] SQL Injection detected! (Sig: 2004561).', 'alert');
                addLog('[PREVENT] IPS actively dropped the malicious packet. Server protected.', 'info');
                
                setTimeout(() => {
                    dom.pktMain.style.opacity = '0';
                    dom.pktMain.style.transform = 'translateY(-50%) scale(0.5)';
                    finishSim();
                }, 500);
            } else {
                // Allow packet
                addLog('[INFO] Normal HTTP traffic analyzed. Allowed through.', 'info');
                
                // Continue to server
                dom.pktMain.style.left = 'calc(100% - 110px)';
                
                setTimeout(() => {
                    dom.pktMain.style.opacity = '0';
                    finishSim();
                }, 1000);
            }
        }, 1050);
    }
    
    function finishSim() {
        setTimeout(() => {
            state.isAnimating = false;
            dom.btnSend.disabled = false;
            dom.btnSend.classList.remove('opacity-50');
        }, 500);
    }

    init();
})();
