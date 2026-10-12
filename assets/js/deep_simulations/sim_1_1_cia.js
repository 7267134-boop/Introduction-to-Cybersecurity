(function() {
    const container = document.getElementById('deep-sim-cia-container');
    if (!container) return;

    // --- State and Configuration ---
    let state = {
        isRunning: false,
        isPaused: false,
        day: 1,
        time: 0,
        money: 5000,
        score: 0,
        stats: {
            confidentiality: 100, // 0-100
            integrity: 100,
            availability: 100
        },
        logs: [],
        activeAlerts: [],
        purchasedUpgrades: [],
        gameLoopInterval: null,
        lastEventDay: 0,
        tutorialStep: 0,
        difficulty: 1,
        gameOver: false
    };

    const UPGRADES = [
        { id: 'enc1', name: 'הצפנת נתונים בסיסית (AES-128)', cost: 800, effect: { c: +15, i: +5, a: -5 }, desc: 'מגן על סודיות הנתונים במנוחה, אך מאט מעט את שאילתות מסד הנתונים.', icon: 'fa-lock' },
        { id: 'enc2', name: 'הצפנה מתקדמת (AES-256)', cost: 1500, req: 'enc1', effect: { c: +20, i: 0, a: -10 }, desc: 'הצפנה כבדה שמשפרת משמעותית סודיות על חשבון זמינות.', icon: 'fa-lock' },
        { id: 'mfa', name: 'אימות דו-שלבי (MFA)', cost: 1200, effect: { c: +25, i: +10, a: -15 }, desc: 'מונע גישה לא מורשית, אך משתמשים מתלוננים על איטיות בהתחברות.', icon: 'fa-mobile-alt' },
        { id: 'backup1', name: 'גיבוי לילי אוטומטי', cost: 1000, effect: { c: -5, i: +20, a: +10 }, desc: 'מבטיח שנוכל לשחזר נתונים במקרה של כופרה. יוצר עותק נוסף שעלול לדלוף.', icon: 'fa-save' },
        { id: 'backup2', name: 'גיבוי רציף לשרת מרוחק (Offsite)', cost: 2500, req: 'backup1', effect: { c: -10, i: +30, a: +20 }, desc: 'שרידות מקסימלית (זמינות ושלמות), אך מגדיל את משטח התקיפה לסודיות.', icon: 'fa-cloud-upload-alt' },
        { id: 'fw1', name: 'חומת אש (Firewall)', cost: 900, effect: { c: +10, i: +10, a: +5 }, desc: 'מסנן תעבורה זדונית בסיסית.', icon: 'fa-shield-alt' },
        { id: 'waf', name: 'WAF - Web Application Firewall', cost: 1800, req: 'fw1', effect: { c: +15, i: +15, a: -10 }, desc: 'מסנן התקפות אפליקטיביות, אך עלול לחסום משתמשים לגיטימיים.', icon: 'fa-shield-virus' },
        { id: 'lb', name: 'איזון עומסים (Load Balancer)', cost: 2000, effect: { c: 0, i: 0, a: +35 }, desc: 'מפזר תעבורה בין שרתים כדי להתמודד עם מתקפות DDoS ולהבטיח זמינות גבוהה.', icon: 'fa-network-wired' },
        { id: 'cdn', name: 'רשת הפצת תוכן (CDN)', cost: 1500, effect: { c: -5, i: 0, a: +25 }, desc: 'מאיץ זמינות ומגן מ-DDoS, אך מידע עובר דרך צד ג\'.', icon: 'fa-globe' },
        { id: 'hash', name: 'בדיקת גיבוב קבצים (Hashing)', cost: 600, effect: { c: 0, i: +25, a: -5 }, desc: 'מוודא שקבצים לא שונו בזדון. מעמיס קצת על המעבד.', icon: 'fa-hashtag' }
    ];

    const EVENTS = [
        { id: 'e1', type: 'attack', name: 'ניסיון פריצה (Brute Force)', target: 'c', magnitude: 20, desc: 'האקר מנסה לנחש סיסמאות של מנהלי המערכת.', mitigation: ['mfa'] },
        { id: 'e2', type: 'attack', name: 'מתקפת מניעת שירות (DDoS)', target: 'a', magnitude: 30, desc: 'בוטנט ענק שולח מיליוני בקשות לשרת כדי להפיל אותו.', mitigation: ['lb', 'cdn'] },
        { id: 'e3', type: 'attack', name: 'הזרקת קוד (SQL Injection)', target: 'i', magnitude: 25, desc: 'תוקף מנסה לשנות מחירים של מוצרים במסד הנתונים.', mitigation: ['waf'] },
        { id: 'e4', type: 'attack', name: 'תוכנת כופר (Ransomware)', target: 'a', magnitude: 40, desc: 'וירוס מצפין קבצים ודורש כופר כדי לשחרר אותם.', mitigation: ['backup1', 'backup2'] },
        { id: 'e5', type: 'attack', name: 'דליפת נתונים (Data Breach)', target: 'c', magnitude: 35, desc: 'האקר חדר לשרת ומנסה להוריד את קובץ הלקוחות.', mitigation: ['enc1', 'enc2'] },
        { id: 'e6', type: 'accident', name: 'קריסת דיסק קשיח', target: 'a', magnitude: 20, desc: 'כשל חומרתי באחד משרתי מסד הנתונים.', mitigation: ['backup1'] },
        { id: 'e7', type: 'accident', name: 'באג תוכנה השחית נתונים', target: 'i', magnitude: 15, desc: 'עדכון תוכנה כושל גרם למחיקת רשומות באופן חלקי.', mitigation: ['backup1', 'hash'] },
        { id: 'e8', type: 'user', name: 'עומס משתמשים לגיטימי', target: 'a', magnitude: 15, desc: 'קמפיין פרסומי מוצלח הביא תעבורה אדירה לאתר.', mitigation: ['lb', 'cdn'] }
    ];

    // --- DOM Elements ---
    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
        log("מערכת סימולציית CIA אותחלה. לחץ על 'התחל משחק' כדי להתחיל.");
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800 font-sans p-3.5 md:p-4 overflow-hidden relative">
                <style>
                    @keyframes pulse-red { 0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); } 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); } }
                    .alert-pulse { animation: pulse-red 2s infinite; }
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .progress-smooth { transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.5s; }
                    .hex-bg { background-image: url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 23.09l-9.55-5.5v-11L20 1.09l9.55 5.5v11zM10.45 28.59l9.55 5.5 9.55-5.5M20 4.28L12.45 8.64v8.72L20 21.72l7.55-4.36V8.64z' fill='%23ffffff' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E"); }
                </style>
                
                <!-- Game Over Overlay -->
                <div id="cia-game-over" class="absolute inset-0 bg-white/95 border-2 border-rose-300 shadow-2xl text-slate-900 z-50 flex flex-col items-center justify-center hidden opacity-0 transition-opacity duration-1000">
                    <h2 class="text-4xl font-black text-rose-500 mb-2 tracking-wider" id="cia-go-title">SYSTEM FAILURE</h2>
                    <p class="text-base text-slate-600 mb-6 text-center max-w-lg" id="cia-go-reason">אחד מעקרונות ה-CIA קרס לחלוטין. המערכת הושבתה.</p>
                    <div class="flex gap-4">
                        <div class="glass-panel p-3 rounded-xl text-center">
                            <div class="text-xs text-slate-500">ימים שרדת</div>
                            <div class="text-2xl font-bold text-slate-900" id="cia-go-days">0</div>
                        </div>
                        <div class="glass-panel p-3 rounded-xl text-center">
                            <div class="text-xs text-slate-500">ציון סופי</div>
                            <div class="text-2xl font-bold text-emerald-400" id="cia-go-score">0</div>
                        </div>
                    </div>
                    <button id="cia-btn-restart" class="mt-6 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-full font-bold text-slate-900 text-sm transition-all transform hover:scale-105 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                        אתחל שרת והתחל מחדש
                    </button>
                </div>

                <div class="flex justify-between items-center mb-3 border-b border-slate-200 pb-2">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-server text-emerald-400"></i> סימולציית הגנת סייבר: משולש ה-CIA
                    </h3>
                    <div class="flex gap-2 items-center">
                        <div class="bg-slate-100 px-3 py-1 rounded-lg font-mono text-emerald-400 border border-emerald-500/30 text-xs">
                            <i class="fas fa-calendar-alt mr-1"></i> יום <span id="cia-val-day">1</span>
                        </div>
                        <div class="bg-slate-100 px-3 py-1 rounded-lg font-mono text-amber-400 border border-amber-500/30 text-xs">
                            <i class="fas fa-dollar-sign mr-1"></i> <span id="cia-val-money">5,000</span>
                        </div>
                        <button id="cia-btn-start" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg font-bold text-xs transition-colors shadow-md shadow-emerald-900/40">
                            התחל משחק <i class="fas fa-play ml-1"></i>
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 h-[450px]">
                    
                    <!-- Left Panel: Status & Alerts -->
                    <div class="lg:col-span-4 flex flex-col gap-2.5">
                        <!-- CIA Triad Status -->
                        <div class="glass-panel rounded-xl p-3 flex-1 relative overflow-hidden">
                            <div class="absolute inset-0 hex-bg opacity-50 pointer-events-none"></div>
                            <h4 class="font-bold text-slate-900 mb-2 border-b border-slate-200 pb-1 text-xs relative z-10"><i class="fas fa-heartbeat text-rose-400 ml-1"></i> בריאות המערכת</h4>
                            
                            <div class="space-y-2 relative z-10">
                                <!-- Confidentiality -->
                                <div>
                                    <div class="flex justify-between mb-0.5">
                                        <span class="text-xs font-bold text-blue-300">סודיות (Confidentiality)</span>
                                        <span class="text-[10px] text-blue-200" id="cia-pct-c">100%</span>
                                    </div>
                                    <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-700">
                                        <div id="cia-bar-c" class="h-full bg-blue-500 progress-smooth w-full"></div>
                                    </div>
                                    <p class="text-[9px] text-slate-500 mt-0.5">מניעת דליפת נתונים וגישה לא מורשית.</p>
                                </div>
                                
                                <!-- Integrity -->
                                <div>
                                    <div class="flex justify-between mb-0.5">
                                        <span class="text-xs font-bold text-emerald-300">שלמות (Integrity)</span>
                                        <span class="text-[10px] text-emerald-200" id="cia-pct-i">100%</span>
                                    </div>
                                    <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-700">
                                        <div id="cia-bar-i" class="h-full bg-emerald-500 progress-smooth w-full"></div>
                                    </div>
                                    <p class="text-[9px] text-slate-500 mt-0.5">מניעת שינוי או השחתת מידע בזדון.</p>
                                </div>
                                
                                <!-- Availability -->
                                <div>
                                    <div class="flex justify-between mb-0.5">
                                        <span class="text-xs font-bold text-amber-300">זמינות (Availability)</span>
                                        <span class="text-[10px] text-amber-200" id="cia-pct-a">100%</span>
                                    </div>
                                    <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-700">
                                        <div id="cia-bar-a" class="h-full bg-amber-500 progress-smooth w-full"></div>
                                    </div>
                                    <p class="text-[9px] text-slate-500 mt-0.5">שמירה על השרת באוויר ותגובתי.</p>
                                </div>
                            </div>
                        </div>

                        <!-- Active Alerts -->
                        <div class="glass-panel rounded-xl p-3 flex-1 flex flex-col">
                            <h4 class="font-bold text-rose-400 mb-1 border-b border-slate-200 pb-1 text-xs"><i class="fas fa-exclamation-triangle ml-1"></i> התראות פעילות</h4>
                            <div id="cia-alerts-container" class="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scroll">
                                <div class="text-center text-slate-500 text-xs mt-3 italic">אין איומים פעילים כרגע.</div>
                            </div>
                        </div>
                    </div>

                    <!-- Middle Panel: Upgrades Shop -->
                    <div class="lg:col-span-5 glass-panel rounded-xl p-3 flex flex-col">
                        <h4 class="font-bold text-slate-900 mb-1 border-b border-slate-200 pb-1 text-xs"><i class="fas fa-store text-purple-400 ml-1"></i> שדרוגי אבטחה</h4>
                        <p class="text-[10px] text-slate-500 mb-2">רכוש טכנולוגיות כדי לחזק את עקרונות ה-CIA. שים לב! שיפור קודקוד אחד עלול לפגוע בקודקוד אחר.</p>
                        
                        <div id="cia-shop-container" class="flex-1 overflow-y-auto pr-1 custom-scroll space-y-2">
                            <!-- Populated by JS -->
                        </div>
                    </div>

                    <!-- Right Panel: Console -->
                    <div class="lg:col-span-3 bg-black rounded-xl border border-slate-700 p-3 flex flex-col font-mono text-xs relative">
                        <div class="absolute top-2 left-2 flex gap-1">
                            <div class="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                            <div class="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                            <div class="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                        </div>
                        <div class="text-slate-500 text-center mb-2 border-b border-slate-800 pb-1 text-[10px]">Terminal /var/log/syslog</div>
                        
                        <div id="cia-console" class="flex-1 overflow-y-auto text-left direction-ltr space-y-0.5 text-[11px]">
                            <!-- Populated by JS -->
                        </div>
                    </div>
                    
                </div>
            </div>
            <style>
                .custom-scroll::-webkit-scrollbar { width: 6px; }
                .custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
                .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
            </style>
        `;
    }

    function cacheDOM() {
        dom.btnStart = document.getElementById('cia-btn-start');
        dom.btnRestart = document.getElementById('cia-btn-restart');
        dom.valDay = document.getElementById('cia-val-day');
        dom.valMoney = document.getElementById('cia-val-money');
        dom.barC = document.getElementById('cia-bar-c');
        dom.barI = document.getElementById('cia-bar-i');
        dom.barA = document.getElementById('cia-bar-a');
        dom.pctC = document.getElementById('cia-pct-c');
        dom.pctI = document.getElementById('cia-pct-i');
        dom.pctA = document.getElementById('cia-pct-a');
        dom.shop = document.getElementById('cia-shop-container');
        dom.alerts = document.getElementById('cia-alerts-container');
        dom.console = document.getElementById('cia-console');
        dom.gameOver = document.getElementById('cia-game-over');
        dom.goTitle = document.getElementById('cia-go-title');
        dom.goReason = document.getElementById('cia-go-reason');
        dom.goDays = document.getElementById('cia-go-days');
        dom.goScore = document.getElementById('cia-go-score');
    }

    function bindEvents() {
        dom.btnStart.addEventListener('click', toggleGame);
        dom.btnRestart.addEventListener('click', resetGame);
    }

    function renderShop() {
        dom.shop.innerHTML = '';
        UPGRADES.forEach(upg => {
            const isPurchased = state.purchasedUpgrades.includes(upg.id);
            const isLocked = upg.req && !state.purchasedUpgrades.includes(upg.req);
            const canAfford = state.money >= upg.cost;
            
            const btnClass = isPurchased ? 'bg-slate-100 border-emerald-500/50 text-slate-500' :
                             isLocked ? 'bg-slate-100/50 border-slate-700 text-slate-600 opacity-60' :
                             canAfford ? 'bg-slate-100 border-slate-600 hover:bg-slate-700 hover:border-blue-400 cursor-pointer' :
                             'bg-slate-100 border-rose-900/50 text-slate-500';

            const effectHtml = `
                <div class="flex gap-2 text-[10px] mt-2">
                    ${upg.effect.c !== 0 ? `<span class="${upg.effect.c > 0 ? 'text-blue-400' : 'text-rose-400'}">C: ${upg.effect.c > 0 ? '+' : ''}${upg.effect.c}</span>` : ''}
                    ${upg.effect.i !== 0 ? `<span class="${upg.effect.i > 0 ? 'text-emerald-400' : 'text-rose-400'}">I: ${upg.effect.i > 0 ? '+' : ''}${upg.effect.i}</span>` : ''}
                    ${upg.effect.a !== 0 ? `<span class="${upg.effect.a > 0 ? 'text-amber-400' : 'text-rose-400'}">A: ${upg.effect.a > 0 ? '+' : ''}${upg.effect.a}</span>` : ''}
                </div>
            `;

            const btn = document.createElement('div');
            btn.className = `p-3 rounded-lg border transition-all ${btnClass} relative`;
            btn.innerHTML = `
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded bg-slate-900 flex items-center justify-center ${isPurchased ? 'text-emerald-500' : 'text-slate-500'}">
                            <i class="fas ${isLocked ? 'fa-lock' : upg.icon}"></i>
                        </div>
                        <div>
                            <div class="font-bold text-sm ${isPurchased ? 'text-emerald-400' : isLocked ? 'text-slate-500' : 'text-slate-700'}">${upg.name}</div>
                            <div class="text-[10px] text-slate-500 max-w-[200px] leading-tight mt-1">${upg.desc}</div>
                            ${effectHtml}
                        </div>
                    </div>
                    <div class="text-right">
                        ${isPurchased ? 
                            '<span class="text-xs font-bold text-emerald-500"><i class="fas fa-check"></i> נרכש</span>' : 
                            isLocked ? '<span class="text-xs text-slate-500">נעול</span>' :
                            `<span class="text-sm font-bold font-mono ${canAfford ? 'text-amber-400' : 'text-rose-400'}">$${upg.cost}</span>`
                        }
                    </div>
                </div>
            `;

            if (!isPurchased && !isLocked && canAfford && !state.gameOver) {
                btn.addEventListener('click', () => buyUpgrade(upg));
            }

            dom.shop.appendChild(btn);
        });
    }

    function buyUpgrade(upg) {
        if (state.money >= upg.cost && !state.purchasedUpgrades.includes(upg.id)) {
            state.money -= upg.cost;
            state.purchasedUpgrades.push(upg.id);
            
            // Apply effects
            state.stats.confidentiality += upg.effect.c;
            state.stats.integrity += upg.effect.i;
            state.stats.availability += upg.effect.a;
            
            clampStats();
            log(`SYSTEM: Installed upgrade [${upg.name}]`, 'info');
            
            updateUI();
        }
    }

    function toggleGame() {
        if (state.gameOver) return;
        
        if (state.isRunning) {
            state.isRunning = false;
            dom.btnStart.innerHTML = 'המשך <i class="fas fa-play ml-2"></i>';
            dom.btnStart.className = 'bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold transition-colors';
            log("SYSTEM: Simulation Paused.", 'sys');
        } else {
            state.isRunning = true;
            dom.btnStart.innerHTML = 'השהה <i class="fas fa-pause ml-2"></i>';
            dom.btnStart.className = 'bg-amber-600 hover:bg-amber-500 text-white px-6 py-2 rounded-lg font-bold transition-colors';
            log("SYSTEM: Simulation Running...", 'sys');
            if (!state.gameLoopInterval) {
                state.gameLoopInterval = setInterval(gameLoop, 1000); // 1 tick = 1 second
            }
        }
    }

    function gameLoop() {
        if (!state.isRunning || state.gameOver) return;

        state.time++;
        
        // Income generation based on Availability & Integrity (users trust and can access)
        const incomeFactor = (state.stats.availability / 100) * (state.stats.integrity / 100);
        state.money += Math.floor(100 * incomeFactor);
        
        // Every 5 ticks is a "Day"
        if (state.time % 5 === 0) {
            state.day++;
            state.score += Math.floor((state.stats.confidentiality + state.stats.integrity + state.stats.availability) / 3);
            
            // Event generation
            if (state.day > 2 && Math.random() < (0.2 + (state.difficulty * 0.05))) {
                triggerRandomEvent();
            }
            
            // Increase difficulty slowly
            if (state.day % 10 === 0) {
                state.difficulty += 0.5;
                log(`WARNING: Threat level increased to ${state.difficulty.toFixed(1)}`, 'warn');
            }
        }

        // Apply decay/damage from active alerts
        handleActiveAlerts();
        
        clampStats();
        updateUI();
        checkGameOver();
    }

    function triggerRandomEvent() {
        const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
        
        // Check if fully mitigated
        let mitigatedCount = 0;
        ev.mitigation.forEach(m => {
            if (state.purchasedUpgrades.includes(m)) mitigatedCount++;
        });
        
        const mitigationPct = mitigatedCount / ev.mitigation.length;
        
        if (mitigationPct === 1) {
            // Blocked entirely
            log(`BLOCKED: ${ev.name} was successfully blocked by your defenses.`, 'success');
        } else {
            // Penetrated
            const actualDamage = Math.floor(ev.magnitude * (1 - mitigationPct) * state.difficulty);
            
            state.activeAlerts.push({
                id: Math.random().toString(36).substr(2, 9),
                event: ev,
                damageLeft: actualDamage,
                tickDamage: Math.max(1, Math.floor(actualDamage / 5)), // Deals damage over 5 ticks
                target: ev.target
            });
            
            log(`CRITICAL: ${ev.name} detected! System is under attack!`, 'error');
        }
    }

    function handleActiveAlerts() {
        for (let i = state.activeAlerts.length - 1; i >= 0; i--) {
            const alert = state.activeAlerts[i];
            
            // Apply damage
            const dmg = Math.min(alert.tickDamage, alert.damageLeft);
            if (alert.target === 'c') state.stats.confidentiality -= dmg;
            if (alert.target === 'i') state.stats.integrity -= dmg;
            if (alert.target === 'a') state.stats.availability -= dmg;
            
            alert.damageLeft -= dmg;
            
            if (alert.damageLeft <= 0) {
                log(`RESOLVED: Alert ${alert.event.name} has ended.`, 'sys');
                state.activeAlerts.splice(i, 1);
            }
        }
    }

    function clampStats() {
        state.stats.confidentiality = Math.max(0, Math.min(100, state.stats.confidentiality));
        state.stats.integrity = Math.max(0, Math.min(100, state.stats.integrity));
        state.stats.availability = Math.max(0, Math.min(100, state.stats.availability));
    }

    function checkGameOver() {
        let reason = '';
        if (state.stats.confidentiality <= 0) reason = "אובדן סודיות מוחלט (Confidentiality). כל נתוני הלקוחות דלפו והחברה פשטה רגל.";
        else if (state.stats.integrity <= 0) reason = "אובדן שלמות מוחלט (Integrity). מסד הנתונים הושחת לחלוטין ואין דרך לשחזר אמינות.";
        else if (state.stats.availability <= 0) reason = "אובדן זמינות מוחלט (Availability). השרתים קרסו והלקוחות נטשו את השירות.";

        if (reason !== '') {
            state.gameOver = true;
            state.isRunning = false;
            clearInterval(state.gameLoopInterval);
            
            dom.goReason.innerText = reason;
            dom.goDays.innerText = state.day;
            dom.goScore.innerText = state.score;
            
            dom.gameOver.classList.remove('hidden');
            setTimeout(() => { dom.gameOver.style.opacity = '1'; }, 50);
            
            log("FATAL: SYSTEM HALTED.", 'error');
        }
    }

    function resetGame() {
        state = {
            isRunning: false,
            isPaused: false,
            day: 1,
            time: 0,
            money: 5000,
            score: 0,
            stats: { confidentiality: 100, integrity: 100, availability: 100 },
            logs: [],
            activeAlerts: [],
            purchasedUpgrades: [],
            gameLoopInterval: null,
            lastEventDay: 0,
            tutorialStep: 0,
            difficulty: 1,
            gameOver: false
        };
        
        dom.gameOver.style.opacity = '0';
        setTimeout(() => { dom.gameOver.classList.add('hidden'); }, 1000);
        
        dom.console.innerHTML = '';
        dom.btnStart.innerHTML = 'התחל משחק <i class="fas fa-play ml-2"></i>';
        dom.btnStart.className = 'bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold transition-colors';
        
        init();
    }

    function updateUI() {
        dom.valDay.innerText = state.day;
        dom.valMoney.innerText = state.money.toLocaleString();

        // Update Bars
        updateBar(dom.barC, dom.pctC, state.stats.confidentiality, 'blue');
        updateBar(dom.barI, dom.pctI, state.stats.integrity, 'emerald');
        updateBar(dom.barA, dom.pctA, state.stats.availability, 'amber');

        renderShop();
        renderAlerts();
    }

    function updateBar(barEl, pctEl, val, colorPrefix) {
        barEl.style.width = `${val}%`;
        pctEl.innerText = `${Math.floor(val)}%`;
        
        // Color logic
        barEl.className = `h-full progress-smooth w-full `;
        if (val > 60) barEl.className += `bg-${colorPrefix}-500`;
        else if (val > 30) barEl.className += `bg-amber-500`;
        else barEl.className += `bg-rose-600 alert-pulse`;
    }

    function renderAlerts() {
        dom.alerts.innerHTML = '';
        if (state.activeAlerts.length === 0) {
            dom.alerts.innerHTML = '<div class="text-center text-slate-500 text-sm mt-4 italic">הכל שקט. השרת פועל כשורה.</div>';
            return;
        }

        state.activeAlerts.forEach(alert => {
            const el = document.createElement('div');
            el.className = 'bg-rose-950/50 border border-rose-900 rounded p-2 flex items-center justify-between text-xs alert-pulse';
            
            let targetLabel = alert.target === 'c' ? 'סודיות' : alert.target === 'i' ? 'שלמות' : 'זמינות';
            
            el.innerHTML = `
                <div class="flex items-center gap-2">
                    <i class="fas fa-biohazard text-rose-500"></i>
                    <div>
                        <div class="font-bold text-rose-300">${alert.event.name}</div>
                        <div class="text-[10px] text-rose-400">פוגע ב: ${targetLabel}</div>
                    </div>
                </div>
                <div class="text-rose-200 font-mono font-bold">
                    -${Math.floor(alert.damageLeft)}
                </div>
            `;
            dom.alerts.appendChild(el);
        });
    }

    function log(msg, type = 'info') {
        const d = new Date();
        const timeStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`;
        
        let color = 'text-slate-600';
        if (type === 'error') color = 'text-rose-500 font-bold';
        if (type === 'success') color = 'text-emerald-400';
        if (type === 'warn') color = 'text-amber-400';
        if (type === 'sys') color = 'text-blue-400';

        const el = document.createElement('div');
        el.className = `${color} mb-1`;
        el.innerHTML = `<span class="text-slate-600">[${timeStr}]</span> > ${msg}`;
        
        dom.console.appendChild(el);
        dom.console.scrollTop = dom.console.scrollHeight;
        
        // Keep log size manageable
        if (dom.console.children.length > 50) {
            dom.console.removeChild(dom.console.firstChild);
        }
    }

    // Run
    init();

})();
