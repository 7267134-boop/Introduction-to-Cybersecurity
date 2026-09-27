(function() {
    const container = document.getElementById('deep-sim-dos-container');
    if (!container) return;

    let state = {
        mode: 'normal', // 'normal', 'dos', 'ddos'
        server: {
            capacity: 50, // max queue size
            queue: 0,
            load: 0,
            status: 'online' // 'online', 'degraded', 'offline'
        },
        metrics: {
            reqPerSec: 0,
            processed: 0,
            dropped: 0
        },
        loopId: null,
        reqIntervalId: null,
        bots: []
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        startSimulation();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Toggles */
                    .mode-btn { padding: 12px; border: 1px solid #475569; border-radius: 8px; background: #1e293b; cursor: pointer; transition: all 0.3s; font-weight: bold; flex: 1; text-align: center; }
                    .mode-btn:hover { background: #334155; }
                    .mode-btn.active-n { border-color: #10b981; background: rgba(16,185,129,0.2); color: #10b981; }
                    .mode-btn.active-d { border-color: #f59e0b; background: rgba(245,158,11,0.2); color: #f59e0b; }
                    .mode-btn.active-dd { border-color: #ef4444; background: rgba(239,68,68,0.2); color: #ef4444; box-shadow: 0 0 15px rgba(239,68,68,0.4); }
                    
                    /* Server Visualization */
                    .server-rack { width: 120px; height: 180px; background: #0f172a; border: 2px solid #475569; border-radius: 8px; margin: 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; padding: 10px; position: relative; transition: all 0.3s; z-index: 10; }
                    .s-blade { height: 20px; background: #1e293b; border: 1px solid #334155; display: flex; align-items: center; justify-content: flex-end; padding-right: 10px; border-radius: 2px; }
                    .s-light { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 5px #10b981; transition: background 0.3s, box-shadow 0.3s; }
                    
                    .server-rack.degraded { border-color: #f59e0b; box-shadow: 0 0 20px rgba(245,158,11,0.3); }
                    .server-rack.degraded .s-light { background: #f59e0b; box-shadow: 0 0 5px #f59e0b; }
                    
                    .server-rack.offline { border-color: #ef4444; background: #1a0505; animation: shake 0.5s infinite; }
                    .server-rack.offline .s-blade { background: #3f1010; border-color: #7f1d1d; }
                    .server-rack.offline .s-light { background: #ef4444; box-shadow: 0 0 10px #ef4444; animation: blinkFast 0.2s infinite; }
                    
                    /* Queue Bar */
                    .queue-container { height: 200px; width: 40px; background: #0f172a; border: 1px solid #334155; border-radius: 20px; margin: 0 auto; display: flex; flex-direction: column-reverse; overflow: hidden; position: relative; }
                    .queue-fill { width: 100%; background: linear-gradient(to top, #10b981, #f59e0b, #ef4444); transition: height 0.3s ease-out; }
                    
                    /* Network Area */
                    .dos-net-area { display: flex; flex-direction: column; align-items: center; position: relative; height: 300px; }
                    
                    .bots-container { width: 100%; height: 100px; position: absolute; top: 0; left: 0; display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; pointer-events: none; }
                    .bot-node { width: 30px; height: 30px; border-radius: 50%; background: #1e293b; border: 2px solid #ef4444; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #ef4444; opacity: 0; transition: opacity 0.3s; }
                    .bot-node.show { opacity: 1; }
                    
                    /* Particle Effects */
                    .req-particle { position: absolute; width: 4px; height: 15px; border-radius: 2px; z-index: 5; pointer-events: none; }
                    
                    @keyframes shake { 0% { transform: translate(1px, 1px) rotate(0deg); } 10% { transform: translate(-1px, -2px) rotate(-1deg); } 20% { transform: translate(-3px, 0px) rotate(1deg); } 30% { transform: translate(3px, 2px) rotate(0deg); } 40% { transform: translate(1px, -1px) rotate(1deg); } 50% { transform: translate(-1px, 2px) rotate(-1deg); } 60% { transform: translate(-3px, 1px) rotate(0deg); } 70% { transform: translate(3px, 1px) rotate(-1deg); } 80% { transform: translate(-1px, -1px) rotate(1deg); } 90% { transform: translate(1px, 2px) rotate(0deg); } 100% { transform: translate(1px, -2px) rotate(-1deg); } }
                    @keyframes blinkFast { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 1; } }
                    
                    .metrics-board { background: #000; border: 1px solid #334155; border-radius: 8px; padding: 15px; font-family: monospace; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-bomb text-red-500"></i> מניעת שירות (DoS / DDoS)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6 relative">
                    
                    <!-- Left: Control & Metrics -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-slate-600 flex-1 flex flex-col">
                            
                            <div class="text-sm text-slate-400 mb-4">בחר את תרחיש ההתקפה:</div>
                            
                            <div class="flex flex-col gap-3 mb-6">
                                <div class="mode-btn active-n" data-mode="normal">
                                    <i class="fas fa-users mb-1 text-xl block"></i> תעבורה רגילה (Normal)
                                </div>
                                <div class="mode-btn" data-mode="dos">
                                    <i class="fas fa-laptop-code mb-1 text-xl block"></i> תקיפת DoS (תוקף יחיד)
                                </div>
                                <div class="mode-btn" data-mode="ddos">
                                    <i class="fas fa-network-wired mb-1 text-xl block"></i> תקיפת DDoS (רשת בוטים)
                                </div>
                            </div>
                            
                            <div class="mt-auto">
                                <h4 class="font-bold text-white mb-2 text-sm">Server Metrics</h4>
                                <div class="metrics-board text-sm">
                                    <div class="flex justify-between mb-1">
                                        <span class="text-slate-500">Status:</span>
                                        <span id="dos-status" class="text-emerald-400 font-bold">ONLINE</span>
                                    </div>
                                    <div class="flex justify-between mb-1">
                                        <span class="text-slate-500">CPU Load:</span>
                                        <span id="dos-load" class="text-white">0%</span>
                                    </div>
                                    <div class="flex justify-between mb-1">
                                        <span class="text-slate-500">Queue:</span>
                                        <span id="dos-queue" class="text-white">0 / 50</span>
                                    </div>
                                    <div class="flex justify-between mb-1">
                                        <span class="text-slate-500">Requests/sec:</span>
                                        <span id="dos-rps" class="text-white">0</span>
                                    </div>
                                    <div class="flex justify-between mt-3 pt-3 border-t border-slate-800">
                                        <span class="text-rose-400">Dropped Packets:</span>
                                        <span id="dos-dropped" class="text-rose-400">0</span>
                                    </div>
                                </div>
                            </div>
                            
                        </div>
                    </div>

                    <!-- Right: Visualization -->
                    <div class="lg:w-2/3 glass-panel p-4 rounded-xl flex flex-col items-center justify-center relative overflow-hidden" id="dos-sim-area">
                        
                        <div class="bots-container" id="dos-bots">
                            <!-- Bots injected here -->
                        </div>
                        
                        <div class="flex items-end gap-10 mt-16 z-10">
                            <!-- Server Queue -->
                            <div class="flex flex-col items-center">
                                <div class="text-xs text-slate-400 mb-2 font-bold">Req Queue</div>
                                <div class="queue-container">
                                    <div class="queue-fill" id="dos-queue-bar" style="height: 0%;"></div>
                                </div>
                            </div>
                            
                            <!-- Server Rack -->
                            <div class="flex flex-col items-center">
                                <div class="server-rack" id="dos-server-rack">
                                    <div class="s-blade"><div class="s-light"></div></div>
                                    <div class="s-blade"><div class="s-light"></div></div>
                                    <div class="s-blade"><div class="s-light"></div></div>
                                    <div class="s-blade"><div class="s-light"></div></div>
                                </div>
                                <div class="text-sm font-bold text-slate-300 mt-4">Web Server</div>
                            </div>
                        </div>
                        
                    </div>
                    
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.modeBtns = document.querySelectorAll('.mode-btn');
        
        dom.metrics = {
            status: document.getElementById('dos-status'),
            load: document.getElementById('dos-load'),
            queue: document.getElementById('dos-queue'),
            rps: document.getElementById('dos-rps'),
            dropped: document.getElementById('dos-dropped')
        };
        
        dom.serverRack = document.getElementById('dos-server-rack');
        dom.queueBar = document.getElementById('dos-queue-bar');
        dom.botsContainer = document.getElementById('dos-bots');
        dom.simArea = document.getElementById('dos-sim-area');
    }

    function bindEvents() {
        dom.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                setMode(mode, btn);
            });
        });
    }
    
    function setMode(mode, activeBtn) {
        state.mode = mode;
        
        dom.modeBtns.forEach(b => {
            b.classList.remove('active-n', 'active-d', 'active-dd');
        });
        
        if (mode === 'normal') activeBtn.classList.add('active-n');
        if (mode === 'dos') activeBtn.classList.add('active-d');
        if (mode === 'ddos') activeBtn.classList.add('active-dd');
        
        setupBots();
        
        // Reset state slightly on mode switch to prevent immediate persistent crash unless DDoS
        if (state.server.status === 'offline' && mode !== 'ddos') {
            state.server.status = 'online';
            state.server.queue = 0;
        }
    }
    
    function setupBots() {
        dom.botsContainer.innerHTML = '';
        state.bots = [];
        
        let numBots = 0;
        if (state.mode === 'normal') numBots = 3; // 3 normal users
        if (state.mode === 'dos') numBots = 1; // 1 powerful attacker
        if (state.mode === 'ddos') numBots = 15; // Botnet
        
        for(let i=0; i<numBots; i++) {
            let icon = 'fa-user';
            let colorClass = 'text-emerald-400 border-emerald-400';
            
            if (state.mode === 'dos') { icon = 'fa-user-ninja'; colorClass = 'text-amber-500 border-amber-500'; }
            if (state.mode === 'ddos') { icon = 'fa-robot'; colorClass = 'text-rose-500 border-rose-500 bg-rose-900/30'; }
            
            dom.botsContainer.innerHTML += `<div class="bot-node show ${colorClass}" id="bot-${i}"><i class="fas ${icon}"></i></div>`;
            state.bots.push(i);
        }
    }
    
    function startSimulation() {
        setupBots();
        
        // Processing loop (Server crunching numbers)
        state.loopId = setInterval(() => {
            processQueue();
            updateServerVisuals();
        }, 200);
        
        // Incoming traffic loop
        state.reqIntervalId = setInterval(() => {
            generateTraffic();
        }, 100);
        
        // Metrics UI update loop
        setInterval(() => {
            updateMetricsUI();
            state.metrics.reqPerSec = 0; // reset counter every second
        }, 1000);
    }
    
    function processQueue() {
        if (state.server.status === 'offline') return; // Server is dead, processes nothing
        
        // Server can process 3 requests per tick (15 per sec)
        let processRate = 3;
        
        if (state.server.queue > 0) {
            state.server.queue = Math.max(0, state.server.queue - processRate);
            state.metrics.processed += processRate;
        }
        
        // Calculate load
        state.server.load = Math.min(100, (state.server.queue / state.server.capacity) * 100);
        
        // Determine status
        if (state.server.load >= 100) {
            state.server.status = 'offline';
        } else if (state.server.load > 70) {
            state.server.status = 'degraded';
        } else {
            state.server.status = 'online';
        }
    }
    
    function generateTraffic() {
        if (state.bots.length === 0) return;
        
        let reqsToAdd = 0;
        let isAttack = false;
        
        if (state.mode === 'normal') {
            // Normal: ~5 req/sec
            if (Math.random() < 0.5) reqsToAdd = 1;
        } else if (state.mode === 'dos') {
            // DoS: Single attacker sends ~20 req/sec (Server can handle 15, so queue grows slowly)
            reqsToAdd = 2;
            isAttack = true;
        } else if (state.mode === 'ddos') {
            // DDoS: Botnet sends ~150 req/sec (Queue fills instantly)
            reqsToAdd = 15;
            isAttack = true;
        }
        
        state.metrics.reqPerSec += reqsToAdd * (1000/100); // Extrapolate to 1 sec
        
        if (reqsToAdd > 0) {
            // Add to queue
            if (state.server.status !== 'offline') {
                let available = state.server.capacity - state.server.queue;
                if (reqsToAdd > available) {
                    state.server.queue = state.server.capacity;
                    state.metrics.dropped += (reqsToAdd - available);
                } else {
                    state.server.queue += reqsToAdd;
                }
            } else {
                // Offline, all dropped
                state.metrics.dropped += reqsToAdd;
            }
            
            // Visual particles (cap at a reasonable number for performance)
            let visualReqs = Math.min(reqsToAdd, 5);
            for(let i=0; i<visualReqs; i++) {
                let randomBot = Math.floor(Math.random() * state.bots.length);
                spawnParticle(randomBot, isAttack);
            }
        }
    }
    
    function spawnParticle(botIndex, isAttack) {
        let botEl = document.getElementById(`bot-${botIndex}`);
        if(!botEl) return;
        
        let rect = botEl.getBoundingClientRect();
        let simRect = dom.simArea.getBoundingClientRect();
        
        let x = rect.left - simRect.left + rect.width/2;
        let y = rect.top - simRect.top + rect.height;
        
        let particle = document.createElement('div');
        particle.className = `req-particle ${isAttack ? 'bg-rose-500' : 'bg-emerald-400'}`;
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        dom.simArea.appendChild(particle);
        
        // Animate
        let targetX = simRect.width / 2; // Center approx (where server is)
        let targetY = 150; // Down towards server
        
        let animation = particle.animate([
            { transform: `translate(0, 0)` },
            { transform: `translate(${targetX - x}px, ${targetY}px)` }
        ], {
            duration: 300 + Math.random() * 200,
            easing: 'linear'
        });
        
        animation.onfinish = () => {
            if(dom.simArea.contains(particle)) {
                dom.simArea.removeChild(particle);
            }
        };
    }
    
    function updateServerVisuals() {
        // Update Queue bar
        let fillPct = (state.server.queue / state.server.capacity) * 100;
        dom.queueBar.style.height = `${fillPct}%`;
        
        // Update Server Rack
        dom.serverRack.className = 'server-rack';
        if (state.server.status === 'degraded') dom.serverRack.classList.add('degraded');
        if (state.server.status === 'offline') dom.serverRack.classList.add('offline');
    }
    
    function updateMetricsUI() {
        let loadPct = Math.round(state.server.load);
        dom.metrics.load.innerText = `${loadPct}%`;
        dom.metrics.queue.innerText = `${Math.round(state.server.queue)} / ${state.server.capacity}`;
        dom.metrics.rps.innerText = `${state.metrics.reqPerSec}`;
        dom.metrics.dropped.innerText = `${state.metrics.dropped}`;
        
        dom.metrics.status.className = "font-bold ";
        if (state.server.status === 'online') {
            dom.metrics.status.innerText = "ONLINE";
            dom.metrics.status.classList.add('text-emerald-400');
            dom.metrics.load.className = "text-emerald-400";
        } else if (state.server.status === 'degraded') {
            dom.metrics.status.innerText = "DEGRADED (HIGH LOAD)";
            dom.metrics.status.classList.add('text-amber-400');
            dom.metrics.load.className = "text-amber-400 font-bold";
        } else if (state.server.status === 'offline') {
            dom.metrics.status.innerText = "OFFLINE (CRASHED)";
            dom.metrics.status.classList.add('text-rose-500');
            dom.metrics.load.className = "text-rose-500 font-bold";
        }
    }

    init();
})();
