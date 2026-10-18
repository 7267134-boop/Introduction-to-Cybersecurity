// sim_24_3_roaming.js
// Interactive simulation for IEEE 802.11 Roaming (Association/Reassociation in ESS)

(function() {
    var containerId = 'sim_container_24_3';
    var container = document.getElementById(containerId);
    if (!container) return;

    var state = {
        clientPos: { x: 15, y: 70 }, // percentage
        targetPos: { x: 15, y: 70 },
        associatedAP: 'AP1',
        logs: [],
        aps: [
            { id: 'AP1', x: 20, y: 35, mac: '00:11:AA:11', color: 'blue' },
            { id: 'AP2', x: 50, y: 35, mac: '00:11:BB:22', color: 'emerald' },
            { id: 'AP3', x: 80, y: 35, mac: '00:11:CC:33', color: 'violet' }
        ],
        dataInterval: null,
        walkInterval: null
    };

    function init() {
        logEvent('Client powered on. Scanning for ESSID "Corp-Net"...');
        logEvent('Associated with AP1 (Signal: Strong).');
        render();
        startDataFlow();
        
        // Setup click listener on the board for walking
        var board = document.getElementById('sim3_board');
        if(board) {
            board.addEventListener('click', function(e) {
                // don't walk if clicking logs or controls
                if(e.target.closest('#roam_logs_24_3')) return;
                
                var rect = board.getBoundingClientRect();
                var x = ((e.clientX - rect.left) / rect.width) * 100;
                var y = ((e.clientY - rect.top) / rect.height) * 100;
                
                // Restrict y to the "corridor" (bottom part)
                if(y < 55) y = 65;
                if(y > 85) y = 85;
                // Restrict x
                if(x < 5) x = 5;
                if(x > 95) x = 95;
                
                state.targetPos = { x: x, y: y };
                startWalking();
            });
        }
    }

    function render() {
        var html = '';
        html += '<div class="absolute inset-0 bg-slate-900 overflow-hidden font-sans" id="sim3_board" style="cursor: crosshair;">';
        
        // Background Grid
        html += '<div class="absolute inset-0 opacity-20" style="background-image: linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px); background-size: 40px 40px;"></div>';
        
        // DS (Distribution System / Switch)
        html += '<div class="absolute top-6 left-1/2 -translate-x-1/2 w-3/4 h-3 bg-slate-700 rounded-full flex items-center justify-center border border-slate-500 shadow-lg z-20">';
        html += '  <div class="absolute -top-6 text-white font-bold text-sm bg-slate-800 px-3 py-1 rounded border border-slate-600 shadow-md">Distribution System (Wired LAN)</div>';
        html += '</div>';

        // Draw APs
        state.aps.forEach(function(ap) {
            // Wiring to DS
            html += '<div class="absolute top-7 w-0.5 bg-slate-600 z-10" style="left: ' + ap.x + '%; height: ' + (ap.y - 10) + '%;"></div>';
            
            // AP Node
            var isAssoc = (state.associatedAP === ap.id);
            html += '<div id="' + ap.id + '" class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 transition-all duration-300" style="left: ' + ap.x + '%; top: ' + ap.y + '%;">';
            html += '  <div class="w-16 h-16 rounded-2xl border-4 ' + (isAssoc ? 'bg-' + ap.color + '-600 border-' + ap.color + '-400 shadow-[0_0_20px_rgba(59,130,246,0.5)] scale-110' : 'bg-slate-800 border-slate-600') + ' flex items-center justify-center transition-all duration-300">';
            html += '    <i class="fas fa-broadcast-tower text-2xl text-white"></i>';
            html += '  </div>';
            html += '  <div class="mt-2 text-white font-bold text-xs bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">' + ap.id + '</div>';
            html += '  <div class="text-[9px] text-slate-400 mt-0.5 font-mono">' + ap.mac + '</div>';
            
            // Coverage Zone (BSS)
            html += '  <div class="absolute top-8 w-64 h-64 md:w-96 md:h-96 rounded-full border border-' + ap.color + '-500/20 pointer-events-none transition-all duration-500" style="background-color: ' + (isAssoc ? 'rgba(59,130,246,0.05)' : 'rgba(255,255,255,0.01)') + '; transform: translateY(-50%);"></div>';
            html += '</div>';
        });

        // Corridor Area (UI hint)
        html += '<div class="absolute bottom-10 left-0 right-0 h-32 bg-slate-800/30 border-y border-slate-700 pointer-events-none flex items-center justify-center text-slate-600 font-bold text-2xl uppercase tracking-widest" style="z-index: 5;">Office Corridor - Click to Walk</div>';

        // Client
        html += '<div id="roam_client" class="absolute transform -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-100 ease-linear" style="left: ' + state.clientPos.x + '%; top: ' + state.clientPos.y + '%;">';
        html += '  <div class="w-14 h-14 bg-white rounded-full border-4 border-slate-900 shadow-xl flex items-center justify-center relative">';
        html += '    <i class="fas fa-laptop text-slate-800 text-xl"></i>';
        // Signal indicator
        html += '    <div class="absolute -top-4 -right-4 bg-slate-900 text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-slate-700 flex gap-1 items-center">';
        html += '      <i class="fas fa-signal"></i> ' + state.associatedAP;
        html += '    </div>';
        html += '  </div>';
        html += '</div>';

        // Packets container
        html += '<div id="packets_container_24_3" class="absolute inset-0 pointer-events-none z-25"></div>';

        // Logs panel
        html += '<div id="roam_logs_24_3" class="absolute bottom-4 left-4 w-80 h-40 bg-slate-900/90 backdrop-blur border border-slate-700 rounded-xl p-3 shadow-2xl z-40 flex flex-col">';
        html += '  <div class="text-xs font-bold text-slate-400 mb-2 border-b border-slate-700 pb-1 uppercase tracking-wider"><i class="fas fa-list-ul"></i> Roaming Events</div>';
        html += '  <div class="flex-1 overflow-y-auto font-mono text-[10px] space-y-1 dark-scroll" id="roam_logs_content_24_3"></div>';
        html += '</div>';

        html += '</div>';
        container.innerHTML = html;
        
        updateLogsUI();
    }

    function logEvent(msg) {
        var time = new Date().toLocaleTimeString('en-US', {hour12:false, minute:'2-digit', second:'2-digit'});
        state.logs.push({time: time, msg: msg});
        if(state.logs.length > 30) state.logs.shift();
        updateLogsUI();
    }

    function updateLogsUI() {
        var logContainer = document.getElementById('roam_logs_content_24_3');
        if(!logContainer) return;
        
        var html = '';
        state.logs.forEach(function(l) {
            var color = 'text-slate-300';
            if(l.msg.indexOf('Reassociation') > -1) color = 'text-yellow-400 font-bold';
            if(l.msg.indexOf('DS Update') > -1) color = 'text-blue-300';
            
            html += '<div class="' + color + '"><span class="text-slate-500">[' + l.time + ']</span> ' + l.msg + '</div>';
        });
        logContainer.innerHTML = html;
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    // Walking animation
    function startWalking() {
        if(state.walkInterval) clearInterval(state.walkInterval);
        
        state.walkInterval = setInterval(function() {
            var dx = state.targetPos.x - state.clientPos.x;
            var dy = state.targetPos.y - state.clientPos.y;
            var dist = Math.sqrt(dx*dx + dy*dy);
            
            if(dist < 0.5) {
                clearInterval(state.walkInterval);
                state.walkInterval = null;
                return;
            }
            
            // Move step
            var speed = 0.5;
            state.clientPos.x += (dx/dist) * speed;
            state.clientPos.y += (dy/dist) * speed;
            
            var clientEl = document.getElementById('roam_client');
            if(clientEl) {
                clientEl.style.left = state.clientPos.x + '%';
                clientEl.style.top = state.clientPos.y + '%';
            }
            
            checkRoaming();
            
        }, 30);
    }

    function checkRoaming() {
        // Find closest AP
        var closestAP = null;
        var minDist = Infinity;
        
        state.aps.forEach(function(ap) {
            var dx = ap.x - state.clientPos.x;
            var dy = ap.y - state.clientPos.y;
            var dist = Math.sqrt(dx*dx + dy*dy);
            if(dist < minDist) {
                minDist = dist;
                closestAP = ap;
            }
        });
        
        // If closest AP is different and within reasonable distance, roam
        if(closestAP && closestAP.id !== state.associatedAP) {
            // Need a bit of hysteresis to prevent flapping, let's say distance must be < 25% to switch
            if (minDist < 25) {
                performHandover(state.associatedAP, closestAP);
            }
        }
    }

    function performHandover(oldAP_id, newAP) {
        logEvent('--- Roaming Triggered ---');
        logEvent('Signal to ' + oldAP_id + ' dropping.');
        logEvent('Reassociation Request sent to ' + newAP.id);
        
        state.associatedAP = newAP.id;
        
        setTimeout(function() {
            logEvent(newAP.id + ' accepted Reassociation.');
            logEvent('DS Updated: Traffic routed to ' + newAP.id);
            render(); // full render to update active styling
        }, 500);
    }

    function startDataFlow() {
        if(state.dataInterval) clearInterval(state.dataInterval);
        
        state.dataInterval = setInterval(function() {
            // Send data from DS to Associated AP, then to Client
            var activeAP = state.aps.find(function(a) { return a.id === state.associatedAP; });
            if(!activeAP) return;
            
            createDataPacket(50, 6, activeAP.x, activeAP.y, function() {
                createDataPacket(activeAP.x, activeAP.y, state.clientPos.x, state.clientPos.y, null);
            });
            
        }, 1500);
    }

    function createDataPacket(fromX, fromY, toX, toY, onComplete) {
        var pContainer = document.getElementById('packets_container_24_3');
        if (!pContainer) return;

        var packet = document.createElement('div');
        packet.className = 'absolute w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] flex items-center justify-center';
        packet.innerHTML = '<div class="w-1 h-1 bg-white rounded-full"></div>';

        packet.style.left = fromX + '%';
        packet.style.top = fromY + '%';
        packet.style.transition = 'all 0.5s linear';
        packet.style.transform = 'translate(-50%, -50%)';

        pContainer.appendChild(packet);

        // Force reflow
        packet.getBoundingClientRect();

        // Animate
        packet.style.left = toX + '%';
        packet.style.top = toY + '%';

        // Cleanup
        setTimeout(function() {
            if (packet.parentNode) packet.parentNode.removeChild(packet);
            if (onComplete) onComplete();
        }, 500);
    }

    function resetSim() {
        if(state.walkInterval) clearInterval(state.walkInterval);
        if(state.dataInterval) clearInterval(state.dataInterval);
        state.clientPos = { x: 15, y: 70 };
        state.targetPos = { x: 15, y: 70 };
        state.associatedAP = 'AP1';
        state.logs = [];
        init();
    }

    window.initRoamingSim = function() {
        resetSim();
    };

    setTimeout(function() {
        if(container.offsetParent !== null) {
            init();
        }
    }, 500);

})();
