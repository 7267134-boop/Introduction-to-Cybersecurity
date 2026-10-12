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
        updateKeyTimeEstimate();
    }

    // --- Crypto Logic ---
    function encryptObscure(text) {
        // Obscure algo: reverse text and shift +1
        return text.split('').reverse().map(c => String.fromCharCode(c.charCodeAt(0) + 1)).join('');
    }

    function encryptKerckhoffs(text, key) {
        let res = "";
        for (let i = 0; i < text.length; i++) {
            const k = key.charCodeAt(i % key.length);
            let charCode = text.charCodeAt(i) ^ (k % 32); 
            if (charCode < 33 || charCode > 126) charCode = 33 + (charCode % 90);
            res += String.fromCharCode(charCode);
        }
        return res;
    }

    function calculateTimeEstimate(key) {
        if (!key || key.length === 0) return { time: "0 שניות", safe: false, label: "ללא מפתח" };
        if (key === "1234" || key.length <= 4 && /^\d+$/.test(key)) {
            return {
                time: "שבריר שניה (~0.001 שניות)",
                safe: false,
                label: "פגיע מאוד (ניחוש מיידי!)"
            };
        }
        if (key.length <= 5) {
            return {
                time: "כמה שעות עד מספר ימים",
                safe: false,
                label: "בינוני-נמוך"
            };
        }
        if (key.length <= 7) {
            return {
                time: "~50,000 שנים",
                safe: true,
                label: "חזק מעשית"
            };
        }
        return {
            time: "מעל 1,000,000,000 שנים (מיליארד שנה!)",
            safe: true,
            label: "ביטחון חישובי מושלם (סבבה לגמרי!)"
        };
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-xl border border-slate-700 text-slate-700 font-medium font-sans p-3.5 md:p-4 flex flex-col">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .tab-btn { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
                    .tab-active { background: #3b82f6; color: white; border-color: #60a5fa; box-shadow: 0 0 15px rgba(59, 130, 246, 0.4); }
                    .tab-inactive { background: rgba(30, 41, 59, 0.8); color: #94a3b8; border-color: transparent; }
                    .tab-inactive:hover { background: rgba(51, 65, 85, 0.8); color: white; }
                    
                    .hacker-text {
                        font-family: 'Courier New', Courier, monospace;
                        text-shadow: 0 0 5px rgba(0, 255, 0, 0.5);
                    }
                    .bar-container { height: 8px; background: #1e293b; border-radius: 4px; overflow: hidden; margin-top: 6px; border: 1px solid #334155; }
                    .bar-fill { height: 100%; background: #f43f5e; transition: width 0.1s linear; }
                    
                    /* Vault animation */
                    .vault-door { transition: transform 1s ease-in-out; transform-origin: left; }
                    .vault-open { transform: perspective(800px) rotateY(-110deg); }
                </style>

                <!-- Header -->
                <div class="flex flex-wrap justify-between items-center mb-2.5 border-b border-slate-700 pb-2 gap-2">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-key text-amber-500 text-sm"></i> סימולציית עקרון קרכהופס (Kerckhoffs's Principle)
                    </h3>
                    <span class="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 text-[11px] font-bold rounded-full border border-amber-500/30">
                        קוד פתוח • מפתח סודי • ביטחון חישובי
                    </span>
                </div>
                
                <!-- Theory Intro Collapsible (Compact, zero scrolling) -->
                <details class="mb-2.5 bg-white text-slate-800 border-2 border-slate-200 rounded-xl border border-slate-700 p-2 text-xs text-slate-700 font-medium">
                    <summary class="cursor-pointer font-bold text-teal-900 font-bold flex items-center justify-between select-none">
                        <span class="flex items-center gap-1.5"><i class="fas fa-info-circle text-teal-900 font-bold"></i> רקע תיאורטי: עקרון קרכהופס וביטחון חישובי (לחץ להרחבה)</span>
                        <span class="text-[10px] text-slate-600 font-mono">▼</span>
                    </summary>
                    <div class="mt-2 pt-2 border-t border-slate-700 space-y-2">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div class="p-2 bg-white border border-slate-200 text-slate-800/60 rounded-lg border border-slate-700/60 text-xs">
                                <strong class="text-rose-400 block mb-0.5">1. Security through Obscurity (עמימות)</strong>
                                הסתרת אלגוריתם ההצפנה כולו. האשלייה: "אם איש לא יודע את הנוסחה – אנו בטוחים". המציאות: ברגע שהקוד דולף, המערכת כולה נפרצת לצמיתות ודורשת שכתוב מאפס!
                            </div>
                            <div class="p-2 bg-white border border-slate-200 text-slate-800/60 rounded-lg border border-slate-700/60 text-xs">
                                <strong class="text-emerald-900 font-bold block mb-0.5">2. עקרון קרכהופס (קוד פתוח, מפתח סודי)</strong>
                                האלגוריתם פומבי ונבדק ע"י כל המומחים בעולם! <strong>הסוד היחיד במערכת הוא המפתח</strong>. אם מפתח נחשף – פשוט מחליפים מפתח בשבריר שנייה.
                            </div>
                        </div>
                        <div class="p-2 bg-indigo-950/70 border border-indigo-500/40 rounded-lg text-[11px] text-indigo-200">
                            <strong class="text-white block mb-0.5">הדגש המרכזי: ביטחון חישובי (Computational Security)</strong>
                            קריפטוגרפיה מודרנית לא דורשת חסינות אינסופית אלא אי-היתכנות מעשית: אם לפרוץ מפתח ייקח מיליון שנה בכוח גס — המערכת מאובטחת מעשית במאה אחוז!
                        </div>
                    </div>
                </details>

                <!-- Tabs -->
                <div class="flex flex-col sm:flex-row gap-2 mb-2.5">
                    <button id="kerck-tab-obs" class="tab-btn tab-active flex-1 py-1.5 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 text-xs md:text-sm border border-teal-500">
                        <i class="fas fa-user-ninja text-rose-400"></i> מודל 1: אלגוריתם סודי (Obscurity)
                    </button>
                    <button id="kerck-tab-ker" class="tab-btn tab-inactive flex-1 py-1.5 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 text-xs md:text-sm border border-slate-700">
                        <i class="fas fa-lock-open text-emerald-900 font-bold"></i> מודל 2: עקרון קרכהופס וביטחון חישובי
                    </button>
                </div>

                <!-- Main Content Areas (Responsive Grid, Natural Sizing) -->
                <div class="w-full">
                    
                    <!-- Obscurity View -->
                    <div id="kerck-view-obs" class="w-full grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
                        
                        <!-- Company Side -->
                        <div class="glass-panel rounded-xl p-3.5 border-teal-500/30 flex flex-col justify-between">
                            <div>
                                <h4 class="font-bold text-teal-900 font-bold mb-2.5 border-b border-teal-900/50 pb-1.5 flex items-center justify-between text-sm">
                                    <span><i class="fas fa-building ml-1.5"></i> משרדי החברה (אלגוריתם בסוד)</span>
                                    <span class="text-[11px] text-slate-600">הגנה נאיבית</span>
                                </h4>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">הודעה מקורית רגישה:</div>
                                    <div class="font-mono bg-black p-1.5 rounded text-emerald-900 font-bold text-xs border border-slate-800">${state.obscurity.message}</div>
                                </div>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">מצב אלגוריתם ההצפנה בארגון:</div>
                                    <div id="kerck-obs-status" class="font-bold text-emerald-900 font-bold bg-emerald-900/20 p-2 rounded border border-emerald-500/30 text-xs">
                                        <i class="fas fa-eye-slash ml-1"></i> סודי ושמור בכספת הארגונית
                                    </div>
                                </div>
                                <div class="mb-2.5 relative">
                                    <div class="text-[11px] text-slate-600 mb-0.5">קוד האלגוריתם (מוסתר מהציבור):</div>
                                    
                                    <!-- Visual Vault -->
                                    <div class="relative w-full h-24 bg-white border border-slate-200 text-slate-800 rounded border border-slate-700 flex items-center justify-center perspective-1000 overflow-hidden">
                                        <div class="absolute inset-0 p-2 overflow-hidden">
                                            <pre class="text-[10px] text-emerald-500 opacity-70 font-mono leading-tight">
function secretEncrypt(text) {
  // אלגוריתם סודי שהחברה המציאה לבד
  return text.split('').reverse().map(c => 
    String.fromCharCode(c.charCodeAt(0) + 1)
  ).join('');
}
                                            </pre>
                                        </div>
                                        <div id="kerck-obs-door" class="vault-door absolute inset-0 bg-slate-100 text-slate-800 border border-slate-200 border-2 border-slate-600 rounded flex items-center justify-center shadow-inner z-10">
                                            <i class="fas fa-lock text-3xl text-slate-500"></i>
                                            <div class="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-12 bg-white border border-slate-200 text-slate-800 rounded border border-slate-700"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button id="kerck-obs-btn-leak" class="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold transition-all shadow-md shadow-rose-900/40 text-xs mt-1">
                                <i class="fas fa-user-secret ml-1.5"></i> הדלף את קוד המקור לרשת! (הנדסה לאחור)
                            </button>
                        </div>

                        <!-- Attacker Side -->
                        <div class="glass-panel rounded-xl p-3.5 border-rose-900/50 flex flex-col justify-between">
                            <div>
                                <h4 class="font-bold text-rose-400 mb-2.5 border-b border-rose-900/50 pb-1.5 flex items-center justify-between text-sm">
                                    <span><i class="fas fa-user-ninja ml-1.5"></i> עמדת התוקף ברשת</span>
                                    <span class="text-[11px] text-slate-600">מאזין לתקשורת</span>
                                </h4>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">תעבורה מוצפנת שיורטה מהכבל:</div>
                                    <div class="font-mono bg-black p-1.5 rounded text-rose-400 text-xs break-all border border-slate-800">${state.obscurity.encrypted}</div>
                                </div>
                                <div class="mb-4">
                                    <div class="text-xs text-slate-600 mb-1">תוצאת ניסיון הפריצה:</div>
                                    <div id="kerck-obs-result" class="font-mono bg-black p-3 rounded text-white text-base min-h-[58px] flex items-center justify-center border border-slate-700 text-slate-500 text-center">
                                        ??? (טרם בוצע ניסיון)
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div class="text-xs text-slate-600 mb-1">התקדמות קריפטואנליזה:</div>
                                <div class="bar-container mb-3"><div id="kerck-obs-bar" class="bar-fill w-0"></div></div>
                                <button id="kerck-obs-btn-crack" class="w-full py-3 bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-700 text-white rounded-lg border border-rose-500/50 font-bold transition-all">
                                    נסה לפענח ללא האלגוריתם <i class="fas fa-terminal mr-2"></i>
                                </button>
                            </div>
                        </div>

                    </div>

                    <!-- Kerckhoffs View -->
                    <div id="kerck-view-ker" class="w-full grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch hidden">
                        
                        <!-- Company Side -->
                        <div class="glass-panel rounded-xl p-3.5 border-emerald-500/30 flex flex-col justify-between">
                            <div>
                                <h4 class="font-bold text-emerald-900 font-bold mb-2.5 border-b border-emerald-900/50 pb-1.5 flex items-center justify-between text-sm">
                                    <span><i class="fas fa-building ml-1.5"></i> משרדי החברה (קרקהופס מלא)</span>
                                    <span class="text-[11px] text-emerald-900 font-bold font-semibold">הגישה המודרנית</span>
                                </h4>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">קוד האלגוריתם (AES-256):</div>
                                    <div class="font-bold text-amber-900 font-bold bg-amber-900/20 p-2 rounded border border-amber-500/30 text-xs">
                                        <i class="fas fa-globe ml-1.5"></i> פומבי לחלוטין, מפורסם באינטרנט ונבדק ע"י כולם!
                                    </div>
                                </div>
                                <div class="mb-2.5">
                                    <div class="flex justify-between items-center mb-0.5">
                                        <div class="text-[11px] text-slate-600">מפתח ההצפנה הסודי (The Key):</div>
                                        <div id="kerck-key-strength" class="text-[11px] font-bold text-rose-400">מפתח חלש</div>
                                    </div>
                                    <div class="flex gap-1.5 mb-1.5">
                                        <input type="text" id="kerck-ker-key" value="${state.kerckhoffs.key}" class="flex-1 bg-black border border-emerald-500/50 rounded px-2.5 py-1.5 text-emerald-900 font-bold font-mono text-center tracking-widest outline-none focus:border-emerald-400 text-xs" maxlength="16">
                                        <button id="kerck-ker-btn-change" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold" title="הגרל מפתח חדש">
                                            <i class="fas fa-sync-alt"></i> מפתח רנדומלי
                                        </button>
                                    </div>

                                    <!-- Quick Presets -->
                                    <div class="flex flex-wrap gap-1 mt-1">
                                        <button type="button" class="kerck-preset text-[10px] px-2 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-700 rounded border border-slate-700 text-slate-700 font-medium" data-key="1234">
                                            חלש: 1234
                                        </button>
                                        <button type="button" class="kerck-preset text-[10px] px-2 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-700 rounded border border-slate-700 text-slate-700 font-medium" data-key="k8#F9!">
                                            בינוני: k8#F9!
                                        </button>
                                        <button type="button" class="kerck-preset text-[10px] px-2 py-0.5 bg-indigo-900/60 hover:bg-indigo-800 rounded border border-indigo-500/50 text-indigo-200" data-key="K9#mQ2!a$L0@pZ9x">
                                            חזק (128-bit): K9#mQ2!a$L0@pZ9x
                                        </button>
                                    </div>

                                    <!-- Real-time time to crack estimation -->
                                    <div class="mt-2 p-2 bg-slate-50 border border-slate-200 text-slate-800/80 rounded-lg border border-slate-800 text-xs">
                                        <div class="text-slate-600 text-[10px] mb-0.5">זמן פיצוח משוער בכוח גס (Brute Force):</div>
                                        <div id="kerck-time-estimate" class="font-bold text-amber-900 font-bold font-mono text-xs">
                                            חישוב זמנים...
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="text-[10px] text-slate-600 bg-slate-100 text-slate-800 border border-slate-200/60 p-2 rounded-lg border border-slate-700/60 mt-1">
                                <i class="fas fa-shield-alt text-emerald-900 font-bold ml-1"></i>
                                <strong>היופי של קרקהופס:</strong> אם המפתח דלף – פשוט לוחצים "מפתח רנדומלי" ותוך אלפית שנייה המערכת מאובטחת מחדש לחלוטין!
                            </div>
                        </div>

                        <!-- Attacker Side -->
                        <div class="glass-panel rounded-xl p-3.5 border-purple-900/50 flex flex-col justify-between">
                            <div>
                                <h4 class="font-bold text-purple-400 mb-2.5 border-b border-purple-900/50 pb-1.5 flex items-center justify-between text-sm">
                                    <span><i class="fas fa-microchip ml-1.5"></i> התוקף: מחשב-על בכוח גס (Brute-Force)</span>
                                    <span class="text-[11px] text-purple-300">10 מיליארד ניחושים/שנייה</span>
                                </h4>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">ידע זמין לתוקף:</div>
                                    <ul class="text-xs text-purple-300 list-disc list-inside bg-purple-950/30 p-2 rounded border border-purple-900/50 space-y-0.5">
                                        <li>אלגוריתם ההצפנה ידוע במלואו (קוד פתוח AES)</li>
                                        <li>טקסט מוצפן שיורט: <span class="font-mono bg-black px-1 py-0.5 rounded text-purple-300" id="kerck-ker-enc">${state.kerckhoffs.encrypted}</span></li>
                                    </ul>
                                </div>
                                <div class="mb-2.5">
                                    <div class="text-[11px] text-slate-600 mb-0.5">תוצאת פריצת מחשב-העל:</div>
                                    <div id="kerck-ker-result" class="font-mono bg-black p-2 rounded text-white text-xs min-h-[42px] flex items-center justify-center border border-slate-700 text-slate-500 text-center">
                                        ??? (טרם הופעל כוח גס)
                                    </div>
                                </div>

                                <!-- Dynamic Feedback Note -->
                                <div id="kerck-ker-feedback" class="hidden p-2 rounded-lg border text-xs leading-relaxed mb-2"></div>
                            </div>
                            <div>
                                <div class="text-[11px] text-slate-600 mb-0.5">התקדמות סריקת מרחב המפתחות:</div>
                                <div class="bar-container mb-2"><div id="kerck-ker-bar" class="bar-fill w-0 bg-purple-500"></div></div>
                                <button id="kerck-ker-btn-crack" class="w-full py-2 bg-purple-900/80 hover:bg-purple-800 text-white rounded-lg border border-purple-500/50 font-bold transition-all shadow-md shadow-purple-950/50 text-xs">
                                    הפעל מתקפת Brute Force מול המפתח <i class="fas fa-hammer mr-1.5"></i>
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
        dom.kerKeyStrength = document.getElementById('kerck-key-strength');
        dom.kerTimeEstimate = document.getElementById('kerck-time-estimate');
        dom.kerFeedback = document.getElementById('kerck-ker-feedback');
    }

    function bindEvents() {
        dom.tabObs.addEventListener('click', () => switchTab('obscurity'));
        dom.tabKer.addEventListener('click', () => switchTab('kerckhoffs'));

        // Obs Events
        dom.obsBtnLeak.addEventListener('click', handleLeak);
        dom.obsBtnCrack.addEventListener('click', handleCrackObs);

        // Ker Events
        dom.kerBtnChange.addEventListener('click', changeKey);
        dom.kerKey.addEventListener('input', () => {
            state.kerckhoffs.key = dom.kerKey.value;
            refreshKerckhoffsData();
            updateKeyTimeEstimate();
        });
        dom.kerBtnCrack.addEventListener('click', handleCrackKer);

        // Preset buttons
        container.querySelectorAll('.kerck-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                if (state.animationRunning) return;
                const newKey = btn.getAttribute('data-key');
                dom.kerKey.value = newKey;
                state.kerckhoffs.key = newKey;
                refreshKerckhoffsData();
                updateKeyTimeEstimate();
            });
        });
    }

    function updateKeyTimeEstimate() {
        const est = calculateTimeEstimate(state.kerckhoffs.key);
        if (dom.kerTimeEstimate) {
            dom.kerTimeEstimate.innerHTML = `<span>${est.time}</span> <span class="text-xs font-normal text-slate-600">(${est.label})</span>`;
        }
        if (dom.kerKeyStrength) {
            dom.kerKeyStrength.innerText = est.label;
            dom.kerKeyStrength.className = est.safe ? 'text-xs font-bold text-emerald-900 font-bold' : 'text-xs font-bold text-rose-400';
        }
    }

    function switchTab(tab) {
        if (state.animationRunning) return;
        state.activeTab = tab;
        
        if (tab === 'obscurity') {
            dom.tabObs.className = 'tab-btn tab-active flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 text-sm md:text-base border border-teal-500';
            dom.tabKer.className = 'tab-btn tab-inactive flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 text-sm md:text-base border border-slate-700';
            dom.viewObs.classList.remove('hidden');
            dom.viewKer.classList.add('hidden');
        } else {
            dom.tabKer.className = 'tab-btn tab-active flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 text-sm md:text-base border border-purple-500';
            dom.tabObs.className = 'tab-btn tab-inactive flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 text-sm md:text-base border border-slate-700';
            dom.viewKer.classList.remove('hidden');
            dom.viewObs.classList.add('hidden');
        }
    }

    function updateUI() {
        // Obscurity state sync
        if (state.obscurity.isLeaked) {
            dom.obsStatus.innerHTML = '<i class="fas fa-exclamation-triangle ml-1"></i> האלגוריתם דלף לרשת!';
            dom.obsStatus.className = 'font-bold text-rose-400 bg-rose-900/30 p-2.5 rounded border border-rose-500/50 animate-pulse text-xs md:text-sm';
            dom.obsDoor.classList.add('vault-open');
            dom.obsBtnLeak.disabled = true;
            dom.obsBtnLeak.classList.add('opacity-50', 'cursor-not-allowed');
            dom.obsBtnLeak.innerHTML = '<i class="fas fa-check-double ml-1"></i> קוד המקור הודלף בהצלחה';
        }
    }

    // --- Obscurity Interactions ---
    function handleLeak() {
        if (state.animationRunning || state.obscurity.isLeaked) return;
        state.obscurity.isLeaked = true;
        updateUI();
        
        state.obscurity.crackProgress = 0;
        dom.obsBar.style.width = '0%';
        dom.obsResult.innerText = '??? (האלגוריתם נחשף, מוכן לפענוח)';
        dom.obsResult.classList.remove('text-emerald-900 font-bold', 'hacker-text');
        dom.obsResult.classList.add('text-slate-600');
    }

    function handleCrackObs() {
        if (state.animationRunning || state.obscurity.cracked) return;
        state.animationRunning = true;
        state.obscurity.crackProgress = 0;

        let interval = setInterval(() => {
            if (!state.obscurity.isLeaked) {
                state.obscurity.crackProgress += 1;
                dom.obsBar.style.width = state.obscurity.crackProgress + '%';
                
                dom.obsResult.innerText = generateGarbage(state.obscurity.message.length);
                dom.obsResult.classList.add('text-rose-400');
                dom.obsResult.classList.remove('text-slate-500');

                if (state.obscurity.crackProgress >= 30) {
                    clearInterval(interval);
                    state.animationRunning = false;
                    dom.obsResult.innerText = "נכשל: אי אפשר לפענח ללא ידיעת האלגוריתם.";
                    dom.obsResult.className = 'font-bold bg-black p-3 rounded text-rose-400 text-xs md:text-sm min-h-[58px] flex items-center justify-center border border-rose-900 text-center';
                    setTimeout(() => {
                        state.obscurity.crackProgress = 0;
                        dom.obsBar.style.width = '0%';
                    }, 2500);
                }
            } else {
                state.obscurity.crackProgress += 20;
                dom.obsBar.style.width = state.obscurity.crackProgress + '%';
                
                if (state.obscurity.crackProgress >= 100) {
                    clearInterval(interval);
                    state.animationRunning = false;
                    state.obscurity.cracked = true;
                    dom.obsBar.style.width = '100%';
                    
                    dom.obsResult.innerText = state.obscurity.message;
                    dom.obsResult.className = 'font-bold bg-black p-3 rounded text-emerald-900 font-bold text-base md:text-lg min-h-[58px] flex items-center justify-center border border-emerald-500 hacker-text text-center';
                    
                    dom.obsBtnCrack.disabled = true;
                    dom.obsBtnCrack.innerHTML = 'פוענח בהצלחה תוך אלפית שניה!';
                    dom.obsBtnCrack.classList.add('opacity-50', 'bg-rose-900');
                }
            }
        }, 80);
    }

    // --- Kerckhoffs Interactions ---
    function refreshKerckhoffsData() {
        state.kerckhoffs.encrypted = encryptKerckhoffs(state.kerckhoffs.message, state.kerckhoffs.key);
        if (dom.kerEnc) dom.kerEnc.innerText = state.kerckhoffs.encrypted;
        
        state.kerckhoffs.crackProgress = 0;
        state.kerckhoffs.cracked = false;
        if (dom.kerBar) dom.kerBar.style.width = '0%';
        if (dom.kerResult) {
            dom.kerResult.innerText = '??? (הגדרת מפתח חדשה)';
            dom.kerResult.className = 'font-mono bg-black p-3 rounded text-white text-base min-h-[58px] flex items-center justify-center border border-slate-700 text-slate-500 text-center';
        }
        if (dom.kerBtnCrack) {
            dom.kerBtnCrack.disabled = false;
            dom.kerBtnCrack.classList.remove('opacity-50', 'bg-rose-800');
            dom.kerBtnCrack.innerHTML = 'הפעל מתקפת Brute Force מול המפתח <i class="fas fa-hammer mr-2"></i>';
        }
        if (dom.kerFeedback) {
            dom.kerFeedback.classList.add('hidden');
        }
    }

    function changeKey() {
        if (state.animationRunning) return;
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
        let randKey = "";
        for (let i = 0; i < 8; i++) {
            randKey += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        state.kerckhoffs.key = randKey;
        dom.kerKey.value = state.kerckhoffs.key;
        refreshKerckhoffsData();
        updateKeyTimeEstimate();
        
        dom.kerKey.classList.add('bg-emerald-950', 'border-emerald-400');
        setTimeout(() => dom.kerKey.classList.remove('bg-emerald-950', 'border-emerald-400'), 400);
    }

    function handleCrackKer() {
        if (state.animationRunning || state.kerckhoffs.cracked) return;
        state.animationRunning = true;
        state.kerckhoffs.crackProgress = 0;
        dom.kerFeedback.classList.add('hidden');
        
        let attempts = 0;
        const isWeak = state.kerckhoffs.key === "1234" || (state.kerckhoffs.key.length <= 4 && /^\d+$/.test(state.kerckhoffs.key));
        const maxAttempts = isWeak ? 40 : 120;
        
        let interval = setInterval(() => {
            state.kerckhoffs.crackProgress += (100 / maxAttempts);
            dom.kerBar.style.width = Math.min(100, Math.round(state.kerckhoffs.crackProgress)) + '%';
            attempts++;
            
            dom.kerResult.innerText = generateGarbage(state.kerckhoffs.message.length);
            dom.kerResult.classList.add('text-purple-400', 'text-xs', 'font-mono');
            dom.kerResult.classList.remove('text-slate-500', 'text-base');

            if (attempts >= maxAttempts) {
                clearInterval(interval);
                state.animationRunning = false;
                
                if (isWeak) {
                    state.kerckhoffs.cracked = true;
                    dom.kerResult.innerText = state.kerckhoffs.message;
                    dom.kerResult.className = 'font-bold bg-black p-3 rounded text-rose-400 text-base md:text-lg min-h-[58px] flex items-center justify-center border border-rose-500 hacker-text text-center';
                    dom.kerBtnCrack.disabled = true;
                    dom.kerBtnCrack.innerHTML = 'המפתח נוחש (1234 חלש וטריוויאלי!)';
                    dom.kerBtnCrack.classList.add('bg-rose-800');

                    dom.kerFeedback.className = 'p-3.5 rounded-xl border border-rose-500/50 bg-rose-950/70 text-xs text-rose-200 block';
                    dom.kerFeedback.innerHTML = `
                        <div class="font-bold text-rose-300 mb-1 flex items-center gap-1.5">
                            <i class="fas fa-exclamation-triangle"></i> המפתח שלך היה טריוויאלי (1234)!
                        </div>
                        מרחב מפתחות של 4 ספרות כולל רק 10,000 אפשרויות – מחשב סורק אותן באלפית שנייה.
                        <strong>הפתרון לפי קרקהופס:</strong> אין צורך להחליף אלגוריתם! לחץ על "מפתח רנדומלי" או בחר מפתח חזק כדי להשיג בטיחות מלאה.
                    `;
                } else {
                    dom.kerResult.innerText = "נכשל: ייקח מעל מיליון שנה לפרוץ!";
                    dom.kerResult.className = 'font-bold bg-black p-3 rounded text-amber-900 font-bold text-sm md:text-base min-h-[58px] flex items-center justify-center border border-amber-500/60 text-center';
                    
                    dom.kerFeedback.className = 'p-3.5 rounded-xl border border-emerald-500/50 bg-emerald-950/70 text-xs text-emerald-200 block';
                    dom.kerFeedback.innerHTML = `
                        <div class="font-bold text-emerald-300 text-sm mb-1.5 flex items-center gap-1.5">
                            <i class="fas fa-check-circle text-emerald-900 font-bold"></i> פריצה מעשית בלתי אפשרית בעליל – מבחינתנו זה סבבה לגמרי!
                        </div>
                        <p class="mb-1 leading-relaxed">
                            מחשב-העל ניסה עשרות אלפי מפתחות בשבריר שנייה אך גילה שמרחב המפתחות עצום מדי (מעל $2^{64}$ אפשרויות). 
                            בקצב המחשוב הנוכחי, <strong>יידרשו מיליוני שנים</strong> כדי לפצח את המפתח בכוח גס.
                        </p>
                        <p class="font-semibold text-white bg-white border border-slate-200 text-slate-800/60 p-2 rounded border border-emerald-500/30">
                            זוהי בדיוק ההגדרה של <strong>ביטחון חישובי (Computational Security)</strong>: אם ייקח מיליון שנה לפרוץ – המערכת בטוחה הרמטית בפועל!
                        </p>
                    `;

                    setTimeout(() => {
                        dom.kerBar.style.width = '0%';
                        dom.kerBtnCrack.innerHTML = 'נסה שוב בכוח גס <i class="fas fa-hammer mr-2"></i>';
                    }, 3000);
                }
            }
        }, 25);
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
