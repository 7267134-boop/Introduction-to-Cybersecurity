/**
 * Simulation 12.8: VM Escape & SDN (Software Defined Networking)
 * Demonstrates a VM Escape attack on a Hypervisor and how 
 * SDN micro-segmentation contains the breach.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-8');
    if (!container) return;

    // --- State ---
    const state = {
        audioContext: null,
        sdnEnabled: false,
        attackStatus: 'idle', // idle, attacking, escaped, contained
        vms: [
            { id: 'vm1', name: 'Web Server (Public)', color: '#3b82f6', infected: false },
            { id: 'vm2', name: 'DB Server (Internal)', color: '#10b981', infected: false },
            { id: 'vm3', name: 'HR Server (Private)', color: '#8b5cf6', infected: false }
        ]
    };

    // --- Audio ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {}
        }
    }
    
    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'toggle') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'infect') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'escape') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(50, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(300, state.audioContext.currentTime + 1);
            gain.gain.setValueAtTime(0.4, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 1);
        } else if (type === 'block') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.background = '#0f172a';
    container.style.color = '#fff';
    container.style.padding = '20px';
    container.style.position = 'relative';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.style.marginBottom = '30px';

    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.gap = '15px';

    const sdnToggle = document.createElement('button');
    sdnToggle.innerHTML = '🛡️ הפעל SDN (Micro-segmentation)';
    sdnToggle.className = 'bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded transition-colors';

    const atkBtn = document.createElement('button');
    atkBtn.innerHTML = '☠️ תקוף את שרת ה-Web';
    atkBtn.className = 'bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded shadow-lg';

    const resetBtn = document.createElement('button');
    resetBtn.innerHTML = '🔄 אפס מערכת';
    resetBtn.className = 'bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded hidden';

    controls.appendChild(sdnToggle);
    controls.appendChild(atkBtn);
    controls.appendChild(resetBtn);
    
    header.appendChild(controls);

    const logBox = document.createElement('div');
    logBox.style.background = '#020617';
    logBox.style.padding = '10px 20px';
    logBox.style.borderRadius = '8px';
    logBox.style.border = '1px solid #334155';
    logBox.style.fontFamily = 'monospace';
    logBox.style.fontSize = '14px';
    logBox.style.color = '#94a3b8';
    logBox.innerText = 'מערכת מוכנה. ממתין לפקודה...';

    header.appendChild(logBox);
    container.appendChild(header);

    // Visual Area
    const visArea = document.createElement('div');
    visArea.style.flex = '1';
    visArea.style.display = 'flex';
    visArea.style.flexDirection = 'column';
    visArea.style.position = 'relative';
    visArea.style.border = '2px solid #1e293b';
    visArea.style.borderRadius = '15px';
    visArea.style.padding = '30px';
    visArea.style.background = '#020617';

    const hostTitle = document.createElement('div');
    hostTitle.innerHTML = '<i class="fas fa-server"></i> שרת ברזל פיזי (Host)';
    hostTitle.style.position = 'absolute';
    hostTitle.style.top = '-12px';
    hostTitle.style.left = '20px';
    hostTitle.style.background = '#0f172a';
    hostTitle.style.padding = '0 10px';
    hostTitle.style.color = '#cbd5e1';
    hostTitle.style.fontWeight = 'bold';
    visArea.appendChild(hostTitle);

    // VMs Layer
    const vmsLayer = document.createElement('div');
    vmsLayer.style.display = 'flex';
    vmsLayer.style.justifyContent = 'space-around';
    vmsLayer.style.alignItems = 'flex-end';
    vmsLayer.style.height = '180px';
    vmsLayer.style.zIndex = '10';
    vmsLayer.style.position = 'relative';

    const vmElements = {};
    const sdnShields = {};

    state.vms.forEach(vm => {
        const wrap = document.createElement('div');
        wrap.style.position = 'relative';

        const sdnBox = document.createElement('div');
        sdnBox.style.position = 'absolute';
        sdnBox.style.top = '-20px';
        sdnBox.style.left = '-20px';
        sdnBox.style.right = '-20px';
        sdnBox.style.bottom = '-20px';
        sdnBox.style.border = '3px dashed transparent';
        sdnBox.style.borderRadius = '15px';
        sdnBox.style.transition = 'all 0.5s ease';
        sdnBox.style.zIndex = '5';
        wrap.appendChild(sdnBox);
        sdnShields[vm.id] = sdnBox;

        const box = document.createElement('div');
        box.style.width = '120px';
        box.style.height = '120px';
        box.style.background = '#1e293b';
        box.style.border = `3px solid ${vm.color}`;
        box.style.borderRadius = '10px';
        box.style.display = 'flex';
        box.style.flexDirection = 'column';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.position = 'relative';
        box.style.zIndex = '10';
        box.style.transition = 'all 0.3s';
        
        box.innerHTML = `
            <i class="fas fa-desktop text-3xl mb-2" style="color:${vm.color}"></i>
            <span style="font-size:12px; font-weight:bold; text-align:center">${vm.name}</span>
        `;

        wrap.appendChild(box);
        vmsLayer.appendChild(wrap);
        vmElements[vm.id] = box;
    });

    visArea.appendChild(vmsLayer);

    // Hypervisor Layer
    const hypLayer = document.createElement('div');
    hypLayer.style.marginTop = '40px';
    hypLayer.style.height = '60px';
    hypLayer.style.background = 'linear-gradient(90deg, #1e293b, #334155, #1e293b)';
    hypLayer.style.borderRadius = '10px';
    hypLayer.style.display = 'flex';
    hypLayer.style.alignItems = 'center';
    hypLayer.style.justifyContent = 'center';
    hypLayer.style.fontSize = '20px';
    hypLayer.style.fontWeight = 'bold';
    hypLayer.style.color = '#94a3b8';
    hypLayer.style.border = '2px solid #475569';
    hypLayer.style.transition = 'all 0.5s ease';
    hypLayer.innerHTML = 'Hypervisor (Type 1)';

    visArea.appendChild(hypLayer);
    container.appendChild(visArea);

    // Visual connect lines
    const lineLayer = document.createElement('div');
    lineLayer.style.position = 'absolute';
    lineLayer.style.top = '210px';
    lineLayer.style.left = '0';
    lineLayer.style.width = '100%';
    lineLayer.style.height = '40px';
    lineLayer.style.display = 'flex';
    lineLayer.style.justifyContent = 'space-around';
    
    state.vms.forEach(vm => {
        const line = document.createElement('div');
        line.style.width = '4px';
        line.style.height = '40px';
        line.style.background = '#475569';
        line.id = `line-${vm.id}`;
        lineLayer.appendChild(line);
    });
    visArea.appendChild(lineLayer);

    // --- Logic ---
    function log(msg, type='info') {
        logBox.innerHTML = msg;
        if (type === 'error') logBox.style.color = '#ef4444';
        else if (type === 'success') logBox.style.color = '#10b981';
        else if (type === 'warn') logBox.style.color = '#f59e0b';
        else logBox.style.color = '#94a3b8';
    }

    sdnToggle.onclick = () => {
        if (state.attackStatus !== 'idle') return;
        initAudio();
        playSound('toggle');
        state.sdnEnabled = !state.sdnEnabled;
        
        if (state.sdnEnabled) {
            sdnToggle.className = 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded transition-colors shadow-lg';
            sdnToggle.innerHTML = '🛡️ SDN מופעל';
            log('SDN הופעל. המכונות הוירטואליות בודדו ל-VLANs שונים לחלוטין.', 'success');
            
            Object.values(sdnShields).forEach(shield => {
                shield.style.borderColor = '#10b981';
                shield.style.background = 'rgba(16, 185, 129, 0.1)';
            });
        } else {
            sdnToggle.className = 'bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded transition-colors';
            sdnToggle.innerHTML = '🛡️ הפעל SDN (Micro-segmentation)';
            log('SDN כבוי. המכונות חולקות את אותה רשת פנימית.', 'warn');
            
            Object.values(sdnShields).forEach(shield => {
                shield.style.borderColor = 'transparent';
                shield.style.background = 'transparent';
            });
        }
    };

    atkBtn.onclick = async () => {
        if (state.attackStatus !== 'idle') return;
        initAudio();
        state.attackStatus = 'attacking';
        atkBtn.disabled = true;
        sdnToggle.disabled = true;
        atkBtn.classList.add('opacity-50');
        sdnToggle.classList.add('opacity-50');

        log('תוקף את שרת ה-Web מבחוץ...', 'warn');
        playSound('infect');
        
        vmElements['vm1'].style.background = '#7f1d1d';
        vmElements['vm1'].style.borderColor = '#ef4444';
        
        await new Promise(r => setTimeout(r, 1500));
        
        if (state.sdnEnabled) {
            log('ניסיון בריחה מה-VM נחסם על ידי ה-SDN (Micro-segmentation)!', 'success');
            playSound('block');
            
            // Visual block
            sdnShields['vm1'].style.borderColor = '#ef4444';
            sdnShields['vm1'].style.boxShadow = '0 0 20px #ef4444';
            
            await new Promise(r => setTimeout(r, 1000));
            log('המתקפה נבלמה. שאר המכונות וההיפר-ויזור בטוחים.', 'success');
            
        } else {
            log('מבצע מתקפת VM Escape לתוך ה-Hypervisor...', 'error');
            playSound('escape');
            
            // Line down to Hypervisor
            document.getElementById('line-vm1').style.background = '#ef4444';
            
            await new Promise(r => setTimeout(r, 1500));
            
            hypLayer.style.background = '#7f1d1d';
            hypLayer.style.borderColor = '#ef4444';
            hypLayer.style.color = '#fca5a5';
            log('Hypervisor נפרץ! התוקף התפשט לשאר המכונות.', 'error');
            playSound('infect');
            
            // Lines up to other VMs
            document.getElementById('line-vm2').style.background = '#ef4444';
            document.getElementById('line-vm3').style.background = '#ef4444';
            
            await new Promise(r => setTimeout(r, 500));
            
            vmElements['vm2'].style.background = '#7f1d1d';
            vmElements['vm2'].style.borderColor = '#ef4444';
            vmElements['vm3'].style.background = '#7f1d1d';
            vmElements['vm3'].style.borderColor = '#ef4444';
            
            await new Promise(r => setTimeout(r, 1000));
            log('קריסה טוטאלית. שרת הברזל כולו בשליטת התוקף.', 'error');
        }

        resetBtn.classList.remove('hidden');
    };

    resetBtn.onclick = () => {
        state.attackStatus = 'idle';
        state.sdnEnabled = false;
        
        sdnToggle.className = 'bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded transition-colors';
        sdnToggle.innerHTML = '🛡️ הפעל SDN (Micro-segmentation)';
        sdnToggle.disabled = false;
        sdnToggle.classList.remove('opacity-50');

        atkBtn.disabled = false;
        atkBtn.classList.remove('opacity-50');
        resetBtn.classList.add('hidden');

        log('מערכת אופסה. ממתין לפקודה...');

        Object.values(sdnShields).forEach(shield => {
            shield.style.borderColor = 'transparent';
            shield.style.background = 'transparent';
            shield.style.boxShadow = 'none';
        });

        state.vms.forEach(vm => {
            vmElements[vm.id].style.background = '#1e293b';
            vmElements[vm.id].style.borderColor = vm.color;
            document.getElementById(`line-${vm.id}`).style.background = '#475569';
        });

        hypLayer.style.background = 'linear-gradient(90deg, #1e293b, #334155, #1e293b)';
        hypLayer.style.borderColor = '#475569';
        hypLayer.style.color = '#94a3b8';
    };
});
