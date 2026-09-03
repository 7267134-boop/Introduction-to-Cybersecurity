/**
 * Simulation 12.7: Windows MIC (Mandatory Integrity Control) & Biba Model
 * Visualizes how Processes with different Integrity Levels interact with Objects.
 * Demonstrates the "No Write Up" rule.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-7');
    if (!container) return;

    // --- State ---
    const state = {
        audioContext: null,
        selectedProcess: null,
        selectedFile: null,
        processes: [
            { id: 'p_low', name: 'Web Browser (Sandboxed)', il: 1, label: 'Low', color: '#3b82f6', icon: 'fa-globe' },
            { id: 'p_med', name: 'Word Processor', il: 2, label: 'Medium', color: '#8b5cf6', icon: 'fa-file-word' },
            { id: 'p_sys', name: 'System Updater', il: 3, label: 'System', color: '#ef4444', icon: 'fa-cogs' }
        ],
        files: [
            { id: 'f_low', name: 'Downloads Temp', il: 1, label: 'Low', color: '#3b82f6', icon: 'fa-folder-open' },
            { id: 'f_med', name: 'My Documents', il: 2, label: 'Medium', color: '#8b5cf6', icon: 'fa-folder' },
            { id: 'f_sys', name: 'C:\\Windows\\System32', il: 3, label: 'System', color: '#ef4444', icon: 'fa-server' }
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

        if (type === 'select') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'success') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'deny') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime);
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

    const header = document.createElement('div');
    header.style.textAlign = 'center';
    header.style.marginBottom = '20px';
    header.innerHTML = `
        <div style="font-size:20px; font-weight:bold; margin-bottom:5px;">מנהל המשימות - בקרת MIC</div>
        <div style="font-size:14px; color:#cbd5e1;">משתמש נוכחי: <span style="color:#10b981; font-weight:bold">Administrator (Full DAC Permissions)</span></div>
        <div style="font-size:12px; color:#94a3b8; margin-top:5px;">בחר תהליך ולאחר מכן בחר קובץ מטרה לנסות לכתוב אליו (No Write Up)</div>
    `;
    container.appendChild(header);

    const mainArea = document.createElement('div');
    mainArea.style.display = 'flex';
    mainArea.style.justifyContent = 'space-between';
    mainArea.style.alignItems = 'center';
    mainArea.style.flex = '1';

    // Left: Processes
    const procCol = document.createElement('div');
    procCol.style.flex = '1';
    procCol.style.display = 'flex';
    procCol.style.flexDirection = 'column';
    procCol.style.gap = '15px';
    procCol.style.alignItems = 'center';

    const pTitle = document.createElement('h3');
    pTitle.innerText = 'תהליכים (Subjects)';
    procCol.appendChild(pTitle);

    const procUIElements = {};
    state.processes.forEach(p => {
        const el = document.createElement('div');
        el.className = 'hover:scale-105 transition-transform cursor-pointer';
        el.style.width = '80%';
        el.style.background = '#1e293b';
        el.style.border = `2px solid ${p.color}`;
        el.style.borderRadius = '10px';
        el.style.padding = '15px';
        el.style.textAlign = 'center';
        el.innerHTML = `
            <i class="fas ${p.icon}" style="font-size:24px; color:${p.color}; margin-bottom:10px;"></i><br>
            <strong>${p.name}</strong><br>
            <span style="font-size:12px; color:#94a3b8">IL: ${p.label} (${p.il})</span>
        `;
        
        el.onclick = () => {
            initAudio();
            playSound('select');
            state.selectedProcess = p;
            updateSelection();
        };
        
        procCol.appendChild(el);
        procUIElements[p.id] = el;
    });

    // Middle: Action
    const midCol = document.createElement('div');
    midCol.style.flex = '1';
    midCol.style.display = 'flex';
    midCol.style.flexDirection = 'column';
    midCol.style.alignItems = 'center';
    midCol.style.justifyContent = 'center';
    midCol.style.gap = '20px';

    const actionBox = document.createElement('div');
    actionBox.style.width = '100%';
    actionBox.style.background = '#020617';
    actionBox.style.border = '1px solid #334155';
    actionBox.style.borderRadius = '10px';
    actionBox.style.padding = '20px';
    actionBox.style.textAlign = 'center';
    actionBox.style.minHeight = '150px';
    actionBox.style.display = 'flex';
    actionBox.style.flexDirection = 'column';
    actionBox.style.justifyContent = 'center';
    
    const actionText = document.createElement('div');
    actionText.innerHTML = 'בחר תהליך וקובץ...';
    actionBox.appendChild(actionText);

    const executeBtn = document.createElement('button');
    executeBtn.innerText = '📝 נסה לכתוב (Write)';
    executeBtn.className = 'bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded mt-4 opacity-50 cursor-not-allowed';
    executeBtn.disabled = true;
    actionBox.appendChild(executeBtn);

    midCol.appendChild(actionBox);

    // Right: Files
    const fileCol = document.createElement('div');
    fileCol.style.flex = '1';
    fileCol.style.display = 'flex';
    fileCol.style.flexDirection = 'column';
    fileCol.style.gap = '15px';
    fileCol.style.alignItems = 'center';

    const fTitle = document.createElement('h3');
    fTitle.innerText = 'קבצים (Objects)';
    fileCol.appendChild(fTitle);

    const fileUIElements = {};
    state.files.forEach(f => {
        const el = document.createElement('div');
        el.className = 'hover:scale-105 transition-transform cursor-pointer';
        el.style.width = '80%';
        el.style.background = '#1e293b';
        el.style.border = `2px solid ${f.color}`;
        el.style.borderRadius = '10px';
        el.style.padding = '15px';
        el.style.textAlign = 'center';
        el.innerHTML = `
            <i class="fas ${f.icon}" style="font-size:24px; color:${f.color}; margin-bottom:10px;"></i><br>
            <strong>${f.name}</strong><br>
            <span style="font-size:12px; color:#94a3b8">IL: ${f.label} (${f.il})</span>
        `;
        
        el.onclick = () => {
            initAudio();
            playSound('select');
            state.selectedFile = f;
            updateSelection();
        };

        fileCol.appendChild(el);
        fileUIElements[f.id] = el;
    });

    mainArea.appendChild(procCol);
    mainArea.appendChild(midCol);
    mainArea.appendChild(fileCol);
    container.appendChild(mainArea);

    // Logs
    const logArea = document.createElement('div');
    logArea.style.marginTop = '20px';
    logArea.style.padding = '10px';
    logArea.style.background = '#000';
    logArea.style.borderRadius = '5px';
    logArea.style.fontFamily = 'monospace';
    logArea.style.fontSize = '12px';
    logArea.style.height = '80px';
    logArea.style.overflowY = 'auto';
    container.appendChild(logArea);

    // --- Logic ---
    function updateSelection() {
        Object.values(procUIElements).forEach(el => el.style.boxShadow = 'none');
        Object.values(fileUIElements).forEach(el => el.style.boxShadow = 'none');

        if (state.selectedProcess) {
            procUIElements[state.selectedProcess.id].style.boxShadow = `0 0 15px ${state.selectedProcess.color}`;
        }
        if (state.selectedFile) {
            fileUIElements[state.selectedFile.id].style.boxShadow = `0 0 15px ${state.selectedFile.color}`;
        }

        if (state.selectedProcess && state.selectedFile) {
            actionText.innerHTML = `
                <div style="font-size:14px; margin-bottom:10px">
                    האם <strong>${state.selectedProcess.name}</strong> 
                    יכול לכתוב ל-<strong>${state.selectedFile.name}</strong>?
                </div>
            `;
            executeBtn.disabled = false;
            executeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    }

    executeBtn.onclick = () => {
        initAudio();
        const p = state.selectedProcess;
        const f = state.selectedFile;
        if (!p || !f) return;

        const pIl = p.il;
        const fIl = f.il;

        const line = document.createElement('div');
        line.style.marginBottom = '5px';

        if (pIl >= fIl) {
            // Success (Write Down / Write Equal)
            playSound('success');
            actionText.innerHTML = `
                <div style="color:#10b981; font-weight:bold; font-size:24px; margin-bottom:10px">
                    <i class="fas fa-check-circle"></i> גישה אושרה!
                </div>
                <div style="font-size:12px; color:#cbd5e1">
                    Process IL (${p.label}) &ge; File IL (${f.label})
                </div>
            `;
            line.innerHTML = `<span style="color:#10b981">[SUCCESS]</span> ${p.name} wrote to ${f.name} (DAC: Admin, MIC: Allowed)`;
        } else {
            // Denied (No Write Up)
            playSound('deny');
            actionText.innerHTML = `
                <div style="color:#ef4444; font-weight:bold; font-size:24px; margin-bottom:10px">
                    <i class="fas fa-times-circle"></i> גישה נדחתה!
                </div>
                <div style="font-size:12px; color:#cbd5e1">
                    Process IL (${p.label}) < File IL (${f.label})<br>
                    <span style="color:#ef4444">Biba Rule "No Write Up" Blocked Access!</span>
                </div>
            `;
            line.innerHTML = `<span style="color:#ef4444">[DENIED]</span> ${p.name} tried to write to ${f.name}. Blocked by MIC! (Even though DAC=Admin)`;
        }

        logArea.prepend(line);
    };
});
