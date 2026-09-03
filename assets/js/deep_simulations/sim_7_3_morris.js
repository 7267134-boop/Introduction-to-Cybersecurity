(function() {
    const container = document.getElementById('deep-sim-morris-container');
    if (!container) return;

    // Simulation of the 1988 Morris Worm
    // Network consists of several nodes.
    // Worm spreads.
    // Crucially: It infects already-infected machines (simulating the 1/7 design flaw).
    // This causes "CPU load" to increase until the node crashes.

    const NUM_NODES = 12;
    let state = {
        nodes: [],
        edges: [],
        isRunning: false,
        time: 0,
        intervalId: null
    };

    let dom = {};

    function init() {
        buildNetwork();
        renderBaseUI();
        cacheDOM();
        bindEvents();
        drawNetwork();
    }
    
    function buildNetwork() {
        state.nodes = [];
        state.edges = [];
        
        // Create nodes
        for(let i=0; i<NUM_NODES; i++) {
            state.nodes.push({
                id: i,
                x: Math.random() * 80 + 10, // 10% to 90%
                y: Math.random() * 80 + 10,
                type: Math.random() > 0.5 ? 'VAX' : 'Sun-3', // Typical 1988 systems
                infections: 0, // Number of worm instances running
                cpuLoad: 0,
                crashed: false
            });
        }
        
        // Ensure MIT (node 0) is roughly in the center-left
        state.nodes[0].x = 20;
        state.nodes[0].y = 50;
        state.nodes[0].name = "MIT (Origin)";
        
        // Create edges (random connected graph)
        for(let i=0; i<NUM_NODES; i++) {
            // Connect to 2-3 random other nodes
            let connections = Math.floor(Math.random() * 2) + 2;
            for(let c=0; c<connections; c++) {
                let target = Math.floor(Math.random() * NUM_NODES);
                if (target !== i) {
                    // Check if edge exists
                    let exists = state.edges.some(e => (e.from === i && e.to === target) || (e.from === target && e.to === i));
                    if (!exists) {
                        state.edges.push({ from: i, to: target });
                    }
                }
            }
        }
        
        // Ensure graph is somewhat connected (connect everyone to node 0 directly or indirectly)
        for(let i=1; i<NUM_NODES; i++) {
            let exists = state.edges.some(e => (e.from === i || e.to === i));
            if (!exists) {
                state.edges.push({ from: i, to: 0 }); // Connect isolated nodes to center
            }
        }
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Network Area */
                    .network-canvas-container { position: relative; width: 100%; height: 400px; background: #0f172a; border-radius: 8px; border: 1px solid #334155; overflow: hidden; }
                    
                    .net-node { position: absolute; width: 40px; height: 40px; margin-left: -20px; margin-top: -20px; border-radius: 50%; background: #1e293b; border: 2px solid #64748b; display: flex; align-items: center; justify-content: center; z-index: 10; transition: all 0.3s; }
                    .net-node i { font-size: 16px; color: #cbd5e1; }
                    .net-node-label { position: absolute; bottom: -20px; left: 50%; transform: translateX(-50%); white-space: nowrap; font-size: 10px; font-weight: bold; color: #94a3b8; }
                    .net-node-load { position: absolute; top: -15px; left: 50%; transform: translateX(-50%); font-size: 9px; font-family: monospace; color: #f59e0b; background: rgba(0,0,0,0.5); padding: 1px 4px; border-radius: 4px; display: none; }
                    
                    /* Infection States */
                    .net-node.infected { border-color: #f59e0b; background: rgba(245, 158, 11, 0.2); }
                    .net-node.infected i { color: #f59e0b; }
                    .net-node.infected .net-node-load { display: block; }
                    
                    .net-node.overloaded { border-color: #ef4444; background: rgba(239, 68, 68, 0.4); animation: shake 0.5s infinite; }
                    .net-node.overloaded i { color: #ef4444; }
                    .net-node.overloaded .net-node-load { color: #ef4444; font-weight: bold; }
                    
                    .net-node.crashed { border-color: #334155; background: #000; animation: none; opacity: 0.5; }
                    .net-node.crashed i { color: #334155; }
                    .net-node.crashed .net-node-load { color: #64748b; text-decoration: line-through; }
                    
                    /* SVG Edges */
                    .net-edges { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; }
                    .net-edge { stroke: #334155; stroke-width: 2; }
                    .net-edge.active-xfer { stroke: #ef4444; stroke-width: 3; animation: dash 1s linear infinite; stroke-dasharray: 5, 5; }
                    
                    @keyframes shake { 0% { transform: translate(1px, 1px) rotate(0deg); } 10% { transform: translate(-1px, -2px) rotate(-1deg); } 20% { transform: translate(-3px, 0px) rotate(1deg); } 30% { transform: translate(3px, 2px) rotate(0deg); } 40% { transform: translate(1px, -1px) rotate(1deg); } 50% { transform: translate(-1px, 2px) rotate(-1deg); } 60% { transform: translate(-3px, 1px) rotate(0deg); } 70% { transform: translate(3px, 1px) rotate(-1deg); } 80% { transform: translate(-1px, -1px) rotate(1deg); } 90% { transform: translate(1px, 2px) rotate(0deg); } 100% { transform: translate(1px, -2px) rotate(-1deg); } }
                    @keyframes dash { to { stroke-dashoffset: -20; } }
                    
                    .metrics { background: #000; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 12px; color: #a3e635; display: flex; flex-direction: column; gap: 5px; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-spider text-orange-500"></i> תולעת מוריס (Morris Worm) - 1988
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Control & Metrics -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-orange-900/50 flex-1 flex flex-col">
                            
                            <div class="text-sm text-slate-300 mb-4">
                                <p class="mb-2">התולעת הראשונה שהופצה באינטרנט (ARPANET). נכתבה על ידי רוברט טאפן מוריס.</p>
                                <p class="mb-2 font-bold text-rose-400"><i class="fas fa-exclamation-triangle"></i> באג קטלני (The 1-in-7 flaw):</p>
                                <p class="text-xs">מוריס רצה למנוע ממנהלי רשת לחסום את התולעת על ידי "זיוף" אות שהמחשב כבר נגוע. לכן, הוא תכנת את התולעת כך שגם אם מחשב טוען שהוא נגוע, <strong>ב-1 מתוך 7 פעמים התולעת תתקין את עצמה מחדש בכל זאת.</strong></p>
                                <p class="text-xs mt-2 text-yellow-400">התוצאה: מחשבים נדבקו עשרות פעמים, העומס על המעבד (CPU) קפץ ל-100%, והם קרסו (Denial of Service).</p>
                            </div>
                            
                            <div class="mt-auto">
                                <div class="metrics mb-4">
                                    <div class="flex justify-between"><span>Time Elapsed:</span> <span id="mo-time">0s</span></div>
                                    <div class="flex justify-between"><span>Nodes Infected:</span> <span id="mo-infected">0 / 12</span></div>
                                    <div class="flex justify-between text-rose-400"><span>Nodes Crashed:</span> <span id="mo-crashed">0 / 12</span></div>
                                    <div class="flex justify-between text-yellow-400"><span>Global Avg CPU:</span> <span id="mo-cpu">0%</span></div>
                                </div>
                                
                                <div class="flex gap-2">
                                    <button id="mo-btn-start" class="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded font-bold transition-all shadow-lg flex justify-center items-center gap-2">
                                        <i class="fas fa-bug"></i> Release Worm
                                    </button>
                                    <button id="mo-btn-reset" class="py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded font-bold transition-all">
                                        <i class="fas fa-sync-alt"></i>
                                    </button>
                                </div>
                            </div>
                            
                        </div>
                    </div>

                    <!-- Right: Visualization -->
                    <div class="lg:w-2/3 glass-panel p-4 rounded-xl flex flex-col">
                        <div class="font-bold text-white mb-2 flex items-center justify-between">
                            <span><i class="fas fa-globe-americas mr-2"></i> ARPANET Simulation</span>
                        </div>
                        
                        <div class="network-canvas-container" id="mo-canvas-container">
                            <svg class="net-edges" id="mo-svg">
                                <!-- Edges drawn here -->
                            </svg>
                            <div id="mo-nodes-layer">
                                <!-- Nodes injected here -->
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.container = document.getElementById('mo-canvas-container');
        dom.svg = document.getElementById('mo-svg');
        dom.nodesLayer = document.getElementById('mo-nodes-layer');
        
        dom.btnStart = document.getElementById('mo-btn-start');
        dom.btnReset = document.getElementById('mo-btn-reset');
        
        dom.metrics = {
            time: document.getElementById('mo-time'),
            infected: document.getElementById('mo-infected'),
            crashed: document.getElementById('mo-crashed'),
            cpu: document.getElementById('mo-cpu')
        };
    }

    function bindEvents() {
        dom.btnStart.addEventListener('click', startSimulation);
        dom.btnReset.addEventListener('click', resetSimulation);
    }
    
    function drawNetwork() {
        // Draw Edges
        let svgHtml = '';
        state.edges.forEach(e => {
            let n1 = state.nodes[e.from];
            let n2 = state.nodes[e.to];
            svgHtml += `<line x1="${n1.x}%" y1="${n1.y}%" x2="${n2.x}%" y2="${n2.y}%" class="net-edge" id="edge-${e.from}-${e.to}"></line>`;
        });
        dom.svg.innerHTML = svgHtml;
        
        // Draw Nodes
        let nodesHtml = '';
        state.nodes.forEach(n => {
            let icon = n.type === 'VAX' ? 'fa-server' : 'fa-desktop';
            let name = n.name || n.type;
            nodesHtml += `
                <div class="net-node" id="node-${n.id}" style="left: ${n.x}%; top: ${n.y}%;">
                    <div class="net-node-load" id="load-${n.id}">CPU: 0%</div>
                    <i class="fas ${icon}"></i>
                    <div class="net-node-label">${name}</div>
                </div>
            `;
        });
        dom.nodesLayer.innerHTML = nodesHtml;
    }
    
    function resetSimulation() {
        clearInterval(state.intervalId);
        state.isRunning = false;
        state.time = 0;
        
        dom.btnStart.disabled = false;
        dom.btnStart.classList.remove('opacity-50');
        
        buildNetwork();
        drawNetwork();
        updateMetrics();
    }
    
    function startSimulation() {
        if (state.isRunning) return;
        state.isRunning = true;
        
        dom.btnStart.disabled = true;
        dom.btnStart.classList.add('opacity-50');
        
        // Infect Node 0 (MIT)
        infectNode(0);
        
        // Start game loop
        state.intervalId = setInterval(gameTick, 1000);
    }
    
    function gameTick() {
        state.time++;
        
        // For each node, if it's infected, it tries to spread and it uses CPU
        state.nodes.forEach(n => {
            if (n.crashed) return; // Dead nodes do nothing
            
            if (n.infections > 0) {
                // Increase CPU load based on number of running worm processes
                // 1 process = ~15% CPU load.
                n.cpuLoad = Math.min(100, n.infections * 15 + Math.floor(Math.random() * 10));
                
                // If CPU is 100%, chance to crash
                if (n.cpuLoad >= 100) {
                    if (Math.random() > 0.4) {
                        crashNode(n.id);
                        return;
                    }
                }
                
                // Attempt to spread to neighbors
                // Each process running on this machine tries to spread independently
                // We'll limit spreading attempts per tick for visual clarity
                let activeProcesses = Math.min(n.infections, 3); 
                
                for(let p=0; p<activeProcesses; p++) {
                    if (Math.random() > 0.5) { // 50% chance to attempt spread per tick per process
                        let neighbors = state.edges.filter(e => e.from === n.id || e.to === n.id).map(e => e.from === n.id ? e.to : e.from);
                        if(neighbors.length > 0) {
                            let targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
                            attemptInfection(n.id, targetId);
                        }
                    }
                }
            }
        });
        
        updateVisuals();
        updateMetrics();
        
        // Check win/loss (all crashed)
        if (state.nodes.every(n => n.crashed)) {
            clearInterval(state.intervalId);
            state.isRunning = false;
        }
    }
    
    function attemptInfection(sourceId, targetId) {
        let target = state.nodes[targetId];
        if (target.crashed) return; // Can't infect dead machine
        
        // Show network activity
        showEdgeActivity(sourceId, targetId);
        
        // Will it infect?
        if (target.infections === 0) {
            // First time infection - always succeeds
            setTimeout(() => { infectNode(targetId); }, 500);
        } else {
            // ALREADY INFECTED!
            // The Morris Worm fatal flaw: 1 in 7 chance to infect ANYWAY.
            // Let's make it 1 in 4 for simulation speed purposes.
            if (Math.random() < 0.25) { // ~25%
                setTimeout(() => { infectNode(targetId); }, 500);
            }
        }
    }
    
    function infectNode(nodeId) {
        let n = state.nodes[nodeId];
        if (n.crashed) return;
        
        n.infections++;
        // Initial CPU bump
        n.cpuLoad = Math.min(100, n.cpuLoad + 15);
        updateVisuals();
    }
    
    function crashNode(nodeId) {
        let n = state.nodes[nodeId];
        n.crashed = true;
        n.cpuLoad = 0;
        n.infections = 0;
        updateVisuals();
    }
    
    function showEdgeActivity(id1, id2) {
        // Edge IDs are stored as from-to. We need to find the right one.
        let edgeEl = document.getElementById(`edge-${id1}-${id2}`) || document.getElementById(`edge-${id2}-${id1}`);
        if (edgeEl) {
            edgeEl.classList.add('active-xfer');
            setTimeout(() => {
                if(edgeEl) edgeEl.classList.remove('active-xfer');
            }, 800);
        }
    }
    
    function updateVisuals() {
        state.nodes.forEach(n => {
            let el = document.getElementById(`node-${n.id}`);
            let loadEl = document.getElementById(`load-${n.id}`);
            if(!el) return;
            
            // Clean state
            el.className = "net-node";
            
            if (n.crashed) {
                el.classList.add('crashed');
                loadEl.innerText = "CRASHED";
            } else if (n.infections > 0) {
                el.classList.add('infected');
                loadEl.innerText = `CPU: ${n.cpuLoad}% [P:${n.infections}]`;
                
                if (n.cpuLoad >= 90) {
                    el.classList.add('overloaded');
                }
            } else {
                loadEl.innerText = `CPU: 0%`;
            }
        });
    }
    
    function updateMetrics() {
        let infectedCount = state.nodes.filter(n => n.infections > 0 || n.crashed).length;
        let crashedCount = state.nodes.filter(n => n.crashed).length;
        
        let activeNodes = state.nodes.filter(n => !n.crashed);
        let avgCpu = activeNodes.length > 0 ? activeNodes.reduce((sum, n) => sum + n.cpuLoad, 0) / activeNodes.length : 0;
        
        dom.metrics.time.innerText = `${state.time}s`;
        dom.metrics.infected.innerText = `${infectedCount} / ${NUM_NODES}`;
        dom.metrics.crashed.innerText = `${crashedCount} / ${NUM_NODES}`;
        dom.metrics.cpu.innerText = `${Math.round(avgCpu)}%`;
    }

    init();
})();
