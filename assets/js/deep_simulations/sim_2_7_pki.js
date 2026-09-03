(function() {
    const container = document.getElementById('deep-sim-pki-container');
    if (!container) return;

    let state = {
        step: 0, 
        // 0: start (Alice has keys, needs cert)
        // 1: Alice creates CSR (Certificate Signing Request)
        // 2: CA verifies and signs (creates Certificate)
        // 3: Alice sends Certificate to Bob
        // 4: Bob verifies Certificate against CA Public Key
        
        alice: { pubKey: "PUB_ALICE_773", privKey: "PRIV_ALICE_912", name: "Alice.com" },
        ca: { pubKey: "PUB_ROOT_CA_001", privKey: "PRIV_ROOT_CA_001", name: "GlobalSign CA" },
        bob: { hasVerified: false },
        
        cert: null, // { subject, pubKey, issuer, signature }
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function mockHash(data) {
        return btoa(data).substring(0, 8).toUpperCase();
    }
    function mockSign(data, privKey) {
        return "SIG_" + mockHash(data + privKey);
    }
    function mockVerify(data, signature, pubKey) {
        // We know the mock logic, so we can just check if it matches the deterministic signature
        // But for visual simulation, it always works unless we hack it
        return signature.startsWith("SIG_");
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[750px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .cert-box { background: #fffcf2; color: #1e293b; border: 2px solid #fbbf24; border-radius: 8px; padding: 15px; position: relative; font-family: serif; box-shadow: 0 4px 6px rgba(0,0,0,0.3); transition: transform 0.5s; }
                    .cert-seal { position: absolute; bottom: 10px; right: 10px; width: 40px; height: 40px; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; border: 2px dashed #b91c1c; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); transform: rotate(-15deg); opacity: 0; }
                    .cert-seal.signed { opacity: 1; }
                    
                    /* Entity Boxes */
                    .entity-box { display: flex; flex-direction: column; align-items: center; padding: 15px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); width: 30%; position: absolute; }
                    
                    /* Flow Lines */
                    .flow-line { position: absolute; background: #475569; z-index: 1; }
                    .flow-packet { position: absolute; background: #3b82f6; color: white; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; opacity: 0; z-index: 10; display: flex; align-items: center; gap: 5px; }
                    
                    @keyframes moveUpRight { 0% { top: 300px; left: 15%; opacity: 1; } 100% { top: 100px; left: 45%; opacity: 1; } }
                    @keyframes moveDownLeft { 0% { top: 100px; left: 45%; opacity: 1; } 100% { top: 300px; left: 15%; opacity: 1; } }
                    @keyframes moveRight { 0% { top: 400px; left: 15%; opacity: 1; } 100% { top: 400px; left: 75%; opacity: 1; } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-certificate text-amber-500"></i> תשתית מפתחות ציבוריים (PKI) ותעודות דיגיטליות
                    </h3>
                    <button id="pki-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm">
                        <i class="fas fa-undo mr-1"></i> אפס מעבדה
                    </button>
                </div>
                
                <div class="text-center mb-4 z-20 relative">
                    <h4 class="font-bold text-amber-400 text-lg" id="pki-status-title">שלב 1: הצורך בתעודה</h4>
                    <p class="text-sm text-slate-400" id="pki-status-desc">אליס רוצה שכולם יידעו שהמפתח הציבורי שייך לה בוודאות. היא צריכה שרשות מאשרת (CA) תחתום עליו.</p>
                </div>

                <div class="flex-1 relative mt-4">
                    
                    <!-- CA (Top Center) -->
                    <div class="entity-box" style="top: 20px; left: 50%; transform: translateX(-50%); border-color: #fbbf24;">
                        <div class="text-3xl text-amber-400 mb-2"><i class="fas fa-university"></i></div>
                        <div class="font-bold text-amber-400">רשות מאשרת (CA)</div>
                        <div class="text-[10px] text-slate-400 mb-2">גוף אמין שכולם סומכים עליו</div>
                        
                        <div class="w-full bg-slate-900 rounded p-2 border border-slate-700 text-[10px]">
                            <div class="text-slate-500">מפתח ציבורי אב (Root):</div>
                            <div class="text-blue-400 font-mono">PUB_ROOT_CA_001</div>
                            <div class="text-slate-500 mt-1">מפתח פרטי (Root):</div>
                            <div class="text-rose-500 font-mono"><i class="fas fa-lock"></i> שמור בכספת!</div>
                        </div>
                        
                        <div id="pki-ca-actions" class="mt-3 w-full"></div>
                    </div>

                    <!-- ALICE (Bottom Left) -->
                    <div class="entity-box" style="top: 280px; left: 5%; border-color: #60a5fa;">
                        <div class="text-3xl text-blue-400 mb-2"><i class="fas fa-server"></i></div>
                        <div class="font-bold text-blue-400">שרת Alice.com</div>
                        <div class="text-[10px] text-slate-400 mb-2">מבקשת תעודה (CSR)</div>
                        
                        <div class="w-full bg-slate-900 rounded p-2 border border-slate-700 text-[10px]">
                            <div class="text-slate-500">מפתח ציבורי שלי:</div>
                            <div class="text-blue-400 font-mono">${state.alice.pubKey}</div>
                        </div>
                        
                        <div id="pki-alice-actions" class="mt-3 w-full"></div>
                    </div>

                    <!-- BOB (Bottom Right) -->
                    <div class="entity-box" style="top: 280px; right: 5%; border-color: #10b981;">
                        <div class="text-3xl text-emerald-400 mb-2"><i class="fas fa-laptop-house"></i></div>
                        <div class="font-bold text-emerald-400">לקוח (בוב / דפדפן)</div>
                        <div class="text-[10px] text-slate-400 mb-2">גולש לאתר Alice.com</div>
                        
                        <div class="w-full bg-slate-900 rounded p-2 border border-slate-700 text-[10px]">
                            <div class="text-slate-500">רשימת CAs מוכרים (Trust Store):</div>
                            <div class="text-blue-400 font-mono"><i class="fas fa-check text-emerald-500"></i> PUB_ROOT_CA_001</div>
                        </div>
                        
                        <div id="pki-bob-actions" class="mt-3 w-full"></div>
                    </div>

                    <!-- Central Visual Area (The Certificate) -->
                    <div class="absolute" style="top: 300px; left: 50%; transform: translateX(-50%); width: 250px; z-index: 5;">
                        <div id="pki-cert-visual" class="cert-box opacity-0 scale-50 transition-all duration-700">
                            <div class="text-center font-bold text-sm border-b-2 border-amber-500 pb-1 mb-2">Digital Certificate</div>
                            <div class="text-[10px] mb-1"><span class="font-bold">Subject:</span> <span id="pki-c-sub"></span></div>
                            <div class="text-[10px] mb-1"><span class="font-bold">Public Key:</span> <span id="pki-c-pub" class="font-mono text-blue-600"></span></div>
                            <div class="text-[10px] mb-1"><span class="font-bold">Issuer (CA):</span> <span id="pki-c-iss"></span></div>
                            <div class="text-[8px] mt-2 text-slate-500 break-all"><span class="font-bold">Signature:</span> <span id="pki-c-sig"></span></div>
                            
                            <div id="pki-cert-seal" class="cert-seal"><i class="fas fa-stamp"></i></div>
                        </div>
                        
                        <div id="pki-validation-msg" class="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-full text-center font-bold opacity-0 transition-opacity"></div>
                    </div>
                    
                    <!-- Animations -->
                    <div id="pki-anim-csr" class="flow-packet"><i class="fas fa-file-signature"></i> בקשת חתימה (CSR)</div>
                    <div id="pki-anim-cert-down" class="flow-packet bg-amber-500"><i class="fas fa-certificate"></i> תעודה חתומה</div>
                    <div id="pki-anim-cert-right" class="flow-packet bg-amber-500"><i class="fas fa-certificate"></i> שליחת תעודה בעת חיבור</div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.statusTitle = document.getElementById('pki-status-title');
        dom.statusDesc = document.getElementById('pki-status-desc');
        dom.btnReset = document.getElementById('pki-btn-reset');
        
        dom.caActions = document.getElementById('pki-ca-actions');
        dom.aliceActions = document.getElementById('pki-alice-actions');
        dom.bobActions = document.getElementById('pki-bob-actions');
        
        dom.certVisual = document.getElementById('pki-cert-visual');
        dom.certSeal = document.getElementById('pki-cert-seal');
        dom.cSub = document.getElementById('pki-c-sub');
        dom.cPub = document.getElementById('pki-c-pub');
        dom.cIss = document.getElementById('pki-c-iss');
        dom.cSig = document.getElementById('pki-c-sig');
        dom.valMsg = document.getElementById('pki-validation-msg');
        
        dom.animCsr = document.getElementById('pki-anim-csr');
        dom.animCertDown = document.getElementById('pki-anim-cert-down');
        dom.animCertRight = document.getElementById('pki-anim-cert-right');
    }

    function bindEvents() {
        dom.btnReset.addEventListener('click', () => {
            if (state.animationRunning) return;
            state.step = 0;
            state.cert = null;
            state.bob.hasVerified = false;
            updateUI();
        });
    }

    window.pkiAction = function(action) {
        if (state.animationRunning) return;
        
        if (action === 'alice_csr') {
            state.animationRunning = true;
            
            // Show unsigned cert near Alice
            dom.cSub.innerText = state.alice.name;
            dom.cPub.innerText = state.alice.pubKey;
            dom.cIss.innerText = "- ממתין לחתימה -";
            dom.cSig.innerText = "";
            dom.certSeal.classList.remove('signed');
            
            dom.certVisual.style.transform = 'translate(-120%, 0) scale(0.8)'; // Near alice
            dom.certVisual.classList.remove('opacity-0', 'scale-50');
            dom.certVisual.classList.add('opacity-100');
            
            setTimeout(() => {
                // Send to CA
                dom.animCsr.style.animation = 'moveUpRight 2s forwards ease-in-out';
                dom.certVisual.style.transform = 'translate(0, -200px) scale(0.8)'; // Move up to CA
                
                setTimeout(() => {
                    dom.animCsr.style.animation = '';
                    state.step = 1;
                    state.animationRunning = false;
                    updateUI();
                }, 2000);
            }, 500);
        }
        else if (action === 'ca_sign') {
            state.animationRunning = true;
            
            // Sign the cert
            const dataToSign = state.alice.name + state.alice.pubKey + state.ca.name;
            const sig = mockSign(dataToSign, state.ca.privKey);
            
            state.cert = {
                subject: state.alice.name,
                pubKey: state.alice.pubKey,
                issuer: state.ca.name,
                signature: sig
            };
            
            dom.cIss.innerText = state.ca.name;
            dom.cSig.innerText = sig;
            dom.certSeal.classList.add('signed');
            
            setTimeout(() => {
                // Send back to Alice
                dom.animCertDown.style.animation = 'moveDownLeft 2s forwards ease-in-out';
                dom.certVisual.style.transform = 'translate(-120%, 0) scale(0.8)'; // Move down to Alice
                
                setTimeout(() => {
                    dom.animCertDown.style.animation = '';
                    state.step = 2;
                    state.animationRunning = false;
                    updateUI();
                }, 2000);
            }, 1000);
        }
        else if (action === 'alice_send') {
            state.animationRunning = true;
            
            // Send to Bob
            dom.animCertRight.style.animation = 'moveRight 2s forwards ease-in-out';
            dom.certVisual.style.transform = 'translate(100%, 0) scale(0.8)'; // Move right to Bob
            
            setTimeout(() => {
                dom.animCertRight.style.animation = '';
                state.step = 3;
                state.animationRunning = false;
                updateUI();
            }, 2000);
        }
        else if (action === 'bob_verify') {
            state.animationRunning = true;
            
            // Center cert
            dom.certVisual.style.transform = 'translate(0, 0) scale(1)';
            
            setTimeout(() => {
                // Verify logic
                const dataToVerify = state.cert.subject + state.cert.pubKey + state.cert.issuer;
                const isValid = mockVerify(dataToVerify, state.cert.signature, state.ca.pubKey);
                
                if (isValid) {
                    dom.valMsg.innerHTML = '<div class="bg-emerald-900/80 text-emerald-400 p-2 rounded border border-emerald-500 shadow-lg"><i class="fas fa-check-circle mr-2"></i> החתימה תקינה! המפתח שייך ל-Alice.com בוודאות. (המנעול הירוק בדפדפן)</div>';
                }
                dom.valMsg.classList.remove('opacity-0');
                
                setTimeout(() => {
                    state.bob.hasVerified = true;
                    state.step = 4;
                    state.animationRunning = false;
                    updateUI();
                }, 2000);
                
            }, 1000);
        }
    };

    function updateUI() {
        dom.aliceActions.innerHTML = '';
        dom.caActions.innerHTML = '';
        dom.bobActions.innerHTML = '';

        if (state.step === 0) {
            dom.certVisual.classList.remove('opacity-100');
            dom.certVisual.classList.add('opacity-0', 'scale-50');
            dom.valMsg.classList.add('opacity-0');
            
            dom.statusTitle.innerText = "שלב 1: בקשת חתימה (CSR)";
            dom.statusDesc.innerText = "אליס מייצרת קובץ בקשה (Certificate Signing Request) שכולל את זהותה ואת המפתח הציבורי שלה, ושולחת ל-CA.";
            dom.aliceActions.innerHTML = `<button onclick="pkiAction('alice_csr')" class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-colors"><i class="fas fa-file-export mr-1"></i> צור CSR ושלח ל-CA</button>`;
        }
        else if (state.step === 1) {
            dom.statusTitle.innerText = "שלב 2: אימות וחתימה של ה-CA";
            dom.statusDesc.innerText = "ה-CA (כמו GlobalSign) מוודא את זהותה של אליס בעולם האמיתי, ואז חותם על התעודה באמצעות המפתח ה*פרטי* שלו.";
            dom.caActions.innerHTML = `<button onclick="pkiAction('ca_sign')" class="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-bold transition-colors"><i class="fas fa-pen-nib mr-1"></i> חתום דיגיטלית על התעודה</button>`;
        }
        else if (state.step === 2) {
            dom.statusTitle.innerText = "שלב 3: התקנת התעודה בשרת";
            dom.statusDesc.innerText = "אליס קיבלה את התעודה החתומה. עכשיו, כשבוב יגלוש לאתר שלה, היא תשלח לו את התעודה כהוכחה לזהותה.";
            dom.aliceActions.innerHTML = `<button onclick="pkiAction('alice_send')" class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-colors"><i class="fas fa-wifi mr-1"></i> שלח תעודה לבוב (בהתחברות)</button>`;
        }
        else if (state.step === 3) {
            dom.statusTitle.innerText = "שלב 4: בדיקת התעודה ע\"י הדפדפן";
            dom.statusDesc.innerText = "בוב (הדפדפן) מקבל את התעודה. כדי לוודא שאף מתחזה לא זייף אותה, הוא משתמש במפתח ה*ציבורי* של ה-CA כדי לאמת את החתימה.";
            dom.bobActions.innerHTML = `<button onclick="pkiAction('bob_verify')" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-colors"><i class="fas fa-shield-alt mr-1"></i> אמת חתימת CA</button>`;
        }
        else if (state.step === 4) {
            dom.statusTitle.innerHTML = `<span class="text-emerald-400"><i class="fas fa-lock mr-2"></i> התקשרות מאובטחת!</span>`;
            dom.statusDesc.innerText = "מכיוון שהחתימה תקינה, בוב יודע בוודאות שהמפתח הציבורי שייך לאליס. עכשיו הם יכולים להתחיל להצפין מידע (למשל בעזרת RSA או TLS) ללא חשש מ-MITM.";
        }
    }

    init();
})();
