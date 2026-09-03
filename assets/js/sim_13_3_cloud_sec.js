/**
 * Simulation 13.3: Cloud Data Encryption & Key Management
 * Interactive simulation demonstrating Data in Transit, At Rest, and In Use,
 * along with the implications of different Key Management strategies.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-13-3');
    if (!container) return;

    // --- State ---
    const state = {
        transitEncrypted: false,
        storageEncrypted: false,
        keyLocation: 'server', // 'server', 'kms', 'client'
        dataMoving: false,
        hackerActive: false,
        audioContext: null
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
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'error') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, state.audioContext.currentTime + 0.2);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        } else if (type === 'success') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        }
    }

    // --- Layout Construction ---
    container.innerHTML = '';
    container.className = 'flex flex-col lg:flex-row w-full min-h-[600px] font-sans relative text-slate-700 bg-slate-100';

    // Left Panel: Visualization
    const visPanel = document.createElement('div');
    visPanel.style.flex = '1.5';
    visPanel.style.position = 'relative';
    visPanel.style.borderLeft = '2px solid #cbd5e1';
    visPanel.style.background = '#fff';
    visPanel.style.overflow = 'hidden';
    visPanel.style.display = 'flex';
    visPanel.style.flexDirection = 'column';
    visPanel.style.justifyContent = 'space-between';
    visPanel.style.padding = '20px';

    // Nodes for Visualization
    const netArea = document.createElement('div');
    netArea.style.position = 'relative';
    netArea.style.flex = '1';
    netArea.style.display = 'flex';
    netArea.style.alignItems = 'center';
    netArea.style.justifyContent = 'space-between';
    netArea.style.marginTop = '40px';

    function createNode(title, icon, bgColor) {
        const wrap = document.createElement('div');
        wrap.style.display = 'flex';
        wrap.style.flexDirection = 'column';
        wrap.style.alignItems = 'center';
        wrap.style.zIndex = '10';

        const box = document.createElement('div');
        box.style.width = '80px';
        box.style.height = '80px';
        box.style.background = bgColor;
        box.style.borderRadius = '16px';
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.fontSize = '32px';
        box.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
        box.style.position = 'relative';
        
        const label = document.createElement('div');
        label.innerText = title;
        label.style.fontWeight = 'bold';
        label.style.marginTop = '10px';
        label.style.textAlign = 'center';

        wrap.appendChild(box);
        wrap.appendChild(label);
        return { wrap, box, label };
    }

    const clientNode = createNode('הארגון (לקוח)', '🏢', '#e0f2fe');
    clientNode.box.innerHTML = '🏢';
    
    const internetNode = createNode('אינטרנט', '🌐', '#f8fafc');
    internetNode.box.innerHTML = '🌐';
    internetNode.box.style.border = '2px dashed #cbd5e1';

    const cloudNode = createNode('ספק הענן', '☁️', '#f0fdf4');
    cloudNode.box.innerHTML = '☁️';

    netArea.appendChild(clientNode.wrap);
    netArea.appendChild(internetNode.wrap);
    netArea.appendChild(cloudNode.wrap);

    // Connecting Lines
    const line1 = document.createElement('div');
    line1.style.position = 'absolute';
    line1.style.top = '40px';
    line1.style.left = '80px';
    line1.style.right = '50%';
    line1.style.height = '4px';
    line1.style.background = '#cbd5e1';
    line1.style.zIndex = '1';

    const line2 = document.createElement('div');
    line2.style.position = 'absolute';
    line2.style.top = '40px';
    line2.style.left = '50%';
    line2.style.right = '80px';
    line2.style.height = '4px';
    line2.style.background = '#cbd5e1';
    line2.style.zIndex = '1';

    netArea.appendChild(line1);
    netArea.appendChild(line2);

    // Key Indicators
    const clientKey = document.createElement('div');
    clientKey.innerHTML = '🔑';
    clientKey.style.position = 'absolute';
    clientKey.style.top = '-15px';
    clientKey.style.right = '-15px';
    clientKey.style.fontSize = '20px';
    clientKey.style.opacity = '0';
    clientKey.style.transition = 'opacity 0.3s';
    clientNode.box.appendChild(clientKey);

    const cloudKey = document.createElement('div');
    cloudKey.innerHTML = '🔑';
    cloudKey.style.position = 'absolute';
    cloudKey.style.top = '-15px';
    cloudKey.style.left = '-15px';
    cloudKey.style.fontSize = '20px';
    cloudKey.style.opacity = '1'; // Default: server-side
    cloudKey.style.transition = 'opacity 0.3s';
    cloudNode.box.appendChild(cloudKey);

    // Hacker
    const hacker = document.createElement('div');
    hacker.innerHTML = '🥷 תוקף';
    hacker.style.position = 'absolute';
    hacker.style.top = '100px';
    hacker.style.left = '50%';
    hacker.style.transform = 'translateX(-50%)';
    hacker.style.fontSize = '14px';
    hacker.style.fontWeight = 'bold';
    hacker.style.color = '#ef4444';
    hacker.style.opacity = '0';
    hacker.style.transition = 'all 0.3s';
    netArea.appendChild(hacker);

    // Animation Canvas
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '5';
    visPanel.appendChild(canvas);
    visPanel.appendChild(netArea);

    // Terminal
    const term = document.createElement('div');
    term.style.height = '200px';
    term.style.background = '#0f172a';
    term.style.color = '#38bdf8';
    term.style.padding = '15px';
    term.style.fontFamily = 'monospace';
    term.style.fontSize = '13px';
    term.style.borderRadius = '8px';
    term.style.overflowY = 'auto';
    term.style.lineHeight = '1.6';
    term.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.5)';
    visPanel.appendChild(term);

    function printTerm(msg, type = 'info') {
        const line = document.createElement('div');
        if (type === 'error') line.style.color = '#ef4444';
        else if (type === 'success') line.style.color = '#22c55e';
        else if (type === 'warning') line.style.color = '#fbbf24';
        
        line.innerText = `> ${msg}`;
        term.appendChild(line);
        term.scrollTop = term.scrollHeight;
    }

    // Right Panel: Controls
    const controls = document.createElement('div');
    controls.style.flex = '1';
    controls.style.padding = '20px';
    controls.style.display = 'flex';
    controls.style.flexDirection = 'column';
    controls.style.gap = '20px';
    controls.style.overflowY = 'auto';

    const cTitle = document.createElement('h3');
    cTitle.innerText = 'הגדרות אבטחת מידע';
    cTitle.style.margin = '0 0 10px 0';
    controls.appendChild(cTitle);

    function createToggle(label, defaultState, onChange) {
        const wrap = document.createElement('div');
        wrap.style.display = 'flex';
        wrap.style.justifyContent = 'space-between';
        wrap.style.alignItems = 'center';
        wrap.style.background = '#fff';
        wrap.style.padding = '12px';
        wrap.style.borderRadius = '8px';
        wrap.style.border = '1px solid #e2e8f0';

        const text = document.createElement('span');
        text.innerText = label;
        text.style.fontWeight = 'bold';

        const btn = document.createElement('button');
        btn.innerText = defaultState ? 'פעיל (ON)' : 'כבוי (OFF)';
        btn.style.padding = '6px 12px';
        btn.style.borderRadius = '20px';
        btn.style.border = 'none';
        btn.style.background = defaultState ? '#22c55e' : '#ef4444';
        btn.style.color = '#fff';
        btn.style.fontWeight = 'bold';
        btn.style.cursor = 'pointer';

        let isOn = defaultState;
        btn.onclick = () => {
            initAudio();
            playSound('click');
            isOn = !isOn;
            btn.innerText = isOn ? 'פעיל (ON)' : 'כבוי (OFF)';
            btn.style.background = isOn ? '#22c55e' : '#ef4444';
            onChange(isOn);
        };

        wrap.appendChild(text);
        wrap.appendChild(btn);
        return { wrap, toggle: () => btn.click() };
    }

    const tTransit = createToggle('הצפנה במעבר (TLS/VPN)', false, (val) => {
        state.transitEncrypted = val;
        line1.style.background = val ? '#22c55e' : '#cbd5e1';
        line2.style.background = val ? '#22c55e' : '#cbd5e1';
        printTerm(`הצפנה במעבר שונתה ל-${val ? 'פעילה' : 'כבויה'}.`);
    });
    controls.appendChild(tTransit.wrap);

    const tStorage = createToggle('הצפנה במנוחה (Storage)', false, (val) => {
        state.storageEncrypted = val;
        keyControls.style.opacity = val ? '1' : '0.4';
        keyControls.style.pointerEvents = val ? 'auto' : 'none';
        printTerm(`הצפנה במנוחה שונתה ל-${val ? 'פעילה' : 'כבויה'}.`);
        updateKeys();
    });
    controls.appendChild(tStorage.wrap);

    // Key Management Radio
    const keyControls = document.createElement('div');
    keyControls.style.background = '#fff';
    keyControls.style.padding = '12px';
    keyControls.style.borderRadius = '8px';
    keyControls.style.border = '1px solid #e2e8f0';
    keyControls.style.opacity = '0.4';
    keyControls.style.pointerEvents = 'none';
    
    const kTitle = document.createElement('div');
    kTitle.innerText = 'ניהול מפתחות הצפנה';
    kTitle.style.fontWeight = 'bold';
    kTitle.style.marginBottom = '10px';
    keyControls.appendChild(kTitle);

    const kRadios = [
        { label: 'ספק הענן מנהל מפתח (SSE)', val: 'server' },
        { label: 'ניהול מפתחות מתקדם ע"י ספק (KMS)', val: 'kms' },
        { label: 'הלקוח שומר מפתח (Client-Side)', val: 'client' }
    ];

    kRadios.forEach(r => {
        const row = document.createElement('div');
        row.style.marginBottom = '5px';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'kms';
        radio.value = r.val;
        radio.checked = state.keyLocation === r.val;
        
        radio.onchange = () => {
            initAudio();
            playSound('click');
            state.keyLocation = radio.value;
            printTerm(`ניהול מפתחות הוגדר ל: ${r.label}`);
            updateKeys();
        };

        const lbl = document.createElement('label');
        lbl.innerText = ' ' + r.label;
        lbl.style.cursor = 'pointer';
        lbl.onclick = () => radio.click();

        row.appendChild(radio);
        row.appendChild(lbl);
        keyControls.appendChild(row);
    });
    controls.appendChild(keyControls);

    function updateKeys() {
        if (!state.storageEncrypted) {
            clientKey.style.opacity = '0';
            cloudKey.style.opacity = '0';
            cloudNode.box.style.background = '#f0fdf4';
            return;
        }

        if (state.keyLocation === 'client') {
            clientKey.style.opacity = '1';
            cloudKey.style.opacity = '0';
            cloudNode.box.style.background = '#1e293b'; // Dark mode = encrypted and locked out
        } else {
            clientKey.style.opacity = '0';
            cloudKey.style.opacity = '1';
            cloudNode.box.style.background = '#bbf7d0'; // Encrypted but accessible
        }
    }

    // Actions
    const actTitle = document.createElement('h3');
    actTitle.innerText = 'פעולות';
    actTitle.style.margin = '20px 0 10px 0';
    controls.appendChild(actTitle);

    function createActionBtn(label, icon, onClick) {
        const btn = document.createElement('button');
        btn.innerHTML = `${icon} ${label}`;
        btn.style.padding = '12px';
        btn.style.background = '#3b82f6';
        btn.style.color = '#fff';
        btn.style.border = 'none';
        btn.style.borderRadius = '8px';
        btn.style.fontWeight = 'bold';
        btn.style.cursor = 'pointer';
        btn.style.transition = 'all 0.2s';
        btn.onmouseover = () => btn.style.background = '#2563eb';
        btn.onmouseout = () => btn.style.background = '#3b82f6';
        btn.onclick = () => {
            initAudio();
            onClick();
        };
        return btn;
    }

    const btnSend = createActionBtn('שלח נתונים לאחסון', '📤', () => {
        if (state.dataMoving) return;
        printTerm('יוזם העברת נתונים לענן...');
        animatePacket('upload', () => {
            if (!state.transitEncrypted) {
                hacker.style.opacity = '1';
                playSound('error');
                printTerm('האזנת סתר! האקר יירט את הנתונים בדרך כיוון שהצפנה במעבר כבויה!', 'error');
                setTimeout(() => hacker.style.opacity = '0', 3000);
            } else {
                printTerm('הנתונים הועברו בבטחה בערוץ המוצפן.', 'success');
            }

            if (!state.storageEncrypted) {
                printTerm('אזהרה: הנתונים אוחסנו בטקסט גלוי (Plaintext).', 'warning');
            } else {
                if (state.keyLocation === 'client') {
                    printTerm('הנתונים נשמרו מוצפנים. לספק הענן אין יכולת לקרוא אותם.', 'success');
                } else {
                    printTerm('הנתונים נשמרו מוצפנים, אך הספק יכול לפענח אותם בעת הצורך.', 'success');
                }
            }
        });
    });
    controls.appendChild(btnSend);

    const btnSearch = createActionBtn('בצע חיפוש בענן (Data in Use)', '🔍', () => {
        printTerm('מבקש משרת הענן לבצע חיפוש במסד הנתונים...');
        
        setTimeout(() => {
            if (!state.storageEncrypted) {
                playSound('success');
                printTerm('חיפוש הושלם בהצלחה (הנתונים גלויים לספק).', 'info');
            } else {
                if (state.keyLocation === 'client') {
                    playSound('error');
                    printTerm('שגיאה: שרת הענן אינו יכול לבצע חיפוש! הנתונים מוצפנים בצד הלקוח ולשרת אין מפתח לפענח אותם (Data in Use constraint).', 'error');
                } else {
                    playSound('success');
                    printTerm('חיפוש הושלם בהצלחה. הענן השתמש במפתח שברשותו (KMS/SSE) כדי לפענח את הנתונים בזיכרון ה-RAM (Data in Use) ולבצע את החיפוש.', 'warning');
                    printTerm('שימו לב: ברגע שהמידע בזיכרון ה-RAM הוא גלוי, הוא חשוף פוטנציאלית לתקיפות זיכרון.', 'warning');
                }
            }
        }, 1000);
    });
    controls.appendChild(btnSearch);


    container.appendChild(visPanel);
    container.appendChild(controls);

    // --- Animation System ---
    let ctx = null;
    let particles = [];
    let animationFrameId = null;

    function resizeCanvas() {
        canvas.width = visPanel.clientWidth;
        canvas.height = visPanel.clientHeight;
        ctx = canvas.getContext('2d');
    }
    window.addEventListener('resize', resizeCanvas);
    
    // Call initially with a small delay to ensure DOM is rendered
    setTimeout(resizeCanvas, 100);

    function animatePacket(direction, onComplete) {
        state.dataMoving = true;
        const startRect = (direction === 'upload') ? clientNode.box.getBoundingClientRect() : cloudNode.box.getBoundingClientRect();
        const endRect = (direction === 'upload') ? cloudNode.box.getBoundingClientRect() : clientNode.box.getBoundingClientRect();
        const visRect = visPanel.getBoundingClientRect();

        const startX = startRect.left - visRect.left + startRect.width / 2;
        const startY = startRect.top - visRect.top + startRect.height / 2;
        const endX = endRect.left - visRect.left + endRect.width / 2;
        const endY = endRect.top - visRect.top + endRect.height / 2;

        let progress = 0;
        
        // Determine packet color based on encryption
        let packetColor = '#ef4444'; // Red = Plaintext
        
        if (state.transitEncrypted) {
            packetColor = '#22c55e'; // Green = Encrypted
        }
        // If uploading and client side encryption is on, it's always green
        if (direction === 'upload' && state.storageEncrypted && state.keyLocation === 'client') {
            packetColor = '#8b5cf6'; // Purple = Client Encrypted
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            progress += 0.02; // Speed
            
            if (progress >= 1) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                state.dataMoving = false;
                if (onComplete) onComplete();
                return;
            }

            const x = startX + (endX - startX) * progress;
            const y = startY + (endY - startY) * progress;

            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fillStyle = packetColor;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Trail
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(x, y);
            ctx.strokeStyle = packetColor;
            ctx.globalAlpha = 0.3;
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.globalAlpha = 1.0;

            animationFrameId = requestAnimationFrame(draw);
        }

        draw();
    }

    printTerm('מערכת הניהול מוכנה. הגדירו את תצורת ההצפנה ונסו לשלוח נתונים.');
});
