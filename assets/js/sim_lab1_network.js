// sim_lab1_network.js
// Interactive Simulation: Network Sniffer & MITM

window.initNetworkSim = function() {
    var container = document.getElementById('sim_container_lab1');
    if (!container) return;
    container.innerHTML = '';

    // HTML Structure
    var html = `
        <div class="flex h-full w-full bg-[#0a0a0c] text-green-500 font-mono text-sm relative overflow-hidden">
            
            <!-- Left Side: Terminal -->
            <div class="flex-1 border-r border-slate-800 bg-black flex flex-col relative z-10 w-1/2">
                <div class="bg-slate-900 text-slate-300 p-2 text-xs border-b border-slate-800 font-sans flex justify-between items-center shadow-md">
                    <div class="flex gap-2 items-center">
                        <i class="fas fa-terminal text-green-500"></i>
                        <span>Attacker Console (root@kali)</span>
                    </div>
                    <span class="text-[10px] bg-red-900/50 text-red-400 px-2 py-0.5 rounded border border-red-800">PROMISCUOUS MODE: ON</span>
                </div>
                
                <div id="sim1-term-output" class="flex-1 p-4 overflow-y-auto leading-relaxed break-all scroll-smooth">
                    <div class="text-slate-400 mb-4">
                        <span class="text-green-500 font-bold">Welcome to the Network Analyzer VM.</span><br>
                        Available commands:<br>
                        <span class="text-yellow-400">help</span> - Show this message<br>
                        <span class="text-yellow-400">sniff [filter]</span> - Start sniffing network traffic. Examples: 'sniff', 'sniff tcp.port==80', 'sniff http'<br>
                        <span class="text-yellow-400">arp_poison &lt;ip&gt;</span> - Perform ARP spoofing on a target IP.<br>
                        <span class="text-yellow-400">stop</span> - Stop current operation.<br>
                        <br>
                        <span class="text-slate-500">Hint: Target IP is 192.168.1.105</span>
                    </div>
                </div>
                
                <div class="bg-slate-950 p-2 border-t border-slate-800 flex items-center">
                    <span class="text-green-500 mr-2 font-bold">root@kali:~#</span>
                    <input type="text" id="sim1-term-input" class="flex-1 bg-transparent border-none outline-none text-green-400 font-mono text-sm" autocomplete="off" spellcheck="false" placeholder="Type command here...">
                </div>
            </div>
            
            <!-- Right Side: Live Packet Feed -->
            <div class="w-1/2 bg-[#050505] flex flex-col relative">
                <div class="bg-slate-900 text-slate-300 p-2 text-xs border-b border-slate-800 font-sans flex justify-between items-center shadow-md">
                    <div class="flex gap-2 items-center">
                        <i class="fas fa-network-wired text-blue-400"></i>
                        <span>Live Packet Capture (eth0)</span>
                    </div>
                    <div class="flex gap-2">
                        <span id="sim1-stat-packets" class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">Packets: 0</span>
                        <span id="sim1-stat-mitm" class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">MITM: OFF</span>
                    </div>
                </div>
                
                <!-- Table Header -->
                <div class="flex text-[10px] bg-slate-900 text-slate-400 border-b border-slate-800 px-2 py-1 select-none">
                    <div class="w-12">No.</div>
                    <div class="w-20">Time</div>
                    <div class="w-32">Source</div>
                    <div class="w-32">Destination</div>
                    <div class="w-16">Proto</div>
                    <div class="flex-1">Info</div>
                </div>
                
                <!-- Packet List -->
                <div id="sim1-packet-list" class="flex-1 overflow-y-auto scroll-smooth text-[11px] leading-tight select-none">
                    <!-- Packets go here -->
                </div>
                
                <!-- Packet Details (Bottom Right) -->
                <div id="sim1-packet-details" class="h-1/3 bg-[#0a0a0c] border-t border-slate-800 p-2 overflow-y-auto text-[11px] font-mono text-slate-400 hidden">
                    <div class="font-bold text-blue-400 mb-1 border-b border-slate-800 pb-1">Packet Payload / Hex Dump</div>
                    <div id="sim1-packet-hex" class="whitespace-pre">Select a packet to view details.</div>
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    // Elements
    var elOutput = document.getElementById('sim1-term-output');
    var elInput = document.getElementById('sim1-term-input');
    var elPacketList = document.getElementById('sim1-packet-list');
    var elPacketDetails = document.getElementById('sim1-packet-details');
    var elPacketHex = document.getElementById('sim1-packet-hex');
    var statPackets = document.getElementById('sim1-stat-packets');
    var statMitm = document.getElementById('sim1-stat-mitm');

    // State
    var isSniffing = false;
    var filter = '';
    var isMitm = false;
    var packetCount = 0;
    var packetTimer = null;
    var targetIp = '192.168.1.105';
    var routerIp = '192.168.1.1';
    var attackerIp = '192.168.1.50';

    // Helper functions
    function printTerm(text, isHtml) {
        var d = document.createElement('div');
        d.className = 'mb-1';
        if (isHtml) d.innerHTML = text;
        else d.textContent = text;
        elOutput.appendChild(d);
        elOutput.scrollTop = elOutput.scrollHeight;
    }

    function printCmd(cmd) {
        var d = document.createElement('div');
        d.className = 'text-green-700 font-bold mt-2 mb-1';
        d.textContent = 'root@kali:~# ' + cmd;
        elOutput.appendChild(d);
    }

    function generateHexDump(payloadText) {
        var hexDump = '';
        for (var i = 0; i < payloadText.length; i += 16) {
            var chunk = payloadText.substring(i, i + 16);
            var hexLine = '';
            var asciiLine = '';
            
            for (var j = 0; j < 16; j++) {
                if (j < chunk.length) {
                    var code = chunk.charCodeAt(j);
                    var hex = code.toString(16).padStart(2, '0');
                    hexLine += hex + ' ';
                    asciiLine += (code >= 32 && code <= 126) ? chunk[j] : '.';
                } else {
                    hexLine += '   ';
                    asciiLine += ' ';
                }
            }
            
            var offset = i.toString(16).padStart(4, '0');
            hexDump += `<span class="text-slate-600">${offset}</span>  <span class="text-green-500">${hexLine}</span>  <span class="text-blue-300">${asciiLine}</span>\n`;
        }
        return hexDump;
    }

    function addPacket(src, dst, proto, info, payload, bgColor) {
        if (!isSniffing) return;
        
        // Filter logic
        if (filter !== '') {
            if (filter.includes('tcp.port==80') || filter.includes('http')) {
                if (proto !== 'HTTP' && proto !== 'TCP') return;
            } else if (filter.includes('arp')) {
                if (proto !== 'ARP') return;
            }
        }

        packetCount++;
        statPackets.textContent = 'Packets: ' + packetCount;

        var row = document.createElement('div');
        row.className = `flex px-2 py-1 border-b border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors ${bgColor || 'bg-transparent text-slate-300'}`;
        
        var timeStr = new Date().toISOString().split('T')[1].substring(0, 12);
        
        row.innerHTML = `
            <div class="w-12 text-slate-500">${packetCount}</div>
            <div class="w-20 text-slate-400">${timeStr}</div>
            <div class="w-32 truncate" title="${src}">${src}</div>
            <div class="w-32 truncate" title="${dst}">${dst}</div>
            <div class="w-16 font-bold ${proto==='HTTP' ? 'text-green-400' : (proto==='ARP' ? 'text-yellow-400' : 'text-blue-400')}">${proto}</div>
            <div class="flex-1 truncate" title="${info}">${info}</div>
        `;

        row.onclick = function() {
            // Remove active class from all
            Array.from(elPacketList.children).forEach(c => c.classList.remove('bg-blue-900/50'));
            row.classList.add('bg-blue-900/50');
            
            elPacketDetails.classList.remove('hidden');
            if (payload) {
                elPacketHex.innerHTML = generateHexDump(payload);
            } else {
                elPacketHex.innerHTML = '<span class="text-slate-500">No payload data available for this packet.</span>';
            }
        };

        elPacketList.appendChild(row);
        
        // Auto scroll if near bottom
        if (elPacketList.scrollHeight - elPacketList.scrollTop < elPacketList.clientHeight + 100) {
            elPacketList.scrollTop = elPacketList.scrollHeight;
        }
        
        // If MITM is active and this is an interesting HTTP POST, print to terminal!
        if (isMitm && proto === 'HTTP' && info.includes('POST /login')) {
            printTerm(`<div class="bg-red-900/40 border border-red-500 p-2 mt-2 rounded">
                <span class="text-red-500 font-bold">[!] INTERCEPTED CREDENTIALS [!]</span><br>
                <span class="text-white">Target: ${src}</span><br>
                <span class="text-yellow-400">Data: ${payload.split('\\r\\n\\r\\n')[1] || 'username=admin&password=secret'}</span>
            </div>`, true);
        }
    }

    // Traffic generator
    function generateTraffic() {
        if (!isSniffing) return;
        
        var rand = Math.random();
        
        if (isMitm) {
            // MITM Traffic (Victim -> Attacker -> Router)
            if (rand < 0.1) {
                addPacket(targetIp, attackerIp, 'ARP', `Who has ${routerIp}? Tell ${targetIp}`, null, 'bg-yellow-900/20 text-yellow-300');
            } else if (rand < 0.3) {
                addPacket(targetIp, attackerIp, 'DNS', 'Standard query A www.bank.local', '...DNS Query: www.bank.local...');
                addPacket(attackerIp, routerIp, 'DNS', 'Standard query A www.bank.local (Forwarded)', '...DNS Query: www.bank.local...');
            } else if (rand < 0.5) {
                addPacket(targetIp, attackerIp, 'TCP', '54321 → 80 [SYN]', null);
                addPacket(attackerIp, targetIp, 'TCP', '80 → 54321 [SYN, ACK]', null);
                addPacket(targetIp, attackerIp, 'TCP', '54321 → 80 [ACK]', null);
            } else if (rand < 0.6) {
                var passPayload = "POST /login.php HTTP/1.1\\r\\nHost: www.bank.local\\r\\nContent-Type: application/x-www-form-urlencoded\\r\\n\\r\\nusername=johndoe&password=hunter2";
                addPacket(targetIp, attackerIp, 'HTTP', 'POST /login.php HTTP/1.1', passPayload, 'bg-red-900/30 text-red-300');
            } else if (rand < 0.8) {
                addPacket('10.0.0.5', '10.0.0.255', 'UDP', 'Source port: 57621  Destination port: 57621', '...UDP Broadcast data...');
            }
        } else {
            // Normal Traffic (Victim -> Router directly, attacker only sees broadcasts unless filter is loose)
            if (rand < 0.2) {
                addPacket(targetIp, '255.255.255.255', 'ARP', `Who has ${routerIp}? Tell ${targetIp}`, null, 'bg-yellow-900/20 text-yellow-300');
            } else if (rand < 0.4) {
                addPacket(routerIp, targetIp, 'ARP', `${routerIp} is at 00:11:22:33:44:55`, null, 'bg-yellow-900/20 text-yellow-300');
            } else if (rand < 0.6) {
                // Background noise
                addPacket('192.168.1.15', '239.255.255.250', 'SSDP', 'M-SEARCH * HTTP/1.1', '...SSDP Discovery...');
            } else if (rand < 0.8) {
                // Background noise
                addPacket('192.168.1.1', '224.0.0.1', 'IGMPv2', 'Membership Query', '...IGMP Data...');
            }
        }
        
        // Schedule next packet
        packetTimer = setTimeout(generateTraffic, Math.random() * 800 + 200);
    }

    // Command Parser
    elInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            var cmd = this.value.trim();
            this.value = '';
            if (!cmd) return;
            
            printCmd(cmd);
            
            var args = cmd.split(' ');
            var command = args[0].toLowerCase();
            
            switch (command) {
                case 'help':
                    printTerm(`Available commands:<br>
                        <span class="text-yellow-400">help</span> - Show this message<br>
                        <span class="text-yellow-400">sniff [filter]</span> - Start sniffing network traffic.<br>
                        <span class="text-yellow-400">arp_poison &lt;ip&gt;</span> - Perform ARP spoofing on a target IP.<br>
                        <span class="text-yellow-400">stop</span> - Stop sniffing / poisoning.`, true);
                    break;
                case 'sniff':
                    if (isSniffing) {
                        printTerm('Already sniffing. Stop first.');
                        break;
                    }
                    filter = args.slice(1).join(' ');
                    isSniffing = true;
                    elPacketList.innerHTML = '';
                    packetCount = 0;
                    statPackets.textContent = 'Packets: 0';
                    printTerm('Listening on eth0 in promiscuous mode...', false);
                    if (filter) printTerm('Filter applied: ' + filter, false);
                    generateTraffic();
                    break;
                case 'arp_poison':
                    if (args[1] !== targetIp) {
                        printTerm('Target IP not found or unresponsive. (Hint: use 192.168.1.105)');
                        break;
                    }
                    printTerm('Crafting malicious ARP packets...', false);
                    setTimeout(() => {
                        printTerm(`[+] Sent ARP Reply to ${targetIp}: Router ${routerIp} is at our MAC!`, false);
                        printTerm(`[+] Sent ARP Reply to ${routerIp}: Target ${targetIp} is at our MAC!`, false);
                        printTerm('<span class="text-red-500 font-bold">MITM ATTACK ACTIVE. Intercepting traffic...</span>', true);
                        isMitm = true;
                        statMitm.textContent = 'MITM: ACTIVE';
                        statMitm.className = 'text-[10px] bg-red-900 text-white px-2 py-0.5 rounded border border-red-700 font-bold animate-pulse';
                    }, 1000);
                    break;
                case 'stop':
                    isSniffing = false;
                    isMitm = false;
                    clearTimeout(packetTimer);
                    statMitm.textContent = 'MITM: OFF';
                    statMitm.className = 'text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700';
                    printTerm('Stopped all operations.');
                    break;
                case 'clear':
                    elOutput.innerHTML = '';
                    elPacketList.innerHTML = '';
                    packetCount = 0;
                    statPackets.textContent = 'Packets: 0';
                    break;
                default:
                    printTerm('Command not found: ' + command);
            }
        }
    });
    
    // Focus input on click anywhere in terminal
    document.querySelector('.flex-1.border-r').addEventListener('click', function() {
        elInput.focus();
    });
};
