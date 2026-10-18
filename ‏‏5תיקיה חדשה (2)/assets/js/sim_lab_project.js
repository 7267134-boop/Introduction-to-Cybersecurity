// sim_lab_project.js
// Interactive Simulation: Red vs Blue Team (War Room)

window.initProjectSim = function() {
    var container = document.getElementById('sim_container_lab_project');
    if (!container) return;
    container.innerHTML = '';

    // HTML Structure
    var html = `
        <div class="flex h-full w-full bg-slate-950 text-slate-300 font-mono text-sm relative overflow-hidden">
            
            <!-- Global Overlay (Win/Loss) -->
            <div id="simproj-overlay" class="absolute inset-0 z-50 bg-slate-950/90 flex flex-col items-center justify-center backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-1000">
                <div id="simproj-overlay-icon" class="text-8xl mb-6"></div>
                <h2 id="simproj-overlay-title" class="text-5xl font-black mb-4"></h2>
                <p id="simproj-overlay-desc" class="text-xl text-slate-400 mb-8 max-w-2xl text-center"></p>
                <button id="simproj-btn-restart" class="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg transition-colors">Start New Simulation</button>
            </div>

            <!-- Top Header (Health & Timer) -->
            <div class="absolute top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6 z-20 shadow-md">
                <div class="flex items-center gap-4 w-1/3">
                    <div class="text-slate-400 font-bold uppercase tracking-widest text-xs">System Integrity</div>
                    <div class="flex-1 h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                        <div id="simproj-health-bar" class="h-full bg-emerald-500 transition-all duration-300" style="width: 100%;"></div>
                    </div>
                    <div id="simproj-health-text" class="text-emerald-400 font-bold">100%</div>
                </div>
                
                <div class="flex flex-col items-center justify-center">
                    <div class="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Time Remaining</div>
                    <div id="simproj-timer" class="text-3xl font-black text-white font-sans tabular-nums tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">60.00</div>
                </div>
                
                <div class="w-1/3 flex justify-end">
                    <button id="simproj-btn-start" class="bg-rose-600 hover:bg-rose-500 text-white px-6 py-2 rounded font-bold shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all animate-pulse">INITIATE ATTACK</button>
                </div>
            </div>

            <!-- Left Side: Red Team Attack Feed -->
            <div class="w-1/3 mt-16 border-r border-slate-800 bg-[#0a0a0c] flex flex-col relative z-10">
                <div class="bg-rose-950/30 text-rose-400 p-2 text-xs border-b border-rose-900/50 font-bold uppercase tracking-wider flex items-center gap-2">
                    <i class="fas fa-satellite-dish animate-pulse"></i>
                    <span>Red Team Activity Feed</span>
                </div>
                <div id="simproj-attack-feed" class="flex-1 p-3 overflow-y-auto space-y-2 scroll-smooth text-[11px] font-mono leading-tight">
                    <div class="text-slate-500 italic">Waiting for simulation to start...</div>
                </div>
            </div>

            <!-- Right Side: Blue Team Defenses -->
            <div class="flex-1 mt-16 bg-[#0f111a] flex flex-col relative p-4 gap-4">
                
                <div class="grid grid-cols-2 gap-4 h-1/2">
                    <!-- UFW Firewall -->
                    <div class="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg relative">
                        <div id="simproj-flash-ufw" class="absolute inset-0 bg-blue-500/20 opacity-0 transition-opacity pointer-events-none"></div>
                        <div class="bg-slate-800 p-2 text-xs font-bold text-slate-300 border-b border-slate-700 flex justify-between">
                            <span><i class="fas fa-shield-alt text-blue-400 mr-2"></i> Firewall (UFW)</span>
                            <span id="simproj-status-ufw" class="text-rose-400">VULNERABLE (Port 80 Open)</span>
                        </div>
                        <div class="flex-1 p-2 bg-[#050505] overflow-y-auto" id="simproj-term-ufw-out"></div>
                        <div class="bg-slate-950 p-2 border-t border-slate-800 flex">
                            <span class="text-slate-500 mr-2">#</span>
                            <input type="text" id="simproj-term-ufw-in" class="flex-1 bg-transparent outline-none text-blue-300" placeholder="ufw deny 80" autocomplete="off">
                        </div>
                    </div>
                    
                    <!-- SELinux -->
                    <div class="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg relative">
                        <div id="simproj-flash-selinux" class="absolute inset-0 bg-purple-500/20 opacity-0 transition-opacity pointer-events-none"></div>
                        <div class="bg-slate-800 p-2 text-xs font-bold text-slate-300 border-b border-slate-700 flex justify-between">
                            <span><i class="fas fa-ban text-purple-400 mr-2"></i> MAC (SELinux)</span>
                            <span id="simproj-status-selinux" class="text-rose-400">PERMISSIVE MODE</span>
                        </div>
                        <div class="flex-1 p-2 bg-[#050505] overflow-y-auto" id="simproj-term-selinux-out"></div>
                        <div class="bg-slate-950 p-2 border-t border-slate-800 flex">
                            <span class="text-slate-500 mr-2">#</span>
                            <input type="text" id="simproj-term-selinux-in" class="flex-1 bg-transparent outline-none text-purple-300" placeholder="setenforce 1" autocomplete="off">
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4 h-1/2">
                    <!-- Patch Management -->
                    <div class="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg relative">
                        <div id="simproj-flash-apt" class="absolute inset-0 bg-emerald-500/20 opacity-0 transition-opacity pointer-events-none"></div>
                        <div class="bg-slate-800 p-2 text-xs font-bold text-slate-300 border-b border-slate-700 flex justify-between">
                            <span><i class="fas fa-box text-emerald-400 mr-2"></i> Patch Management</span>
                            <span id="simproj-status-apt" class="text-rose-400">CRITICAL UPDATES PENDING</span>
                        </div>
                        <div class="flex-1 p-2 bg-[#050505] overflow-y-auto" id="simproj-term-apt-out"></div>
                        <div class="bg-slate-950 p-2 border-t border-slate-800 flex">
                            <span class="text-slate-500 mr-2">#</span>
                            <input type="text" id="simproj-term-apt-in" class="flex-1 bg-transparent outline-none text-emerald-300" placeholder="apt upgrade" autocomplete="off">
                        </div>
                    </div>
                    
                    <!-- Service Management -->
                    <div class="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg relative">
                        <div id="simproj-flash-sys" class="absolute inset-0 bg-amber-500/20 opacity-0 transition-opacity pointer-events-none"></div>
                        <div class="bg-slate-800 p-2 text-xs font-bold text-slate-300 border-b border-slate-700 flex justify-between">
                            <span><i class="fas fa-cogs text-amber-400 mr-2"></i> Services (systemctl)</span>
                            <span id="simproj-status-sys" class="text-rose-400">SSH RUNNING ON PORT 22</span>
                        </div>
                        <div class="flex-1 p-2 bg-[#050505] overflow-y-auto" id="simproj-term-sys-out">
                            <div class="text-slate-500">Hint: Edit /etc/ssh/sshd_config to change port, then restart sshd.</div>
                            <div class="text-slate-500">For this sim, just type: <span class="text-amber-300">systemctl restart sshd</span> to apply port randomization.</div>
                        </div>
                        <div class="bg-slate-950 p-2 border-t border-slate-800 flex">
                            <span class="text-slate-500 mr-2">#</span>
                            <input type="text" id="simproj-term-sys-in" class="flex-1 bg-transparent outline-none text-amber-300" placeholder="systemctl restart sshd" autocomplete="off">
                        </div>
                    </div>
                </div>

            </div>
        </div>
    `;

    container.innerHTML = html;

    // State
    var isRunning = false;
    var health = 100;
    var timeRemaining = 60.0;
    var mainLoop = null;

    var defenses = {
        ufw: false,     // True if port 80 blocked
        selinux: false, // True if enforcing
        apt: false,     // True if patched
        sys: false      // True if ssh port changed
    };

    // Elements
    var elHealthBar = document.getElementById('simproj-health-bar');
    var elHealthText = document.getElementById('simproj-health-text');
    var elTimer = document.getElementById('simproj-timer');
    var elAttackFeed = document.getElementById('simproj-attack-feed');
    var btnStart = document.getElementById('simproj-btn-start');
    
    var statUfw = document.getElementById('simproj-status-ufw');
    var statSelinux = document.getElementById('simproj-status-selinux');
    var statApt = document.getElementById('simproj-status-apt');
    var statSys = document.getElementById('simproj-status-sys');

    function flash(id) {
        var el = document.getElementById(id);
        el.style.opacity = '1';
        setTimeout(() => el.style.opacity = '0', 300);
    }

    function termPrint(outId, text, color) {
        var out = document.getElementById(outId);
        var d = document.createElement('div');
        d.className = color || 'text-slate-300';
        d.innerHTML = text;
        out.appendChild(d);
        out.scrollTop = out.scrollHeight;
    }

    function setupTerm(inId, outId, flashId, handler) {
        var input = document.getElementById(inId);
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                var cmd = this.value.trim();
                this.value = '';
                if (!cmd || !isRunning) return;
                
                termPrint(outId, '# ' + cmd, 'text-white font-bold mb-1');
                handler(cmd, outId, flashId);
            }
        });
    }

    // Terminal Handlers
    setupTerm('simproj-term-ufw-in', 'simproj-term-ufw-out', 'simproj-flash-ufw', (cmd, outId, flashId) => {
        if (cmd === 'ufw deny 80') {
            defenses.ufw = true;
            termPrint(outId, 'Rule added<br>Rule added (v6)', 'text-emerald-400');
            statUfw.textContent = 'SECURE (Port 80 Blocked)';
            statUfw.className = 'text-emerald-400 font-bold';
            flash(flashId);
        } else {
            termPrint(outId, 'ERROR: Invalid syntax', 'text-rose-500');
        }
    });

    setupTerm('simproj-term-selinux-in', 'simproj-term-selinux-out', 'simproj-flash-selinux', (cmd, outId, flashId) => {
        if (cmd === 'setenforce 1') {
            defenses.selinux = true;
            termPrint(outId, 'SELinux mode set to Enforcing.', 'text-emerald-400');
            statSelinux.textContent = 'ENFORCING MODE';
            statSelinux.className = 'text-emerald-400 font-bold';
            flash(flashId);
        } else {
            termPrint(outId, 'bash: command not found', 'text-rose-500');
        }
    });

    setupTerm('simproj-term-apt-in', 'simproj-term-apt-out', 'simproj-flash-apt', (cmd, outId, flashId) => {
        if (cmd === 'apt upgrade') {
            defenses.apt = true;
            termPrint(outId, 'Reading package lists... Done<br>Building dependency tree... Done<br>Upgrading libssl, apache2, bash...<br>Done.', 'text-emerald-400');
            statApt.textContent = 'SYSTEM UP TO DATE';
            statApt.className = 'text-emerald-400 font-bold';
            flash(flashId);
        } else {
            termPrint(outId, 'E: Invalid operation', 'text-rose-500');
        }
    });

    setupTerm('simproj-term-sys-in', 'simproj-term-sys-out', 'simproj-flash-sys', (cmd, outId, flashId) => {
        if (cmd === 'systemctl restart sshd') {
            defenses.sys = true;
            termPrint(outId, 'Job for sshd.service completed.', 'text-emerald-400');
            statSys.textContent = 'SSH OBFUSCATED';
            statSys.className = 'text-emerald-400 font-bold';
            flash(flashId);
        } else {
            termPrint(outId, 'Failed to restart service', 'text-rose-500');
        }
    });

    function logAttack(msg, color, dmg) {
        var d = document.createElement('div');
        d.className = `p-1.5 border-l-2 border-${color}-500 bg-${color}-900/10`;
        var time = new Date().toISOString().split('T')[1].substring(0, 8);
        d.innerHTML = `<span class="text-slate-500 mr-2">[${time}]</span> <span class="text-${color}-400">${msg}</span>`;
        elAttackFeed.appendChild(d);
        elAttackFeed.scrollTop = elAttackFeed.scrollHeight;
        
        if (dmg > 0) {
            health -= dmg;
            if (health < 0) health = 0;
            
            elHealthBar.style.width = health + '%';
            elHealthText.textContent = Math.floor(health) + '%';
            
            if (health < 30) {
                elHealthBar.className = 'h-full bg-rose-500 transition-all duration-300';
                elHealthText.className = 'text-rose-500 font-bold animate-pulse';
            } else if (health < 60) {
                elHealthBar.className = 'h-full bg-amber-500 transition-all duration-300';
                elHealthText.className = 'text-amber-500 font-bold';
            }
        }
    }

    function endGame(win) {
        isRunning = false;
        clearInterval(mainLoop);
        
        var overlay = document.getElementById('simproj-overlay');
        var icon = document.getElementById('simproj-overlay-icon');
        var title = document.getElementById('simproj-overlay-title');
        var desc = document.getElementById('simproj-overlay-desc');
        
        if (win) {
            icon.innerHTML = '🛡️';
            icon.className = 'text-8xl mb-6 text-blue-500 drop-shadow-[0_0_30px_rgba(59,130,246,0.8)]';
            title.textContent = 'SYSTEM SECURED';
            title.className = 'text-5xl font-black mb-4 text-blue-400';
            desc.innerHTML = 'מצוין! הצלחת לחסום את כל וקטורי התקיפה ולשרוד את המתקפה המשולבת. הפגנת שליטה מלאה בחומת האש, במערכת ה-MAC, בניהול השירותים ובעדכוני האבטחה.';
        } else {
            icon.innerHTML = '💀';
            icon.className = 'text-8xl mb-6 text-rose-500 drop-shadow-[0_0_30px_rgba(244,63,94,0.8)]';
            title.textContent = 'SYSTEM COMPROMISED';
            title.className = 'text-5xl font-black mb-4 text-rose-500';
            desc.innerHTML = 'השרת קרס תחת העומס (או שההאקרים הצליחו לחדור). זכרו: שרשרת ההגנה חזקה בדיוק כמו החוליה החלשה ביותר שלה. נסו שוב ופעלו מהר יותר!';
        }
        
        overlay.classList.remove('opacity-0', 'pointer-events-none');
    }

    document.getElementById('simproj-btn-restart').onclick = function() {
        document.getElementById('simproj-overlay').classList.add('opacity-0', 'pointer-events-none');
        resetSim();
    };

    function resetSim() {
        health = 100;
        timeRemaining = 60.0;
        defenses = { ufw: false, selinux: false, apt: false, sys: false };
        
        elHealthBar.style.width = '100%';
        elHealthBar.className = 'h-full bg-emerald-500 transition-all duration-300';
        elHealthText.textContent = '100%';
        elHealthText.className = 'text-emerald-400 font-bold';
        
        elTimer.textContent = '60.00';
        elTimer.className = 'text-3xl font-black text-white font-sans tabular-nums tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]';
        
        elAttackFeed.innerHTML = '';
        
        ['ufw', 'selinux', 'apt', 'sys'].forEach(d => {
            document.getElementById(`simproj-term-${d}-out`).innerHTML = '';
            document.getElementById(`simproj-term-${d}-in`).value = '';
        });
        
        statUfw.textContent = 'VULNERABLE (Port 80 Open)'; statUfw.className = 'text-rose-400';
        statSelinux.textContent = 'PERMISSIVE MODE'; statSelinux.className = 'text-rose-400';
        statApt.textContent = 'CRITICAL UPDATES PENDING'; statApt.className = 'text-rose-400';
        statSys.textContent = 'SSH RUNNING ON PORT 22'; statSys.className = 'text-rose-400';
        
        btnStart.style.display = 'block';
    }

    btnStart.onclick = function() {
        if (isRunning) return;
        isRunning = true;
        btnStart.style.display = 'none';
        elAttackFeed.innerHTML = '';
        
        logAttack('WARNING: MASSIVE TRAFFIC ANOMALY DETECTED', 'rose', 0);
        logAttack('APT GROUP "VOID_DRAGON" INITIATING ATTACK', 'rose', 0);
        
        var lastTick = performance.now();
        
        mainLoop = setInterval(function() {
            var now = performance.now();
            var dt = (now - lastTick) / 1000;
            lastTick = now;
            
            timeRemaining -= dt;
            if (timeRemaining <= 0) {
                timeRemaining = 0;
                elTimer.textContent = '00.00';
                endGame(true); // Survived!
                return;
            }
            
            elTimer.textContent = timeRemaining.toFixed(2).padStart(5, '0');
            
            // Pulse timer if low
            if (timeRemaining < 10) elTimer.classList.add('text-rose-500', 'animate-pulse');
            
            // Attack Logic
            var rand = Math.random();
            if (rand < 0.15) { // Frequent Attack
                if (!defenses.ufw) {
                    logAttack('HTTP Flood (DDoS) incoming on port 80...', 'rose', 2);
                } else {
                    logAttack('HTTP Flood blocked by UFW.', 'blue', 0);
                }
            }
            
            if (rand > 0.85) {
                if (!defenses.sys) {
                    logAttack('SSH Brute Force detected on Port 22...', 'rose', 1);
                } else {
                    logAttack('SSH probe failed: Port closed.', 'blue', 0);
                }
            }
            
            if (timeRemaining < 45 && rand > 0.4 && rand < 0.5) {
                if (!defenses.apt) {
                    logAttack('CRITICAL: Exploit hitting unpatched Bash vulnerability (Shellshock)!', 'rose', 5);
                } else {
                    logAttack('Exploit failed: System packages are up to date.', 'blue', 0);
                }
            }
            
            if (timeRemaining < 30 && rand > 0.6 && rand < 0.7) {
                if (!defenses.selinux) {
                    logAttack('CRITICAL: Privilege escalation attempted via Apache daemon!', 'rose', 8);
                } else {
                    logAttack('Exploit contained: SELinux blocked httpd_t from executing shell.', 'blue', 0);
                }
            }
            
            if (health <= 0) {
                endGame(false); // Died
            }
            
        }, 500); // 2 ticks per second
    };
};
