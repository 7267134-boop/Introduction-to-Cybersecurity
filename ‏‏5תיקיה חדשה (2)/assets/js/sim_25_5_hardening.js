// sim_25_5_hardening.js
// Interactive Simulation: Linux System Hardening Control Room

window.initHardeningSim = function() {
    var container = document.getElementById('sim_container_25_5');
    if (!container) return;
    container.innerHTML = '';
    
    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-200 font-sans relative overflow-hidden">
            
            <!-- Left Side: Attack Simulator (The Threat) -->
            <div class="w-1/3 border-r border-slate-700 bg-[#0a0a0c] p-4 flex flex-col relative z-10">
                <div class="flex items-center justify-between mb-4 border-b border-rose-900/50 pb-2">
                    <h3 class="text-rose-500 font-bold"><i class="fas fa-radar text-rose-500 animate-ping mr-2"></i> התקפות בזמן אמת</h3>
                </div>
                
                <div class="flex-1 overflow-hidden flex flex-col gap-3" id="sim255-attacks">
                    <!-- Attacks will be injected here -->
                </div>
                
                <div class="mt-4 bg-slate-950 p-3 rounded border border-slate-800 text-center">
                    <div class="text-[10px] text-slate-500 uppercase tracking-widest mb-1">מצב השרת</div>
                    <div class="text-2xl font-black text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" id="sim255-server-health">100% ONLINE</div>
                    
                    <!-- Health Bar -->
                    <div class="w-full bg-slate-800 h-2 rounded mt-2 overflow-hidden">
                        <div class="bg-emerald-500 h-full w-full transition-all duration-300" id="sim255-health-bar"></div>
                    </div>
                </div>
            </div>
            
            <!-- Right Side: Defensive Controls (The Hardening) -->
            <div class="flex-1 p-6 flex flex-col relative bg-slate-900">
                <div class="mb-6">
                    <h2 class="text-white font-bold text-xl mb-1">לוח בקרה: הקשחת שרת (Hardening)</h2>
                    <p class="text-slate-400 text-sm">הפעילו אמצעי נגד כדי לבלום את ההתקפות! אם בריאות השרת תרד ל-0, הוא יקרוס.</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4 flex-1">
                    
                    <!-- Control 1: SSH Key Auth -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex flex-col transition-all" id="sim255-ctrl-ssh">
                        <div class="flex justify-between items-start mb-2">
                            <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-blue-400 text-xl"><i class="fas fa-key"></i></div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer" id="sim255-toggle-ssh">
                                <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                            </label>
                        </div>
                        <h4 class="font-bold text-white text-sm mb-1">ביטול סיסמאות (SSH Keys)</h4>
                        <p class="text-[11px] text-slate-400 leading-relaxed mb-auto">כיבוי התחברות עם סיסמה. מאפשר התחברות רק עם מפתח קריפטוגרפי, וחוסם התקפות Brute-Force.</p>
                    </div>
                    
                    <!-- Control 2: Patching -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex flex-col transition-all" id="sim255-ctrl-patch">
                        <div class="flex justify-between items-start mb-2">
                            <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400 text-xl"><i class="fas fa-tools"></i></div>
                            <button id="sim255-btn-patch" class="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold py-1.5 px-3 rounded shadow transition-colors">התקן עדכונים (apt upgrade)</button>
                        </div>
                        <h4 class="font-bold text-white text-sm mb-1">ניהול טלאים (Patching)</h4>
                        <p class="text-[11px] text-slate-400 leading-relaxed mb-auto">עדכון כל חבילות התוכנה בשרת כדי לסגור חולשות אבטחה ידועות (CVEs).</p>
                        <div class="w-full bg-slate-950 h-1.5 rounded mt-2 overflow-hidden">
                            <div class="bg-emerald-500 h-full w-0 transition-all duration-1000" id="sim255-patch-bar"></div>
                        </div>
                    </div>
                    
                    <!-- Control 3: Firewall -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex flex-col transition-all" id="sim255-ctrl-fw">
                        <div class="flex justify-between items-start mb-2">
                            <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-orange-400 text-xl"><i class="fas fa-fire-alt"></i></div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer" id="sim255-toggle-fw">
                                <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                            </label>
                        </div>
                        <h4 class="font-bold text-white text-sm mb-1">חומת אש (UFW Firewall)</h4>
                        <p class="text-[11px] text-slate-400 leading-relaxed mb-auto">חסימת כל הפורטים הנכנסים למעט אלו שהוגדרו מראש. מונע גישה לשירותים רגישים כגון מסד נתונים.</p>
                    </div>
                    
                    <!-- Control 4: Log Rotation -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex flex-col transition-all" id="sim255-ctrl-log">
                        <div class="flex justify-between items-start mb-2">
                            <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-purple-400 text-xl"><i class="fas fa-history"></i></div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer" id="sim255-toggle-log">
                                <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                            </label>
                        </div>
                        <h4 class="font-bold text-white text-sm mb-1">סבב יומנים (Logrotate)</h4>
                        <p class="text-[11px] text-slate-400 leading-relaxed mb-auto">דחיסה ומחיקה אוטומטית של קבצי לוג ישנים כדי למנוע קריסת שרת עקב התמלאות דיסק.</p>
                        
                        <div class="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                            <span>קיבולת דיסק:</span>
                            <span id="sim255-disk-text">20%</span>
                        </div>
                        <div class="w-full bg-slate-950 h-1.5 rounded mt-1 overflow-hidden">
                            <div class="bg-purple-500 h-full w-[20%] transition-all" id="sim255-disk-bar"></div>
                        </div>
                    </div>
                </div>
                
                <!-- Action Button -->
                <button id="sim255-btn-start" class="w-full mt-4 bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-lg text-sm transition shadow-lg shadow-rose-600/30">
                    <i class="fas fa-play mr-2"></i> התחל סימולציית תקיפה
                </button>
            </div>
            
            <!-- Overlay Game Over -->
            <div id="sim255-overlay" class="absolute inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-8 backdrop-blur-md opacity-0 pointer-events-none transition-opacity duration-500">
                <div class="text-6xl mb-4" id="sim255-end-icon">💥</div>
                <h2 class="text-4xl font-black text-white mb-2" id="sim255-end-title">השרת קרס!</h2>
                <p class="text-xl text-slate-400 mb-8 max-w-lg text-center" id="sim255-end-desc">לא הפעלתם את אמצעי ההקשחה בזמן.</p>
                <button id="sim255-btn-retry" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg shadow-blue-600/30 transition">
                    נסה שוב
                </button>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // State
    var state = {
        running: false,
        health: 100,
        disk: 20,
        patched: false,
        ssh: false,
        fw: false,
        log: false,
        attacks: []
    };
    
    var timers = [];
    
    // Elements
    var elHealth = document.getElementById('sim255-server-health');
    var elHealthBar = document.getElementById('sim255-health-bar');
    var elDiskText = document.getElementById('sim255-disk-text');
    var elDiskBar = document.getElementById('sim255-disk-bar');
    var elAttacks = document.getElementById('sim255-attacks');
    var elOverlay = document.getElementById('sim255-overlay');
    
    // Toggles
    document.getElementById('sim255-toggle-ssh').addEventListener('change', function(e) { state.ssh = e.target.checked; document.getElementById('sim255-ctrl-ssh').classList.toggle('border-blue-500'); });
    document.getElementById('sim255-toggle-fw').addEventListener('change', function(e) { state.fw = e.target.checked; document.getElementById('sim255-ctrl-fw').classList.toggle('border-orange-500'); });
    document.getElementById('sim255-toggle-log').addEventListener('change', function(e) { state.log = e.target.checked; document.getElementById('sim255-ctrl-log').classList.toggle('border-purple-500'); });
    
    document.getElementById('sim255-btn-patch').addEventListener('click', function() {
        if (state.patched) return;
        var btn = this;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> מתקין...';
        btn.classList.replace('bg-emerald-600', 'bg-emerald-800');
        document.getElementById('sim255-patch-bar').style.width = '100%';
        
        setTimeout(function() {
            state.patched = true;
            btn.innerHTML = '<i class="fas fa-check"></i> מעודכן';
            btn.classList.replace('bg-emerald-800', 'bg-slate-600');
            document.getElementById('sim255-ctrl-patch').classList.add('border-emerald-500');
        }, 1000);
    });
    
    function damage(amount) {
        if (!state.running) return;
        state.health -= amount;
        if (state.health <= 0) {
            state.health = 0;
            gameOver(false, "בריאות השרת הגיעה ל-0.");
        }
        updateHealthUI();
    }
    
    function updateHealthUI() {
        elHealthBar.style.width = state.health + '%';
        if (state.health > 60) {
            elHealth.textContent = state.health + "% ONLINE";
            elHealth.className = "text-2xl font-black text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]";
            elHealthBar.className = "bg-emerald-500 h-full w-full transition-all duration-300";
        } else if (state.health > 30) {
            elHealth.textContent = state.health + "% WARNING";
            elHealth.className = "text-2xl font-black text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse";
            elHealthBar.className = "bg-amber-500 h-full w-full transition-all duration-300";
        } else {
            elHealth.textContent = state.health + "% CRITICAL";
            elHealth.className = "text-2xl font-black text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)] animate-bounce";
            elHealthBar.className = "bg-rose-500 h-full w-full transition-all duration-300";
        }
    }
    
    function createAttackCard(id, title, desc, icon) {
        var card = document.createElement('div');
        card.id = 'attack-' + id;
        card.className = 'bg-slate-800/80 border border-rose-900 rounded-lg p-3 flex gap-3 opacity-0 translate-x-4 transition-all duration-300';
        card.innerHTML = `
            <div class="w-8 h-8 rounded bg-rose-900/50 flex items-center justify-center text-rose-500 text-lg flex-shrink-0"><i class="fas ${icon}"></i></div>
            <div>
                <h4 class="font-bold text-rose-400 text-xs">${title}</h4>
                <p class="text-[10px] text-slate-400 mt-1">${desc}</p>
                <div class="text-[9px] font-bold text-rose-500 mt-1" id="status-${id}">פעיל! גורם נזק...</div>
            </div>
        `;
        elAttacks.prepend(card);
        
        setTimeout(function() {
            card.classList.remove('opacity-0', 'translate-x-4');
        }, 50);
        return card;
    }
    
    function resolveAttack(id) {
        var card = document.getElementById('attack-' + id);
        if (card) {
            card.classList.replace('border-rose-900', 'border-emerald-900');
            var icon = card.querySelector('.bg-rose-900\\/50');
            icon.classList.replace('bg-rose-900/50', 'bg-emerald-900/50');
            icon.classList.replace('text-rose-500', 'text-emerald-500');
            icon.innerHTML = '<i class="fas fa-shield-alt"></i>';
            card.querySelector('h4').classList.replace('text-rose-400', 'text-emerald-400');
            
            var status = document.getElementById('status-' + id);
            status.classList.replace('text-rose-500', 'text-emerald-500');
            status.textContent = 'נבלם בהצלחה!';
        }
    }
    
    function gameOver(win, reason) {
        state.running = false;
        timers.forEach(clearInterval);
        
        document.getElementById('sim255-end-title').textContent = win ? "השרת מאובטח!" : "השרת קרס!";
        document.getElementById('sim255-end-title').className = win ? "text-4xl font-black text-emerald-400 mb-2" : "text-4xl font-black text-rose-500 mb-2";
        document.getElementById('sim255-end-icon').textContent = win ? "🛡️" : "💥";
        document.getElementById('sim255-end-desc').textContent = reason;
        
        elOverlay.classList.remove('opacity-0', 'pointer-events-none');
    }
    
    function startGame() {
        document.getElementById('sim255-btn-start').classList.add('hidden');
        state.running = true;
        
        // Attack 1: Brute Force SSH (needs SSH toggle)
        timers.push(setTimeout(function() {
            if (!state.running) return;
            createAttackCard('ssh', 'SSH Brute-Force', 'בוט מנסה לנחש סיסמאות למשתמש root.', 'fa-user-ninja');
            
            var t = setInterval(function() {
                if (!state.running) return clearInterval(t);
                if (state.ssh) {
                    resolveAttack('ssh');
                    clearInterval(t);
                } else {
                    damage(5);
                }
            }, 1000);
            timers.push(t);
        }, 1000));
        
        // Attack 2: Database Port Scan (needs Firewall)
        timers.push(setTimeout(function() {
            if (!state.running) return;
            createAttackCard('fw', 'Database Exposure', 'האקר סורק פורט 3306 ומנסה לגשת למסד הנתונים ישירות.', 'fa-database');
            
            var t = setInterval(function() {
                if (!state.running) return clearInterval(t);
                if (state.fw) {
                    resolveAttack('fw');
                    clearInterval(t);
                } else {
                    damage(8);
                }
            }, 1500);
            timers.push(t);
        }, 3000));
        
        // Attack 3: Log Spam / DoS (needs Logrotate)
        timers.push(setTimeout(function() {
            if (!state.running) return;
            createAttackCard('log', 'Log Spamming DoS', 'תוקף מציף את השרת בבקשות כדי למלא את הדיסק בקבצי לוג.', 'fa-hdd');
            
            var t = setInterval(function() {
                if (!state.running) return clearInterval(t);
                
                if (state.log) {
                    // Logs rotate - disk drops
                    if (state.disk > 20) state.disk -= 5;
                    resolveAttack('log');
                    clearInterval(t);
                } else {
                    state.disk += 15;
                    if (state.disk >= 100) {
                        state.disk = 100;
                        gameOver(false, "קריסת מערכת: הדיסק התמלא ל-100% (No space left on device)!");
                    }
                }
                
                elDiskText.textContent = state.disk + '%';
                elDiskBar.style.width = state.disk + '%';
                if (state.disk > 80) {
                    elDiskBar.className = "bg-rose-500 h-full transition-all";
                    elDiskText.className = "text-[10px] text-rose-500 font-bold";
                }
            }, 1000);
            timers.push(t);
        }, 6000));
        
        // Attack 4: Exploit Vulnerability (needs Patch)
        timers.push(setTimeout(function() {
            if (!state.running) return;
            createAttackCard('patch', 'Zero-Day Exploit', 'תוקף מריץ קוד זדוני שניצל חולשה (CVE-2021-4034) במערכת.', 'fa-bug');
            
            var t = setInterval(function() {
                if (!state.running) return clearInterval(t);
                if (state.patched) {
                    resolveAttack('patch');
                    clearInterval(t);
                } else {
                    damage(15);
                }
            }, 1000);
            timers.push(t);
        }, 9000));
        
        // Win Condition
        timers.push(setTimeout(function() {
            if (state.running) {
                if (state.ssh && state.fw && state.log && state.patched) {
                    gameOver(true, "עבודה מעולה! יישמתם את כל אמצעי ההקשחה והדפתם את כל האיומים.");
                } else {
                    gameOver(false, "ההתקפה הסתיימה אבל השרת נשאר פגיע בגלל שלא הקשחתם הכל.");
                }
            }
        }, 15000));
    }
    
    document.getElementById('sim255-btn-start').addEventListener('click', startGame);
    
    document.getElementById('sim255-btn-retry').addEventListener('click', function() {
        elOverlay.classList.add('opacity-0', 'pointer-events-none');
        document.getElementById('sim255-btn-start').classList.remove('hidden');
        elAttacks.innerHTML = '';
        state.health = 100;
        state.disk = 20;
        updateHealthUI();
        elDiskText.textContent = '20%';
        elDiskBar.style.width = '20%';
        elDiskBar.className = "bg-purple-500 h-full transition-all";
        elDiskText.className = "text-[10px] text-slate-500";
    });
};
