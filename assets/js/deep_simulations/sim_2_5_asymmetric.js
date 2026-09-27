(function() {
    const container = document.getElementById('deep-sim-asym-container') || document.getElementById('deep-sim-asymmetric-container');
    if (!container) return;

    let state = {
        step: 0, 
        // 0: Bob generates keys
        // 1: Bob sends public key
        // 2: Alice writes and encrypts
        // 3: Alice sends ciphertext
        // 4: Bob decrypts
        
        bob: {
            pubKey: null,
            privKey: null,
            receivedCipher: null,
            decryptedMsg: null
        },
        alice: {
            bobPubKey: null,
            msg: "MEET AT NOON",
            cipher: null
        },
        eve: {
            interceptedPubKey: null,
            interceptedCipher: null
        },
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function generateKeys() {
        // Mock keys for visual
        return {
            pub: "PUB_" + Math.floor(Math.random()*9000 + 1000),
            priv: "PRIV_" + Math.floor(Math.random()*9000 + 1000)
        };
    }

    function mockEncryptAsym(text, key) {
        // Visual representation: base64-ish looking nonsense
        return btoa(text + key).substring(0, 16).toUpperCase();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[700px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .network-line { position: absolute; height: 2px; background: #475569; z-index: 1; top: 150px; left: 20%; right: 20%; border-top: 2px dashed #475569; background: transparent; }
                    
                    .packet { position: absolute; padding: 5px 10px; border-radius: 5px; font-weight: bold; font-size: 12px; z-index: 10; opacity: 0; pointer-events: none; }
                    .packet.pub { background: #3b82f6; color: white; border: 1px solid #60a5fa; box-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }
                    .packet.msg { background: #f59e0b; color: black; border: 1px solid #fbbf24; box-shadow: 0 0 10px rgba(245, 158, 11, 0.5); }
                    
                    @keyframes moveRight { 0% { left: 20%; opacity: 1; } 50% { left: 50%; opacity: 1; transform: scale(1.2); } 100% { left: 80%; opacity: 0; } }
                    @keyframes moveLeft { 0% { left: 80%; opacity: 1; } 50% { left: 50%; opacity: 1; transform: scale(1.2); } 100% { left: 20%; opacity: 0; } }
                    @keyframes dropDown { 0% { top: 150px; opacity: 1; } 100% { top: 250px; opacity: 0; transform: scale(0.5); } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-key text-emerald-400"></i> הצפנה א-סימטרית (מפתח ציבורי ופרטי)
                    </h3>
                    <button id="asym-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm">
                        <i class="fas fa-undo mr-1"></i> התחל מחדש
                    </button>
                </div>
                
                <div class="text-center mb-4">
                    <h4 class="font-bold text-amber-400 text-lg" id="asym-status-title">שלב 1: יצירת זוג מפתחות</h4>
                    <p class="text-sm text-slate-400" id="asym-status-desc">בוב צריך לייצר זוג מפתחות (ציבורי ופרטי) כדי שאליס תוכל לשלוח לו הודעה בטוחה.</p>
                </div>

                <div class="flex-1 relative mt-8">
                    <!-- Network Line -->
                    <div class="network-line"></div>
                    
                    <!-- EVE (Attacker in middle) -->
                    <div class="absolute left-1/2 top-[120px] transform -translate-x-1/2 w-48 text-center z-20">
                        <div class="w-16 h-16 mx-auto bg-rose-900/50 rounded-full flex items-center justify-center border border-rose-500/50 text-rose-500 text-3xl mb-2 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                            <i class="fas fa-user-ninja"></i>
                        </div>
                        <div class="font-bold text-rose-400">איב (התוקפת)</div>
                        <div class="text-[10px] text-slate-400 mb-2">מאזינה לתעבורה ברשת</div>
                        
                        <div class="bg-black/50 rounded border border-rose-900 p-2 min-h-[60px] flex flex-col justify-center">
                            <div class="text-[9px] text-slate-500 mb-1">מידע שיורט:</div>
                            <div id="asym-eve-intel" class="font-mono text-xs text-rose-300 break-all italic">אין מידע</div>
                        </div>
                    </div>

                    <!-- ALICE (Left) -->
                    <div class="absolute left-0 top-0 bottom-0 w-[30%] glass-panel rounded-xl border-teal-500/30 p-4 flex flex-col">
                        <div class="flex items-center gap-3 border-b border-teal-900/50 pb-2 mb-4">
                            <div class="w-12 h-12 rounded-full bg-teal-900/50 text-teal-400 flex items-center justify-center text-2xl border border-teal-500/30">
                                <i class="fas fa-user-astronaut"></i>
                            </div>
                            <div>
                                <div class="font-bold text-teal-400">אליס</div>
                                <div class="text-[10px] text-slate-400">רוצה לשלוח הודעה לבוב</div>
                            </div>
                        </div>
                        
                        <div class="flex-1 space-y-3">
                            <div class="bg-slate-800 rounded p-2 border border-slate-700">
                                <div class="text-[10px] text-slate-400 mb-1">המפתח הציבורי של בוב:</div>
                                <div id="asym-alice-pub" class="font-mono text-xs text-teal-300 h-5">- לא התקבל -</div>
                            </div>
                            
                            <div class="bg-slate-800 rounded p-2 border border-slate-700">
                                <div class="text-[10px] text-slate-400 mb-1">הודעה (Plaintext):</div>
                                <input type="text" id="asym-alice-input" value="MEET AT NOON" class="w-full bg-black border border-slate-600 rounded px-2 py-1 text-white font-mono text-xs" disabled>
                            </div>
                            
                            <div class="bg-slate-800 rounded p-2 border border-slate-700">
                                <div class="text-[10px] text-slate-400 mb-1">טקסט מוצפן (Ciphertext):</div>
                                <div id="asym-alice-cipher" class="font-mono text-xs text-emerald-400 h-5"></div>
                            </div>
                        </div>
                        
                        <div class="mt-4" id="asym-alice-actions">
                            <!-- Actions injected by state -->
                        </div>
                    </div>

                    <!-- BOB (Right) -->
                    <div class="absolute right-0 top-0 bottom-0 w-[30%] glass-panel rounded-xl border-emerald-900/50 p-4 flex flex-col">
                        <div class="flex items-center gap-3 border-b border-emerald-900/50 pb-2 mb-4">
                            <div class="w-12 h-12 rounded-full bg-emerald-900/50 text-emerald-400 flex items-center justify-center text-2xl border border-emerald-500/30">
                                <i class="fas fa-user-tie"></i>
                            </div>
                            <div>
                                <div class="font-bold text-emerald-400">בוב</div>
                                <div class="text-[10px] text-slate-400">מחכה לקבל הודעה מאליס</div>
                            </div>
                        </div>
                        
                        <div class="flex-1 space-y-3">
                            <div class="bg-slate-800 rounded p-2 border border-emerald-700/50">
                                <div class="text-[10px] text-slate-400 mb-1 flex justify-between">
                                    <span>מפתח ציבורי:</span>
                                    <span class="text-emerald-500"><i class="fas fa-globe"></i> פומבי</span>
                                </div>
                                <div id="asym-bob-pub" class="font-mono text-xs text-emerald-300 h-5"></div>
                            </div>
                            
                            <div class="bg-slate-800 rounded p-2 border border-rose-700/50 relative overflow-hidden">
                                <div class="absolute inset-0 bg-rose-900/10 pointer-events-none"></div>
                                <div class="text-[10px] text-slate-400 mb-1 flex justify-between relative z-10">
                                    <span>מפתח פרטי:</span>
                                    <span class="text-rose-500"><i class="fas fa-lock"></i> סודי!</span>
                                </div>
                                <div id="asym-bob-priv" class="font-mono text-xs text-rose-400 h-5 relative z-10 font-bold"></div>
                            </div>
                            
                            <div class="bg-slate-800 rounded p-2 border border-slate-700">
                                <div class="text-[10px] text-slate-400 mb-1">הודעה שהתקבלה:</div>
                                <div id="asym-bob-in" class="font-mono text-xs text-amber-400 h-5"></div>
                            </div>
                        </div>
                        
                        <div class="mt-4" id="asym-bob-actions">
                            <!-- Actions injected by state -->
                        </div>
                    </div>
                    
                    <!-- Animated Packets -->
                    <div id="asym-anim-packet" class="packet" style="top: 138px;"></div>
                    <div id="asym-anim-packet-eve" class="packet" style="top: 138px; left: 50%; transform: translateX(-50%); display: none;"></div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.statusTitle = document.getElementById('asym-status-title');
        dom.statusDesc = document.getElementById('asym-status-desc');
        dom.btnReset = document.getElementById('asym-btn-reset');
        
        dom.eveIntel = document.getElementById('asym-eve-intel');
        
        dom.alicePub = document.getElementById('asym-alice-pub');
        dom.aliceInput = document.getElementById('asym-alice-input');
        dom.aliceCipher = document.getElementById('asym-alice-cipher');
        dom.aliceActions = document.getElementById('asym-alice-actions');
        
        dom.bobPub = document.getElementById('asym-bob-pub');
        dom.bobPriv = document.getElementById('asym-bob-priv');
        dom.bobIn = document.getElementById('asym-bob-in');
        dom.bobActions = document.getElementById('asym-bob-actions');
        
        dom.animPacket = document.getElementById('asym-anim-packet');
        dom.animPacketEve = document.getElementById('asym-anim-packet-eve');
    }

    function bindEvents() {
        dom.btnReset.addEventListener('click', () => {
            if (state.animationRunning) return;
            state.step = 0;
            state.bob = { pubKey: null, privKey: null, receivedCipher: null, decryptedMsg: null };
            state.alice = { bobPubKey: null, msg: "MEET AT NOON", cipher: null };
            state.eve = { interceptedPubKey: null, interceptedCipher: null };
            updateUI();
        });
        
        dom.aliceInput.addEventListener('input', (e) => {
            state.alice.msg = e.target.value;
        });
    }

    // Bind dynamic actions safely
    window.asymAction = function(action) {
        if (state.animationRunning) return;
        
        if (action === 'bob_gen') {
            const keys = generateKeys();
            state.bob.pubKey = keys.pub;
            state.bob.privKey = keys.priv;
            state.step = 1;
            updateUI();
        } 
        else if (action === 'bob_send_pub') {
            state.animationRunning = true;
            
            // Animate Right to Left
            dom.animPacket.className = 'packet pub';
            dom.animPacket.innerText = state.bob.pubKey;
            dom.animPacket.style.animation = 'moveLeft 2s forwards ease-in-out';
            
            // Eve intercepts at 1s
            setTimeout(() => {
                state.eve.interceptedPubKey = state.bob.pubKey;
                
                dom.animPacketEve.className = 'packet pub';
                dom.animPacketEve.innerText = state.bob.pubKey;
                dom.animPacketEve.style.display = 'block';
                dom.animPacketEve.style.animation = 'dropDown 1s forwards ease-in';
                
                dom.eveIntel.innerHTML = `<span class="text-teal-400">מפתח ציבורי:</span> ${state.eve.interceptedPubKey}`;
            }, 1000);
            
            setTimeout(() => {
                state.alice.bobPubKey = state.bob.pubKey;
                state.step = 2;
                state.animationRunning = false;
                dom.animPacket.style.animation = '';
                dom.animPacketEve.style.animation = '';
                dom.animPacketEve.style.display = 'none';
                updateUI();
            }, 2000);
        }
        else if (action === 'alice_enc') {
            state.alice.cipher = mockEncryptAsym(state.alice.msg, state.alice.bobPubKey);
            state.step = 3;
            updateUI();
        }
        else if (action === 'alice_send') {
            state.animationRunning = true;
            
            // Animate Left to Right
            dom.animPacket.className = 'packet msg';
            dom.animPacket.innerText = state.alice.cipher;
            dom.animPacket.style.animation = 'moveRight 2s forwards ease-in-out';
            
            // Eve intercepts at 1s
            setTimeout(() => {
                state.eve.interceptedCipher = state.alice.cipher;
                
                dom.animPacketEve.className = 'packet msg';
                dom.animPacketEve.innerText = state.alice.cipher;
                dom.animPacketEve.style.display = 'block';
                dom.animPacketEve.style.animation = 'dropDown 1s forwards ease-in';
                
                dom.eveIntel.innerHTML = `
                    <span class="text-blue-400">מפתח ציבורי:</span> ${state.eve.interceptedPubKey}<br>
                    <span class="text-emerald-400">הודעה מוצפנת:</span> ${state.eve.interceptedCipher}<br>
                    <span class="text-rose-500 font-bold mt-1 block"><i class="fas fa-times-circle"></i> חסר מפתח פרטי לפענוח!</span>
                `;
            }, 1000);
            
            setTimeout(() => {
                state.bob.receivedCipher = state.alice.cipher;
                state.step = 4;
                state.animationRunning = false;
                dom.animPacket.style.animation = '';
                dom.animPacketEve.style.animation = '';
                dom.animPacketEve.style.display = 'none';
                updateUI();
            }, 2000);
        }
        else if (action === 'bob_dec') {
            // Decrypt visual
            state.bob.decryptedMsg = state.alice.msg; // Mock decryption
            state.step = 5;
            updateUI();
        }
    };

    function updateUI() {
        // Data sync
        dom.bobPub.innerText = state.bob.pubKey || "";
        dom.bobPriv.innerText = state.bob.privKey || "";
        dom.alicePub.innerText = state.alice.bobPubKey || "- לא התקבל -";
        dom.aliceCipher.innerText = state.alice.cipher || "";
        
        if (state.bob.receivedCipher && state.step < 5) {
            dom.bobIn.innerText = state.bob.receivedCipher;
            dom.bobIn.className = 'font-mono text-xs text-amber-400 h-5';
        } else if (state.step === 5) {
            dom.bobIn.innerText = state.bob.decryptedMsg;
            dom.bobIn.className = 'font-mono text-sm text-emerald-400 font-bold h-5';
        } else {
            dom.bobIn.innerText = "";
        }

        // Actions & Status Reset
        dom.aliceActions.innerHTML = '';
        dom.bobActions.innerHTML = '';
        dom.aliceInput.disabled = true;

        if (state.step === 0) {
            dom.statusTitle.innerText = "שלב 1: יצירת זוג מפתחות";
            dom.statusDesc.innerText = "בוב צריך לייצר זוג מפתחות (ציבורי ופרטי) באמצעות אלגוריתם מתמטי כמו RSA.";
            dom.bobActions.innerHTML = `<button onclick="asymAction('bob_gen')" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors"><i class="fas fa-cogs mr-2"></i> צור זוג מפתחות</button>`;
            dom.eveIntel.innerHTML = "אין מידע";
        }
        else if (state.step === 1) {
            dom.statusTitle.innerText = "שלב 2: שיתוף המפתח הציבורי";
            dom.statusDesc.innerText = "בוב שולח את המפתח הציבורי שלו לאליס בערוץ פתוח לגמרי. איב יכולה לראות אותו, וזה בסדר גמור!";
            dom.bobActions.innerHTML = `<button onclick="asymAction('bob_send_pub')" class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold transition-colors"><i class="fas fa-paper-plane mr-2"></i> שלח מפתח ציבורי לאליס</button>`;
        }
        else if (state.step === 2) {
            dom.statusTitle.innerText = "שלב 3: כתיבה והצפנה";
            dom.statusDesc.innerText = "אליס כותבת הודעה, ומצפינה אותה באמצעות המפתח *הציבורי של בוב*. רק המפתח *הפרטי של בוב* יוכל לפתוח את ההודעה.";
            dom.aliceInput.disabled = false;
            dom.aliceActions.innerHTML = `<button onclick="asymAction('alice_enc')" class="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold transition-colors"><i class="fas fa-lock mr-2"></i> הצפן הודעה</button>`;
        }
        else if (state.step === 3) {
            dom.statusTitle.innerText = "שלב 4: שליחת ההודעה המוצפנת";
            dom.statusDesc.innerText = "אליס שולחת את הטקסט המוצפן. איב תראה את ההודעה, אבל מכיוון שאין לה את המפתח הפרטי של בוב, היא לא יכולה לקרוא כלום.";
            dom.aliceActions.innerHTML = `<button onclick="asymAction('alice_send')" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors"><i class="fas fa-paper-plane mr-2"></i> שלח הודעה מוצפנת</button>`;
        }
        else if (state.step === 4) {
            dom.statusTitle.innerText = "שלב 5: פענוח אצל בוב";
            dom.statusDesc.innerText = "בוב מקבל את ההודעה ומשתמש במפתח הפרטי (והסודי!) שלו כדי לפענח אותה ולקרוא את הטקסט המקורי.";
            dom.bobActions.innerHTML = `<button onclick="asymAction('bob_dec')" class="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold transition-colors"><i class="fas fa-unlock mr-2"></i> פענח באמצעות מפתח פרטי</button>`;
        }
        else if (state.step === 5) {
            dom.statusTitle.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle mr-2"></i> תהליך הושלם בהצלחה!</span>`;
            dom.statusDesc.innerText = "ההודעה הועברה בבטחה. איב ראתה את המפתח הציבורי ואת ההודעה המוצפנת, אבל נשארה חסרת אונים.";
        }
    }

    init();
})();
