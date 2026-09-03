// sim_24_1_wireless_threats.js
// Interactive simulation for Wireless Threats (Sniffing & Deauthentication)

(function() {
    var containerId = 'sim_container_24_1';
    var container = document.getElementById(containerId);
    if (!container) return;

    var state = {
        isRunning: true,
        isSniffing: false,
        isDeauthed: false,
        packets: [],
        sniffedData: [],
        clients: [
            { id: 'client1', name: 'Alice (Laptop)', x: 15, y: 70, color: 'emerald', mac: 'AA:BB:CC:DD:EE:01', data: 'Password: admin123' },
            { id: 'client2', name: 'Bob (Phone)', x: 85, y: 70, color: 'blue', mac: 'AA:BB:CC:DD:EE:02', data: 'Bank transfer: $500' }
        ],
        ap: { id: 'ap1', name: 'Cafe Free Wi-Fi', x: 50, y: 15, mac: '00:14:22:01:23:45' },
        attacker: { id: 'attacker', name: 'You (Attacker)', x: 50, y: 85, mac: 'FF:FF:FF:EE:EE:EE' },
        packetInterval: null
    };

    function init() {
        render();
        startTraffic();
    }

    function render() {
        var html = '';
        html += '<div class="absolute inset-0 bg-slate-900 overflow-hidden font-sans" id="sim1_board">';
        
        // Background grid and decorative elements
        html += '<div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(#38bdf8 1px, transparent 1px); background-size: 30px 30px;"></div>';
        
        // AP
        html += '<div class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10" style="left: ' + state.ap.x + '%; top: ' + state.ap.y + '%;">';
        html += '  <div class="w-16 h-16 bg-slate-800 rounded-2xl border-2 border-slate-600 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.3)] relative">';
        html += '    <i class="fas fa-wifi text-3xl text-sky-400"></i>';
        html += '    <div class="absolute -top-3 w-1 h-4 bg-slate-600 rounded-t-full right-3"></div>';
        html += '    <div class="absolute -top-3 w-1 h-4 bg-slate-600 rounded-t-full left-3"></div>';
        html += '  </div>';
        html += '  <div class="mt-2 text-white font-bold text-sm bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700 backdrop-blur-sm">' + state.ap.name + '</div>';
        html += '  <div class="text-xs text-slate-400 mt-1 font-mono">' + state.ap.mac + '</div>';
        html += '  <div id="ap_status" class="text-xs font-bold text-emerald-400 mt-1">Online</div>';
        // AP Coverage Area
        html += '  <div class="absolute top-8 w-[600px] h-[600px] bg-sky-500/5 rounded-full border border-sky-500/10 pointer-events-none" style="transform: translateY(-50%);"></div>';
        html += '</div>';

        // Clients
        state.clients.forEach(function(client) {
            html += '<div id="' + client.id + '" class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-opacity duration-300" style="left: ' + client.x + '%; top: ' + client.y + '%;">';
            html += '  <div class="w-14 h-14 bg-slate-800 rounded-full border-2 border-' + client.color + '-500 flex items-center justify-center shadow-lg relative">';
            if (client.name.indexOf('Phone') > -1) {
                html += '    <i class="fas fa-mobile-alt text-2xl text-' + client.color + '-400"></i>';
            } else {
                html += '    <i class="fas fa-laptop text-2xl text-' + client.color + '-400"></i>';
            }
            html += '    <div id="' + client.id + '_status" class="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900"></div>';
            html += '  </div>';
            html += '  <div class="mt-2 text-white font-bold text-xs bg-slate-800/80 px-2 py-1 rounded-full border border-slate-700">' + client.name + '</div>';
            html += '  <div class="text-[10px] text-slate-500 mt-1 font-mono">' + client.mac + '</div>';
            html += '</div>';
        });

        // Attacker (User)
        html += '<div class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20" style="left: ' + state.attacker.x + '%; top: ' + state.attacker.y + '%;">';
        html += '  <div class="w-16 h-16 bg-slate-950 rounded-lg border-2 border-red-500/50 flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)] relative group">';
        html += '    <i class="fas fa-user-secret text-3xl text-red-500"></i>';
        // Attacker Range
        html += '    <div class="absolute inset-0 w-32 h-32 -m-8 rounded-full border border-red-500/20 bg-red-500/5 pointer-events-none ' + (state.isSniffing ? 'animate-pulse' : '') + '" style="display:' + (state.isSniffing || state.isDeauthed ? 'block' : 'none') + '"></div>';
        html += '  </div>';
        html += '  <div class="mt-2 text-red-400 font-bold text-sm bg-slate-950 px-3 py-1 rounded-full border border-red-900/50">' + state.attacker.name + '</div>';
        html += '</div>';

        // Attack Controls Panel
        html += '<div class="absolute bottom-4 left-4 bg-slate-800/90 backdrop-blur-md p-4 rounded-xl border border-slate-700 shadow-2xl z-30 w-80">';
        html += '  <h3 class="text-white font-bold mb-3 border-b border-slate-600 pb-2"><i class="fas fa-terminal mr-2"></i> Attack Terminal</h3>';
        html += '  <div class="flex gap-2 mb-3">';
        html += '    <button id="btn_sniff_24_1" class="flex-1 bg-violet-600 hover:bg-violet-500 text-white py-2 px-3 rounded-lg text-sm font-bold transition-colors flex justify-center items-center gap-2 ' + (state.isSniffing ? 'ring-2 ring-violet-400 ring-offset-2 ring-offset-slate-800' : '') + '"><i class="fas fa-headphones"></i> ' + (state.isSniffing ? 'Stop Sniffing' : 'Start Sniffing') + '</button>';
        html += '    <button id="btn_deauth_24_1" class="flex-1 bg-red-600 hover:bg-red-500 text-white py-2 px-3 rounded-lg text-sm font-bold transition-colors flex justify-center items-center gap-2"><i class="fas fa-biohazard"></i> Deauth All</button>';
        html += '  </div>';
        html += '  <button id="btn_reset_24_1" class="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 py-1.5 px-3 rounded-lg text-xs transition-colors"><i class="fas fa-sync-alt mr-1"></i> Reset Environment</button>';
        html += '</div>';

        // Sniffer Data Panel
        html += '<div class="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-700 shadow-2xl z-30 w-80 flex flex-col" style="height: 250px;">';
        html += '  <div class="bg-slate-800 p-2 rounded-t-xl border-b border-slate-700 flex justify-between items-center">';
        html += '    <span class="text-violet-400 font-mono text-xs font-bold"><i class="fas fa-search mr-1"></i> Packet Inspector</span>';
        html += '    <span class="flex h-3 w-3 relative">';
        html += '      <span class="' + (state.isSniffing ? 'animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75' : '') + '"></span>';
        html += '      <span class="relative inline-flex rounded-full h-3 w-3 bg-' + (state.isSniffing ? 'violet' : 'slate') + '-500"></span>';
        html += '    </span>';
        html += '  </div>';
        html += '  <div id="sniff_log_24_1" class="flex-1 overflow-y-auto p-2 space-y-2 font-mono text-[10px] dark-scroll">';
        if (state.sniffedData.length === 0) {
            html += '    <div class="text-slate-500 text-center mt-8 italic">Waiting for intercepted packets...<br>(Open Wi-Fi transmits data in plaintext)</div>';
        }
        html += '  </div>';
        html += '</div>';

        // Packets Container
        html += '<div id="packets_container_24_1" class="absolute inset-0 pointer-events-none z-15"></div>';

        html += '</div>';
        container.innerHTML = html;

        // Attach listeners
        document.getElementById('btn_sniff_24_1').addEventListener('click', toggleSniffing);
        document.getElementById('btn_deauth_24_1').addEventListener('click', executeDeauth);
        document.getElementById('btn_reset_24_1').addEventListener('click', resetSim);
        
        updateSniffLog();
    }

    function createPacket(fromX, fromY, toX, toY, type, payload) {
        var pContainer = document.getElementById('packets_container_24_1');
        if (!pContainer) return;

        var packet = document.createElement('div');
        packet.className = 'absolute w-3 h-3 rounded-full flex items-center justify-center';
        
        // Style based on type
        if (type === 'data') {
            packet.classList.add('bg-emerald-400', 'shadow-[0_0_8px_#34d399]');
        } else if (type === 'deauth') {
            packet.classList.add('bg-red-500', 'shadow-[0_0_12px_#ef4444]');
            packet.innerHTML = '<i class="fas fa-times text-[8px] text-white"></i>';
            packet.style.width = '16px';
            packet.style.height = '16px';
        }

        packet.style.left = fromX + '%';
        packet.style.top = fromY + '%';
        packet.style.transition = 'all 1s linear';
        packet.style.transform = 'translate(-50%, -50%)';

        pContainer.appendChild(packet);

        // Force reflow
        packet.getBoundingClientRect();

        // Animate
        packet.style.left = toX + '%';
        packet.style.top = toY + '%';

        // If sniffing is active and this is a data packet, clone it towards the attacker midway
        if (state.isSniffing && type === 'data') {
            setTimeout(function() {
                // Determine which client sent this
                var clientName = fromX < 50 ? state.clients[0].name : state.clients[1].name;
                var clientData = fromX < 50 ? state.clients[0].data : state.clients[1].data;
                
                logSniffedData(clientName, clientData);
                
                var cloned = document.createElement('div');
                cloned.className = 'absolute w-3 h-3 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]';
                // Midway point approx
                cloned.style.left = ((fromX + toX)/2) + '%';
                cloned.style.top = ((fromY + toY)/2) + '%';
                cloned.style.transition = 'all 0.5s linear';
                cloned.style.transform = 'translate(-50%, -50%)';
                pContainer.appendChild(cloned);
                
                cloned.getBoundingClientRect();
                cloned.style.left = state.attacker.x + '%';
                cloned.style.top = state.attacker.y + '%';
                
                setTimeout(function() {
                    if (cloned.parentNode) cloned.parentNode.removeChild(cloned);
                }, 500);

            }, 500);
        }

        // Cleanup
        setTimeout(function() {
            if (packet.parentNode) packet.parentNode.removeChild(packet);
        }, 1000);
    }

    function startTraffic() {
        if (state.packetInterval) clearInterval(state.packetInterval);
        
        state.packetInterval = setInterval(function() {
            if (state.isDeauthed) return; // No traffic if deauthed
            
            // Randomly select a client to send data
            var client = state.clients[Math.floor(Math.random() * state.clients.length)];
            
            // Send Data: Client -> AP
            createPacket(client.x, client.y, state.ap.x, state.ap.y, 'data', client.data);
            
            // Send ACK: AP -> Client (slightly delayed)
            setTimeout(function() {
                if (state.isDeauthed) return;
                var ackContainer = document.getElementById('packets_container_24_1');
                if(!ackContainer) return;
                var ack = document.createElement('div');
                ack.className = 'absolute w-2 h-2 rounded-full bg-slate-400';
                ack.style.left = state.ap.x + '%';
                ack.style.top = state.ap.y + '%';
                ack.style.transition = 'all 0.8s linear';
                ack.style.transform = 'translate(-50%, -50%)';
                ackContainer.appendChild(ack);
                ack.getBoundingClientRect();
                ack.style.left = client.x + '%';
                ack.style.top = client.y + '%';
                setTimeout(function() {
                    if (ack.parentNode) ack.parentNode.removeChild(ack);
                }, 800);
            }, 1000);
            
        }, 2000);
    }

    function toggleSniffing() {
        state.isSniffing = !state.isSniffing;
        if(state.isSniffing) {
            logSystemMsg("Promiscuous mode enabled. Sniffing packets on Open Wi-Fi...");
        } else {
            logSystemMsg("Sniffing stopped.");
        }
        render(); // Re-render to update UI state
    }

    function executeDeauth() {
        if (state.isDeauthed) return;
        
        logSystemMsg("Initiating Mass Deauthentication attack...");
        logSystemMsg("Spoofing AP MAC: " + state.ap.mac);
        
        // Animate multiple red packets from Attacker to Clients
        var bursts = 0;
        var burstInterval = setInterval(function() {
            if (bursts > 5) {
                clearInterval(burstInterval);
                finishDeauth();
                return;
            }
            
            state.clients.forEach(function(client) {
                createPacket(state.attacker.x, state.attacker.y, client.x, client.y, 'deauth', null);
            });
            
            bursts++;
        }, 300);
    }

    function finishDeauth() {
        state.isDeauthed = true;
        logSystemMsg("SUCCESS: All clients disconnected.");
        
        // Update UI for clients
        state.clients.forEach(function(client) {
            var el = document.getElementById(client.id);
            if(el) {
                el.classList.add('opacity-50', 'grayscale');
            }
            var statusEl = document.getElementById(client.id + '_status');
            if(statusEl) {
                statusEl.className = 'absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse';
            }
        });
        
        // Update AP status
        var apStatus = document.getElementById('ap_status');
        if(apStatus) {
            apStatus.className = 'text-xs font-bold text-red-400 mt-1';
            apStatus.innerText = 'No Clients';
        }
    }

    function logSniffedData(source, data) {
        var time = new Date().toLocaleTimeString('en-US', {hour12:false});
        var entry = {
            type: 'data',
            time: time,
            source: source,
            data: data
        };
        state.sniffedData.unshift(entry); // Add to top
        if(state.sniffedData.length > 20) state.sniffedData.pop();
        updateSniffLog();
    }

    function logSystemMsg(msg) {
        var time = new Date().toLocaleTimeString('en-US', {hour12:false});
        var entry = {
            type: 'system',
            time: time,
            data: msg
        };
        state.sniffedData.unshift(entry);
        if(state.sniffedData.length > 20) state.sniffedData.pop();
        updateSniffLog();
    }

    function updateSniffLog() {
        var logContainer = document.getElementById('sniff_log_24_1');
        if (!logContainer) return;
        
        if (state.sniffedData.length === 0) return;
        
        var html = '';
        state.sniffedData.forEach(function(entry) {
            if (entry.type === 'system') {
                html += '<div class="bg-slate-800/80 p-1.5 rounded border border-slate-700 text-yellow-300">';
                html += '<span class="text-slate-500">[' + entry.time + ']</span> ';
                html += entry.data;
                html += '</div>';
            } else {
                html += '<div class="bg-slate-950 p-1.5 rounded border border-violet-900/50 text-violet-300">';
                html += '<span class="text-slate-500">[' + entry.time + ']</span> ';
                html += '<span class="text-emerald-400">SRC:</span> ' + entry.source + '<br>';
                html += '<span class="text-rose-400">PAYLOAD:</span> <span class="bg-rose-900/30 px-1">' + entry.data + '</span>';
                html += '</div>';
            }
        });
        logContainer.innerHTML = html;
    }

    function resetSim() {
        if (state.packetInterval) clearInterval(state.packetInterval);
        state.isSniffing = false;
        state.isDeauthed = false;
        state.sniffedData = [];
        init();
    }

    // Expose init function globally so it can be called when tab switches
    window.initWirelessSim = function() {
        resetSim();
    };

    // Auto-init if container exists and is visible
    setTimeout(function() {
        if(container.offsetParent !== null) {
            init();
        }
    }, 500);

})();
