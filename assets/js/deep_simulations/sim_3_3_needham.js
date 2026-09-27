(function() {
    const container = document.getElementById('deep-sim-needham-container');
    if (!container) return;

    let state = {
        step: 0, 
        /*
        0: Init
        1: A -> KDC (A, B, N1)
        2: KDC -> A (E_Ka[N1, B, K_ab, E_Kb[K_ab, A]])
        3: A -> B (E_Kb[K_ab, A])
        4: B -> A (E_Kab[N2])
        5: A -> B (E_Kab[N2 - 1]) -> Success
        */
        nonces: { N1: "", N2: "" },
        keys: { Kab: "" },
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function generateNonce() {
        return "N" + Math.floor(Math.random() * 900 + 100);
    }
    
    function generateSessionKey() {
        return "K_AB_" + Math.random().toString(36).substring(2, 6).toUpperCase();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[750px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .entity { position: absolute; width: 140px; height: 160px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 12px; border: 2px solid; background: rgba(0,0,0,0.5); z-index: 10; }
                    
                    /* Entity Colors */
                    .e-kdc { border-color: #fbbf24; top: 20px; left: 50%; transform: translateX(-50%); box-shadow: 0 0 20px rgba(251, 191, 36, 0.2); }
                    .e-alice { border-color: #60a5fa; top: 250px; left: 5%; box-shadow: 0 0 20px rgba(96, 165, 250, 0.2); }
                    .e-bob { border-color: #10b981; top: 250px; right: 5%; box-shadow: 0 0 20px rgba(16, 185, 129, 0.2); }
                    
                    /* Network Lines */
                    .nw-line { position: absolute; border: 1px dashed #475569; z-index: 1; }
                    .l-a-k { top: 100px; left: 15%; width: 35%; height: 150px; border-bottom: 0; border-right: 0; }
                    .l-b-k { top: 100px; right: 15%; width: 35%; height: 150px; border-bottom: 0; border-left: 0; }
                    .l-a-b { top: 330px; left: 15%; width: 70%; height: 2px; border-top: 0; border-left: 0; border-right: 0; }
                    
                    /* Packets */
                    .p-anim { position: absolute; padding: 6px 12px; border-radius: 6px; font-family: monospace; font-size: 11px; font-weight: bold; background: #3b82f6; color: white; opacity: 0; z-index: 20; box-shadow: 0 4px 10px rgba(0,0,0,0.5); pointer-events: none; border: 1px solid rgba(255,255,255,0.3); }
                    
                    /* Encryption blocks visually */
                    .enc-block { display: inline-block; padding: 2px 6px; border-radius: 4px; border: 1px solid; margin: 0 2px; }
                    .enc-ka { border-color: #60a5fa; background: rgba(96, 165, 250, 0.3); }
                    .enc-kb { border-color: #10b981; background: rgba(16, 185, 129, 0.3); }
                    .enc-kab { border-color: #a855f7; background: rgba(168, 85, 247, 0.3); }
                    
                    /* Keyframes */
                    @keyframes p_A_to_KDC { 0% { top: 250px; left: 15%; opacity: 1; transform: scale(1); } 100% { top: 100px; left: 50%; opacity: 1; transform: scale(1.1); } }
                    @keyframes p_KDC_to_A { 0% { top: 100px; left: 50%; opacity: 1; transform: scale(1.1); } 100% { top: 250px; left: 15%; opacity: 1; transform: scale(1); } }
                    @keyframes p_A_to_B { 0% { top: 300px; left: 15%; opacity: 1; } 100% { top: 300px; left: 80%; opacity: 1; } }
                    @keyframes p_B_to_A { 0% { top: 300px; left: 80%; opacity: 1; } 100% { top: 300px; left: 15%; opacity: 1; } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-network-wired text-emerald-400"></i> פרוטוקול נידהאם-שרודר (Symmetric)
                    </h3>
                    <button id="ns-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm">
                        <i class="fas fa-undo mr-1"></i> התחל מחדש
                    </button>
                </div>
                
                <div class="text-center mb-2 z-30 relative">
                    <h4 class="font-bold text-amber-400 text-lg" id="ns-status-title">שלב 1: בקשת התקשרות</h4>
                    <p class="text-sm text-slate-400 max-w-2xl mx-auto" id="ns-status-desc">אליס רוצה לתקשר עם בוב. היא פונה ל-KDC ומבקשת מפתח שיחה. היא מצרפת Nonce (מספר חד-פעמי) כדי למנוע מתקפת Replay (שידור חוזר).</p>
                </div>
                
                <div class="flex justify-center mt-2 mb-6 z-30 relative">
                    <button id="ns-btn-next" class="px-8 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-full shadow-lg transition-colors">
                        בצע שלב זה <i class="fas fa-arrow-left ml-2"></i>
                    </button>
                </div>

                <div class="flex-1 relative mt-4">
                    
                    <!-- Lines -->
                    <div class="nw-line l-a-k"></div>
                    <div class="nw-line l-b-k"></div>
                    <div class="nw-line l-a-b"></div>

                    <!-- KDC -->
                    <div class="entity e-kdc">
                        <div class="text-4xl text-amber-400 mb-2"><i class="fas fa-server"></i></div>
                        <div class="font-bold text-amber-400">KDC</div>
                        <div class="text-[10px] text-slate-300 mt-2 text-center px-2">
                            יודע מפתחות:<br>
                            <span class="text-blue-400">K_a</span>, <span class="text-emerald-400">K_b</span>
                        </div>
                    </div>

                    <!-- Alice -->
                    <div class="entity e-alice">
                        <div class="text-4xl text-blue-400 mb-2"><i class="fas fa-user"></i></div>
                        <div class="font-bold text-blue-400">Alice</div>
                        <div class="text-[10px] text-slate-300 mt-2 text-center px-2 flex flex-col gap-1 w-full text-left" id="ns-alice-mem">
                            <div><i class="fas fa-key text-blue-400"></i> K_a</div>
                            <div class="text-slate-500">K_ab: <span id="ns-a-kab">-</span></div>
                            <div class="text-slate-500">N1: <span id="ns-a-n1">-</span></div>
                        </div>
                    </div>

                    <!-- Bob -->
                    <div class="entity e-bob">
                        <div class="text-4xl text-emerald-400 mb-2"><i class="fas fa-user-tie"></i></div>
                        <div class="font-bold text-emerald-400">Bob</div>
                        <div class="text-[10px] text-slate-300 mt-2 text-center px-2 flex flex-col gap-1 w-full text-left" id="ns-bob-mem">
                            <div><i class="fas fa-key text-emerald-400"></i> K_b</div>
                            <div class="text-slate-500">K_ab: <span id="ns-b-kab">-</span></div>
                            <div class="text-slate-500">N2: <span id="ns-b-n2">-</span></div>
                        </div>
                    </div>
                    
                    <!-- Packet -->
                    <div id="ns-packet" class="p-anim"></div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.title = document.getElementById('ns-status-title');
        dom.desc = document.getElementById('ns-status-desc');
        dom.btnNext = document.getElementById('ns-btn-next');
        dom.btnReset = document.getElementById('ns-btn-reset');
        
        dom.aKab = document.getElementById('ns-a-kab');
        dom.aN1 = document.getElementById('ns-a-n1');
        dom.bKab = document.getElementById('ns-b-kab');
        dom.bN2 = document.getElementById('ns-b-n2');
        
        dom.packet = document.getElementById('ns-packet');
    }

    function bindEvents() {
        dom.btnReset.addEventListener('click', () => {
            if (state.animationRunning) return;
            state.step = 0;
            state.nonces = { N1: "", N2: "" };
            state.keys = { Kab: "" };
            updateUI();
        });
        
        dom.btnNext.addEventListener('click', () => {
            if (state.animationRunning || state.step >= 5) return;
            runStep();
        });
    }

    function updateUI() {
        // Data
        dom.aKab.innerText = state.keys.Kab || "-";
        dom.bKab.innerText = state.keys.Kab && state.step >= 3 ? state.keys.Kab : "-";
        
        dom.aN1.innerText = state.nonces.N1 || "-";
        dom.bN2.innerText = state.nonces.N2 || "-";
        
        if (state.keys.Kab) {
            dom.aKab.className = "text-purple-400 font-bold";
        } else {
            dom.aKab.className = "text-slate-500";
        }
        
        if (state.keys.Kab && state.step >= 3) {
            dom.bKab.className = "text-purple-400 font-bold";
        } else {
            dom.bKab.className = "text-slate-500";
        }

        // Texts
        if (state.step === 0) {
            dom.title.innerText = "שלב 1: בקשת התקשרות (A -> KDC)";
            dom.desc.innerText = "אליס פונה ל-KDC ומבקשת מפתח שיחה עם בוב. היא מצרפת מספר אקראי (N1) כדי לוודא שהתשובה שהיא תקבל היא טרייה ולא הקלטה ישנה.";
            dom.btnNext.innerHTML = 'שלח בקשה ל-KDC <i class="fas fa-play ml-2"></i>';
            dom.btnNext.style.display = 'block';
        }
        else if (state.step === 1) {
            dom.title.innerText = "שלב 2: תשובת ה-KDC (KDC -> A)";
            dom.desc.innerHTML = "ה-KDC מייצר מפתח שיחה סודי (<span class='text-purple-400 font-bold'>K_ab</span>) ושולח אותו לאליס מוצפן במפתח שלה (K_a). בפנים יש גם הודעה <strong>עבור בוב</strong>, מוצפנת במפתח של בוב (K_b).";
            dom.btnNext.innerHTML = 'החזר תשובה מאובטחת לאליס <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 2) {
            dom.title.innerText = "שלב 3: העברת הכרטיס לבוב (A -> B)";
            dom.desc.innerHTML = "אליס פענחה את ההודעה שלה, קיבלה את <span class='text-purple-400 font-bold'>K_ab</span> וראתה שה-Nonce N1 חזר אליה (סימן שזה טרי). עכשיו היא מעבירה לבוב את החלק שהיה מוצפן עבורו (הוא מכיל את <span class='text-purple-400 font-bold'>K_ab</span> ואת זהותה).";
            dom.btnNext.innerHTML = 'העבר מפתח לבוב <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 3) {
            dom.title.innerText = "שלב 4: בוב בוחן את אליס (B -> A)";
            dom.desc.innerHTML = "בוב קיבל את המפתח! אבל הוא רוצה לוודא שאליס באמת חיה כרגע (ולא תוקף מנגן הקלטה). הוא ממציא Nonce משלו (N2), מצפין ב-<span class='text-purple-400 font-bold'>K_ab</span> ושולח לאליס כאתגר.";
            dom.btnNext.innerHTML = 'שלח אתגר לאליס <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 4) {
            dom.title.innerText = "שלב 5: אליס מוכיחה נוכחות (A -> B)";
            dom.desc.innerHTML = "אליס קיבלה את האתגר, פענחה בעזרת <span class='text-purple-400 font-bold'>K_ab</span>, וראתה את N2. כדי להוכיח לבוב, היא מבצעת עליו מניפולציה קלה (N2-1), מצפינה בחזרה ושולחת לבוב.";
            dom.btnNext.innerHTML = 'שלח הוכחה חזרה לבוב <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 5) {
            dom.title.innerHTML = "<span class='text-emerald-400'><i class='fas fa-shield-alt mr-2'></i> אימות הושלם!</span>";
            dom.desc.innerHTML = "בוב פענח וראה שאליס החזירה לו N2-1. עכשיו שניהם משוכנעים שהצד השני חי, אמיתי, ומחזיק במפתח השיחה <span class='text-purple-400 font-bold'>K_ab</span>!";
            dom.btnNext.style.display = 'none';
        }
    }

    function runStep() {
        state.animationRunning = true;
        dom.btnNext.disabled = true;
        dom.btnNext.classList.add('opacity-50');

        if (state.step === 0) {
            // A -> KDC: A, B, N1
            state.nonces.N1 = generateNonce();
            updateUI(); // show N1
            
            dom.packet.innerHTML = `Alice, Bob, ${state.nonces.N1}`;
            dom.packet.className = 'p-anim bg-slate-600';
            dom.packet.style.animation = 'p_A_to_KDC 2s forwards ease-in-out';
            
            setTimeout(() => completeAnimation(1), 2000);
        }
        else if (state.step === 1) {
            // KDC -> A: E_Ka[ N1, B, K_ab, E_Kb[K_ab, A] ]
            state.keys.Kab = generateSessionKey();
            
            dom.packet.innerHTML = `<span class="enc-block enc-ka">E_Ka[ ${state.nonces.N1}, B, <span class="text-purple-300 font-bold">${state.keys.Kab}</span>, <span class="enc-block enc-kb text-[9px]">E_Kb[<span class="text-purple-300 font-bold">${state.keys.Kab}</span>, A]</span> ]</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_KDC_to_A 2.5s forwards ease-in-out';
            
            setTimeout(() => {
                updateUI(); // Alice gets Kab
                completeAnimation(2);
            }, 2500);
        }
        else if (state.step === 2) {
            // A -> B: E_Kb[K_ab, A]
            dom.packet.innerHTML = `<span class="enc-block enc-kb">E_Kb[<span class="text-purple-300 font-bold">${state.keys.Kab}</span>, A]</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_A_to_B 2s forwards ease-in-out';
            
            setTimeout(() => {
                updateUI(); // Bob gets Kab
                completeAnimation(3);
            }, 2000);
        }
        else if (state.step === 3) {
            // B -> A: E_Kab[N2]
            state.nonces.N2 = generateNonce();
            updateUI();
            
            dom.packet.innerHTML = `<span class="enc-block enc-kab">E_Kab[${state.nonces.N2}]</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_B_to_A 2s forwards ease-in-out';
            
            setTimeout(() => completeAnimation(4), 2000);
        }
        else if (state.step === 4) {
            // A -> B: E_Kab[N2-1]
            dom.packet.innerHTML = `<span class="enc-block enc-kab">E_Kab[${state.nonces.N2} - 1]</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_A_to_B 2s forwards ease-in-out';
            
            setTimeout(() => completeAnimation(5), 2000);
        }
    }

    function completeAnimation(nextStep) {
        state.step = nextStep;
        state.animationRunning = false;
        dom.btnNext.disabled = false;
        dom.btnNext.classList.remove('opacity-50');
        dom.packet.style.animation = ''; // clear
        dom.packet.style.opacity = '0';
        updateUI();
    }

    init();
})();
