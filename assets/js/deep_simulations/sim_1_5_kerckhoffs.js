(function() {
    const container = document.getElementById('deep-sim-kerckhoffs-container');
    if (!container) return;

    // --- State and Configuration ---
    let state = {
        obscurity: {
            isLeaked: false,
            message: "TOP_SECRET_ATTACK_PLAN",
            encrypted: "",
            crackProgress: 0,
            cracked: false
        },
        kerckhoffs: {
            key: "1234",
            message: "TOP_SECRET_ATTACK_PLAN",
            encrypted: "",
            crackProgress: 0,
            cracked: false
        },
        activeTab: 'obscurity', // obscurity | kerckhoffs
        animationRunning: false
    };

    let dom = {};

    function init() {
        // Initial encryption
        state.obscurity.encrypted = encryptObscure(state.obscurity.message);
        state.kerckhoffs.encrypted = encryptKerckhoffs(state.kerckhoffs.message, state.kerckhoffs.key);
        
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    // --- Crypto Logic ---
    function encryptObscure(text) {
        // Obscure algo: reverse text and shift +1
        return text.split('').reverse().map(c => String.fromCharCode(c.charCodeAt(0) + 1)).join('');
    }

    function encryptKerckhoffs(text, key) {
        // Simple XOR-like visual representation for demo
        let res = "";
        for (let i = 0; i < text.length; i++) {
            const k = key.charCodeAt(i % key.length);
            // just to make it look garbled safely for HTML
            let charCode = text.charCodeAt(i) ^ (k % 32); 
            // ensure printable ascii
            if (charCode < 33 || charCode > 126) charCode = 33 + (charCode % 90);
            res += String.fromCharCode(charCode);
        }
        return res;
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .tab-btn { transition: all 0.2s; }
                    .tab-active { background: #3b82f6; color: white; border-color: #60a5fa; box-shadow: 0 0 15px rgba(59, 130, 246, 0.5); }
                    .tab-inactive { background: rgba(30, 41, 59, 0.8); color: #94a3b8; border-color: transparent; }
                    .tab-inactive:hover { background: rgba(51, 65, 85, 0.8); }
                    
                    .hacker-text {
                        font-family: 'Courier New', Courier, monospace;
                        text-shadow: 0 0 5px rgba(0, 255, 0, 0.5);
                    }
                    .bar-container { height: 10px; background: #1e293b; border-radius: 5px; overflow: hidden; margin-top: 10px; border: 1px solid #334155; }
                    .bar-fill { height: 100%; background: #f43f5e; transition: width 0.1s linear; }
                    
                    /* Vault animation */
                    .vault-door { transition: transform 1s ease-in-out; transform-origin: left; }
                    .vault-open { transform: perspective(800px) rotateY(-110deg); }
                </style>

                <!-- Header -->
                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-key text-amber-500"></i> עקרון קרכהופס (Kerckhoffs's Principle)
                    </h3>
                </div>
                
                <!-- Theory Intro -->
                <div class="text-sm text-slate-300 mb-6 bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p class="mb-2"><strong class="text-white">Security through Obscurity (אבטחה ע"י עמימות):</strong> הסתרת אלגוריתם ההצפנה כולו. הבעיה: ברגע שהאלגוריתם דולף, המערכת כולה פרוצה לנצח או עד לשכתוב הקוד.</p>
                    <p><strong class="text-white">Kerckhoffs's Principle (עקרון קרכהופס):</strong> האלגוריתם עצמו פומבי לחלוטין וידוע לכל! הדבר היחיד שסודי הוא <strong>המפתח</strong> (Key). אם המפתח דולף, פשוט מחליפים אותו בשנייה.</p>
                </div>

                <!-- Tabs -->
                <div class="flex gap-4 mb-6">
                    <button id="kerck-tab-obs" class="tab-btn tab-active flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2">
                        <i class="fas fa-user-ninja"></i> מודל 1: אלגוריתם סודי (Obscurity)
                    </button>
                    <button id="kerck-tab-ker" class="tab-btn tab-inactive flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2">
                        <i class="fas fa-lock-open"></i> מודל 2: עקרון קרכהופס (קוד פתוח, מפתח סודי)
                    </button>
                </div>

                <!-- Main Content Areas -->
                <div class="flex-1 relative">
                    
                    <!-- Obscurity View -->
                    <div id="kerck-view-obs" class="absolute inset-0 flex flex-col md:flex-row gap-6">
                        
                        <!-- Company Side -->
                        <div class="flex-1 glass-panel rounded-xl p-5 border-blue-900/50 relative overflow-hidden flex flex-col">
                            <h4 class="font-bold text-blue-400 mb-4 border-b border-blue-900/50 pb-2"><i class="fas fa-building mr-2"></i> משרדי החברה</h4>
                            <div class="flex-1">
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">הודעה מקורית:</div>
                                    <div class="font-mono bg-black p-2 rounded text-emerald-400 text-sm">${state.obscurity.message}</div>
                                </div>
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">מצב אלגוריתם ההצפנה:</div>
                                    <div id="kerck-obs-status" class="font-bold text-emerald-500 bg-emerald-900/20 p-2 rounded border border-emerald-500/30">
                                        <i class="fas fa-eye-slash mr-2"></i> סודי ושמור בכספת!
                                    </div>
                                </div>
                                <div class="mb-4 relative">
                                    <div class="text-xs text-slate-400 mb-1">קוד האלגוריתם:</div>
                                    
                                    <!-- Visual Vault -->
                                    <div class="relative w-full h-32 bg-slate-900 rounded border border-slate-700 flex items-center justify-center perspective-1000">
                                        <div class="absolute inset-0 p-4 overflow-hidden">
                                            <pre class="text-[10px] text-emerald-600 opacity-50 font-mono">
function encrypt(text) {
  // Secret algorithm
  return text.split('').reverse().map(c => 
    String.fromCharCode(c.charCodeAt(0) + 1)
  ).join('');
}
                                            </pre>
                                        </div>
                                        <div id="kerck-obs-door" class="vault-door absolute inset-0 bg-slate-800 border-2 border-slate-600 rounded flex items-center justify-center shadow-inner z-10">
                                            <i class="fas fa-lock text-4xl text-slate-600"></i>
                                            <div class="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-16 bg-slate-900 rounded border border-slate-700"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button id="kerck-obs-btn-leak" class="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold transition-colors">
                                <i class="fas fa-user-secret mr-2"></i> הדלף את קוד המקור!
                            </button>
                        </div>

                        <!-- Attacker Side -->
                        <div class="flex-1 glass-panel rounded-xl p-5 border-rose-900/50 flex flex-col">
                            <h4 class="font-bold text-rose-400 mb-4 border-b border-rose-900/50 pb-2"><i class="fas fa-user-ninja mr-2"></i> התוקף</h4>
                            <div class="flex-1">
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">תעבורה מוצפנת שיורטה:</div>
                                    <div class="font-mono bg-black p-2 rounded text-rose-400 text-sm break-all">${state.obscurity.encrypted}</div>
                                </div>
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">תוצאת פריצה:</div>
                                    <div id="kerck-obs-result" class="font-mono bg-black p-4 rounded text-white text-lg h-16 flex items-center justify-center border border-slate-700 text-slate-600">
                                        ???
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div class="text-xs text-slate-400 mb-1">התקדמות פריצה:</div>
                                <div class="bar-container mb-4"><div id="kerck-obs-bar" class="bar-fill w-0"></div></div>
                                <button id="kerck-obs-btn-crack" class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded border border-rose-500/50 font-bold transition-colors">
                                    נסה לפענח ללא האלגוריתם <i class="fas fa-terminal ml-2"></i>
                                </button>
                            </div>
                        </div>

                    </div>

                    <!-- Kerckhoffs View -->
                    <div id="kerck-view-ker" class="absolute inset-0 flex flex-col md:flex-row gap-6 hidden">
                        
                        <!-- Company Side -->
                        <div class="flex-1 glass-panel rounded-xl p-5 border-blue-900/50 relative overflow-hidden flex flex-col">
                            <h4 class="font-bold text-blue-400 mb-4 border-b border-blue-900/50 pb-2"><i class="fas fa-building mr-2"></i> משרדי החברה</h4>
                            <div class="flex-1">
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">קוד האלגוריתם (AES-256):</div>
                                    <div class="font-bold text-amber-500 bg-amber-900/20 p-2 rounded border border-amber-500/30">
                                        <i class="fas fa-globe mr-2"></i> פומבי, פורסם באינטרנט לכולם!
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">מפתח ההצפנה (The Key):</div>
                                    <div class="flex gap-2">
                                        <input type="text" id="kerck-ker-key" value="${state.kerckhoffs.key}" class="flex-1 bg-black border border-emerald-500/50 rounded px-3 py-2 text-emerald-400 font-mono text-center tracking-widest outline-none focus:border-emerald-400" maxlength="8">
                                        <button id="kerck-ker-btn-change" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded transition-colors" title="החלף מפתח">
                                            <i class="fas fa-sync-alt"></i>
                                        </button>
                                    </div>
                                    <div class="text-[10px] text-slate-500 mt-1">המפתח הוא הסוד היחיד במערכת. לחץ על כפתור הרענון כדי להחליף אותו במקרה של דליפה.</div>
                                </div>
                            </div>
                        </div>

                        <!-- Attacker Side -->
                        <div class="flex-1 glass-panel rounded-xl p-5 border-rose-900/50 flex flex-col">
                            <h4 class="font-bold text-rose-400 mb-4 border-b border-rose-900/50 pb-2"><i class="fas fa-user-ninja mr-2"></i> התוקף</h4>
                            <div class="flex-1">
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">ידע זמין לתוקף:</div>
                                    <ul class="text-xs text-rose-300 list-disc list-inside bg-rose-900/20 p-2 rounded border border-rose-900/50">
                                        <li>אלגוריתם ההצפנה (ידוע במלואו)</li>
                                        <li class="mt-1">הודעה שיורטה: <span class="font-mono bg-black px-1 rounded text-rose-400" id="kerck-ker-enc">${state.kerckhoffs.encrypted}</span></li>
                                    </ul>
                                </div>
                                <div class="mb-4">
                                    <div class="text-xs text-slate-400 mb-1">תוצאת פריצה Brute Force:</div>
                                    <div id="kerck-ker-result" class="font-mono bg-black p-4 rounded text-white text-lg h-16 flex items-center justify-center border border-slate-700 text-slate-600">
                                        ???
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div class="text-xs text-slate-400 mb-1">התקדמות Brute Force:</div>
                                <div class="bar-container mb-4"><div id="kerck-ker-bar" class="bar-fill w-0 bg-purple-500"></div></div>
                                <button id="kerck-ker-btn-crack" class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded border border-purple-500/50 font-bold transition-colors">
                                    התחל מתקפת Brute Force <i class="fas fa-hammer ml-2"></i>
                                </button>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.tabObs = document.getElementById('kerck-tab-obs');
        dom.tabKer = document.getElementById('kerck-tab-ker');
        dom.viewObs = document.getElementById('kerck-view-obs');
        dom.viewKer = document.getElementById('kerck-view-ker');

        // Obs
        dom.obsStatus = document.getElementById('kerck-obs-status');
        dom.obsDoor = document.getElementById('kerck-obs-door');
        dom.obsBtnLeak = document.getElementById('kerck-obs-btn-leak');
        dom.obsResult = document.getElementById('kerck-obs-result');
        dom.obsBar = document.getElementById('kerck-obs-bar');
        dom.obsBtnCrack = document.getElementById('kerck-obs-btn-crack');

        // Ker
        dom.kerKey = document.getElementById('kerck-ker-key');
        dom.kerBtnChange = document.getElementById('kerck-ker-btn-change');
        dom.kerEnc = document.getElementById('kerck-ker-enc');
        dom.kerResult = document.getElementById('kerck-ker-result');
        dom.kerBar = document.getElementById('kerck-ker-bar');
        dom.kerBtnCrack = document.getElementById('kerck-ker-btn-crack');
    }

    function bindEvents() {
        dom.tabObs.addEventListener('click', () => switchTab('obscurity'));
        dom.tabKer.addEventListener('click', () => switchTab('kerckhoffs'));

        // Obs Events
        dom.obsBtnLeak.addEventListener('click', handleLeak);
        dom.obsBtnCrack.addEventListener('click', handleCrackObs);

        // Ker Events
        dom.kerBtnChange.addEventListener('click', changeKey);
        dom.kerKey.addEventListener('change', () => {
            state.kerckhoffs.key = dom.kerKey.value;
            refreshKerckhoffsData();
        });
        dom.kerBtnCrack.addEventListener('click', handleCrackKer);
    }

    function switchTab(tab) {
        if (state.animationRunning) return;
        state.activeTab = tab;
        
        if (tab === 'obscurity') {
            dom.tabObs.className = 'tab-btn tab-active flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2';
            dom.tabKer.className = 'tab-btn tab-inactive flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2';
            dom.viewObs.classList.remove('hidden');
            dom.viewKer.classList.add('hidden');
        } else {
            dom.tabKer.className = 'tab-btn tab-active flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2';
            dom.tabObs.className = 'tab-btn tab-inactive flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2';
            dom.viewKer.classList.remove('hidden');
            dom.viewObs.classList.add('hidden');
        }
    }

    function updateUI() {
        // Obscurity state sync
        if (state.obscurity.isLeaked) {
            dom.obsStatus.innerHTML = '<i class="fas fa-exclamation-triangle mr-2"></i> האלגוריתם דלף לרשת!';
            dom.obsStatus.className = 'font-bold text-rose-500 bg-rose-900/20 p-2 rounded border border-rose-500/30 animate-pulse';
            dom.obsDoor.classList.add('vault-open');
            dom.obsBtnLeak.disabled = true;
            dom.obsBtnLeak.classList.add('opacity-50', 'cursor-not-allowed');
            dom.obsBtnLeak.innerHTML = '<i class="fas fa-check-double mr-2"></i> הודלף';
        }
    }

    // --- Obscurity Interactions ---
    function handleLeak() {
        if (state.animationRunning || state.obscurity.isLeaked) return;
        state.obscurity.isLeaked = true;
        updateUI();
        
        // Reset crack state if it was running
        state.obscurity.crackProgress = 0;
        dom.obsBar.style.width = '0%';
        dom.obsResult.innerText = '???';
        dom.obsResult.classList.remove('text-emerald-400', 'hacker-text');
        dom.obsResult.classList.add('text-slate-600');
    }

    function handleCrackObs() {
        if (state.animationRunning || state.obscurity.cracked) return;
        state.animationRunning = true;
        state.obscurity.crackProgress = 0;

        let interval = setInterval(() => {
            if (!state.obscurity.isLeaked) {
                // If not leaked, it advances VERY slowly and gets stuck
                state.obscurity.crackProgress += 1;
                dom.obsBar.style.width = state.obscurity.crackProgress + '%';
                
                // Show garbled text in result
                dom.obsResult.innerText = generateGarbage(state.obscurity.message.length);
                dom.obsResult.classList.add('text-rose-400');
                dom.obsResult.classList.remove('text-slate-600');

                if (state.obscurity.crackProgress >= 30) {
                    clearInterval(interval);
                    state.animationRunning = false;
                    dom.obsResult.innerText = "נכשל: אי אפשר לפענח ללא ידיעת האלגוריתם.";
                    dom.obsResult.className = 'font-bold bg-black p-4 rounded text-rose-500 text-sm h-16 flex items-center justify-center border border-rose-900';
                    setTimeout(() => {
                        state.obscurity.crackProgress = 0;
                        dom.obsBar.style.width = '0%';
                    }, 2000);
                }
            } else {
                // If leaked, it cracks instantly
                state.obscurity.crackProgress += 20;
                dom.obsBar.style.width = state.obscurity.crackProgress + '%';
                
                if (state.obscurity.crackProgress >= 100) {
                    clearInterval(interval);
                    state.animationRunning = false;
                    state.obscurity.cracked = true;
                    dom.obsBar.style.width = '100%';
                    
                    dom.obsResult.innerText = state.obscurity.message;
                    dom.obsResult.className = 'font-bold bg-black p-4 rounded text-emerald-400 text-xl h-16 flex items-center justify-center border border-emerald-500 hacker-text';
                    
                    dom.obsBtnCrack.disabled = true;
                    dom.obsBtnCrack.innerHTML = 'פוענח בהצלחה!';
                    dom.obsBtnCrack.classList.add('opacity-50');
                }
            }
        }, 100);
    }

    // --- Kerckhoffs Interactions ---
    function refreshKerckhoffsData() {
        state.kerckhoffs.encrypted = encryptKerckhoffs(state.kerckhoffs.message, state.kerckhoffs.key);
        dom.kerEnc.innerText = state.kerckhoffs.encrypted;
        
        // Reset attacker progress
        state.kerckhoffs.crackProgress = 0;
        state.kerckhoffs.cracked = false;
        dom.kerBar.style.width = '0%';
        dom.kerResult.innerText = '???';
        dom.kerResult.className = 'font-mono bg-black p-4 rounded text-white text-lg h-16 flex items-center justify-center border border-slate-700 text-slate-600';
        dom.kerBtnCrack.disabled = false;
        dom.kerBtnCrack.classList.remove('opacity-50');
        dom.kerBtnCrack.innerHTML = 'התחל מתקפת Brute Force <i class="fas fa-hammer ml-2"></i>';
    }

    function changeKey() {
        if (state.animationRunning) return;
        state.kerckhoffs.key = Math.floor(1000 + Math.random() * 9000).toString();
        dom.kerKey.value = state.kerckhoffs.key;
        refreshKerckhoffsData();
        
        // Visual flash for change
        dom.kerKey.classList.add('bg-emerald-900/50');
        setTimeout(() => dom.kerKey.classList.remove('bg-emerald-900/50'), 300);
    }

    function handleCrackKer() {
        if (state.animationRunning || state.kerckhoffs.cracked) return;
        state.animationRunning = true;
        state.kerckhoffs.crackProgress = 0;
        
        // Animate brute force attempt
        let attempts = 0;
        let interval = setInterval(() => {
            state.kerckhoffs.crackProgress += 1;
            dom.kerBar.style.width = (state.kerckhoffs.crackProgress > 100 ? 100 : state.kerckhoffs.crackProgress) + '%';
            attempts++;
            
            // Show garbled text in result as it tries keys
            dom.kerResult.innerText = generateGarbage(state.kerckhoffs.message.length);
            dom.kerResult.classList.add('text-purple-400', 'text-sm');
            dom.kerResult.classList.remove('text-slate-600', 'text-lg');

            // Determine outcome based on key length/complexity
            // For demo, if key is short, it eventually cracks. If we change it while cracking, progress restarts?
            // Actually, we'll just simulate it taking a VERY long time and timing out, UNLESS key is "1234" (default).
            
            let timeToCrack = state.kerckhoffs.key === "1234" ? 60 : 200; // 1234 is weak
            
            if (attempts >= timeToCrack) {
                clearInterval(interval);
                state.animationRunning = false;
                
                if (state.kerckhoffs.key === "1234") {
                    state.kerckhoffs.cracked = true;
                    dom.kerResult.innerText = state.kerckhoffs.message;
                    dom.kerResult.className = 'font-bold bg-black p-4 rounded text-emerald-400 text-xl h-16 flex items-center justify-center border border-emerald-500 hacker-text';
                    dom.kerBtnCrack.disabled = true;
                    dom.kerBtnCrack.innerHTML = 'המפתח נוחש (1234 חלש מידי!)';
                    dom.kerBtnCrack.classList.add('bg-rose-600');
                    alert("המפתח שלך היה חלש (1234) ולכן התוקף ניחש אותו. החלף למפתח חזק יותר באמצעות כפתור הרענון!");
                } else {
                    dom.kerResult.innerText = "נכשל: ייקח 500 שנים לפצח!";
                    dom.kerResult.className = 'font-bold bg-black p-4 rounded text-amber-500 text-sm h-16 flex items-center justify-center border border-amber-900/50';
                    setTimeout(() => {
                        dom.kerBar.style.width = '0%';
                        dom.kerBtnCrack.innerHTML = 'נסה שוב <i class="fas fa-hammer ml-2"></i>';
                    }, 2000);
                }
            }
        }, 30);
    }

    function generateGarbage(length) {
        let res = "";
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
        for (let i = 0; i < length; i++) {
            res += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return res;
    }

    init();
})();
