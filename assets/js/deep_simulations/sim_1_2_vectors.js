(function() {
    const container = document.getElementById('deep-sim-vectors-container');
    if (!container) return;

    // --- State and Configuration ---
    const ASSETS = [
        { id: 'a1', name: 'שרת אינטרנט', icon: 'fa-server', color: 'blue', desc: 'מארח את אתר החברה, חשוף לאינטרנט.' },
        { id: 'a2', name: 'עובד הנהלת חשבונות', icon: 'fa-user-tie', color: 'emerald', desc: 'בעל גישה למערכות פיננסיות רגישות.' },
        { id: 'a3', name: 'מסד נתונים', icon: 'fa-database', color: 'purple', desc: 'שומר את פרטי כרטיסי האשראי של הלקוחות.' }
    ];

    const VULNERABILITIES = [
        { id: 'v1', targetAsset: 'a1', name: 'מערכת הפעלה לא מעודכנת (Unpatched)', icon: 'fa-bug', color: 'rose', patched: false },
        { id: 'v2', targetAsset: 'a1', name: 'פורט RDP פתוח לאינטרנט', icon: 'fa-door-open', color: 'rose', patched: false },
        { id: 'v3', targetAsset: 'a2', name: 'חוסר מודעות לאבטחה (Gullibility)', icon: 'fa-brain', color: 'rose', patched: false },
        { id: 'v4', targetAsset: 'a3', name: 'סיסמת מנהל ברירת מחדל (admin:admin)', icon: 'fa-key', color: 'rose', patched: false },
        { id: 'v5', targetAsset: 'a3', name: 'היעדר הצפנת נתונים במנוחה', icon: 'fa-unlock', color: 'rose', patched: false }
    ];

    const THREATS = [
        { id: 't1', name: 'קבוצת האקרים (APT)', icon: 'fa-user-secret', color: 'slate', desc: 'תוקפים מתוחכמים המחפשים גישה לרשת.' },
        { id: 't2', name: 'תוכנת כופר אוטומטית (Ransomware Bot)', icon: 'fa-robot', color: 'slate', desc: 'סורקת את הרשת בחיפוש אחר פורטים פתוחים.' },
        { id: 't3', name: 'קמפיין פישינג המוני (Phishing)', icon: 'fa-envelope-open-text', color: 'slate', desc: 'שליחת אלפי מיילים מזויפים בניסיון לגנוב הרשאות.' }
    ];

    const VECTORS = [
        { id: 'vec1', threat: 't1', vuln: 'v1', name: 'ניצול חולשת Remote Code Execution (RCE)', type: 'Exploit' },
        { id: 'vec2', threat: 't2', vuln: 'v2', name: 'כניסה ישירה לשרת (Brute Force ל-RDP)', type: 'Access' },
        { id: 'vec3', threat: 't3', vuln: 'v3', name: 'הנדסה חברתית - גניבת סיסמה במייל פישינג', type: 'Social Engineering' },
        { id: 'vec4', threat: 't1', vuln: 'v4', name: 'התחברות ישירה למסד הנתונים', type: 'Authentication Bypass' },
        { id: 'vec5', threat: 't1', vuln: 'v5', name: 'גניבת הקבצים ישירות מהדיסק (Exfiltration)', type: 'Data Theft' }
    ];

    let state = {
        selectedAsset: null,
        selectedThreat: null,
        selectedVuln: null,
        selectedVector: null,
        vulnerabilities: JSON.parse(JSON.stringify(VULNERABILITIES)),
        animationRunning: false,
        logs: [],
        step: 1
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
        log("מערכת ניתוח וקטורי תקיפה מוכנה. בחר נכס כדי להתחיל.", 'sys');
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800 font-sans p-6 overflow-hidden relative">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .card-hover:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5); border-color: rgba(255,255,255,0.3); cursor: pointer; }
                    .card-active { border-color: #60a5fa !important; box-shadow: 0 0 15px rgba(96, 165, 250, 0.5) !important; background: rgba(30, 64, 175, 0.3) !important; }
                    .card-active-threat { border-color: #f43f5e !important; box-shadow: 0 0 15px rgba(244, 63, 94, 0.5) !important; background: rgba(159, 18, 57, 0.3) !important; }
                    .card-active-vuln { border-color: #fbbf24 !important; box-shadow: 0 0 15px rgba(251, 191, 36, 0.5) !important; background: rgba(180, 83, 9, 0.3) !important; }
                    
                    /* Line Animations */
                    .connection-line {
                        position: absolute;
                        z-index: 10;
                        border-top: 3px dashed #64748b;
                        transform-origin: 0 0;
                        opacity: 0.3;
                        transition: opacity 0.3s;
                    }
                    .connection-line.active {
                        opacity: 1;
                        border-top-color: #f43f5e;
                        animation: dash-flow 1s linear infinite;
                    }
                    .connection-line.blocked {
                        opacity: 1;
                        border-top-color: #10b981;
                        border-top-style: solid;
                    }
                    @keyframes dash-flow {
                        to { background-position: -20px 0; }
                    }
                    .attack-particle {
                        position: absolute;
                        width: 12px; height: 12px;
                        background: #f43f5e;
                        border-radius: 50%;
                        box-shadow: 0 0 10px #f43f5e;
                        z-index: 20;
                        top: -5px; /* center on 3px line */
                        offset-path: var(--path);
                        animation: move-particle 2s linear forwards;
                    }
                    @keyframes move-particle {
                        0% { offset-distance: 0%; }
                        100% { offset-distance: 100%; }
                    }
                </style>

                <div class="flex justify-between items-center mb-2.5 border-b border-slate-200 pb-2">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-project-diagram text-purple-500"></i> שרשרת התקיפה: בניית וקטורים
                    </h3>
                    <div class="flex gap-2">
                        <button id="vec-btn-reset" class="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg text-xs transition-colors">
                            <i class="fas fa-redo mr-1"></i> אפס מעבדה
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-4 gap-3 h-[340px] relative" id="vec-workspace">
                    
                    <!-- SVG Overlay for Lines -->
                    <svg class="absolute inset-0 w-full h-full pointer-events-none z-10" id="vec-svg"></svg>

                    <!-- Threats -->
                    <div class="glass-panel rounded-xl p-2.5 flex flex-col z-20">
                        <h4 class="font-bold text-slate-600 mb-1.5 border-b border-slate-200 pb-1 flex items-center gap-1.5 text-xs">
                            <span class="bg-slate-100 text-slate-500 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span>
                            איומים (Threats)
                        </h4>
                        <p class="text-[9px] text-slate-500 mb-2">בחר את הגורם התוקף הפוטנציאלי.</p>
                        <div class="space-y-2 flex-1 overflow-y-auto" id="vec-threats-container"></div>
                    </div>

                    <!-- Attack Vector (The Action) -->
                    <div class="glass-panel rounded-xl p-2.5 flex flex-col z-20 bg-slate-900/80">
                        <h4 class="font-bold text-slate-600 mb-1.5 border-b border-slate-200 pb-1 flex items-center gap-1.5 text-xs">
                            <span class="bg-slate-100 text-slate-500 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                            וקטור תקיפה (Vector)
                        </h4>
                        <p class="text-[9px] text-slate-500 mb-2">כיצד האיום מגיע לחולשה? (בחר איום וחולשה).</p>
                        <div class="flex-1 flex flex-col items-center justify-center" id="vec-vector-container">
                            <div class="text-slate-600 italic text-xs text-center">המתן לבחירת איום וחולשה תואמים...</div>
                        </div>
                    </div>

                    <!-- Vulnerabilities -->
                    <div class="glass-panel rounded-xl p-2.5 flex flex-col z-20">
                        <h4 class="font-bold text-slate-600 mb-1.5 border-b border-slate-200 pb-1 flex items-center gap-1.5 text-xs">
                            <span class="bg-slate-100 text-slate-500 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">3</span>
                            חולשות (Vulnerabilities)
                        </h4>
                        <p class="text-[9px] text-slate-500 mb-2">נקודות התורפה של הנכס הנבחר.</p>
                        <div class="space-y-2 flex-1 overflow-y-auto" id="vec-vulns-container">
                            <div class="text-slate-600 italic text-xs text-center mt-6">אנא בחר נכס קודם...</div>
                        </div>
                    </div>

                    <!-- Assets -->
                    <div class="glass-panel rounded-xl p-2.5 flex flex-col z-20 bg-emerald-950/20 border-emerald-500/30">
                        <h4 class="font-bold text-emerald-300 mb-1.5 border-b border-emerald-900/50 pb-1 flex items-center gap-1.5 text-xs">
                            <span class="bg-emerald-900/50 text-emerald-300 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">4</span>
                            נכסים (Assets)
                        </h4>
                        <p class="text-[9px] text-emerald-200/60 mb-2">הדבר שעליו אנו מגינים. התחל מכאן.</p>
                        <div class="space-y-2 flex-1 overflow-y-auto" id="vec-assets-container"></div>
                    </div>

                </div>

                <!-- Console / Status Bar -->
                <div class="mt-2.5 bg-black rounded-xl border border-slate-700 p-2.5 font-mono text-xs h-20 flex flex-col">
                    <div class="text-slate-500 mb-1 border-b border-slate-800 pb-0.5 text-[10px]">מערכת דיווח (Security Operations Center)</div>
                    <div id="vec-console" class="flex-1 overflow-y-auto text-left direction-ltr space-y-0.5 text-[11px]"></div>
                </div>

            </div>
        `;
    }

    function cacheDOM() {
        dom.assets = document.getElementById('vec-assets-container');
        dom.vulns = document.getElementById('vec-vulns-container');
        dom.threats = document.getElementById('vec-threats-container');
        dom.vector = document.getElementById('vec-vector-container');
        dom.svg = document.getElementById('vec-svg');
        dom.console = document.getElementById('vec-console');
        dom.btnReset = document.getElementById('vec-btn-reset');
    }

    function bindEvents() {
        dom.btnReset.addEventListener('click', () => {
            state.selectedAsset = null;
            state.selectedThreat = null;
            state.selectedVuln = null;
            state.selectedVector = null;
            state.vulnerabilities = JSON.parse(JSON.stringify(VULNERABILITIES));
            dom.svg.innerHTML = '';
            updateUI();
            log("המערכת אופסה.", 'sys');
        });
    }

    function updateUI() {
        renderAssets();
        renderThreats();
        renderVulns();
        renderVector();
        drawLines();
    }

    function renderAssets() {
        dom.assets.innerHTML = '';
        ASSETS.forEach(asset => {
            const isActive = state.selectedAsset === asset.id;
            const el = document.createElement('div');
            el.className = `p-3 rounded-xl border transition-all ${isActive ? 'card-active' : 'bg-slate-100 border-slate-700 card-hover'}`;
            el.id = `ui-asset-${asset.id}`;
            el.innerHTML = `
                <div class="flex items-center gap-3 mb-2">
                    <div class="w-10 h-10 rounded-full bg-${asset.color}-500/20 text-${asset.color}-400 flex items-center justify-center text-lg">
                        <i class="fas ${asset.icon}"></i>
                    </div>
                    <div class="font-bold text-sm ${isActive ? 'text-white' : 'text-slate-600'}">${asset.name}</div>
                </div>
                <div class="text-[10px] text-slate-500">${asset.desc}</div>
            `;
            el.addEventListener('click', () => {
                if (state.animationRunning) return;
                state.selectedAsset = asset.id;
                state.selectedVuln = null;
                state.selectedVector = null;
                log(`Asset Selected: ${asset.name}`);
                updateUI();
            });
            dom.assets.appendChild(el);
        });
    }

    function renderThreats() {
        dom.threats.innerHTML = '';
        THREATS.forEach(threat => {
            const isActive = state.selectedThreat === threat.id;
            const el = document.createElement('div');
            el.className = `p-3 rounded-xl border transition-all ${isActive ? 'card-active-threat' : 'bg-slate-100 border-slate-700 card-hover'}`;
            el.id = `ui-threat-${threat.id}`;
            el.innerHTML = `
                <div class="flex items-center gap-3 mb-2">
                    <div class="w-10 h-10 rounded-full bg-slate-900 text-rose-500 border border-rose-900/50 flex items-center justify-center text-lg">
                        <i class="fas ${threat.icon}"></i>
                    </div>
                    <div class="font-bold text-sm ${isActive ? 'text-white' : 'text-slate-600'}">${threat.name}</div>
                </div>
                <div class="text-[10px] text-slate-500">${threat.desc}</div>
            `;
            el.addEventListener('click', () => {
                if (state.animationRunning) return;
                state.selectedThreat = threat.id;
                state.selectedVector = null;
                log(`Threat Selected: ${threat.name}`);
                updateUI();
            });
            dom.threats.appendChild(el);
        });
    }

    function renderVulns() {
        if (!state.selectedAsset) {
            dom.vulns.innerHTML = '<div class="text-slate-600 italic text-sm text-center mt-10">אנא בחר נכס (שלב 4) קודם...</div>';
            return;
        }

        const assetVulns = state.vulnerabilities.filter(v => v.targetAsset === state.selectedAsset);
        dom.vulns.innerHTML = '';
        
        if (assetVulns.length === 0) {
            dom.vulns.innerHTML = '<div class="text-emerald-500 italic text-sm text-center mt-10"><i class="fas fa-shield-alt text-3xl mb-2 block"></i>הנכס מאובטח לחלוטין!</div>';
            return;
        }

        assetVulns.forEach(vuln => {
            const isActive = state.selectedVuln === vuln.id;
            const el = document.createElement('div');
            
            if (vuln.patched) {
                el.className = `p-3 rounded-xl border border-emerald-500/30 bg-emerald-900/10 opacity-70 relative`;
                el.id = `ui-vuln-${vuln.id}`;
                el.innerHTML = `
                    <div class="absolute top-2 right-2 text-emerald-500 text-xs font-bold"><i class="fas fa-check-circle"></i> תוקן</div>
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded bg-emerald-900/50 text-emerald-500 flex items-center justify-center">
                            <i class="fas fa-shield-alt"></i>
                        </div>
                        <div class="font-bold text-xs text-slate-600 line-through">${vuln.name}</div>
                    </div>
                `;
            } else {
                el.className = `p-3 rounded-xl border transition-all ${isActive ? 'card-active-vuln' : 'bg-slate-100 border-slate-700 card-hover'}`;
                el.id = `ui-vuln-${vuln.id}`;
                el.innerHTML = `
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded bg-amber-900/30 text-amber-500 flex items-center justify-center">
                            <i class="fas ${vuln.icon}"></i>
                        </div>
                        <div class="font-bold text-xs ${isActive ? 'text-white' : 'text-slate-600'}">${vuln.name}</div>
                    </div>
                    <button class="mt-2 w-full py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 rounded border border-emerald-500/30 text-[10px] transition-colors" onclick="event.stopPropagation(); patchVuln('${vuln.id}')">
                        <i class="fas fa-wrench mr-1"></i> תקן חולשה
                    </button>
                `;
                el.addEventListener('click', () => {
                    if (state.animationRunning) return;
                    state.selectedVuln = vuln.id;
                    state.selectedVector = null;
                    log(`Vulnerability Selected: ${vuln.name}`);
                    updateUI();
                });
            }
            dom.vulns.appendChild(el);
        });
    }

    // Assigning to window so inline onclick works
    window.patchVuln = function(id) {
        if (state.animationRunning) return;
        const v = state.vulnerabilities.find(x => x.id === id);
        if (v) {
            v.patched = true;
            if (state.selectedVuln === id) state.selectedVuln = null;
            log(`ACTION: Vulnerability [${v.name}] has been patched!`, 'success');
            updateUI();
        }
    }

    function renderVector() {
        if (!state.selectedThreat || !state.selectedVuln) {
            dom.vector.innerHTML = '<div class="text-slate-600 italic text-sm text-center">המתן לבחירת איום (1) וחולשה (3) תואמים...</div>';
            return;
        }

        const validVector = VECTORS.find(v => v.threat === state.selectedThreat && v.vuln === state.selectedVuln);
        
        if (!validVector) {
            dom.vector.innerHTML = `
                <div class="text-center p-4">
                    <i class="fas fa-times-circle text-slate-500 text-3xl mb-2"></i>
                    <div class="text-sm text-slate-500">האיום הזה אינו מנצל את החולשה הזו.</div>
                    <div class="text-[10px] text-slate-500 mt-2">(למשל, תוכנת כופר אוטומטית לא מבצעת הנדסה חברתית).</div>
                </div>
            `;
            return;
        }

        state.selectedVector = validVector.id;
        
        dom.vector.innerHTML = `
            <div class="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                <div class="w-16 h-16 bg-rose-900/30 text-rose-500 rounded-full flex items-center justify-center text-3xl mb-4 border border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
                    <i class="fas fa-bolt"></i>
                </div>
                <div class="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">${validVector.type}</div>
                <h5 class="font-bold text-slate-900 text-lg mb-4">${validVector.name}</h5>
                <button id="vec-btn-attack" class="px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg transition-colors w-full shadow-lg">
                    הדגם מתקפה <i class="fas fa-play ml-2"></i>
                </button>
            </div>
        `;

        document.getElementById('vec-btn-attack').addEventListener('click', runAttackAnimation);
    }

    function runAttackAnimation() {
        if (state.animationRunning || !state.selectedVector) return;
        state.animationRunning = true;
        
        const vector = VECTORS.find(v => v.id === state.selectedVector);
        log(`WARNING: Executing Attack Vector - ${vector.name}...`, 'warn');
        
        // Add active classes for lines
        setTimeout(() => {
            log(`>>> Threat [${THREATS.find(t=>t.id===vector.threat).name}] initiated sequence.`);
            document.getElementById('line-t-vec').classList.add('active');
        }, 500);

        setTimeout(() => {
            log(`>>> Exploiting Vulnerability [${VULNERABILITIES.find(v=>v.id===vector.vuln).name}]...`);
            document.getElementById('line-vec-v').classList.add('active');
        }, 1500);

        setTimeout(() => {
            const asset = ASSETS.find(a=>a.id===state.selectedAsset);
            log(`CRITICAL: Asset [${asset.name}] has been compromised!`, 'error');
            document.getElementById('line-v-a').classList.add('active');
            
            // Shake the asset box
            const assetBox = document.getElementById(`ui-asset-${asset.id}`);
            assetBox.style.animation = 'shake 0.5s';
            assetBox.style.backgroundColor = 'rgba(220, 38, 38, 0.2)';
            assetBox.style.borderColor = '#ef4444';
        }, 2500);

        setTimeout(() => {
            state.animationRunning = false;
            // Clean up visual state
            document.getElementById('line-t-vec').classList.remove('active');
            document.getElementById('line-vec-v').classList.remove('active');
            document.getElementById('line-v-a').classList.remove('active');
            const assetBox = document.getElementById(`ui-asset-${state.selectedAsset}`);
            if(assetBox) {
                assetBox.style.animation = '';
                assetBox.style.backgroundColor = '';
                assetBox.style.borderColor = '';
            }
            log(`SYSTEM: Attack demonstration concluded.`, 'sys');
        }, 4500);
        
        // Define shake animation if not exists
        if (!document.getElementById('vec-shake-style')) {
            const style = document.createElement('style');
            style.id = 'vec-shake-style';
            style.innerHTML = `@keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(5px); } 50% { transform: translateX(-5px); } 75% { transform: translateX(5px); } 100% { transform: translateX(0); } }`;
            document.head.appendChild(style);
        }
    }

    function drawLines() {
        dom.svg.innerHTML = '';
        if (!state.selectedAsset || !state.selectedThreat || !state.selectedVuln || !state.selectedVector) return;

        const threatEl = document.getElementById(`ui-threat-${state.selectedThreat}`);
        const vecEl = document.getElementById(`vec-vector-container`);
        const vulnEl = document.getElementById(`ui-vuln-${state.selectedVuln}`);
        const assetEl = document.getElementById(`ui-asset-${state.selectedAsset}`);

        if (!threatEl || !vecEl || !vulnEl || !assetEl) return;

        drawLine(threatEl, vecEl, 'line-t-vec');
        drawLine(vecEl, vulnEl, 'line-vec-v');
        drawLine(vulnEl, assetEl, 'line-v-a');
    }

    function drawLine(el1, el2, id) {
        const containerRect = document.getElementById('vec-workspace').getBoundingClientRect();
        const r1 = el1.getBoundingClientRect();
        const r2 = el2.getBoundingClientRect();

        // Calculate center points relative to container
        const p1 = {
            x: r1.left + r1.width / 2 - containerRect.left,
            y: r1.top + r1.height / 2 - containerRect.top
        };
        const p2 = {
            x: r2.left + r2.width / 2 - containerRect.left,
            y: r2.top + r2.height / 2 - containerRect.top
        };

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        // Simple cubic bezier curve
        const d = `M ${p1.x},${p1.y} C ${p1.x + 50},${p1.y} ${p2.x - 50},${p2.y} ${p2.x},${p2.y}`;
        
        path.setAttribute('d', d);
        path.setAttribute('id', id);
        path.setAttribute('stroke', '#475569'); // slate-600
        path.setAttribute('stroke-width', '3');
        path.setAttribute('stroke-dasharray', '10, 10');
        path.setAttribute('fill', 'none');
        path.setAttribute('class', 'transition-all duration-300');
        
        dom.svg.appendChild(path);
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
    }

    // Handle window resize for lines
    window.addEventListener('resize', () => {
        if (state.selectedVector) drawLines();
    });

    init();
})();
