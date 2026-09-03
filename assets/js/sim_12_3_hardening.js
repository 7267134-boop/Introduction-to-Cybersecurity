/**
 * Simulation 12.3: OS Hardening Simulator
 * A detailed dashboard for hardening a raw server, reducing attack surface,
 * and defending against automated attacks.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-3');
    if (!container) return;

    // --- State ---
    const state = {
        attackSurface: 100, // 0 to 100 (100 is bad)
        isAttacking: false,
        isCompromised: false,
        audioContext: null,
        tasks: [
            { id: 't1', title: 'שנה סיסמת ברירת מחדל (admin/admin)', done: false, impact: 20 },
            { id: 't2', title: 'הסר שירותים מיותרים (Telnet, FTP)', done: false, impact: 25 },
            { id: 't3', title: 'הפעל חומת אש (Firewall)', done: false, impact: 15 },
            { id: 't4', title: 'סגור פורטים פתוחים (21, 23, 445)', done: false, impact: 15 },
            { id: 't5', title: 'התקן עדכוני אבטחה (OS Patches)', done: false, impact: 15 },
            { id: 't6', title: 'הגדר בקרת גישה למנהלים בלבד', done: false, impact: 10 }
        ],
        services: [
            { port: 21, name: 'FTP', status: 'Running', risk: 'High' },
            { port: 22, name: 'SSH', status: 'Running', risk: 'Medium' },
            { port: 23, name: 'Telnet', status: 'Running', risk: 'Critical' },
            { port: 80, name: 'HTTP', status: 'Running', risk: 'Low' },
            { port: 445, name: 'SMB', status: 'Running', risk: 'High' }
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

        if (type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'boom') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(10, state.audioContext.currentTime + 1);
            gain.gain.setValueAtTime(0.5, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 1);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.gap = '20px';
    container.style.padding = '20px';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.color = '#e2e8f0';

    // Left Panel: Attack Surface & Attacker
    const leftPanel = document.createElement('div');
    leftPanel.style.flex = '1';
    leftPanel.style.display = 'flex';
    leftPanel.style.flexDirection = 'column';
    leftPanel.style.gap = '20px';
    
    const meterBox = document.createElement('div');
    meterBox.style.background = '#1e293b';
    meterBox.style.borderRadius = '15px';
    meterBox.style.padding = '20px';
    meterBox.style.border = '2px solid #334155';
    meterBox.style.textAlign = 'center';

    const meterTitle = document.createElement('h3');
    meterTitle.innerText = 'משטח תקיפה (Attack Surface)';
    meterTitle.style.marginBottom = '15px';
    meterTitle.style.color = '#cbd5e1';

    const donutWrap = document.createElement('div');
    donutWrap.style.width = '150px';
    donutWrap.style.height = '150px';
    donutWrap.style.borderRadius = '50%';
    donutWrap.style.margin = '0 auto';
    donutWrap.style.display = 'flex';
    donutWrap.style.alignItems = 'center';
    donutWrap.style.justifyContent = 'center';
    donutWrap.style.transition = 'all 0.5s ease';
    
    const donutInner = document.createElement('div');
    donutInner.style.width = '120px';
    donutInner.style.height = '120px';
    donutInner.style.borderRadius = '50%';
    donutInner.style.background = '#1e293b';
    donutInner.style.display = 'flex';
    donutInner.style.alignItems = 'center';
    donutInner.style.justifyContent = 'center';
    donutInner.style.fontSize = '30px';
    donutInner.style.fontWeight = 'bold';
    
    donutWrap.appendChild(donutInner);
    meterBox.appendChild(meterTitle);
    meterBox.appendChild(donutWrap);
    leftPanel.appendChild(meterBox);

    // Attacker Box
    const attackBox = document.createElement('div');
    attackBox.style.background = '#020617';
    attackBox.style.borderRadius = '15px';
    attackBox.style.padding = '20px';
    attackBox.style.border = '2px solid #ef4444';
    attackBox.style.flex = '1';
    attackBox.style.display = 'flex';
    attackBox.style.flexDirection = 'column';
    
    const atkTitle = document.createElement('h3');
    atkTitle.innerText = 'סימולטור תקיפה';
    atkTitle.style.color = '#ef4444';
    atkTitle.style.marginBottom = '15px';
    
    const atkBtn = document.createElement('button');
    atkBtn.innerText = 'הרץ תקיפה על השרת!';
    atkBtn.className = 'bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg mt-auto transition-transform hover:scale-105';
    
    const atkLog = document.createElement('div');
    atkLog.style.marginTop = '15px';
    atkLog.style.fontSize = '12px';
    atkLog.style.fontFamily = 'monospace';
    atkLog.style.color = '#f87171';
    atkLog.style.minHeight = '60px';

    attackBox.appendChild(atkTitle);
    attackBox.appendChild(atkLog);
    attackBox.appendChild(atkBtn);
    leftPanel.appendChild(attackBox);
    container.appendChild(leftPanel);

    // Right Panel: Hardening Checklist & Services
    const rightPanel = document.createElement('div');
    rightPanel.style.flex = '2';
    rightPanel.style.display = 'flex';
    rightPanel.style.flexDirection = 'column';
    rightPanel.style.gap = '20px';

    const checklistBox = document.createElement('div');
    checklistBox.style.background = '#1e293b';
    checklistBox.style.borderRadius = '15px';
    checklistBox.style.padding = '20px';
    checklistBox.style.border = '2px solid #334155';

    const clTitle = document.createElement('h3');
    clTitle.innerText = 'צ'קליסט הקשחת שרת (OS Hardening)';
    clTitle.style.marginBottom = '15px';
    clTitle.style.color = '#cbd5e1';
    clTitle.style.borderBottom = '1px solid #475569';
    clTitle.style.paddingBottom = '10px';
    checklistBox.appendChild(clTitle);

    const tasksWrap = document.createElement('div');
    tasksWrap.style.display = 'flex';
    tasksWrap.style.flexDirection = 'column';
    tasksWrap.style.gap = '10px';

    state.tasks.forEach(t => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.background = '#0f172a';
        row.style.padding = '10px 15px';
        row.style.borderRadius = '8px';
        row.style.cursor = 'pointer';
        row.style.transition = 'all 0.2s';
        
        row.onmouseenter = () => { if(!t.done) row.style.background = '#334155'; };
        row.onmouseleave = () => { if(!t.done) row.style.background = '#0f172a'; };

        const check = document.createElement('div');
        check.style.width = '24px';
        check.style.height = '24px';
        check.style.border = '2px solid #64748b';
        check.style.borderRadius = '50%';
        check.style.marginLeft = '15px';
        check.style.display = 'flex';
        check.style.alignItems = 'center';
        check.style.justifyContent = 'center';

        const label = document.createElement('span');
        label.innerText = t.title;
        label.style.flex = '1';

        row.onclick = () => {
            if (state.isCompromised) return;
            initAudio();
            if (!t.done) {
                t.done = true;
                state.attackSurface -= t.impact;
                row.style.background = '#064e3b'; // green bg
                check.style.borderColor = '#10b981';
                check.style.background = '#10b981';
                check.innerHTML = '<i class="fas fa-check text-black text-xs"></i>';
                label.style.color = '#a7f3d0';
                label.style.textDecoration = 'line-through';
                playSound('click');
                updateUI();
            }
        };

        row.appendChild(check);
        row.appendChild(label);
        tasksWrap.appendChild(row);
    });

    checklistBox.appendChild(tasksWrap);
    rightPanel.appendChild(checklistBox);

    // Services visual
    const srvBox = document.createElement('div');
    srvBox.style.background = '#1e293b';
    srvBox.style.borderRadius = '15px';
    srvBox.style.padding = '20px';
    srvBox.style.border = '2px solid #334155';
    
    const srvTitle = document.createElement('h3');
    srvTitle.innerText = 'שירותים רצים (Active Services)';
    srvTitle.style.marginBottom = '15px';
    srvTitle.style.fontSize = '14px';
    srvTitle.style.color = '#94a3b8';
    srvBox.appendChild(srvTitle);

    const srvGrid = document.createElement('div');
    srvGrid.style.display = 'grid';
    srvGrid.style.gridTemplateColumns = 'repeat(5, 1fr)';
    srvGrid.style.gap = '10px';
    
    const srvEls = {};
    state.services.forEach(s => {
        const b = document.createElement('div');
        b.style.background = '#0f172a';
        b.style.border = '1px solid #475569';
        b.style.borderRadius = '8px';
        b.style.padding = '10px';
        b.style.textAlign = 'center';
        b.style.fontSize = '12px';
        b.innerHTML = `<strong style="color:#38bdf8">${s.name}</strong><br>Port: ${s.port}`;
        srvGrid.appendChild(b);
        srvEls[s.name] = b;
    });
    
    srvBox.appendChild(srvGrid);
    rightPanel.appendChild(srvBox);
    container.appendChild(rightPanel);

    // --- Logic ---

    function getSurfaceColor(val) {
        if (val > 70) return '#ef4444'; // Red
        if (val > 30) return '#f59e0b'; // Yellow
        return '#10b981'; // Green
    }

    function updateUI() {
        const color = getSurfaceColor(state.attackSurface);
        donutWrap.style.background = `conic-gradient(${color} ${state.attackSurface}%, #0f172a 0)`;
        donutInner.innerText = state.attackSurface + '%';
        donutInner.style.color = color;

        // Update services visual based on tasks
        if (state.tasks[1].done) { // T2: close Telnet/FTP
            srvEls['Telnet'].style.opacity = '0.3';
            srvEls['FTP'].style.opacity = '0.3';
            srvEls['Telnet'].innerHTML = '<strong style="color:#64748b">Telnet</strong><br>DISABLED';
            srvEls['FTP'].innerHTML = '<strong style="color:#64748b">FTP</strong><br>DISABLED';
        }
        if (state.tasks[3].done) { // T4: close 445
            srvEls['SMB'].style.opacity = '0.3';
            srvEls['SMB'].innerHTML = '<strong style="color:#64748b">SMB</strong><br>DISABLED';
        }
    }

    atkBtn.onclick = () => {
        if (state.isAttacking || state.isCompromised) return;
        state.isAttacking = true;
        initAudio();
        atkBtn.innerText = 'תוקף...';
        atkBtn.classList.add('opacity-50', 'cursor-wait');
        
        atkLog.innerHTML = 'סורק פורטים פתוחים (Nmap)...<br>';
        
        setTimeout(() => {
            if (state.attackSurface > 70) {
                // Easy win for attacker
                atkLog.innerHTML += 'מצאתי ססמאת ברירת מחדל ופורט פתוח!<br>';
                setTimeout(() => {
                    atkLog.innerHTML += '<span style="color:#fff; background:#ef4444; padding:2px">>> שרת נפרץ בהצלחה (ROOTED) <<</span>';
                    state.isCompromised = true;
                    playSound('boom');
                    donutInner.innerText = '☠️';
                    donutInner.style.color = '#ef4444';
                    container.style.border = '2px solid #ef4444';
                    atkBtn.innerText = 'השרת נפל';
                }, 1000);
            } else if (state.attackSurface > 30) {
                // Struggle
                atkLog.innerHTML += 'מחפש חולשות בשירותים הרצים...<br>';
                setTimeout(() => {
                    atkLog.innerHTML += 'מצאתי פגיעות ב-SMB (Missing Patch)!<br>';
                    setTimeout(() => {
                        atkLog.innerHTML += '<span style="color:#fff; background:#ef4444; padding:2px">>> שרת נפרץ דרך חולשת מערכת <<</span>';
                        state.isCompromised = true;
                        playSound('boom');
                        donutInner.innerText = '☠️';
                        donutInner.style.color = '#ef4444';
                        container.style.border = '2px solid #ef4444';
                        atkBtn.innerText = 'השרת נפל';
                    }, 1000);
                }, 1000);
            } else {
                // Defended!
                atkLog.innerHTML += 'סריקה הושלמה. לא נמצאו חולשות גלויות.<br>';
                setTimeout(() => {
                    atkLog.innerHTML += 'מנסה מתקפת Brute-Force...<br>';
                    setTimeout(() => {
                        atkLog.innerHTML += '<span style="color:#10b981">>> מתקפה נכשלה. השרת מוקשח כראוי! <<</span>';
                        state.isAttacking = false;
                        atkBtn.innerText = 'הרץ תקיפה על השרת!';
                        atkBtn.classList.remove('opacity-50', 'cursor-wait');
                    }, 1000);
                }, 1000);
            }
        }, 1000);
    };

    updateUI();
});
