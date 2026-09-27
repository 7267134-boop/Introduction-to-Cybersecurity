(function() {
    const container = document.getElementById('deep-sim-kerberos-container');
    if (!container) return;

    let state = {
        step: 0, 
        /*
        0: Init
        1: A -> AS (Req TGT)
        2: AS -> A (TGT)
        3: A -> TGS (Req Service Ticket)
        4: TGS -> A (Service Ticket)
        5: A -> SS (Access Service)
        6: Done
        */
        hasTGT: false,
        hasServiceTicket: false,
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[750px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .entity { position: absolute; width: 130px; height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 12px; border: 2px solid; background: rgba(0,0,0,0.5); z-index: 10; text-align: center; }
                    
                    /* Entity Colors & Positions */
                    .e-alice { border-color: #60a5fa; top: 300px; left: 5%; box-shadow: 0 0 15px rgba(96, 165, 250, 0.2); }
                    
                    .kdc-box { position: absolute; top: 20px; left: 35%; right: 35%; height: 200px; border: 2px dashed #fbbf24; border-radius: 12px; background: rgba(251, 191, 36, 0.05); display: flex; justify-content: space-around; align-items: center; z-index: 5; }
                    .kdc-title { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #slate-900; padding: 0 10px; color: #fbbf24; font-weight: bold; font-size: 14px; }
                    
                    .e-as { position: relative; width: 100px; height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid #f59e0b; background: rgba(245, 158, 11, 0.2); }
                    .e-tgs { position: relative; width: 100px; height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid #f59e0b; background: rgba(245, 158, 11, 0.2); }
                    
                    .e-ss { border-color: #10b981; top: 300px; right: 5%; box-shadow: 0 0 15px rgba(16, 185, 129, 0.2); }
                    
                    /* Packets */
                    .p-anim { position: absolute; padding: 6px; border-radius: 6px; font-family: monospace; font-size: 10px; font-weight: bold; background: #3b82f6; color: white; opacity: 0; z-index: 20; box-shadow: 0 4px 10px rgba(0,0,0,0.5); pointer-events: none; border: 1px solid rgba(255,255,255,0.3); text-align: center; }
                    
                    .ticket-block { display: inline-block; padding: 2px 4px; border-radius: 4px; background: #fbbf24; color: black; border: 1px solid #b45309; font-size: 9px; }
                    .enc-block { display: inline-block; padding: 2px 4px; border-radius: 4px; background: rgba(255,255,255,0.2); border: 1px dashed white; font-size: 9px; }
                    
                    /* Keyframes */
                    @keyframes p_A_to_AS { 0% { top: 300px; left: 10%; opacity: 1; } 100% { top: 120px; left: 40%; opacity: 1; } }
                    @keyframes p_AS_to_A { 0% { top: 120px; left: 40%; opacity: 1; } 100% { top: 300px; left: 10%; opacity: 1; } }
                    
                    @keyframes p_A_to_TGS { 0% { top: 300px; left: 10%; opacity: 1; } 100% { top: 120px; left: 60%; opacity: 1; } }
                    @keyframes p_TGS_to_A { 0% { top: 120px; left: 60%; opacity: 1; } 100% { top: 300px; left: 10%; opacity: 1; } }
                    
                    @keyframes p_A_to_SS { 0% { top: 350px; left: 10%; opacity: 1; } 100% { top: 350px; left: 80%; opacity: 1; } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-ticket-alt text-amber-500"></i> פרוטוקול קרברוס (Kerberos)
                    </h3>
                    <button id="kb-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm">
                        <i class="fas fa-undo mr-1"></i> התחל מחדש
                    </button>
                </div>
                
                <div class="text-center mb-2 z-30 relative h-20">
                    <h4 class="font-bold text-amber-400 text-lg" id="kb-status-title">שלב 1: בקשת התחברות ל-Realm</h4>
                    <p class="text-sm text-slate-400 max-w-3xl mx-auto" id="kb-status-desc">משתמש מגיע בבוקר לעבודה ומקליד סיסמא במחשב. המחשב פונה לשרת האימות (AS) כדי לקבל "כרטיס אב" שבאמצעותו יוכל לבקש גישה לכל שרת אחר בארגון מבלי להקליד סיסמא שוב (SSO).</p>
                </div>
                
                <div class="flex justify-center mt-2 mb-6 z-30 relative">
                    <button id="kb-btn-next" class="px-8 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-full shadow-lg transition-colors">
                        הקלד סיסמא ובקש TGT <i class="fas fa-arrow-left ml-2"></i>
                    </button>
                </div>

                <div class="flex-1 relative mt-4">
                    
                    <!-- KDC Area -->
                    <div class="kdc-box">
                        <div class="kdc-title bg-slate-900 px-2 text-amber-500">KDC (Key Distribution Center)</div>
                        
                        <div class="e-as">
                            <i class="fas fa-shield-alt text-2xl text-amber-400 mb-1"></i>
                            <div class="font-bold text-amber-400 text-xs">AS</div>
                            <div class="text-[8px] text-slate-300 mt-1">Authentication<br>Server</div>
                        </div>
                        
                        <div class="e-tgs">
                            <i class="fas fa-ticket-alt text-2xl text-amber-400 mb-1"></i>
                            <div class="font-bold text-amber-400 text-xs">TGS</div>
                            <div class="text-[8px] text-slate-300 mt-1">Ticket Granting<br>Server</div>
                        </div>
                    </div>

                    <!-- Alice -->
                    <div class="entity e-alice">
                        <div class="text-3xl text-blue-400 mb-1"><i class="fas fa-laptop-house"></i></div>
                        <div class="font-bold text-blue-400 text-sm">Client (Alice)</div>
                        
                        <div class="text-[9px] text-slate-300 mt-2 text-left w-full px-2">
                            <div class="mb-1 text-slate-500">ארנק כרטיסים:</div>
                            <div id="kb-a-tgt" class="text-slate-600">- אין TGT -</div>
                            <div id="kb-a-st" class="text-slate-600">- אין Service Ticket -</div>
                        </div>
                    </div>

                    <!-- SS (Bob/File Server) -->
                    <div class="entity e-ss">
                        <div class="text-3xl text-emerald-400 mb-1"><i class="fas fa-folder-open"></i></div>
                        <div class="font-bold text-emerald-400 text-sm">Service (SS)</div>
                        <div class="text-[9px] text-slate-300 mt-2">
                            למשל: שרת קבצים סודי
                        </div>
                        <div id="kb-ss-status" class="mt-2 text-rose-500 font-bold text-xs"><i class="fas fa-lock"></i> נעול</div>
                    </div>
                    
                    <!-- Packet -->
                    <div id="kb-packet" class="p-anim"></div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.title = document.getElementById('kb-status-title');
        dom.desc = document.getElementById('kb-status-desc');
        dom.btnNext = document.getElementById('kb-btn-next');
        dom.btnReset = document.getElementById('kb-btn-reset');
        
        dom.aTGT = document.getElementById('kb-a-tgt');
        dom.aST = document.getElementById('kb-a-st');
        dom.ssStatus = document.getElementById('kb-ss-status');
        
        dom.packet = document.getElementById('kb-packet');
    }

    function bindEvents() {
        dom.btnReset.addEventListener('click', () => {
            if (state.animationRunning) return;
            state.step = 0;
            state.hasTGT = false;
            state.hasServiceTicket = false;
            updateUI();
        });
        
        dom.btnNext.addEventListener('click', () => {
            if (state.animationRunning || state.step >= 6) return;
            runStep();
        });
    }

    function updateUI() {
        // Wallet
        if (state.hasTGT) {
            dom.aTGT.innerHTML = `<span class="ticket-block"><i class="fas fa-ticket-alt"></i> TGT</span>`;
        } else {
            dom.aTGT.innerHTML = `- אין TGT -`;
            dom.aTGT.className = "text-slate-600";
        }
        
        if (state.hasServiceTicket) {
            dom.aST.innerHTML = `<span class="ticket-block bg-blue-300"><i class="fas fa-ticket-alt"></i> ST (לשרת)</span>`;
        } else {
            dom.aST.innerHTML = `- אין Service Ticket -`;
            dom.aST.className = "text-slate-600";
        }
        
        if (state.step >= 6) {
            dom.ssStatus.innerHTML = `<span class="text-emerald-400"><i class="fas fa-unlock"></i> פתוח לאליס</span>`;
        } else {
            dom.ssStatus.innerHTML = `<span class="text-rose-500"><i class="fas fa-lock"></i> נעול</span>`;
        }

        // Texts
        if (state.step === 0) {
            dom.title.innerText = "שלב 1: בקשת התחברות ל-Realm";
            dom.desc.innerText = "אליס מקלידה סיסמא. המחשב שולח בקשה ל-AS כדי לקבל TGT (Ticket Granting Ticket) - כרטיס אב שיאפשר לה לבקש כרטיסים ספציפיים בהמשך.";
            dom.btnNext.innerHTML = 'הקש סיסמא ובקש TGT <i class="fas fa-play ml-2"></i>';
            dom.btnNext.style.display = 'block';
        }
        else if (state.step === 1) {
            dom.title.innerText = "שלב 2: קבלת ה-TGT מה-AS";
            dom.desc.innerHTML = "ה-AS בדק את הסיסמא, ומחזיר ללקוח <span class='ticket-block'>TGT</span>. ה-TGT עצמו <strong>מוצפן במפתח הסודי של ה-TGS</strong> ולכן אליס לא יכולה לזייף אותו או לקרוא אותו! היא רק שומרת אותו בארנק.";
            dom.btnNext.innerHTML = 'החזר TGT לאליס <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 2) {
            dom.title.innerText = "שלב 3: בקשת גישה לשרת קבצים";
            dom.desc.innerHTML = "אליס רוצה לגשת לשרת הקבצים (SS). היא פונה ל-TGS, שולחת לו את ה-<span class='ticket-block'>TGT</span> שלה + בקשה: 'אני רוצה לגשת ל-SS'. שימו לב: אין צורך בסיסמא!";
            dom.btnNext.innerHTML = 'פנה ל-TGS <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 3) {
            dom.title.innerText = "שלב 4: קבלת Service Ticket";
            dom.desc.innerHTML = "ה-TGS פותח את ה-TGT, מוודא שאליס מאושרת, ומנפיק לה <span class='ticket-block bg-blue-300'>Service Ticket (ST)</span> עבור שרת הקבצים. כרטיס זה מוצפן במפתח של <strong>שרת הקבצים (SS)</strong>.";
            dom.btnNext.innerHTML = 'הנפק ST לאליס <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 4) {
            dom.title.innerText = "שלב 5: גישה לשירות בפועל";
            dom.desc.innerHTML = "אליס פונה לשרת הקבצים, מציגה לו את ה-<span class='ticket-block bg-blue-300'>ST</span> + אישור נוסף (Authenticator) שמוכיח שזה באמת הלקוח החוקי.";
            dom.btnNext.innerHTML = 'הצג כרטיס לשרת <i class="fas fa-play ml-2"></i>';
        }
        else if (state.step === 5) {
            dom.title.innerHTML = "<span class='text-emerald-400'><i class='fas fa-door-open mr-2'></i> הגישה אושרה! (Single Sign-On)</span>";
            dom.desc.innerHTML = "השרת פתח את הכרטיס, וידא אותו, והעניק לאליס גישה. כל התהליך (פרט לשלב 1) קרה ברקע מבלי שהמשתמש הקליד סיסמא אפילו פעם אחת! (SSO).";
            dom.btnNext.style.display = 'none';
        }
    }

    function runStep() {
        state.animationRunning = true;
        dom.btnNext.disabled = true;
        dom.btnNext.classList.add('opacity-50');

        if (state.step === 0) {
            // A -> AS: Req TGT
            dom.packet.innerHTML = `Req: TGT for Alice`;
            dom.packet.className = 'p-anim bg-slate-600';
            dom.packet.style.animation = 'p_A_to_AS 1.5s forwards ease-in-out';
            setTimeout(() => completeAnimation(1), 1500);
        }
        else if (state.step === 1) {
            // AS -> A: TGT
            dom.packet.innerHTML = `<span class="ticket-block">TGT (Encrypted for TGS)</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_AS_to_A 1.5s forwards ease-in-out';
            setTimeout(() => {
                state.hasTGT = true;
                completeAnimation(2);
            }, 1500);
        }
        else if (state.step === 2) {
            // A -> TGS: TGT + Req SS
            dom.packet.innerHTML = `<span class="ticket-block">TGT</span> + Req: SS`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none text-white';
            dom.packet.style.animation = 'p_A_to_TGS 1.5s forwards ease-in-out';
            setTimeout(() => completeAnimation(3), 1500);
        }
        else if (state.step === 3) {
            // TGS -> A: ST
            dom.packet.innerHTML = `<span class="ticket-block bg-blue-300">ST (Encrypted for SS)</span>`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none';
            dom.packet.style.animation = 'p_TGS_to_A 1.5s forwards ease-in-out';
            setTimeout(() => {
                state.hasServiceTicket = true;
                completeAnimation(4);
            }, 1500);
        }
        else if (state.step === 4) {
            // A -> SS: ST
            dom.packet.innerHTML = `<span class="ticket-block bg-blue-300">ST</span> + Auth`;
            dom.packet.className = 'p-anim bg-transparent shadow-none border-none text-white';
            dom.packet.style.animation = 'p_A_to_SS 2s forwards ease-in-out';
            setTimeout(() => completeAnimation(6), 2000); // skip 5 in UI steps array to hit end
        }
    }

    function completeAnimation(nextStep) {
        state.step = nextStep;
        if(state.step === 6) state.step = 5; // Hack to align UI step numbering
        state.animationRunning = false;
        dom.btnNext.disabled = false;
        dom.btnNext.classList.remove('opacity-50');
        dom.packet.style.animation = ''; 
        dom.packet.style.opacity = '0';
        
        if(nextStep === 6) {
            state.step = 6; 
        }
        
        updateUI();
    }

    init();
})();
