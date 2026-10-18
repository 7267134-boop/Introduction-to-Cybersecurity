// sim_24_4_wpa2_handshake.js
// Interactive step-by-step simulation for WPA2 4-Way Handshake

(function() {
    var containerId = 'sim_container_24_4';
    var container = document.getElementById(containerId);
    if (!container) return;

    var state = {
        step: 0, // 0 to 5
        ap: {
            mac: 'AP:MA:CC:11',
            pmk: '******** (Shared Secret)',
            anonce: '',
            ptk: '?',
            micVerified: false
        },
        sta: {
            mac: 'ST:AA:MM:22',
            pmk: '******** (Shared Secret)',
            snonce: '',
            ptk: '?'
        },
        portOpen: false
    };

    var stepsData = [
        {
            title: "Initial State (Pre-Shared Key)",
            desc: "Both the AP and the Client (STA) already share the PMK (Pairwise Master Key), derived from the Wi-Fi password. <br>The 802.1X Controlled Data Port is currently <strong>LOCKED</strong>. No internet traffic can pass.",
            btnText: "Start Handshake (Step 1)"
        },
        {
            title: "Step 1: AP sends Anonce",
            desc: "The AP generates a random number called <strong>Anonce</strong> (Authenticator Nonce) and sends it in plaintext to the STA.<br>The STA now has all 5 ingredients needed to build the session key (PTK): PMK, Both MACs, Anonce, and its own Snonce.",
            btnText: "Proceed to Step 2"
        },
        {
            title: "Step 2: STA sends Snonce + MIC",
            desc: "The STA generates its own random <strong>Snonce</strong> and silently calculates the PTK. It uses part of the PTK to sign the message (creates a <strong>MIC</strong> - Message Integrity Code). It sends Snonce + MIC to the AP.",
            btnText: "Proceed to Step 3"
        },
        {
            title: "Step 3: AP Verifies & Sends GTK",
            desc: "The AP receives the Snonce. It now calculates the PTK itself. It checks the MIC signature using the newly derived key. If it matches, the AP knows the STA has the correct PMK! The AP sends confirmation (and often the encrypted Group Key - GTK).",
            btnText: "Proceed to Step 4"
        },
        {
            title: "Step 4: STA Sends ACK",
            desc: "The STA receives the confirmation, installs the keys for encryption, and sends a final Acknowledgment (ACK) back to the AP. Both sides are now ready.",
            btnText: "Open 802.1X Port"
        },
        {
            title: "Handshake Complete: Port Open",
            desc: "The 802.1X Controlled Port is unlocked. All subsequent data traffic (web browsing, emails) is now strongly encrypted using AES-CCMP with the derived PTK. The PMK was never transmitted over the air!",
            btnText: "Restart Simulation"
        }
    ];

    function init() {
        render();
    }

    function render() {
        var stepData = stepsData[state.step];
        
        var html = '';
        html += '<div class="absolute inset-0 bg-slate-900 font-sans flex flex-col">';
        
        // --- Top Bar: Information & Controls ---
        html += '<div class="bg-slate-950 border-b border-slate-800 p-6 flex flex-col md:flex-row justify-between items-center gap-4 z-20">';
        html += '  <div class="flex-1">';
        html += '    <div class="text-xs text-blue-400 font-bold uppercase tracking-wider mb-1">Phase ' + state.step + ' of 5</div>';
        html += '    <h3 class="text-2xl font-bold text-white mb-2">' + stepData.title + '</h3>';
        html += '    <p class="text-slate-400 text-sm leading-relaxed max-w-2xl">' + stepData.desc + '</p>';
        html += '  </div>';
        html += '  <button id="btn_next_24_4" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all flex items-center gap-2 flex-shrink-0">';
        html += '    ' + stepData.btnText;
        if(state.step < 5) html += ' <i class="fas fa-arrow-right"></i>';
        else html += ' <i class="fas fa-undo"></i>';
        html += '  </button>';
        html += '</div>';

        // --- Main Visual Area ---
        html += '<div class="flex-1 relative flex items-center justify-between px-4 md:px-16 overflow-hidden">';
        
        // Background Grid
        html += '<div class="absolute inset-0 opacity-10" style="background-image: linear-gradient(#475569 1px, transparent 1px), linear-gradient(90deg, #475569 1px, transparent 1px); background-size: 30px 30px;"></div>';

        // 802.1X Port Visualization (Center)
        html += '<div class="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-48 border-x-2 border-dashed ' + (state.portOpen ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5') + ' z-0 flex flex-col items-center justify-center">';
        html += '  <div class="text-center bg-slate-900 p-2 rounded-xl border ' + (state.portOpen ? 'border-emerald-500/50' : 'border-red-500/50') + '">';
        html += '    <div class="text-[10px] text-slate-400 uppercase font-bold">802.1X Port</div>';
        if (state.portOpen) {
            html += '    <i class="fas fa-door-open text-4xl text-emerald-400 my-2"></i>';
            html += '    <div class="text-emerald-400 font-bold text-sm">OPEN (AES-CCMP)</div>';
        } else {
            html += '    <i class="fas fa-lock text-4xl text-red-500 my-2"></i>';
            html += '    <div class="text-red-500 font-bold text-sm">BLOCKED</div>';
        }
        html += '  </div>';
        // Air/Transmission line
        html += '  <div class="absolute top-1/3 w-[800px] h-0.5 bg-slate-700 -translate-y-1/2 z-[-1]"></div>';
        html += '</div>';

        // --- STA (Client) Side ---
        html += '<div class="z-10 bg-slate-800/90 backdrop-blur border ' + (state.step===2 || state.step===4 ? 'border-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.2)]' : 'border-slate-600') + ' p-6 rounded-2xl w-64 md:w-80 flex flex-col items-center transition-all">';
        html += '  <i class="fas fa-laptop text-5xl text-slate-300 mb-2"></i>';
        html += '  <h4 class="text-white font-bold text-lg">Supplicant (STA)</h4>';
        html += '  <div class="text-xs text-slate-400 font-mono mb-4">' + state.sta.mac + '</div>';
        
        // STA Memory/State
        html += '  <div class="w-full bg-slate-950 rounded-lg p-3 border border-slate-700 space-y-2">';
        html += '    <div class="flex justify-between items-center border-b border-slate-800 pb-1">';
        html += '      <span class="text-[10px] text-slate-500">PMK (Shared)</span>';
        html += '      <span class="text-xs font-mono text-emerald-400"><i class="fas fa-key"></i> ' + state.sta.pmk + '</span>';
        html += '    </div>';
        html += '    <div class="flex justify-between items-center border-b border-slate-800 pb-1">';
        html += '      <span class="text-[10px] text-slate-500">Snonce (Random)</span>';
        html += '      <span class="text-xs font-mono text-amber-400">' + (state.sta.snonce || '---') + '</span>';
        html += '    </div>';
        html += '    <div class="flex justify-between items-center">';
        html += '      <span class="text-[10px] text-slate-500">Calculated PTK</span>';
        if (state.sta.ptk === '?') {
            html += '      <span class="text-xs font-mono text-slate-600">Pending</span>';
        } else {
            html += '      <span class="text-xs font-mono text-violet-400 bg-violet-900/30 px-1 rounded animate-pulse"><i class="fas fa-lock"></i> ' + state.sta.ptk + '</span>';
        }
        html += '    </div>';
        html += '  </div>';
        html += '</div>';

        // --- Message Animator Container ---
        html += '<div id="msg_area_24_4" class="absolute inset-0 pointer-events-none z-30"></div>';

        // --- AP (Router) Side ---
        html += '<div class="z-10 bg-slate-800/90 backdrop-blur border ' + (state.step===1 || state.step===3 ? 'border-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.2)]' : 'border-slate-600') + ' p-6 rounded-2xl w-64 md:w-80 flex flex-col items-center transition-all">';
        html += '  <i class="fas fa-router text-5xl text-slate-300 mb-2"></i>';
        html += '  <h4 class="text-white font-bold text-lg">Authenticator (AP)</h4>';
        html += '  <div class="text-xs text-slate-400 font-mono mb-4">' + state.ap.mac + '</div>';
        
        // AP Memory/State
        html += '  <div class="w-full bg-slate-950 rounded-lg p-3 border border-slate-700 space-y-2">';
        html += '    <div class="flex justify-between items-center border-b border-slate-800 pb-1">';
        html += '      <span class="text-[10px] text-slate-500">PMK (Shared)</span>';
        html += '      <span class="text-xs font-mono text-emerald-400"><i class="fas fa-key"></i> ' + state.ap.pmk + '</span>';
        html += '    </div>';
        html += '    <div class="flex justify-between items-center border-b border-slate-800 pb-1">';
        html += '      <span class="text-[10px] text-slate-500">Anonce (Random)</span>';
        html += '      <span class="text-xs font-mono text-amber-400">' + (state.ap.anonce || '---') + '</span>';
        html += '    </div>';
        html += '    <div class="flex justify-between items-center border-b border-slate-800 pb-1">';
        html += '      <span class="text-[10px] text-slate-500">Calculated PTK</span>';
        if (state.ap.ptk === '?') {
            html += '      <span class="text-xs font-mono text-slate-600">Pending</span>';
        } else {
            html += '      <span class="text-xs font-mono text-violet-400 bg-violet-900/30 px-1 rounded animate-pulse"><i class="fas fa-lock"></i> ' + state.ap.ptk + '</span>';
        }
        html += '    </div>';
        html += '    <div class="flex justify-between items-center">';
        html += '      <span class="text-[10px] text-slate-500">MIC Verification</span>';
        if (state.ap.micVerified) {
            html += '      <span class="text-xs font-bold text-emerald-400"><i class="fas fa-check-circle"></i> Valid</span>';
        } else {
            html += '      <span class="text-xs font-mono text-slate-600">Waiting</span>';
        }
        html += '    </div>';
        html += '  </div>';
        html += '</div>';

        html += '</div>'; // End Main Visual
        html += '</div>';
        
        container.innerHTML = html;

        document.getElementById('btn_next_24_4').addEventListener('click', nextStep);
    }

    function generateNonce() {
        return Math.floor(Math.random() * 899999 + 100000).toString(16).toUpperCase() + 'A1B2';
    }

    function animateMessage(direction, label, onComplete) {
        var msgArea = document.getElementById('msg_area_24_4');
        if(!msgArea) return;

        var startX = direction === 'rtl' ? '80%' : '20%';
        var endX = direction === 'rtl' ? '20%' : '80%';

        var msg = document.createElement('div');
        msg.className = 'absolute top-1/3 transform -translate-y-1/2 -translate-x-1/2 bg-blue-600 text-white font-bold text-sm px-4 py-2 rounded-xl shadow-lg border-2 border-blue-400 flex items-center gap-2 whitespace-nowrap';
        msg.innerHTML = '<i class="fas fa-envelope"></i> ' + label;
        msg.style.left = startX;
        msg.style.transition = 'left 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
        
        msgArea.appendChild(msg);

        // reflow
        msg.getBoundingClientRect();
        
        msg.style.left = endX;

        setTimeout(function() {
            if(msg.parentNode) msg.parentNode.removeChild(msg);
            if(onComplete) onComplete();
        }, 1500);
    }

    function nextStep() {
        var btn = document.getElementById('btn_next_24_4');
        if(btn) btn.disabled = true; // prevent double click during animation

        if (state.step === 0) {
            // Move to Step 1
            state.ap.anonce = generateNonce();
            render();
            animateMessage('rtl', 'Msg 1: Anonce (' + state.ap.anonce + ')', function() {
                state.step = 1;
                render();
            });
        } 
        else if (state.step === 1) {
            // Move to Step 2
            state.sta.snonce = generateNonce();
            state.sta.ptk = 'PTK_A1B2C3D4_KEY'; // Simulate calculation
            render();
            animateMessage('ltr', 'Msg 2: Snonce + MIC (Signature)', function() {
                state.step = 2;
                render();
            });
        }
        else if (state.step === 2) {
            // Move to Step 3
            state.ap.ptk = state.sta.ptk; // AP derives same key
            state.ap.micVerified = true;
            render();
            animateMessage('rtl', 'Msg 3: Verify Success + GTK', function() {
                state.step = 3;
                render();
            });
        }
        else if (state.step === 3) {
            // Move to Step 4
            animateMessage('ltr', 'Msg 4: ACK', function() {
                state.step = 4;
                render();
            });
        }
        else if (state.step === 4) {
            // Move to Step 5
            state.portOpen = true;
            state.step = 5;
            render();
        }
        else if (state.step === 5) {
            // Restart
            state.step = 0;
            state.portOpen = false;
            state.ap.anonce = '';
            state.ap.ptk = '?';
            state.ap.micVerified = false;
            state.sta.snonce = '';
            state.sta.ptk = '?';
            render();
        }
    }

    window.initWPA2Sim = function() {
        state.step = 0;
        state.portOpen = false;
        state.ap.anonce = '';
        state.ap.ptk = '?';
        state.ap.micVerified = false;
        state.sta.snonce = '';
        state.sta.ptk = '?';
        init();
    };

    setTimeout(function() {
        if(container.offsetParent !== null) {
            init();
        }
    }, 500);

})();
