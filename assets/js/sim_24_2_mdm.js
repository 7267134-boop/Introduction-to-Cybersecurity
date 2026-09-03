// sim_24_2_mdm.js
// Interactive simulation for Mobile Device Management (MDM) Wipe/Lock

(function() {
    var containerId = 'sim_container_24_2';
    var container = document.getElementById(containerId);
    if (!container) return;

    var state = {
        deviceState: 'normal', // normal, locked, wiping, wiped
        deviceLocation: 'Unknown',
        battery: 42,
        logs: []
    };

    function init() {
        logEvent('System initialized. Connection to device "Dan-iPhone-Corp" established.');
        logEvent('WARNING: Device reported outside geofence zone (Tel Aviv - Taxi).');
        render();
    }

    function render() {
        var html = '';
        html += '<div class="absolute inset-0 bg-slate-900 overflow-hidden font-sans flex flex-col md:flex-row w-full" id="sim2_board">';
        
        // --- Left Panel: MDM Console ---
        html += '<div class="flex-1 border-r border-slate-700 bg-slate-950 flex flex-col relative">';
        html += '  <div class="bg-indigo-900/50 p-4 border-b border-indigo-800/50 flex justify-between items-center">';
        html += '    <h3 class="text-indigo-200 font-bold"><i class="fas fa-desktop mr-2"></i> MDM Admin Dashboard</h3>';
        html += '    <span class="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-xs border border-emerald-500/30">Admin: Active</span>';
        html += '  </div>';
        
        // Device Info Card
        html += '  <div class="p-6">';
        html += '    <div class="bg-slate-900 border border-slate-700 rounded-xl p-5 mb-6 shadow-lg relative overflow-hidden">';
        if(state.deviceState === 'wiped') {
            html += '      <div class="absolute inset-0 bg-red-900/20 z-0"></div>';
        }
        html += '      <div class="flex justify-between items-start relative z-10">';
        html += '        <div class="flex items-center gap-4">';
        html += '          <div class="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 text-2xl border border-slate-600"><i class="fab fa-apple"></i></div>';
        html += '          <div>';
        html += '            <h4 class="text-white font-bold text-lg">Dan-iPhone-Corp <span class="' + (state.deviceState === 'wiped' ? 'text-red-400' : 'text-emerald-400') + ' text-sm ml-2">&bull; ' + (state.deviceState === 'wiped' ? 'Offline' : 'Online') + '</span></h4>';
        html += '            <p class="text-slate-400 text-sm">Owner: Dan Cohen (VP Sales)</p>';
        html += '          </div>';
        html += '        </div>';
        html += '        <div class="text-right">';
        html += '          <div class="text-slate-300 text-sm"><i class="fas fa-battery-half mr-1 text-slate-500"></i> ' + state.battery + '%</div>';
        html += '          <div class="text-slate-300 text-sm mt-1"><i class="fas fa-map-marker-alt mr-1 text-slate-500"></i> ' + state.deviceLocation + '</div>';
        html += '        </div>';
        html += '      </div>';
        html += '    </div>';

        // Action Buttons
        html += '    <h4 class="text-slate-400 text-sm font-bold uppercase mb-3 tracking-wider">Remote Actions</h4>';
        html += '    <div class="grid grid-cols-2 gap-4 mb-6">';
        
        var isWipedOrWiping = (state.deviceState === 'wiped' || state.deviceState === 'wiping');
        var btnClassBase = "py-3 px-4 rounded-lg font-bold text-sm transition-all flex flex-col items-center justify-center gap-2 ";
        
        // Locate Button
        html += '      <button id="btn_locate_24_2" class="' + btnClassBase + (isWipedOrWiping ? "bg-slate-800 text-slate-600 cursor-not-allowed" : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700") + '" ' + (isWipedOrWiping ? "disabled" : "") + '>';
        html += '        <i class="fas fa-map-marked-alt text-xl"></i> Locate Device';
        html += '      </button>';
        
        // Lock Button
        html += '      <button id="btn_lock_24_2" class="' + btnClassBase + (isWipedOrWiping || state.deviceState === 'locked' ? "bg-slate-800 text-slate-600 cursor-not-allowed" : "bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700") + '" ' + (isWipedOrWiping || state.deviceState === 'locked' ? "disabled" : "") + '>';
        html += '        <i class="fas fa-lock text-xl"></i> ' + (state.deviceState === 'locked' ? 'Device Locked' : 'Remote Lock');
        html += '      </button>';
        
        // Wipe Button
        html += '      <button id="btn_wipe_24_2" class="col-span-2 ' + btnClassBase + (isWipedOrWiping ? "bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-800" : "bg-red-900/40 hover:bg-red-800/60 text-red-400 border border-red-800/50") + '" ' + (isWipedOrWiping ? "disabled" : "") + '>';
        html += '        <i class="fas fa-skull-crossbones text-xl"></i> ' + (state.deviceState === 'wiped' ? 'Data Erased' : (state.deviceState === 'wiping' ? 'Erasing...' : 'Emergency Corporate Wipe (Destructive)'));
        html += '      </button>';
        html += '    </div>';

        // Logs
        html += '    <h4 class="text-slate-400 text-sm font-bold uppercase mb-3 tracking-wider">Audit Log</h4>';
        html += '    <div class="bg-slate-900 border border-slate-800 rounded-lg p-3 h-48 overflow-y-auto font-mono text-[11px] dark-scroll" id="mdm_logs_24_2">';
        state.logs.forEach(function(log) {
            html += '      <div class="mb-1 text-slate-400 border-b border-slate-800/50 pb-1"><span class="text-slate-500">[' + log.time + ']</span> ' + log.msg + '</div>';
        });
        html += '    </div>';
        html += '  </div>';
        html += '</div>'; // End Left Panel

        // --- Right Panel: Physical Device View ---
        html += '<div class="w-full md:w-2/5 lg:w-1/3 bg-slate-900 flex items-center justify-center relative p-8">';
        
        // Reset Button
        html += '  <button id="btn_reset_24_2" class="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"><i class="fas fa-sync-alt"></i></button>';

        // Phone Frame
        html += '  <div class="w-[280px] h-[560px] bg-black rounded-[3rem] border-8 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col">';
        
        // Notch
        html += '    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20"></div>';
        
        // Screen Content
        html += '    <div class="flex-1 bg-slate-100 relative w-full h-full">';
        
        if (state.deviceState === 'normal') {
            // Home screen
            html += '      <div class="absolute inset-0 bg-gradient-to-b from-sky-400 to-blue-600 flex flex-col p-4 pt-10">';
            html += '        <div class="text-white text-center font-bold text-4xl mb-8 mt-4">' + new Date().toLocaleTimeString('he-IL', {hour: '2-digit', minute:'2-digit'}) + '</div>';
            html += '        <div class="grid grid-cols-4 gap-4 mt-4">';
            // App icons
            var colors = ['bg-green-500','bg-blue-400','bg-red-500','bg-orange-500','bg-purple-500','bg-pink-500','bg-yellow-400','bg-cyan-500'];
            var icons = ['fa-phone','fa-envelope','fa-calendar','fa-camera','fa-briefcase','fa-comments','fa-map','fa-cog'];
            for(var i=0; i<8; i++) {
                html += '          <div class="flex flex-col items-center gap-1">';
                html += '            <div class="w-12 h-12 rounded-2xl ' + colors[i] + ' flex items-center justify-center text-white shadow-sm ' + (i===4?'animate-pulse border-2 border-white':'') + '">';
                if(i===4) html += '              <i class="fas ' + icons[i] + ' text-xl"></i>'; // Corp App
                else html += '              <i class="fas ' + icons[i] + ' text-xl"></i>';
                html += '            </div>';
                html += '          </div>';
            }
            html += '        </div>';
            // Corp Data Notification
            html += '        <div class="absolute top-32 left-4 right-4 bg-white/90 backdrop-blur rounded-xl p-3 shadow-lg border-l-4 border-blue-500">';
            html += '          <div class="text-xs font-bold text-blue-600 mb-1">Corporate Email</div>';
            html += '          <div class="text-sm font-bold text-slate-800">Q3 Financial Reports</div>';
            html += '          <div class="text-xs text-slate-500 line-clamp-1">Attached is the highly confidential Q3...</div>';
            html += '        </div>';
            html += '      </div>';
        } 
        else if (state.deviceState === 'locked') {
            // Locked screen
            html += '      <div class="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center">';
            html += '        <i class="fas fa-lock text-6xl text-red-500 mb-6"></i>';
            html += '        <h2 class="text-white font-bold text-2xl mb-2">Device Locked</h2>';
            html += '        <p class="text-slate-400 text-sm">This device has been locked by corporate administrator.</p>';
            html += '        <div class="mt-12 text-white text-5xl font-light mb-8">' + new Date().toLocaleTimeString('he-IL', {hour: '2-digit', minute:'2-digit'}) + '</div>';
            html += '      </div>';
        }
        else if (state.deviceState === 'wiping') {
            // Wiping screen (Apple logo + progress bar)
            html += '      <div class="absolute inset-0 bg-black flex flex-col items-center justify-center p-6">';
            html += '        <i class="fab fa-apple text-6xl text-white mb-12"></i>';
            html += '        <div class="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">';
            html += '          <div class="h-full bg-white animate-[wipeProgress_3s_ease-in-out_forwards]"></div>';
            html += '        </div>';
            html += '      </div>';
        }
        else if (state.deviceState === 'wiped') {
            // Factory setup screen
            html += '      <div class="absolute inset-0 bg-white flex flex-col items-center justify-center p-6">';
            html += '        <h2 class="text-slate-800 font-light text-5xl mb-2">Hello</h2>';
            html += '        <p class="text-slate-400 text-sm mb-12">Slide to set up</p>';
            html += '        <div class="w-12 h-12 rounded-full border border-slate-300 flex items-center justify-center animate-bounce text-slate-400"><i class="fas fa-chevron-up"></i></div>';
            html += '      </div>';
        }

        html += '    </div>';
        
        // Home Indicator
        html += '    <div class="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-slate-400/50 rounded-full z-20"></div>';
        html += '  </div>';
        
        html += '</div>'; // End Right Panel

        html += '</div>';
        container.innerHTML = html;

        // Dynamic style for wipe progress
        if (!document.getElementById('wipeProgressStyle')) {
            var style = document.createElement('style');
            style.id = 'wipeProgressStyle';
            style.innerHTML = '@keyframes wipeProgress { 0% { width: 0%; } 100% { width: 100%; } }';
            document.head.appendChild(style);
        }

        // Attach event listeners safely
        var btnLocate = document.getElementById('btn_locate_24_2');
        if(btnLocate && !btnLocate.disabled) btnLocate.addEventListener('click', doLocate);

        var btnLock = document.getElementById('btn_lock_24_2');
        if(btnLock && !btnLock.disabled) btnLock.addEventListener('click', doLock);

        var btnWipe = document.getElementById('btn_wipe_24_2');
        if(btnWipe && !btnWipe.disabled) btnWipe.addEventListener('click', doWipe);

        document.getElementById('btn_reset_24_2').addEventListener('click', resetSim);
        
        var logContainer = document.getElementById('mdm_logs_24_2');
        if(logContainer) logContainer.scrollTop = logContainer.scrollHeight;
    }

    function logEvent(msg) {
        var time = new Date().toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'});
        state.logs.push({time: time, msg: msg});
    }

    function doLocate() {
        logEvent('Requesting GPS coordinates via MDM agent...');
        state.deviceLocation = '<span class="text-amber-400 animate-pulse">Locating...</span>';
        render();
        setTimeout(function() {
            state.deviceLocation = 'Dizengoff St 140, Tel Aviv';
            logEvent('SUCCESS: GPS fix acquired. Location: Dizengoff 140, TLV.');
            render();
        }, 1500);
    }

    function doLock() {
        logEvent('Sending REMOTE_LOCK command via APNS...');
        setTimeout(function() {
            state.deviceState = 'locked';
            logEvent('SUCCESS: Device confirmed lock. Biometrics disabled. Passcode required.');
            render();
        }, 800);
    }

    function doWipe() {
        if(!confirm("WARNING: This will permanently erase all data, cryptographic keys, and corporate profiles from the device. Continue?")) return;
        
        logEvent('CRITICAL: Sending REMOTE_WIPE (Destructive) command...');
        state.deviceState = 'wiping';
        render();
        
        setTimeout(function() {
            logEvent('Device acknowledged WIPE command. Cryptographic keys shredded.');
        }, 500);

        setTimeout(function() {
            state.deviceState = 'wiped';
            state.deviceLocation = 'Offline';
            logEvent('SUCCESS: Device wiped and factory reset completed. MDM Agent uninstalled. Device offline.');
            render();
        }, 3500); // 3s animation + buffer
    }

    function resetSim() {
        state.deviceState = 'normal';
        state.deviceLocation = 'Unknown';
        state.logs = [];
        init();
    }

    window.initMdmSim = function() {
        resetSim();
    };

    setTimeout(function() {
        if(container.offsetParent !== null) {
            init();
        }
    }, 500);

})();
