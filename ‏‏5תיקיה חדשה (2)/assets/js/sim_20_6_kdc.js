(function() {
    // ---------------------------------------------------------
    // KDC Key Distribution Simulation
    // ---------------------------------------------------------

    let container;
    let step = 0;
    const maxSteps = 8;
    
    let btnNext, btnReset, btnPlay;
    let autoPlayInterval = null;
    let isPlaying = false;
    
    let logArea;
    let displayArea;
    
    // Entities DOM
    let aliceEl, kdcEl, bobEl;
    let aliceKeys, kdcKeys, bobKeys;
    let packetLayer;
    
    function init() {
        container = document.getElementById('sim-container-kdc');
        if (!container) return;
        
        container.innerHTML = '';
        container.className = 'w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col font-sans text-slate-200';
        container.style.minHeight = '650px';
        
        buildUI();
        resetSim();
    }
    
    function buildUI() {
        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-10 shadow-md';
        
        const title = document.createElement('h3');
        title.className = 'text-xl font-bold text-pink-400 m-0 flex items-center gap-2';
        title.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"></path></svg> סימולטור KDC: העברת מפתח בסוד';
        header.appendChild(title);
        
        const controls = document.createElement('div');
        controls.className = 'flex gap-3';
        
        btnReset = document.createElement('button');
        btnReset.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-slate-700 hover:bg-slate-600';
        btnReset.innerText = 'איפוס';
        btnReset.onclick = resetSim;
        
        btnNext = document.createElement('button');
        btnNext.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-indigo-600 hover:bg-indigo-500';
        btnNext.innerText = 'צעד הבא';
        btnNext.onclick = nextStep;
        
        btnPlay = document.createElement('button');
        btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-500';
        btnPlay.innerText = 'נגן אוטומטי';
        btnPlay.onclick = togglePlay;
        
        controls.appendChild(btnReset);
        controls.appendChild(btnNext);
        controls.appendChild(btnPlay);
        header.appendChild(controls);
        container.appendChild(header);
        
        // Main Area
        const main = document.createElement('div');
        main.className = 'flex-1 flex flex-col p-6 gap-6 relative';
        
        // Network Display Area
        displayArea = document.createElement('div');
        displayArea.className = 'flex-1 relative min-h-[350px] bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-inner';
        
        packetLayer = document.createElement('div');
        packetLayer.className = 'absolute top-0 left-0 w-full h-full pointer-events-none z-20';
        displayArea.appendChild(packetLayer);
        
        // Setup entities
        aliceEl = createEntity('Alice', 'left-10 bottom-10', 'bg-purple-600', 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z');
        bobEl = createEntity('Bob', 'right-10 bottom-10', 'bg-blue-600', 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z');
        kdcEl = createEntity('KDC Server', 'left-1/2 -translate-x-1/2 top-10', 'bg-slate-700', 'M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01');
        
        displayArea.appendChild(aliceEl);
        displayArea.appendChild(bobEl);
        displayArea.appendChild(kdcEl);
        
        // Lines
        const svgLines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svgLines.setAttribute("class", "absolute top-0 left-0 w-full h-full pointer-events-none z-0");
        svgLines.innerHTML = `
            <path d="M 15% 75% L 50% 25%" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none" />
            <path d="M 85% 75% L 50% 25%" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none" />
            <path d="M 15% 75% L 85% 75%" stroke="#334155" stroke-width="2" stroke-dasharray="5 5" fill="none" />
        `;
        displayArea.appendChild(svgLines);
        
        main.appendChild(displayArea);
        
        // Log Area
        logArea = document.createElement('div');
        logArea.className = 'h-40 bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-sm overflow-y-auto custom-scrollbar shadow-inner flex flex-col gap-1';
        main.appendChild(logArea);
        
        container.appendChild(main);
        
        // Inject styles
        const style = document.createElement('style');
        style.textContent = `
            .kdc-packet { transition: all 1.5s cubic-bezier(0.4, 0, 0.2, 1); }
            .key-item { transition: all 0.3s ease; }
            .glow-border { animation: borderGlow 1.5s infinite alternate; }
            @keyframes borderGlow {
                from { border-color: #6366f1; box-shadow: 0 0 10px rgba(99,102,241,0.2); }
                to { border-color: #818cf8; box-shadow: 0 0 20px rgba(129,140,248,0.6); }
            }
        `;
        container.appendChild(style);
    }
    
    function createEntity(name, posClasses, colorClass, iconPath) {
        const el = document.createElement('div');
        el.className = `absolute ${posClasses} flex flex-col items-center gap-3 z-10 w-32`;
        
        const avatar = document.createElement('div');
        avatar.className = `w-16 h-16 rounded-full flex items-center justify-center ${colorClass} border-4 border-slate-800 shadow-[0_0_15px_rgba(0,0,0,0.5)] z-10 relative`;
        avatar.innerHTML = `<svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${iconPath}"></path></svg>`;
        el.appendChild(avatar);
        
        const title = document.createElement('div');
        title.className = 'font-bold text-white bg-slate-800 px-3 py-1 rounded shadow text-center w-full';
        title.innerText = name;
        el.appendChild(title);
        
        const keysContainer = document.createElement('div');
        keysContainer.className = 'flex flex-col gap-1 w-full';
        keysContainer.id = `keys-${name.split(' ')[0].toLowerCase()}`;
        el.appendChild(keysContainer);
        
        return el;
    }
    
    function addKeyToEntity(entityId, keyName, keyDesc, colorClass) {
        const container = document.getElementById(`keys-${entityId}`);
        if (!container) return;
        
        const k = document.createElement('div');
        k.id = `key-${entityId}-${keyName}`;
        k.className = `key-item text-xs font-bold px-2 py-1 rounded border flex items-center gap-1 ${colorClass}`;
        k.innerHTML = `<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg> ${keyDesc}`;
        container.appendChild(k);
    }
    
    function removeKeyFromEntity(entityId, keyName) {
        const k = document.getElementById(`key-${entityId}-${keyName}`);
        if (k) k.remove();
    }
    
    function log(msg, color='text-slate-300') {
        const line = document.createElement('div');
        line.className = color;
        line.innerHTML = `<span class="opacity-50">step ${step}:</span> ` + msg;
        logArea.appendChild(line);
        logArea.scrollTop = logArea.scrollHeight;
    }
    
    function togglePlay() {
        if (step >= maxSteps) return;
        
        isPlaying = !isPlaying;
        if (isPlaying) {
            btnPlay.innerText = 'השהה';
            btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-rose-600 hover:bg-rose-500';
            btnNext.disabled = true;
            btnNext.classList.add('opacity-50', 'cursor-not-allowed');
            
            autoPlayInterval = setInterval(() => {
                if (!isPlaying) return;
                nextStep();
            }, 2500); // 2.5s to allow animations to finish
            
            nextStep();
        } else {
            btnPlay.innerText = 'נגן אוטומטי';
            btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-500';
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
            btnNext.disabled = false;
            btnNext.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    }
    
    function resetSim() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
        isPlaying = false;
        btnPlay.innerText = 'נגן אוטומטי';
        btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-500';
        
        step = 0;
        logArea.innerHTML = '';
        packetLayer.innerHTML = '';
        
        // Reset keys
        const kA = document.getElementById('keys-alice'); if(kA) kA.innerHTML = '';
        const kB = document.getElementById('keys-bob'); if(kB) kB.innerHTML = '';
        const kKDC = document.getElementById('keys-kdc'); if(kKDC) kKDC.innerHTML = '';
        
        // Initial Keys Setup
        addKeyToEntity('alice', 'Ka', 'Ka (מאסטר אליס)', 'bg-purple-900/50 border-purple-500 text-purple-200');
        addKeyToEntity('bob', 'Kb', 'Kb (מאסטר בוב)', 'bg-blue-900/50 border-blue-500 text-blue-200');
        addKeyToEntity('kdc', 'Ka', 'Ka (מאסטר אליס)', 'bg-purple-900/50 border-purple-500 text-purple-200');
        addKeyToEntity('kdc', 'Kb', 'Kb (מאסטר בוב)', 'bg-blue-900/50 border-blue-500 text-blue-200');
        
        // Remove direct connection line if exists
        const oldDirect = document.getElementById('direct-connection');
        if (oldDirect) oldDirect.remove();
        
        aliceEl.classList.remove('glow-border');
        bobEl.classList.remove('glow-border');
        
        log('הסימולציה אופסה. לאליס ולבוב יש מפתחות מאסטר מול ה-KDC בלבד.', 'text-amber-400 font-bold');
        
        btnNext.disabled = false;
        btnNext.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    // Animation Helper
    function sendPacket(id, html, startEl, endEl, colorClass) {
        const pkt = document.createElement('div');
        pkt.id = `packet-${id}`;
        pkt.className = `absolute kdc-packet px-3 py-2 rounded-lg border-2 shadow-lg flex items-center justify-center font-bold text-xs z-30 ${colorClass}`;
        pkt.innerHTML = html;
        
        packetLayer.appendChild(pkt);
        
        // Calculate coords (rough center-to-center)
        const rectS = startEl.getBoundingClientRect();
        const rectE = endEl.getBoundingClientRect();
        const containerRect = displayArea.getBoundingClientRect();
        
        const startX = rectS.left - containerRect.left + (rectS.width / 2) - 40;
        const startY = rectS.top - containerRect.top + 20;
        
        const endX = rectE.left - containerRect.left + (rectE.width / 2) - 40;
        const endY = rectE.top - containerRect.top + 20;
        
        pkt.style.left = startX + 'px';
        pkt.style.top = startY + 'px';
        
        // Trigger animation next frame
        setTimeout(() => {
            pkt.style.left = endX + 'px';
            pkt.style.top = endY + 'px';
        }, 50);
        
        return new Promise(resolve => {
            setTimeout(() => {
                pkt.style.opacity = '0';
                setTimeout(() => pkt.remove(), 500);
                resolve();
            }, 1500); // Wait for transition
        });
    }
    
    async function nextStep() {
        if (step >= maxSteps) return;
        step++;
        
        const btnWasDisabled = btnNext.disabled;
        btnNext.disabled = true; // prevent double click during animation
        
        if (step === 1) {
            log('אליס מבינה שהיא צריכה לדבר עם בוב, אבל אין להם מפתח משותף.', 'text-slate-400');
            log('אליס שולחת בקשה ל-KDC: "אני רוצה מפתח שיחה עבור בוב".', 'text-indigo-300');
            await sendPacket('req-alice-kdc', 'בקשה: אליס -> בוב', aliceEl, kdcEl, 'bg-slate-700 border-indigo-400 text-indigo-100');
            
        } else if (step === 2) {
            log('ה-KDC מאמת את אליס. מגריל מפתח שיחה חדש Ks (Session Key).', 'text-emerald-400');
            addKeyToEntity('kdc', 'Ks', 'Ks (מפתח שיחה)', 'bg-emerald-900/80 border-emerald-400 text-emerald-200');
            // Mock waiting for next step
            await new Promise(r => setTimeout(r, 800));
            
        } else if (step === 3) {
            log('ה-KDC מצפין את Ks פעמיים:', 'text-slate-300');
            log('1. עבור אליס: Encrypt(Ka, Ks)', 'text-purple-300');
            log('2. עבור בוב: Encrypt(Kb, Ks)', 'text-blue-300');
            log('ה-KDC שולח את שתי החבילות לאליס.', 'text-indigo-300');
            
            sendPacket('p1', 'E(Ka, Ks)', kdcEl, aliceEl, 'bg-purple-900 border-purple-400 text-purple-100');
            await sendPacket('p2', 'E(Kb, Ks)', kdcEl, aliceEl, 'bg-blue-900 border-blue-400 text-blue-100');
            
        } else if (step === 4) {
            log('אליס מקבלת את החבילות.', 'text-slate-400');
            log('אליס מפענחת את E(Ka, Ks) בעזרת המאסטר שלה (Ka) ומשיגה את Ks!', 'text-emerald-400 font-bold');
            addKeyToEntity('alice', 'Ks', 'Ks (מפתח שיחה)', 'bg-emerald-900/80 border-emerald-400 text-emerald-200');
            await new Promise(r => setTimeout(r, 800));
            
        } else if (step === 5) {
            log('אליס לא יכולה לפענח את החבילה השנייה E(Kb, Ks) כי אין לה את Kb.', 'text-slate-400');
            log('אליס מעבירה את החבילה לבוב כמו שהיא.', 'text-indigo-300');
            await sendPacket('p3', 'E(Kb, Ks)', aliceEl, bobEl, 'bg-blue-900 border-blue-400 text-blue-100');
            
        } else if (step === 6) {
            log('בוב מקבל את החבילה, מפענח אותה עם המאסטר שלו (Kb), ומשיג את Ks!', 'text-emerald-400 font-bold');
            addKeyToEntity('bob', 'Ks', 'Ks (מפתח שיחה)', 'bg-emerald-900/80 border-emerald-400 text-emerald-200');
            await new Promise(r => setTimeout(r, 800));
            
        } else if (step === 7) {
            log('הצלחה! גם לאליס וגם לבוב יש עכשיו עותק של מפתח השיחה Ks.', 'text-emerald-400 font-bold');
            
            // Draw direct line
            const svgLines = displayArea.querySelector('svg');
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute('id', 'direct-connection');
            path.setAttribute('d', 'M 15% 75% L 85% 75%');
            path.setAttribute('stroke', '#10b981'); // emerald
            path.setAttribute('stroke-width', '4');
            path.setAttribute('class', 'glow-border flow-dash');
            svgLines.appendChild(path);
            
            aliceEl.querySelector('.w-16').classList.add('glow-border');
            bobEl.querySelector('.w-16').classList.add('glow-border');
            
            await new Promise(r => setTimeout(r, 800));
            
        } else if (step === 8) {
            log('אליס ובוב יכולים כעת לתקשר ישירות ובצורה מאובטחת. מפתח השיחה יושמד בסוף השיחה.', 'text-indigo-400 font-bold');
            await sendPacket('msg1', 'E(Ks, "Hello")', aliceEl, bobEl, 'bg-emerald-800 border-emerald-300 text-white rounded-full');
            await sendPacket('msg2', 'E(Ks, "Hi Alice")', bobEl, aliceEl, 'bg-emerald-800 border-emerald-300 text-white rounded-full');
            
            if (autoPlayInterval) {
                togglePlay();
            }
            btnNext.classList.add('opacity-50', 'cursor-not-allowed');
            return; // keep button disabled
        }
        
        if (!isPlaying && step < maxSteps) {
            btnNext.disabled = false;
        }
    }
    
    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
