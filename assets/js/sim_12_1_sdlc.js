/**
 * Simulation 12.1: OS Layers & Privilege Escalation (The Attack Chain)
 * Highly detailed simulation featuring 3D-like layers, manual/auto modes, 
 * Web Audio API effects, and a complex state machine.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-1');
    if (!container) return;

    // --- State Management ---
    const state = {
        mode: 'idle', // idle, auto_attack, manual_attack, defending
        compromiseLevel: 0, // 0: None, 1: App, 2: Kernel, 3: Hardware
        isPatched: false,
        logs: [],
        audioContext: null
    };

    // --- Audio System (Web Audio API) ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.warn("Audio Context not supported");
            }
        }
    }

    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(40, state.audioContext.currentTime + 0.3);
            gain.gain.setValueAtTime(0.3, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'success') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'typing') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(800 + Math.random()*200, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.05, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.05);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.05);
        } else if (type === 'alarm') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(1200, state.audioContext.currentTime + 0.2);
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime + 0.4);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.6);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.6);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'row';
    container.style.fontFamily = 'monospace';
    container.style.color = '#fff';

    // Left Panel: Visualization
    const visPanel = document.createElement('div');
    visPanel.style.flex = '2';
    visPanel.style.position = 'relative';
    visPanel.style.padding = '20px';
    visPanel.style.display = 'flex';
    visPanel.style.flexDirection = 'column';
    visPanel.style.justifyContent = 'space-around';
    visPanel.style.alignItems = 'center';
    visPanel.style.background = 'radial-gradient(circle at center, #1e293b 0%, #0f172a 100%)';
    visPanel.style.borderRight = '2px solid #334155';
    
    // Right Panel: Controls & Terminal
    const ctrlPanel = document.createElement('div');
    ctrlPanel.style.flex = '1';
    ctrlPanel.style.display = 'flex';
    ctrlPanel.style.flexDirection = 'column';
    ctrlPanel.style.background = '#020617';
    ctrlPanel.style.padding = '20px';

    container.appendChild(visPanel);
    container.appendChild(ctrlPanel);

    // --- Visualization Layers ---
    const layers = [
        { id: 'layer-app', name: 'User Applications', color: '#3b82f6', desc: 'Ring 3 - דפדפנים, מסמכים', top: '10%' },
        { id: 'layer-kernel', name: 'OS Kernel', color: '#8b5cf6', desc: 'Ring 0 - הליבה, מנהלי התקנים', top: '45%' },
        { id: 'layer-hardware', name: 'Hardware', color: '#10b981', desc: 'מעבד, זיכרון, דיסק', top: '80%' }
    ];

    const layerElements = {};

    layers.forEach((l, index) => {
        const wrap = document.createElement('div');
        wrap.style.width = '80%';
        wrap.style.height = '80px';
        wrap.style.background = `linear-gradient(90deg, ${l.color}44, ${l.color}11)`;
        wrap.style.border = `2px solid ${l.color}`;
        wrap.style.borderRadius = '10px';
        wrap.style.display = 'flex';
        wrap.style.alignItems = 'center';
        wrap.style.justifyContent = 'space-between';
        wrap.style.padding = '0 20px';
        wrap.style.boxShadow = `0 0 15px ${l.color}44`;
        wrap.style.transition = 'all 0.5s ease';
        wrap.style.position = 'relative';
        wrap.id = l.id;

        const titleBox = document.createElement('div');
        const title = document.createElement('div');
        title.innerText = l.name;
        title.style.fontSize = '24px';
        title.style.fontWeight = 'bold';
        title.style.color = l.color;
        
        const desc = document.createElement('div');
        desc.innerText = l.desc;
        desc.style.fontSize = '12px';
        desc.style.color = '#94a3b8';
        
        titleBox.appendChild(title);
        titleBox.appendChild(desc);
        
        const statusBox = document.createElement('div');
        statusBox.id = `status-${l.id}`;
        statusBox.innerText = 'SECURE';
        statusBox.style.padding = '5px 10px';
        statusBox.style.borderRadius = '5px';
        statusBox.style.background = '#10b981';
        statusBox.style.color = '#000';
        statusBox.style.fontWeight = 'bold';
        
        wrap.appendChild(titleBox);
        wrap.appendChild(statusBox);
        
        // Attack vectors (dots)
        if (index < 2) {
            const connector = document.createElement('div');
            connector.style.position = 'absolute';
            connector.style.bottom = '-40px';
            connector.style.left = '50%';
            connector.style.width = '4px';
            connector.style.height = '40px';
            connector.style.background = '#334155';
            connector.id = `conn-${index}`;
            wrap.appendChild(connector);
        }

        visPanel.appendChild(wrap);
        layerElements[l.id] = { wrap, statusBox, originalColor: l.color };
    });

    // Hacker Icon (absolute)
    const hacker = document.createElement('div');
    hacker.innerHTML = '<i class="fas fa-user-secret"></i>';
    hacker.style.position = 'absolute';
    hacker.style.fontSize = '40px';
    hacker.style.color = '#ef4444';
    hacker.style.top = '10%';
    hacker.style.right = '5%';
    hacker.style.opacity = '0';
    hacker.style.transition = 'all 1s ease';
    visPanel.appendChild(hacker);

    // --- Controls Panel ---
    const ctrlTitle = document.createElement('h3');
    ctrlTitle.innerText = 'לוח בקרה - שרשרת תקיפה';
    ctrlTitle.style.borderBottom = '1px solid #334155';
    ctrlTitle.style.paddingBottom = '10px';
    ctrlTitle.style.marginBottom = '20px';
    ctrlTitle.style.color = '#fff';
    ctrlTitle.style.textAlign = 'right';
    ctrlPanel.appendChild(ctrlTitle);

    const btnGroup = document.createElement('div');
    btnGroup.style.display = 'flex';
    btnGroup.style.flexDirection = 'column';
    btnGroup.style.gap = '10px';
    btnGroup.style.marginBottom = '20px';

    const btnAuto = document.createElement('button');
    btnAuto.innerText = '▶ הפעל תקיפה אוטומטית (Demo)';
    btnAuto.className = 'bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded';
    
    const btnManual = document.createElement('button');
    btnManual.innerText = '🎯 תקיפה ידנית מודרכת';
    btnManual.className = 'bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded';
    
    const btnPatch = document.createElement('button');
    btnPatch.innerText = '🛡️ החל טלאי אבטחה (Patch)';
    btnPatch.className = 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded opacity-50 cursor-not-allowed';
    btnPatch.disabled = true;

    const btnReset = document.createElement('button');
    btnReset.innerText = '🔄 אפס סימולציה';
    btnReset.className = 'bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded';

    btnGroup.appendChild(btnAuto);
    btnGroup.appendChild(btnManual);
    btnGroup.appendChild(btnPatch);
    btnGroup.appendChild(btnReset);
    ctrlPanel.appendChild(btnGroup);

    // Terminal
    const termWrap = document.createElement('div');
    termWrap.style.flex = '1';
    termWrap.style.background = '#000';
    termWrap.style.border = '1px solid #334155';
    termWrap.style.borderRadius = '5px';
    termWrap.style.padding = '10px';
    termWrap.style.overflowY = 'auto';
    termWrap.style.display = 'flex';
    termWrap.style.flexDirection = 'column';
    termWrap.style.textAlign = 'left';
    termWrap.style.direction = 'ltr';

    const termContent = document.createElement('div');
    termWrap.appendChild(termContent);
    ctrlPanel.appendChild(termWrap);

    // --- Logic & Functions ---

    function printLog(msg, type = 'info') {
        const line = document.createElement('div');
        line.style.marginBottom = '4px';
        line.style.fontSize = '12px';
        
        const time = new Date().toLocaleTimeString('en-US', { hour12: false });
        let color = '#a1a1aa';
        let prefix = '[INFO]';
        
        if (type === 'error') { color = '#ef4444'; prefix = '[CRIT]'; }
        if (type === 'success') { color = '#10b981'; prefix = '[OK]'; }
        if (type === 'warn') { color = '#f59e0b'; prefix = '[WARN]'; }
        if (type === 'hacker') { color = '#ec4899'; prefix = '[ATK]'; }

        line.innerHTML = `<span style="color:#52525b">[${time}]</span> <span style="color:${color}">${prefix} ${msg}</span>`;
        termContent.appendChild(line);
        termWrap.scrollTop = termWrap.scrollHeight;
        playSound('typing');
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function setLayerState(layerId, status, isCompromised = false) {
        const el = layerElements[layerId];
        if (!el) return;

        if (isCompromised) {
            el.wrap.style.borderColor = '#ef4444';
            el.wrap.style.boxShadow = '0 0 20px #ef4444aa';
            el.wrap.style.background = 'linear-gradient(90deg, #ef444444, #ef444411)';
            el.statusBox.innerText = status;
            el.statusBox.style.background = '#ef4444';
            el.statusBox.style.color = '#fff';
            playSound('error');
        } else {
            el.wrap.style.borderColor = el.originalColor;
            el.wrap.style.boxShadow = `0 0 15px ${el.originalColor}44`;
            el.wrap.style.background = `linear-gradient(90deg, ${el.originalColor}44, ${el.originalColor}11)`;
            el.statusBox.innerText = status;
            el.statusBox.style.background = '#10b981';
            el.statusBox.style.color = '#000';
        }
    }

    function animateConnection(index, attack = false) {
        const conn = document.getElementById(`conn-${index}`);
        if (!conn) return;
        if (attack) {
            conn.style.background = '#ef4444';
            conn.style.boxShadow = '0 0 10px #ef4444';
        } else {
            conn.style.background = '#334155';
            conn.style.boxShadow = 'none';
        }
    }

    function resetSim() {
        state.mode = 'idle';
        state.compromiseLevel = 0;
        state.isPatched = false;
        termContent.innerHTML = '';
        
        setLayerState('layer-app', 'SECURE', false);
        setLayerState('layer-kernel', 'SECURE', false);
        setLayerState('layer-hardware', 'SECURE', false);
        
        animateConnection(0, false);
        animateConnection(1, false);
        
        hacker.style.opacity = '0';
        hacker.style.top = '10%';
        hacker.style.right = '5%';

        btnAuto.disabled = false;
        btnManual.disabled = false;
        btnPatch.disabled = true;
        btnPatch.classList.add('opacity-50', 'cursor-not-allowed');

        printLog('System initialized and secured.', 'success');
        printLog('Waiting for simulation trigger...', 'info');
    }

    async function runAutoAttack() {
        if (state.mode !== 'idle') return;
        state.mode = 'auto_attack';
        initAudio();
        btnAuto.disabled = true;
        btnManual.disabled = true;

        printLog('Intrusion attempt detected...', 'warn');
        hacker.style.opacity = '1';
        await delay(1000);

        // Step 1: Compromise App
        printLog('Exploiting Buffer Overflow in Web Server (Ring 3)', 'hacker');
        await delay(1500);
        setLayerState('layer-app', 'COMPROMISED', true);
        state.compromiseLevel = 1;
        printLog('Web Server compromised. Gained low-privilege shell.', 'error');
        await delay(1000);

        // Step 2: Privilege Escalation to Kernel
        printLog('Scanning for Local Privilege Escalation (LPE) vectors...', 'hacker');
        await delay(1500);
        animateConnection(0, true);
        hacker.style.top = '45%';
        playSound('alarm');
        printLog('Found vulnerable Device Driver. Exploiting...', 'hacker');
        await delay(1500);
        setLayerState('layer-kernel', 'ROOT / SYSTEM', true);
        state.compromiseLevel = 2;
        printLog('Kernel Compromised! Attacker has Ring 0 access.', 'error');
        await delay(1000);

        // Step 3: Hardware / Firmware access
        printLog('Dumping memory and accessing hardware registers...', 'hacker');
        await delay(1500);
        animateConnection(1, true);
        hacker.style.top = '80%';
        printLog('Installing malicious bootkit in UEFI firmware.', 'hacker');
        await delay(1000);
        setLayerState('layer-hardware', 'PWNED', true);
        state.compromiseLevel = 3;
        playSound('alarm');
        printLog('SYSTEM FULLY COMPROMISED. GAME OVER.', 'error');

        btnPatch.disabled = false;
        btnPatch.classList.remove('opacity-50', 'cursor-not-allowed');
        printLog('Hint: Click "Patch" to fix the vulnerabilities and reset.', 'info');
    }

    async function runManualAttack() {
        if (state.mode !== 'idle') return;
        state.mode = 'manual_attack';
        initAudio();
        btnAuto.disabled = true;
        btnManual.disabled = true;
        termContent.innerHTML = '';

        printLog('Manual Attack Mode Initiated.', 'info');
        printLog('Click on the "User Applications" layer to attempt an exploit.', 'warn');
        
        layerElements['layer-app'].wrap.style.cursor = 'pointer';
        layerElements['layer-app'].wrap.classList.add('hover:bg-slate-800');
        
        layerElements['layer-app'].wrap.onclick = async () => {
            if (state.compromiseLevel !== 0) return;
            layerElements['layer-app'].wrap.onclick = null;
            layerElements['layer-app'].wrap.style.cursor = 'default';
            
            hacker.style.opacity = '1';
            printLog('Executing XSS & CSRF against User App...', 'hacker');
            await delay(1000);
            setLayerState('layer-app', 'COMPROMISED', true);
            state.compromiseLevel = 1;
            printLog('App Layer bypassed. Now click the Kernel layer to escalate privileges.', 'warn');
            
            layerElements['layer-kernel'].wrap.style.cursor = 'pointer';
            layerElements['layer-kernel'].wrap.onclick = async () => {
                if (state.compromiseLevel !== 1) return;
                layerElements['layer-kernel'].wrap.onclick = null;
                layerElements['layer-kernel'].wrap.style.cursor = 'default';

                printLog('Injecting payload into Kernel memory space...', 'hacker');
                animateConnection(0, true);
                hacker.style.top = '45%';
                await delay(1000);
                setLayerState('layer-kernel', 'ROOT / SYSTEM', true);
                state.compromiseLevel = 2;
                printLog('Kernel layer compromised! Full system control achieved.', 'error');
                
                btnPatch.disabled = false;
                btnPatch.classList.remove('opacity-50', 'cursor-not-allowed');
            };
        };
    }

    btnPatch.onclick = async () => {
        if (state.compromiseLevel === 0) return;
        btnPatch.disabled = true;
        btnPatch.classList.add('opacity-50', 'cursor-not-allowed');
        
        printLog('Deploying Emergency Patches across all layers...', 'info');
        await delay(1000);
        
        // Fix Hardware
        if (state.compromiseLevel === 3) {
            printLog('Flashing secure UEFI firmware...', 'success');
            setLayerState('layer-hardware', 'SECURE', false);
            animateConnection(1, false);
            await delay(500);
        }
        
        // Fix Kernel
        if (state.compromiseLevel >= 2) {
            printLog('Updating Device Drivers and enforcing Driver Signature Enforcement...', 'success');
            setLayerState('layer-kernel', 'SECURE', false);
            animateConnection(0, false);
            await delay(500);
        }

        // Fix App
        printLog('Patching Web Server and sanitizing inputs...', 'success');
        setLayerState('layer-app', 'SECURE', false);
        hacker.style.opacity = '0';
        hacker.style.top = '10%';
        await delay(500);

        state.isPatched = true;
        state.compromiseLevel = 0;
        printLog('System is fully patched and secured against this attack vector.', 'success');
        playSound('success');

        await delay(2000);
        resetSim();
    };

    btnAuto.onclick = runAutoAttack;
    btnManual.onclick = runManualAttack;
    btnReset.onclick = resetSim;

    // Initialization
    resetSim();
});
