// sim_26_4_defenses.js
// Interactive Simulation: Memory Defenses (/GS Stack Canary)

window.initDefensesSim = function() {
    var container = document.getElementById('sim_container_26_4');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden">
            
            <!-- Left Panel: Attacker Console & Compiler Options -->
            <div class="w-1/3 bg-slate-800 border-r border-slate-700 p-4 flex flex-col z-10">
                <div class="bg-indigo-950/40 border border-indigo-500/50 rounded-lg p-3 mb-4">
                    <h4 class="font-bold text-indigo-400 mb-2 border-b border-indigo-500/30 pb-1 text-xs uppercase">Compiler Settings</h4>
                    <label class="flex items-center gap-2 cursor-pointer mb-2">
                        <input type="checkbox" id="sim4-gs-toggle" class="form-checkbox text-indigo-500 rounded bg-slate-900 border-slate-600">
                        <span class="text-slate-300 text-xs font-bold">Enable Security Cookie (/GS)</span>
                    </label>
                    <p class="text-[10px] text-slate-500 leading-tight">Places a random 'Canary' value between the buffer and the Return Address.</p>
                </div>
                
                <div class="flex-1 bg-black border border-slate-700 rounded-lg p-3 flex flex-col">
                    <h4 class="font-bold text-rose-400 mb-2 border-b border-rose-900 pb-1 text-xs uppercase"><i class="fas fa-skull mr-1"></i> Attacker Console</h4>
                    
                    <div class="flex-1 text-[10px] font-mono text-slate-500 overflow-y-auto" id="sim4-term-out">
                        <div>Ready to send payload...</div>
                    </div>
                    
                    <div class="mt-2">
                        <label class="block text-xs text-slate-400 mb-1">Payload Size:</label>
                        <div class="flex gap-2">
                            <button class="bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded text-xs transition-colors flex-1" onclick="window.sim4Attack(4)">Normal (4B)</button>
                            <button class="bg-rose-600 hover:bg-rose-500 text-white font-bold px-2 py-1 rounded text-xs transition-colors flex-1" onclick="window.sim4Attack(12)">OVERFLOW (12B)</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Side: Memory Stack Visualization -->
            <div class="flex-1 bg-slate-950 p-6 flex flex-col items-center justify-center relative">
                <h3 class="absolute top-4 left-6 text-slate-500 font-bold uppercase tracking-widest text-xs">Process Memory (Stack)</h3>
                
                <!-- The Stack Array -->
                <div class="flex flex-col gap-1 w-48 relative">
                    <!-- Flow indicator pointing to EIP -->
                    <div id="sim4-eip-pointer" class="absolute -right-24 bottom-2 text-emerald-400 font-bold text-xs flex items-center transition-all duration-500">
                        <i class="fas fa-arrow-left mr-2"></i> CPU EIP
                    </div>

                    <!-- Top of stack (Lower Memory Addresses) -->
                    <div class="text-center text-[10px] text-slate-600 mb-2">Lower Memory Addresses</div>
                    
                    <!-- Buffer (4 bytes) -->
                    <div class="flex border-2 border-slate-700 rounded overflow-hidden shadow-lg z-10" id="sim4-mem-buffer">
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="b0">00</div>
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="b1">00</div>
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="b2">00</div>
                        <div class="w-12 h-10 bg-slate-800 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="b3">00</div>
                    </div>
                    <div class="text-center text-[10px] font-bold text-blue-400 mb-2">char buffer[4]</div>
                    
                    <!-- Canary (Optional, 4 bytes) -->
                    <div id="sim4-mem-canary" class="flex border-2 border-slate-700 rounded overflow-hidden opacity-30 h-0 transition-all duration-500">
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="c0">??</div>
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="c1">??</div>
                        <div class="w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="c2">??</div>
                        <div class="w-12 h-10 bg-slate-800 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors" id="c3">??</div>
                    </div>
                    <div id="sim4-lbl-canary" class="text-center text-[10px] font-bold text-indigo-400 mb-2 opacity-0 h-0 transition-all duration-500">/GS Security Cookie</div>

                    <!-- Return Address (4 bytes) -->
                    <div class="flex border-2 border-emerald-500 rounded overflow-hidden shadow-lg z-10" id="sim4-mem-ret">
                        <div class="w-12 h-10 bg-emerald-900/40 border-r border-emerald-500/50 flex items-center justify-center font-mono font-bold text-emerald-400 transition-colors" id="r0">08</div>
                        <div class="w-12 h-10 bg-emerald-900/40 border-r border-emerald-500/50 flex items-center justify-center font-mono font-bold text-emerald-400 transition-colors" id="r1">04</div>
                        <div class="w-12 h-10 bg-emerald-900/40 border-r border-emerald-500/50 flex items-center justify-center font-mono font-bold text-emerald-400 transition-colors" id="r2">8A</div>
                        <div class="w-12 h-10 bg-emerald-900/40 flex items-center justify-center font-mono font-bold text-emerald-400 transition-colors" id="r3">2C</div>
                    </div>
                    <div class="text-center text-[10px] font-bold text-emerald-400 mb-2">Return Address (EIP)</div>
                    
                    <div class="text-center text-[10px] text-slate-600 mt-2">Higher Memory Addresses</div>
                </div>

                <!-- Overlay Alert -->
                <div id="sim4-alert" class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300 z-50">
                    <div id="sim4-alert-icon" class="text-6xl mb-4"></div>
                    <h2 id="sim4-alert-title" class="text-3xl font-black mb-2"></h2>
                    <p id="sim4-alert-desc" class="text-slate-300"></p>
                    <button class="mt-6 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-bold pointer-events-auto" onclick="window.sim4Reset()">Reset Simulation</button>
                </div>

            </div>
        </div>
    `;

    container.innerHTML = html;

    var toggleGs = document.getElementById('sim4-gs-toggle');
    var memCanary = document.getElementById('sim4-mem-canary');
    var lblCanary = document.getElementById('sim4-lbl-canary');
    var elOut = document.getElementById('sim4-term-out');
    var alertBox = document.getElementById('sim4-alert');
    
    var originalRet = ['08', '04', '8A', '2C'];
    var currentCanary = ['4A', 'F1', '9B', '22'];
    var isGsEnabled = false;

    toggleGs.addEventListener('change', function(e) {
        isGsEnabled = e.target.checked;
        if (isGsEnabled) {
            memCanary.classList.remove('opacity-30', 'h-0');
            memCanary.classList.add('opacity-100', 'h-10', 'mb-2');
            memCanary.className = 'flex border-2 border-indigo-500 rounded overflow-hidden shadow-lg h-10 transition-all duration-500';
            
            for(var i=0; i<4; i++) {
                var el = document.getElementById('c'+i);
                el.className = 'w-12 h-10 bg-indigo-900/40 border-r border-indigo-500/50 flex items-center justify-center font-mono font-bold text-indigo-400 transition-colors';
                el.textContent = currentCanary[i];
            }
            document.getElementById('c3').classList.remove('border-r'); // last one

            lblCanary.classList.remove('opacity-0', 'h-0');
            lblCanary.classList.add('opacity-100', 'h-auto');
            logTerm('Compiler /GS flag enabled. Recompiling...');
            logTerm('Security Cookie inserted into stack frame.');
        } else {
            memCanary.className = 'flex border-2 border-slate-700 rounded overflow-hidden opacity-30 h-0 transition-all duration-500';
            lblCanary.classList.remove('opacity-100', 'h-auto');
            lblCanary.classList.add('opacity-0', 'h-0');
            logTerm('Compiler /GS flag disabled. Recompiling...');
            logTerm('Warning: Stack frame is unprotected.');
        }
    });

    function logTerm(msg) {
        var d = document.createElement('div');
        d.innerHTML = '> ' + msg;
        elOut.appendChild(d);
        elOut.scrollTop = elOut.scrollHeight;
    }

    function setBox(id, val, isMalicious) {
        var el = document.getElementById(id);
        el.textContent = val;
        if (isMalicious) {
            el.classList.add('bg-rose-900', 'text-white');
            el.classList.remove('text-slate-500', 'bg-slate-800', 'text-indigo-400', 'bg-indigo-900/40', 'text-emerald-400', 'bg-emerald-900/40');
        } else {
            // reset
            el.classList.remove('bg-rose-900', 'text-white');
            // Assuming reset logic handles base colors elsewhere
        }
    }

    window.sim4Reset = function() {
        alertBox.classList.add('opacity-0', 'pointer-events-none');
        
        // Reset Buffer
        for(var i=0; i<4; i++) {
            var el = document.getElementById('b'+i);
            el.textContent = '00';
            el.className = 'w-12 h-10 bg-slate-800 border-r border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500 transition-colors';
        }
        document.getElementById('b3').classList.remove('border-r');

        // Reset Ret
        for(var i=0; i<4; i++) {
            var el = document.getElementById('r'+i);
            el.textContent = originalRet[i];
            el.className = 'w-12 h-10 bg-emerald-900/40 border-r border-emerald-500/50 flex items-center justify-center font-mono font-bold text-emerald-400 transition-colors';
        }
        document.getElementById('r3').classList.remove('border-r');

        // Reset Canary
        if (isGsEnabled) {
            for(var i=0; i<4; i++) {
                var el = document.getElementById('c'+i);
                el.textContent = currentCanary[i];
                el.className = 'w-12 h-10 bg-indigo-900/40 border-r border-indigo-500/50 flex items-center justify-center font-mono font-bold text-indigo-400 transition-colors';
            }
            document.getElementById('c3').classList.remove('border-r');
        }

        document.getElementById('sim4-eip-pointer').style.bottom = '2px';
        document.getElementById('sim4-eip-pointer').innerHTML = '<i class="fas fa-arrow-left mr-2"></i> CPU EIP';
        document.getElementById('sim4-eip-pointer').className = 'absolute -right-24 bottom-2 text-emerald-400 font-bold text-xs flex items-center transition-all duration-500';

        logTerm('Simulation reset.');
    };

    window.sim4Attack = function(bytes) {
        logTerm(`Sending payload: ${bytes} bytes of 'A' (0x41)`);
        
        var delay = 0;
        
        // Fill buffer
        for(let i=0; i<4; i++) {
            setTimeout(() => setBox('b'+i, '41', true), delay);
            delay += 100;
        }

        if (bytes > 4) {
            // It overflows!
            if (isGsEnabled) {
                // Overwrites Canary
                for(let i=0; i<4; i++) {
                    setTimeout(() => setBox('c'+i, '41', true), delay);
                    delay += 100;
                }
            }
            
            // Overwrites Ret (if enough bytes, we assume 12 bytes writes over everything)
            for(let i=0; i<4; i++) {
                setTimeout(() => setBox('r'+i, '41', true), delay);
                delay += 100;
            }
        }

        setTimeout(() => {
            logTerm('Function returning... Checking stack integrity...');
            
            if (isGsEnabled && bytes > 4) {
                // Canary check fails
                logTerm('<span class="text-rose-400 font-bold">CRITICAL: Security Cookie mismatch!</span>');
                logTerm('Halting execution before return.');
                
                setTimeout(() => {
                    document.getElementById('sim4-alert-icon').innerHTML = '<i class="fas fa-shield-alt text-indigo-500"></i>';
                    document.getElementById('sim4-alert-title').className = 'text-3xl font-black mb-2 text-indigo-400';
                    document.getElementById('sim4-alert-title').textContent = 'STACK SMASHING DETECTED';
                    document.getElementById('sim4-alert-desc').textContent = 'The /GS Canary was corrupted. The OS halted the process, preventing the exploit!';
                    alertBox.classList.remove('opacity-0', 'pointer-events-none');
                }, 500);
            } else if (bytes > 4) {
                // Pwned
                logTerm('Executing return to address: 0x41414141');
                
                document.getElementById('sim4-eip-pointer').className = 'absolute -right-24 bottom-2 text-rose-500 font-bold text-xs flex items-center transition-all duration-500 animate-pulse scale-125';
                document.getElementById('sim4-eip-pointer').innerHTML = '<i class="fas fa-biohazard mr-2"></i> PWNED!';
                
                setTimeout(() => {
                    document.getElementById('sim4-alert-icon').innerHTML = '<i class="fas fa-skull text-rose-500"></i>';
                    document.getElementById('sim4-alert-title').className = 'text-3xl font-black mb-2 text-rose-500';
                    document.getElementById('sim4-alert-title').textContent = 'SYSTEM COMPROMISED';
                    document.getElementById('sim4-alert-desc').textContent = 'The return address was successfully overwritten. Malware payload executed.';
                    alertBox.classList.remove('opacity-0', 'pointer-events-none');
                }, 1000);
            } else {
                logTerm('Function returned normally.');
            }
        }, delay + 200);
    };
};
