(function() {
    const container = document.getElementById('deep-sim-firewall-container');
    if (!container) return;

    let state = {
        rules: [
            { id: 1, action: 'ALLOW', src: '10.0.0.5', port: '80', desc: 'Web Traffic' },
            { id: 2, action: 'DENY', src: '192.168.1.100', port: 'ANY', desc: 'Blocked Attacker' },
            { id: 3, action: 'ALLOW', src: 'ANY', port: '443', desc: 'HTTPS Traffic' }
        ],
        isRunning: false,
        intervalId: null
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        renderRules();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[650px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Rules Table */
                    .fw-table { width: 100%; text-align: left; border-collapse: collapse; font-size: 12px; }
                    .fw-table th { background: #1e293b; padding: 10px; color: #94a3b8; border-bottom: 1px solid #334155; }
                    .fw-table td { padding: 10px; border-bottom: 1px solid #334155; }
                    .fw-table tr:last-child td { border-bottom: none; }
                    
                    .tag-allow { background: rgba(16, 185, 129, 0.2); color: #10b981; padding: 2px 6px; border-radius: 4px; font-weight: bold; border: 1px solid #10b981; }
                    .tag-deny { background: rgba(239, 68, 68, 0.2); color: #ef4444; padding: 2px 6px; border-radius: 4px; font-weight: bold; border: 1px solid #ef4444; }
                    
                    /* Network Viz */
                    .fw-net-area { display: flex; justify-content: space-between; align-items: center; position: relative; height: 150px; background: #0f172a; border-radius: 8px; border: 1px solid #334155; padding: 0 20px; overflow: hidden; }
                    
                    .fw-zone { display: flex; flex-direction: column; align-items: center; z-index: 10; width: 100px; }
                    .fw-zone i { font-size: 32px; margin-bottom: 5px; }
                    
                    .fw-device { width: 60px; height: 100%; position: absolute; left: 50%; top: 0; transform: translateX(-50%); background: #1e293b; border-left: 2px solid #10b981; border-right: 2px solid #10b981; z-index: 15; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(16,185,129,0.3); }
                    .fw-device i { font-size: 24px; color: #34d399; }
                    .fw-device span { font-size: 10px; font-weight: bold; margin-top: 5px; color: #94a3b8; }
                    
                    /* Packets */
                    .fw-packet { position: absolute; top: 50%; width: 40px; height: 25px; background: #fff; border-radius: 4px; transform: translateY(-50%); z-index: 20; display: flex; flex-direction: column; items-center; justify-content: center; font-size: 8px; color: black; font-family: monospace; font-weight: bold; text-align: center; border: 2px solid #fff; transition: left 1s linear, opacity 0.3s, transform 0.3s; }
                    
                    /* Logs */
                    .fw-logs { background: #000; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 11px; height: 150px; overflow-y: auto; border: 1px solid #334155; display: flex; flex-direction: column; gap: 2px; }
                    .log-row { display: flex; justify-content: space-between; padding: 2px 5px; border-radius: 2px; }
                    .log-row.allowed { background: rgba(16,185,129,0.1); color: #34d399; border-left: 2px solid #10b981; }
                    .log-row.denied { background: rgba(239,68,68,0.1); color: #f87171; border-left: 2px solid #ef4444; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-shield-alt text-emerald-400"></i> חומת אש (Firewall ACL)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col gap-4">
                    
                    <!-- Top: Network Visualization -->
                    <div class="fw-net-area" id="fw-anim-area">
                        <div class="fw-zone text-rose-400">
                            <i class="fas fa-globe"></i>
                            <div class="font-bold text-sm">Internet</div>
                            <div class="text-[9px] text-slate-500">Untrusted Zone</div>
                        </div>
                        
                        <div class="fw-device">
                            <i class="fas fa-shield-alt"></i>
                            <span>FW</span>
                        </div>
                        
                        <div class="fw-zone text-emerald-400">
                            <i class="fas fa-server"></i>
                            <div class="font-bold text-sm">Internal</div>
                            <div class="text-[9px] text-slate-500">Trusted Zone</div>
                        </div>
                    </div>
                    
                    <div class="flex flex-col lg:flex-row gap-4 h-full">
                        <!-- Left: Rules Config -->
                        <div class="lg:w-1/2 glass-panel p-4 rounded-xl border border-slate-600 flex flex-col">
                            <div class="flex justify-between items-center mb-4">
                                <h4 class="font-bold text-white text-sm"><i class="fas fa-list-ol text-emerald-400 mr-1"></i> חוקי גישה (Access Control List)</h4>
                                <button id="fw-btn-toggle" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1 rounded text-xs font-bold transition-colors shadow-lg">
                                    <i class="fas fa-play mr-1"></i> הפעל תעבורה
                                </button>
                            </div>
                            
                            <div class="text-xs text-slate-400 mb-2">חומת האש בודקת את החוקים מלמעלה למטה. החוק הראשון שמתאים - קובע.</div>
                            
                            <div class="overflow-x-auto border border-slate-700 rounded mb-4">
                                <table class="fw-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Action</th>
                                            <th>Source IP</th>
                                            <th>Dest Port</th>
                                        </tr>
                                    </thead>
                                    <tbody id="fw-rules-body">
                                        <!-- Injected -->
                                    </tbody>
                                    <tfoot>
                                        <tr class="bg-slate-800/50">
                                            <td class="text-slate-500">Def</td>
                                            <td><span class="tag-deny opacity-70">DENY</span></td>
                                            <td class="text-slate-500">ANY</td>
                                            <td class="text-slate-500">ANY</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                            
                            <div class="mt-auto bg-slate-800 p-3 rounded border border-slate-600">
                                <div class="text-xs font-bold text-slate-300 mb-2">הוסף חוק חדש (לראש הרשימה):</div>
                                <div class="flex gap-2">
                                    <select id="fw-add-action" class="bg-slate-900 border border-slate-600 rounded text-white text-xs p-1 outline-none">
                                        <option value="ALLOW">ALLOW</option>
                                        <option value="DENY">DENY</option>
                                    </select>
                                    <input type="text" id="fw-add-ip" placeholder="Src IP (e.g. 10.0.0.5 or ANY)" class="flex-1 bg-slate-900 border border-slate-600 rounded text-white text-xs p-1 outline-none font-mono">
                                    <input type="text" id="fw-add-port" placeholder="Port (e.g. 80)" class="w-16 bg-slate-900 border border-slate-600 rounded text-white text-xs p-1 outline-none font-mono text-center">
                                    <button id="fw-btn-add" class="bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded text-xs transition-colors"><i class="fas fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Right: Live Logs -->
                        <div class="lg:w-1/2 glass-panel p-4 rounded-xl border border-slate-600 flex flex-col">
                            <h4 class="font-bold text-white mb-2 text-sm"><i class="fas fa-terminal text-emerald-400 mr-1"></i> יומן אירועים (Firewall Logs)</h4>
                            <div class="fw-logs flex-1" id="fw-logs-container">
                                <!-- Injected -->
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.rulesBody = document.getElementById('fw-rules-body');
        dom.animArea = document.getElementById('fw-anim-area');
        dom.logsContainer = document.getElementById('fw-logs-container');
        
        dom.btnToggle = document.getElementById('fw-btn-toggle');
        dom.btnAdd = document.getElementById('fw-btn-add');
        
        dom.inputs = {
            action: document.getElementById('fw-add-action'),
            ip: document.getElementById('fw-add-ip'),
            port: document.getElementById('fw-add-port')
        };
    }

    function bindEvents() {
        dom.btnToggle.addEventListener('click', toggleSimulation);
        dom.btnAdd.addEventListener('click', addRule);
        
        // Delegation for delete buttons
        dom.rulesBody.addEventListener('click', (e) => {
            const btn = e.target.closest('.fw-del-rule');
            if (btn) {
                const id = parseInt(btn.dataset.id);
                state.rules = state.rules.filter(r => r.id !== id);
                renderRules();
            }
        });
    }
    
    function renderRules() {
        dom.rulesBody.innerHTML = '';
        state.rules.forEach((rule, idx) => {
            let actionTag = rule.action === 'ALLOW' ? '<span class="tag-allow">ALLOW</span>' : '<span class="tag-deny">DENY</span>';
            dom.rulesBody.innerHTML += `
                <tr>
                    <td>${idx + 1}</td>
                    <td>${actionTag}</td>
                    <td class="font-mono text-emerald-300">${rule.src}</td>
                    <td class="font-mono text-yellow-300">${rule.port}</td>
                    <td>
                        <button class="fw-del-rule text-rose-500 hover:text-rose-400 ml-2" data-id="${rule.id}"><i class="fas fa-times"></i></button>
                    </td>
                </tr>
            `;
        });
    }
    
    function addRule() {
        let ip = dom.inputs.ip.value.trim().toUpperCase() || 'ANY';
        let port = dom.inputs.port.value.trim().toUpperCase() || 'ANY';
        let action = dom.inputs.action.value;
        
        const newRule = {
            id: Date.now(),
            action: action,
            src: ip,
            port: port
        };
        
        // Add to top of list (highest priority)
        state.rules.unshift(newRule);
        renderRules();
        
        dom.inputs.ip.value = '';
        dom.inputs.port.value = '';
    }
    
    function toggleSimulation() {
        if (state.isRunning) {
            state.isRunning = false;
            clearInterval(state.intervalId);
            dom.btnToggle.innerHTML = '<i class="fas fa-play mr-1"></i> הפעל תעבורה';
            dom.btnToggle.className = "bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1 rounded text-xs font-bold transition-colors shadow-lg";
        } else {
            state.isRunning = true;
            dom.btnToggle.innerHTML = '<i class="fas fa-stop mr-1"></i> עצור';
            dom.btnToggle.className = "bg-rose-600 hover:bg-rose-500 text-white px-4 py-1 rounded text-xs font-bold transition-colors shadow-lg";
            
            state.intervalId = setInterval(generatePacket, 1500);
        }
    }
    
    function generatePacket() {
        // Randomly generate a packet based on common scenarios in rules + some random ones
        const scenarios = [
            { src: '10.0.0.5', port: '80' },
            { src: '192.168.1.100', port: '22' },
            { src: '10.0.0.5', port: '443' },
            { src: '8.8.8.8', port: '443' },
            { src: '203.0.113.50', port: '23' } // Telnet, should hit default drop
        ];
        
        const packetInfo = scenarios[Math.floor(Math.random() * scenarios.length)];
        
        // Evaluate packet against rules
        let decision = 'DENY'; // Default Deny
        let ruleMatched = 'Default';
        
        for (let i=0; i<state.rules.length; i++) {
            let r = state.rules[i];
            let ipMatch = (r.src === 'ANY' || r.src === packetInfo.src);
            let portMatch = (r.port === 'ANY' || r.port === packetInfo.port);
            
            if (ipMatch && portMatch) {
                decision = r.action;
                ruleMatched = `Rule ${i+1}`;
                break;
            }
        }
        
        animatePacket(packetInfo, decision, ruleMatched);
    }
    
    function animatePacket(packetInfo, decision, ruleMatched) {
        let packetEl = document.createElement('div');
        packetEl.className = 'fw-packet';
        packetEl.innerHTML = `<div>${packetInfo.src}</div><div class="text-emerald-400">:${packetInfo.port}</div>`;
        packetEl.style.left = '40px'; // Start at internet
        
        dom.animArea.appendChild(packetEl);
        
        // Animate to firewall
        setTimeout(() => {
            packetEl.style.left = 'calc(50% - 20px)'; // Center
        }, 50);
        
        // Arrive at firewall, evaluate
        setTimeout(() => {
            if (decision === 'ALLOW') {
                packetEl.style.borderColor = '#10b981';
                packetEl.style.color = '#10b981';
                packetEl.innerHTML = '<i class="fas fa-check"></i>';
                
                logPacket(packetInfo, decision, ruleMatched);
                
                // Continue to internal
                setTimeout(() => {
                    packetEl.style.left = 'calc(100% - 80px)';
                    setTimeout(() => {
                        if(dom.animArea.contains(packetEl)) dom.animArea.removeChild(packetEl);
                    }, 1000);
                }, 500);
                
            } else {
                packetEl.style.borderColor = '#ef4444';
                packetEl.style.color = '#ef4444';
                packetEl.innerHTML = '<i class="fas fa-shield-alt"></i>';
                packetEl.style.transform = 'translateY(-50%) scale(1.2)';
                
                logPacket(packetInfo, decision, ruleMatched);
                
                // Drop (Fade out)
                setTimeout(() => {
                    packetEl.style.transform = 'translateY(-50%) scale(0.5)';
                    packetEl.style.opacity = '0';
                    setTimeout(() => {
                        if(dom.animArea.contains(packetEl)) dom.animArea.removeChild(packetEl);
                    }, 300);
                }, 500);
            }
        }, 1050); // 1s travel time + 50ms buffer
    }
    
    function logPacket(packetInfo, decision, ruleMatched) {
        let time = new Date().toLocaleTimeString('en-US', { hour12: false });
        let rowClass = decision === 'ALLOW' ? 'allowed' : 'denied';
        
        let row = document.createElement('div');
        row.className = `log-row ${rowClass}`;
        row.innerHTML = `
            <span>[${time}] ${packetInfo.src}:${packetInfo.port}</span>
            <span class="font-bold">${decision} (${ruleMatched})</span>
        `;
        
        dom.logsContainer.appendChild(row);
        dom.logsContainer.scrollTop = dom.logsContainer.scrollHeight;
    }

    init();
})();
