// sim_26_3_mic.js
// Interactive Simulation: Mandatory Integrity Control (MIC)

window.initMicSim = function() {
    var container = document.getElementById('sim_container_26_3');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-950 text-slate-300 font-sans text-sm relative overflow-hidden">
            
            <!-- Left Side: Source Processes -->
            <div class="w-1/3 bg-slate-900 border-r border-slate-800 p-4 flex flex-col relative z-10 shadow-xl">
                <h3 class="text-white font-bold mb-4 border-b border-slate-700 pb-2"><i class="fas fa-microchip text-indigo-400 mr-2"></i> Running Processes</h3>
                
                <div class="space-y-4 flex-1">
                    <!-- Browser Process (Low) -->
                    <div class="bg-rose-950/40 border-2 border-rose-500 rounded-xl p-3 cursor-pointer transition-all hover:bg-rose-900/40" id="sim3-proc-browser">
                        <div class="flex justify-between items-center mb-2">
                            <div class="font-bold text-white flex items-center gap-2"><i class="fab fa-chrome text-rose-400"></i> msedge.exe</div>
                            <span class="text-[10px] bg-rose-500 text-white px-1.5 py-0.5 rounded font-bold">LOW</span>
                        </div>
                        <p class="text-xs text-rose-300/80 mb-3">Compromised by malicious script.</p>
                        <button class="w-full bg-rose-600 hover:bg-rose-500 text-white text-xs py-1.5 rounded font-bold" onclick="window.sim3Act('browser')">
                            Execute Payload
                        </button>
                    </div>

                    <!-- Explorer Process (Medium) -->
                    <div class="bg-emerald-950/40 border border-emerald-700 rounded-xl p-3 opacity-60">
                        <div class="flex justify-between items-center mb-2">
                            <div class="font-bold text-white flex items-center gap-2"><i class="fas fa-folder-open text-emerald-400"></i> explorer.exe</div>
                            <span class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">MEDIUM</span>
                        </div>
                        <p class="text-xs text-emerald-300/80">Standard user shell.</p>
                    </div>

                    <!-- Installer Process (High) -->
                    <div class="bg-blue-950/40 border border-blue-700 rounded-xl p-3 opacity-60">
                        <div class="flex justify-between items-center mb-2">
                            <div class="font-bold text-white flex items-center gap-2"><i class="fas fa-shield-alt text-blue-400"></i> setup.exe</div>
                            <span class="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-bold">HIGH</span>
                        </div>
                        <p class="text-xs text-blue-300/80">Elevated via UAC.</p>
                    </div>
                </div>
            </div>

            <!-- Middle: Action Menu (Hidden by default) -->
            <div id="sim3-action-menu" class="absolute top-1/2 left-1/3 transform -translate-y-1/2 bg-slate-800 border border-slate-600 rounded-xl shadow-2xl p-4 w-48 z-30 opacity-0 pointer-events-none transition-opacity duration-300 ml-4">
                <div class="text-xs text-slate-400 font-bold mb-2 uppercase tracking-wider text-center border-b border-slate-700 pb-1">Select Target</div>
                <div class="space-y-2 mt-3">
                    <button class="w-full text-left text-xs bg-slate-700 hover:bg-rose-900/50 hover:text-rose-400 text-slate-300 py-2 px-3 rounded transition-colors" onclick="window.sim3Target('temp')">
                        <i class="fas fa-file-code mr-1"></i> Drop file to Temp (Low)
                    </button>
                    <button class="w-full text-left text-xs bg-slate-700 hover:bg-rose-900/50 hover:text-rose-400 text-slate-300 py-2 px-3 rounded transition-colors" onclick="window.sim3Target('docs')">
                        <i class="fas fa-file-word mr-1"></i> Drop virus to My Docs (Medium)
                    </button>
                    <button class="w-full text-left text-xs bg-slate-700 hover:bg-rose-900/50 hover:text-rose-400 text-slate-300 py-2 px-3 rounded transition-colors" onclick="window.sim3Target('sys')">
                        <i class="fas fa-cogs mr-1"></i> Overwrite System32 (High)
                    </button>
                </div>
            </div>

            <!-- Right Side: File System Objects -->
            <div class="flex-1 bg-[#0a0f1a] p-6 relative flex flex-col">
                <h3 class="text-slate-500 font-bold mb-6 uppercase tracking-widest text-xs text-center">Windows File System</h3>
                
                <div class="flex-1 flex flex-col justify-around relative">
                    
                    <!-- Flow indicator -->
                    <div id="sim3-laser" class="absolute left-0 top-1/2 w-0 h-1 bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,1)] z-20 transition-all duration-500 opacity-0 origin-left"></div>

                    <!-- Temp Dir (Low) -->
                    <div id="sim3-obj-temp" class="ml-12 bg-slate-800/80 border-2 border-rose-500/30 rounded-lg p-3 flex justify-between items-center transition-all">
                        <div class="flex items-center gap-3">
                            <i class="fas fa-folder text-2xl text-rose-400"></i>
                            <div>
                                <div class="font-bold text-slate-200">AppData\\Local\\Temp</div>
                                <div class="text-[10px] text-slate-500">Integrity: Low</div>
                            </div>
                        </div>
                    </div>

                    <!-- Docs Dir (Medium) -->
                    <div id="sim3-obj-docs" class="ml-12 bg-slate-800/80 border-2 border-emerald-500/30 rounded-lg p-3 flex justify-between items-center transition-all">
                        <div class="flex items-center gap-3">
                            <i class="fas fa-folder text-2xl text-emerald-400"></i>
                            <div>
                                <div class="font-bold text-slate-200">C:\\Users\\Bob\\Documents</div>
                                <div class="text-[10px] text-slate-500">Integrity: Medium</div>
                            </div>
                        </div>
                    </div>

                    <!-- System Dir (High) -->
                    <div id="sim3-obj-sys" class="ml-12 bg-slate-800/80 border-2 border-blue-500/30 rounded-lg p-3 flex justify-between items-center transition-all">
                        <div class="flex items-center gap-3">
                            <i class="fas fa-folder text-2xl text-blue-400"></i>
                            <div>
                                <div class="font-bold text-slate-200">C:\\Windows\\System32</div>
                                <div class="text-[10px] text-slate-500">Integrity: High</div>
                            </div>
                        </div>
                    </div>
                    
                </div>
                
                <!-- Status/Log Bar -->
                <div id="sim3-log" class="mt-4 bg-black border border-slate-800 rounded p-3 text-xs font-mono text-slate-500 h-16 flex items-center justify-center text-center transition-colors duration-300">
                    Awaiting payload execution...
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    var menu = document.getElementById('sim3-action-menu');
    var laser = document.getElementById('sim3-laser');
    var elLog = document.getElementById('sim3-log');

    window.sim3Act = function(proc) {
        if (proc === 'browser') {
            menu.classList.remove('opacity-0', 'pointer-events-none');
            document.getElementById('sim3-proc-browser').classList.add('ring-4', 'ring-rose-500/50');
        }
    };

    window.sim3Target = function(targetId) {
        menu.classList.add('opacity-0', 'pointer-events-none');
        document.getElementById('sim3-proc-browser').classList.remove('ring-4', 'ring-rose-500/50');
        
        var targetEl = document.getElementById('sim3-obj-' + targetId);
        var targetY = targetEl.offsetTop + (targetEl.offsetHeight / 2);
        
        // Setup Laser
        laser.style.top = targetY + 'px';
        laser.style.opacity = '1';
        laser.style.width = '100px'; // Shoot out
        
        elLog.className = 'mt-4 bg-black border border-slate-800 rounded p-3 text-xs font-mono text-amber-400 h-16 flex items-center justify-center text-center';
        elLog.innerHTML = 'Initiating Write-Action... Checking MIC (Mandatory Integrity Control)...';
        
        setTimeout(() => {
            if (targetId === 'temp') {
                // Success
                laser.style.backgroundColor = '#10B981'; // Green
                laser.style.boxShadow = '0 0 10px rgba(16,185,129,1)';
                targetEl.classList.add('scale-105', 'bg-emerald-900/30', 'border-emerald-500');
                
                elLog.className = 'mt-4 bg-emerald-950/50 border border-emerald-900 rounded p-3 text-xs font-mono text-emerald-400 h-16 flex items-center justify-center text-center';
                elLog.innerHTML = 'SUCCESS: Source (Low) >= Target (Low). Write permitted.<br>Malware dropped to Temp folder.';
            } else {
                // Fail
                laser.style.width = '60px'; // Hits invisible wall
                
                setTimeout(() => {
                    laser.style.backgroundColor = '#F43F5E';
                    laser.style.height = '40px';
                    laser.style.top = (targetY - 20) + 'px';
                    laser.style.borderRadius = '50%';
                    laser.style.opacity = '0';
                    
                    targetEl.classList.add('border-rose-500', 'bg-rose-900/20');
                    setTimeout(() => targetEl.classList.remove('border-rose-500', 'bg-rose-900/20'), 500);
                    
                    var targetLevel = targetId === 'docs' ? 'Medium' : 'High';
                    
                    elLog.className = 'mt-4 bg-rose-950/50 border border-rose-900 rounded p-3 text-xs font-mono text-rose-400 font-bold h-16 flex items-center justify-center text-center';
                    elLog.innerHTML = `BLOCKED: No Write-Up Rule Enforced.<br>Source (Low) cannot write to Target (${targetLevel}). Access Denied.`;
                }, 300);
            }
            
            // Cleanup
            setTimeout(() => {
                laser.style.width = '0px';
                laser.style.opacity = '0';
                laser.style.height = '4px';
                laser.style.borderRadius = '0';
                laser.style.backgroundColor = '#F43F5E';
                targetEl.classList.remove('scale-105', 'bg-emerald-900/30', 'border-emerald-500');
            }, 3000);
            
        }, 800);
    };
};
