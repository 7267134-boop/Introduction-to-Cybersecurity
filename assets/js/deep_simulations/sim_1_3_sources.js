(function() {
    const container = document.getElementById('deep-sim-sources-container');
    if (!container) return;

    // --- State and Configuration ---
    let state = {
        isRunning: false,
        isPaused: false,
        timeDay: 1,
        timeHour: 8,
        budget: 15000,
        reputation: 100, // 0-100
        activeThreats: [],
        discoveredThreats: [],
        logs: [],
        defenses: {
            encryption: 0, // level 0-5
            firewall: 0,
            ids: 0, // Intrusion Detection System
            employeeTraining: 0,
            accessControl: 0
        },
        intel: 0, // threat intelligence points
        gameSpeed: 1000,
        loopInterval: null,
        gameOver: false,
        tutorialStep: 0
    };

    const DEFENSE_UPGRADES = [
        { id: 'encryption', name: 'הצפנת נתונים חזקה', cost: 3000, type: 'passive', desc: 'מונע מגורמים פאסיביים (רחרחנים) להבין את המידע העובר ברשת. קריטי נגד תקיפות פאסיביות.', icon: 'fa-lock' },
        { id: 'firewall', name: 'חומת אש הדור הבא (NGFW)', cost: 4000, type: 'active', desc: 'חוסם תקשורת זדונית מחוץ לארגון אל תוך הארגון. קריטי נגד תקיפות חיצוניות.', icon: 'fa-fire-alt' },
        { id: 'ids', name: 'מערכת זיהוי חדירות (IDS)', cost: 5000, type: 'detect', desc: 'מנטר את הרשת ומזהה תקיפות אקטיביות (פנימיות וחיצוניות) בזמן אמת.', icon: 'fa-eye' },
        { id: 'employeeTraining', name: 'הדרכת עובדים והנדסה חברתית', cost: 2500, type: 'internal', desc: 'מקטין משמעותית את הסיכוי שתקיפה פנימית שוגגת (פישינג/כופרה) תצליח.', icon: 'fa-chalkboard-teacher' },
        { id: 'accessControl', name: 'בקרת גישה (Zero Trust)', cost: 6000, type: 'internal', desc: 'מונע מגורם פנימי זדוני או שוגג לגשת למידע שאינו רשאי לו.', icon: 'fa-id-badge' }
    ];

    const THREAT_ACTORS = [
        // Passive Outsider
        { id: 'ta1', type: 'passive_outsider', name: 'רחרחן רשת פאסיבי (Sniffer)', desc: 'האקר יושב מחוץ לארגון ומאזין לתעבורת ה-Wi-Fi. אינו מבצע שינויים.', 
          danger: 15, detectionDifficulty: 90, defenseRequired: 'encryption', 
          onSuccess: () => { loseReputation(5); log("דליפת מידע! האקר פאסיבי אסף סיסמאות לא מוצפנות מתעבורת הרשת.", 'error'); } },
        
        // Active Outsider
        { id: 'ta2', type: 'active_outsider', name: 'האקר פיננסי (Active)', desc: 'האקר מנסה לחדור לשרתים ולשנות יתרות חשבון בזדון.', 
          danger: 40, detectionDifficulty: 40, defenseRequired: 'firewall', 
          onSuccess: () => { loseReputation(15); loseMoney(2000); log("פגיעה בשלמות! האקר חיצוני פרץ לרשת ושינה נתונים פיננסיים.", 'error'); } },
        
        // Active Outsider (DDoS)
        { id: 'ta3', type: 'active_outsider', name: 'בוטנט עוין (DDoS)', desc: 'תקיפה אקטיבית וחיצונית המייצרת עומס מטורף על השרתים.', 
          danger: 30, detectionDifficulty: 10, defenseRequired: 'firewall', 
          onSuccess: () => { loseReputation(10); loseMoney(500); log("קריסת שרתים! מתקפת מניעת שירות חיצונית (DDoS) פגעה בזמינות.", 'error'); } },

        // Internal Passive
        { id: 'ta4', type: 'passive_insider', name: 'עובד סקרן (Insider)', desc: 'עובד בארגון שמשוטט בתיקיות משאבי אנוש וקורא תלושי שכר של אחרים.', 
          danger: 20, detectionDifficulty: 70, defenseRequired: 'accessControl', 
          onSuccess: () => { loseReputation(8); log("סודיות פנימית נפגעה. עובד קרא מידע רגיש ללא הרשאה.", 'error'); } },

        // Internal Active (Malicious)
        { id: 'ta5', type: 'active_insider', name: 'עובד ממורמר (Malicious Insider)', desc: 'עובד שעומד להיות מפוטר מנסה למחוק את מאגר הלקוחות המרכזי.', 
          danger: 50, detectionDifficulty: 50, defenseRequired: 'accessControl', 
          onSuccess: () => { loseReputation(20); loseMoney(3000); log("חבלה פנימית! עובד זדוני מחק בסיס נתונים.", 'error'); } },

        // Internal Active (Accidental)
        { id: 'ta6', type: 'active_insider', name: 'טעות אנוש (Phishing Victim)', desc: 'עובד תמים לחץ על קישור במייל זדוני והכניס וירוס לרשת הפנימית.', 
          danger: 35, detectionDifficulty: 30, defenseRequired: 'employeeTraining', 
          onSuccess: () => { loseReputation(12); loseMoney(1000); log("הדבקה פנימית! עובד תמים התקין נוזקה ברשת.", 'error'); } }
    ];

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
        log("מערכת ניהול מקורות תקיפה מוכנה. מרכז בקרת אירועים (SOC) מופעל.", 'sys');
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800 font-sans p-3.5 md:p-4 overflow-hidden relative min-h-0 h-[480px] flex flex-col">
                <style>
                    .radar-container {
                        position: relative;
                        width: 170px;
                        height: 170px;
                        border-radius: 50%;
                        background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 50%, rgba(16, 185, 129, 0) 100%);
                        border: 2px solid rgba(16, 185, 129, 0.3);
                        overflow: hidden;
                        margin: 0 auto;
                    }
                    .radar-sweep {
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        width: 85px;
                        height: 85px;
                        background: linear-gradient(45deg, rgba(16, 185, 129, 0.8) 0%, rgba(16, 185, 129, 0) 100%);
                        transform-origin: 0 0;
                        animation: sweep 4s infinite linear;
                        border-top: 2px solid rgba(16, 185, 129, 1);
                    }
                    @keyframes sweep { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    .radar-grid {
                        position: absolute; inset: 0;
                        background-image: 
                            linear-gradient(rgba(16, 185, 129, 0.2) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(16, 185, 129, 0.2) 1px, transparent 1px);
                        background-size: 20px 20px;
                        border-radius: 50%;
                    }
                    .radar-ring {
                        position: absolute;
                        top: 50%; left: 50%;
                        transform: translate(-50%, -50%);
                        border: 1px solid rgba(16, 185, 129, 0.3);
                        border-radius: 50%;
                    }
                    .radar-ring-1 { width: 55px; height: 55px; }
                    .radar-ring-2 { width: 110px; height: 110px; }
                    
                    .threat-dot {
                        position: absolute;
                        width: 8px; height: 8px;
                        background: #f43f5e;
                        border-radius: 50%;
                        transform: translate(-50%, -50%);
                        box-shadow: 0 0 8px #f43f5e;
                        animation: pulse-dot 1s infinite;
                        cursor: pointer;
                        z-index: 10;
                    }
                    .threat-dot.passive { background: #8b5cf6; box-shadow: 0 0 8px #8b5cf6; }
                    .threat-dot.insider { background: #f59e0b; box-shadow: 0 0 8px #f59e0b; }
                    
                    @keyframes pulse-dot { 0% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 50% { opacity: 0.5; transform: translate(-50%, -50%) scale(1.4); } 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
                    
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .custom-scroll::-webkit-scrollbar { width: 6px; }
                    .custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
                    .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
                </style>

                <!-- Header -->
                <div class="flex justify-between items-center mb-2.5 border-b border-slate-200 pb-2 shrink-0">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-satellite-dish text-emerald-500"></i> חדר בקרה: סיווג והתמודדות עם תוקפים
                    </h3>
                    <div class="flex gap-2 items-center">
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-emerald-400 border border-emerald-500/30 text-xs">
                            <i class="fas fa-clock mr-1"></i> יום <span id="src-day">1</span> - <span id="src-hour">08:00</span>
                        </div>
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-amber-400 border border-amber-500/30 text-xs">
                            <i class="fas fa-dollar-sign mr-1"></i> <span id="src-money">15,000</span>
                        </div>
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-teal-400 border border-teal-500/30 text-xs">
                            <i class="fas fa-star mr-1"></i> <span id="src-rep">100</span>%
                        </div>
                        <button id="src-btn-toggle" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1 rounded-lg font-bold text-xs transition-colors shadow-md">
                            התחל משמרת <i class="fas fa-play ml-1"></i>
                        </button>
                    </div>
                </div>

                <!-- Main Content Grid -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
                    
                    <!-- Left: Radar & Detection -->
                    <div class="lg:col-span-4 glass-panel rounded-xl p-3 flex flex-col items-center relative">
                        <h4 class="font-bold text-slate-900 mb-1.5 w-full text-right border-b border-slate-200 pb-1 text-xs"><i class="fas fa-radar text-emerald-400 ml-1"></i> רדאר איומים (IDS)</h4>
                        
                        <div class="radar-container my-1.5" id="src-radar">
                            <div class="radar-grid"></div>
                            <div class="radar-ring radar-ring-1"></div>
                            <div class="radar-ring radar-ring-2"></div>
                            <div class="radar-sweep"></div>
                            <!-- Threat dots injected here -->
                        </div>
                        
                        <p class="text-[9px] text-slate-500 text-center px-2 mb-1.5 leading-tight">
                            אדום: חיצוני אקטיבי. סגול: פאסיבי. כתום: פנימי (Insider).
                        </p>
                        
                        <div class="w-full bg-slate-100 rounded-lg p-2 text-xs">
                            <div class="flex justify-between mb-1">
                                <span class="text-slate-500 text-[10px]">יכולת זיהוי:</span>
                                <span class="text-emerald-400 font-bold text-[10px]" id="src-detection-power">רמה נמוכה</span>
                            </div>
                            <div class="text-[9px] text-slate-500 leading-tight">תקיפות פאסיביות כמעט ואינן נראות ברדאר ללא זיהוי מתקדם.</div>
                        </div>
                    </div>

                    <!-- Middle: Defenses & Upgrades -->
                    <div class="lg:col-span-4 glass-panel rounded-xl p-3 flex flex-col">
                        <h4 class="font-bold text-slate-900 mb-1 border-b border-slate-200 pb-1 text-xs"><i class="fas fa-shield-alt text-emerald-400 ml-1"></i> מערכי הגנה</h4>
                        <div class="text-[9px] text-slate-500 mb-2">בחר שכבות לחסימת 4 סוגי התקיפות: פנימי/חיצוני, אקטיבי/פאסיבי.</div>
                        
                        <div class="flex-1 overflow-y-auto custom-scroll pr-1 space-y-2" id="src-upgrades">
                            <!-- Injected by JS -->
                        </div>
                    </div>

                    <!-- Right: Active Incidents & Log -->
                    <div class="lg:col-span-4 flex flex-col gap-2.5">
                        <div class="glass-panel rounded-xl p-3 flex-1 flex flex-col min-h-0">
                            <h4 class="font-bold text-rose-400 mb-1 border-b border-slate-200 pb-1 text-xs"><i class="fas fa-exclamation-triangle ml-1"></i> אירועים פעילים</h4>
                            <div id="src-incidents" class="flex-1 overflow-y-auto custom-scroll pr-1 space-y-1.5">
                                <div class="text-center text-slate-500 text-xs mt-3 italic">אין תקיפות גלויות כרגע.</div>
                            </div>
                        </div>
                        
                        <div class="bg-black rounded-xl border border-slate-700 p-2.5 h-24 flex flex-col font-mono text-[10px]">
                            <div class="text-slate-500 mb-1 border-b border-slate-800 pb-0.5 flex justify-between text-[9px]">
                                <span>SOC Console /var/log</span>
                                <i class="fas fa-terminal"></i>
                            </div>
                            <div id="src-console" class="flex-1 overflow-y-auto text-left direction-ltr space-y-0.5 custom-scroll text-[10px]"></div>
                        </div>
                    </div>

                </div>
            </div>
            
            <!-- Modal for Threat Details -->
            <div id="src-modal" class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center hidden opacity-0 transition-opacity duration-300">
                <div class="bg-slate-100 border border-slate-600 rounded-xl p-6 max-w-md w-full shadow-2xl transform scale-95 transition-transform duration-300" id="src-modal-content">
                    <h3 class="text-xl font-bold text-slate-900 mb-2" id="src-modal-title">כותרת איום</h3>
                    <div class="inline-block px-2 py-1 rounded text-[10px] font-bold mb-4" id="src-modal-badge">סוג איום</div>
                    <p class="text-slate-600 text-sm mb-6 leading-relaxed" id="src-modal-desc">תיאור.</p>
                    
                    <div class="bg-slate-900 rounded p-4 mb-6 text-sm border border-slate-700">
                        <div class="text-slate-500 mb-1">הגנה נדרשת:</div>
                        <div class="font-bold text-emerald-400" id="src-modal-defense"><i class="fas fa-shield-alt ml-2"></i>שם ההגנה</div>
                    </div>
                    
                    <button class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-colors" onclick="document.getElementById('src-modal').classList.add('hidden')">סגור חלונית</button>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.btnToggle = document.getElementById('src-btn-toggle');
        dom.day = document.getElementById('src-day');
        dom.hour = document.getElementById('src-hour');
        dom.money = document.getElementById('src-money');
        dom.rep = document.getElementById('src-rep');
        dom.radar = document.getElementById('src-radar');
        dom.upgrades = document.getElementById('src-upgrades');
        dom.incidents = document.getElementById('src-incidents');
        dom.console = document.getElementById('src-console');
        dom.detPower = document.getElementById('src-detection-power');
        
        dom.modal = document.getElementById('src-modal');
        dom.modalTitle = document.getElementById('src-modal-title');
        dom.modalBadge = document.getElementById('src-modal-badge');
        dom.modalDesc = document.getElementById('src-modal-desc');
        dom.modalDefense = document.getElementById('src-modal-defense');
    }

    function bindEvents() {
        dom.btnToggle.addEventListener('click', toggleGame);
    }

    function renderUpgrades() {
        dom.upgrades.innerHTML = '';
        DEFENSE_UPGRADES.forEach(upg => {
            const level = state.defenses[upg.id];
            const cost = upg.cost * (level + 1);
            const canAfford = state.budget >= cost;
            const isMaxed = level >= 3;
            
            const btnClass = isMaxed ? 'bg-slate-100 border-emerald-500/50 opacity-80' :
                             canAfford ? 'bg-slate-100 border-slate-600 hover:border-emerald-400 cursor-pointer' :
                             'bg-slate-100 border-rose-900/50 opacity-60';

            const el = document.createElement('div');
            el.className = `p-3 rounded-xl border transition-all ${btnClass}`;
            el.innerHTML = `
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded bg-slate-900 flex items-center justify-center text-slate-600 border border-slate-700">
                            <i class="fas ${upg.icon}"></i>
                        </div>
                        <div>
                            <div class="font-bold text-sm text-slate-900">${upg.name} <span class="text-xs text-emerald-400 ml-1">רמה ${level}</span></div>
                            <div class="text-[10px] text-slate-500 leading-tight mt-1 max-w-[200px]">${upg.desc}</div>
                        </div>
                    </div>
                    <div class="text-left flex flex-col justify-center h-full">
                        ${isMaxed ? '<span class="text-xs font-bold text-emerald-500">מקסימום</span>' :
                          `<button class="px-3 py-1 rounded bg-emerald-600/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition-colors" ${!canAfford ? 'disabled' : ''}>
                                $${cost.toLocaleString()} <i class="fas fa-arrow-up"></i>
                           </button>`
                        }
                    </div>
                </div>
            `;
            
            if (!isMaxed && canAfford) {
                const btn = el.querySelector('button');
                btn.addEventListener('click', () => buyUpgrade(upg.id, cost));
            }
            
            dom.upgrades.appendChild(el);
        });
        
        // Update detection power label
        if (state.defenses.ids >= 2) dom.detPower.innerText = 'מתקדמת (חשיפת פאסיבים)';
        else if (state.defenses.ids === 1) dom.detPower.innerText = 'בינונית';
        else dom.detPower.innerText = 'בסיסית';
    }

    function buyUpgrade(id, cost) {
        if (state.budget >= cost && state.defenses[id] < 3) {
            state.budget -= cost;
            state.defenses[id]++;
            log(`SYSTEM: Upgraded [${id}] to Level ${state.defenses[id]}`, 'success');
            updateUI();
        }
    }

    function toggleGame() {
        if (state.gameOver) return;
        
        if (state.isRunning) {
            state.isRunning = false;
            clearInterval(state.loopInterval);
            dom.btnToggle.innerHTML = 'המשך משמרת <i class="fas fa-play ml-2"></i>';
            dom.btnToggle.className = 'bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold transition-colors';
            log("SOC: Shift Paused.", 'sys');
        } else {
            state.isRunning = true;
            dom.btnToggle.innerHTML = 'השהה משמרת <i class="fas fa-pause ml-2"></i>';
            dom.btnToggle.className = 'bg-amber-600 hover:bg-amber-500 text-white px-6 py-2 rounded-lg font-bold transition-colors';
            log("SOC: Shift Started. Monitoring network...", 'sys');
            state.loopInterval = setInterval(gameLoop, state.gameSpeed);
        }
    }

    function gameLoop() {
        // Time progression
        state.timeHour++;
        if (state.timeHour >= 24) {
            state.timeHour = 0;
            state.timeDay++;
            state.budget += 2000; // Daily budget
            log(`SYSTEM: Day ${state.timeDay} started. Daily budget allocated.`, 'sys');
        }
        
        // Threat generation
        if (Math.random() < 0.15) {
            spawnThreat();
        }
        
        // Process Active Threats
        processThreats();
        
        updateUI();
        checkGameOver();
    }

    function spawnThreat() {
        const actor = THREAT_ACTORS[Math.floor(Math.random() * THREAT_ACTORS.length)];
        const threatInstance = {
            uid: Math.random().toString(36).substr(2, 9),
            actor: actor,
            progress: 0, // 0 to 100 before success
            detected: false,
            x: Math.random() * 200 + 25, // For radar positioning
            y: Math.random() * 200 + 25
        };
        state.activeThreats.push(threatInstance);
        log(`SENSOR: Anomalous activity detected in sector ${Math.floor(threatInstance.x)}x${Math.floor(threatInstance.y)}... analyzing.`);
    }

    function processThreats() {
        // Base detection capability
        const detectionChance = 10 + (state.defenses.ids * 25);
        
        for (let i = state.activeThreats.length - 1; i >= 0; i--) {
            let t = state.activeThreats[i];
            
            // Detection Logic
            if (!t.detected) {
                // Passive threats are very hard to detect without IDS level 2
                let reqDetection = t.actor.detectionDifficulty;
                if (t.actor.type.includes('passive') && state.defenses.ids < 2) reqDetection += 50; 
                
                if (Math.random() * 100 < detectionChance && detectionChance >= reqDetection) {
                    t.detected = true;
                    log(`ALERT: Threat Identified: ${t.actor.name} (${getTypeLabel(t.actor.type)})`, 'error');
                }
            }
            
            // Progression
            t.progress += (10 + Math.random() * 10);
            
            // Defense Check
            const defenseLvl = state.defenses[t.actor.defenseRequired];
            const defenseChance = defenseLvl * 33; // lvl 1 = 33%, lvl 2 = 66%, lvl 3 = 99%
            
            if (Math.random() * 100 < defenseChance) {
                // Mitigated!
                if (t.detected) log(`DEFENSE: Successfully blocked ${t.actor.name} using ${t.actor.defenseRequired}.`, 'success');
                state.activeThreats.splice(i, 1);
                continue;
            }
            
            // Success Check
            if (t.progress >= 100) {
                // Threat succeeded
                t.actor.onSuccess();
                state.activeThreats.splice(i, 1);
            }
        }
    }
    
    function loseReputation(amount) {
        state.reputation -= amount;
        document.getElementById('src-rep').parentElement.classList.add('animate-pulse', 'bg-rose-900/50');
        setTimeout(() => document.getElementById('src-rep').parentElement.classList.remove('animate-pulse', 'bg-rose-900/50'), 1000);
    }
    
    function loseMoney(amount) {
        state.budget -= amount;
        if (state.budget < 0) state.budget = 0;
    }

    function checkGameOver() {
        if (state.reputation <= 0) {
            state.gameOver = true;
            toggleGame(); // pause
            log("FATAL: REPUTATION REACHED 0. COMPANY BANKRUPT.", 'error');
            alert("המשחק נגמר. המוניטין של הארגון ירד ל-0 עקב ריבוי פריצות אקטיביות ופאסיביות. נסה להשקיע יותר בהצפנה ובקרת גישה למניעת תקיפות פאסיביות ופנימיות.");
        }
    }

    function updateUI() {
        dom.day.innerText = state.timeDay;
        dom.hour.innerText = `${state.timeHour.toString().padStart(2,'0')}:00`;
        dom.money.innerText = Math.floor(state.budget).toLocaleString();
        dom.rep.innerText = state.reputation;
        
        // Colorize reputation
        dom.rep.className = state.reputation > 70 ? 'text-emerald-400' : state.reputation > 30 ? 'text-amber-400' : 'text-rose-500 font-bold';

        renderUpgrades();
        renderRadar();
        renderIncidents();
    }

    function renderRadar() {
        // Clear old dots
        const existingDots = dom.radar.querySelectorAll('.threat-dot');
        existingDots.forEach(d => d.remove());
        
        state.activeThreats.forEach(t => {
            if (!t.detected) return; // Only show detected threats
            
            const dot = document.createElement('div');
            dot.className = 'threat-dot';
            if (t.actor.type.includes('passive')) dot.classList.add('passive');
            if (t.actor.type.includes('insider')) dot.classList.add('insider');
            
            // In a real radar, distance from center implies time to impact.
            // Let's map progress (0-100) to radius (125 to 0)
            const radius = 125 * (1 - (t.progress/100));
            // Keep random angle based on x,y
            const angle = Math.atan2(t.y - 125, t.x - 125);
            
            const px = 125 + radius * Math.cos(angle);
            const py = 125 + radius * Math.sin(angle);
            
            dot.style.left = `${px}px`;
            dot.style.top = `${py}px`;
            
            dot.addEventListener('click', () => showThreatDetails(t.actor));
            
            dom.radar.appendChild(dot);
        });
    }

    function renderIncidents() {
        dom.incidents.innerHTML = '';
        const visibleThreats = state.activeThreats.filter(t => t.detected);
        
        if (visibleThreats.length === 0) {
            dom.incidents.innerHTML = '<div class="text-center text-slate-500 text-sm mt-4 italic">הכל שקט. השרת פועל כשורה.</div>';
            return;
        }

        visibleThreats.forEach(t => {
            const el = document.createElement('div');
            el.className = 'bg-slate-100/80 border border-slate-600 rounded p-2 flex items-center justify-between text-xs cursor-pointer hover:bg-slate-700';
            
            let color = 'text-rose-500';
            if (t.actor.type.includes('passive')) color = 'text-purple-500';
            if (t.actor.type.includes('insider')) color = 'text-amber-500';
            
            el.innerHTML = `
                <div class="flex items-center gap-2">
                    <i class="fas ${t.actor.type.includes('passive') ? 'fa-eye' : 'fa-biohazard'} ${color}"></i>
                    <div>
                        <div class="font-bold text-slate-900">${t.actor.name}</div>
                        <div class="text-[10px] text-slate-500">${getTypeLabel(t.actor.type)}</div>
                    </div>
                </div>
                <div class="w-16 h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div class="h-full bg-rose-500" style="width: ${t.progress}%"></div>
                </div>
            `;
            
            el.addEventListener('click', () => showThreatDetails(t.actor));
            dom.incidents.appendChild(el);
        });
    }

    function showThreatDetails(actor) {
        dom.modalTitle.innerText = actor.name;
        dom.modalDesc.innerText = actor.desc;
        dom.modalBadge.innerText = getTypeLabel(actor.type);
        
        // Colorize badge
        dom.modalBadge.className = 'inline-block px-2 py-1 rounded text-[10px] font-bold mb-4 ';
        if (actor.type === 'passive_outsider') dom.modalBadge.className += 'bg-purple-900/50 text-purple-400 border border-purple-500/30';
        else if (actor.type === 'active_outsider') dom.modalBadge.className += 'bg-rose-900/50 text-rose-400 border border-rose-500/30';
        else if (actor.type === 'passive_insider') dom.modalBadge.className += 'bg-blue-900/50 text-blue-400 border border-blue-500/30';
        else dom.modalBadge.className += 'bg-amber-900/50 text-amber-400 border border-amber-500/30';
        
        const def = DEFENSE_UPGRADES.find(d => d.id === actor.defenseRequired);
        dom.modalDefense.innerHTML = `<i class="fas ${def.icon} mr-2"></i> ${def.name}`;
        
        dom.modal.classList.remove('hidden');
        setTimeout(() => {
            dom.modal.classList.remove('opacity-0');
            document.getElementById('src-modal-content').classList.remove('scale-95');
        }, 10);
    }

    function getTypeLabel(type) {
        switch(type) {
            case 'passive_outsider': return 'תקיפה פאסיבית חיצונית';
            case 'active_outsider': return 'תקיפה אקטיבית חיצונית';
            case 'passive_insider': return 'תקיפה פאסיבית פנימית';
            case 'active_insider': return 'תקיפה אקטיבית פנימית';
            default: return type;
        }
    }

    function log(msg, type = 'info') {
        const d = new Date();
        const timeStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`;
        
        let color = 'text-slate-600';
        if (type === 'error') color = 'text-rose-500 font-bold';
        if (type === 'success') color = 'text-emerald-400';
        if (type === 'warn') color = 'text-amber-400';
        if (type === 'sys') color = 'text-teal-400';

        const el = document.createElement('div');
        el.className = `${color} mb-1`;
        el.innerHTML = `<span class="text-slate-600">[${timeStr}]</span> > ${msg}`;
        
        dom.console.appendChild(el);
        dom.console.scrollTop = dom.console.scrollHeight;
        
        if (dom.console.children.length > 30) {
            dom.console.removeChild(dom.console.firstChild);
        }
    }

    init();
})();
