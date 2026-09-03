/**
 * Simulation 13.5: IoT Security - MiniSec & Battery Drain
 * Demonstrates the trade-off between security and power consumption in constrained devices,
 * highlighting the efficiency of the OCB mode.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-13-5');
    if (!container) return;

    // --- State ---
    const state = {
        battery: 100.0,
        mode: 'plaintext', // 'plaintext', 'twopass', 'ocb'
        packetsSent: 0,
        hackerHasPacket: false,
        lastPacketEncrypted: false,
        lastPacketMac: false,
        counter: 1,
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
        } else if (type === 'send') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(1200, state.audioContext.currentTime + 0.2);
            gain.gain.setValueAtTime(0.05, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        } else if (type === 'hack') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime + 0.1);
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime + 0.2);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'block') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(100, state.audioContext.currentTime + 0.2);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        }
    }

    // --- Layout Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.background = '#f8fafc';
    container.style.color = '#334155';
    container.style.position = 'relative';
    container.style.height = '600px';

    const topSection = document.createElement('div');
    topSection.style.display = 'flex';
    topSection.style.flex = '1';
    topSection.style.borderBottom = '2px solid #e2e8f0';

    // Left Panel: Sensor Device
    const devPanel = document.createElement('div');
    devPanel.style.flex = '1';
    devPanel.style.padding = '20px';
    devPanel.style.display = 'flex';
    devPanel.style.flexDirection = 'column';
    devPanel.style.alignItems = 'center';
    devPanel.style.justifyContent = 'center';
    devPanel.style.background = '#fff';
    devPanel.style.borderRight = '1px solid #e2e8f0';

    const devTitle = document.createElement('h3');
    devTitle.innerText = 'חיישן קצה (Constrained Device)';
    devTitle.style.margin = '0 0 20px 0';
    devPanel.appendChild(devTitle);

    // Battery Visual
    const battWrap = document.createElement('div');
    battWrap.style.width = '100px';
    battWrap.style.height = '200px';
    battWrap.style.border = '4px solid #475569';
    battWrap.style.borderRadius = '10px';
    battWrap.style.position = 'relative';
    battWrap.style.padding = '4px';
    battWrap.style.display = 'flex';
    battWrap.style.flexDirection = 'column';
    battWrap.style.justifyContent = 'flex-end';
    battWrap.style.background = '#f1f5f9';

    const battNub = document.createElement('div');
    battNub.style.width = '40px';
    battNub.style.height = '10px';
    battNub.style.background = '#475569';
    battNub.style.position = 'absolute';
    battNub.style.top = '-14px';
    battNub.style.left = '26px';
    battNub.style.borderRadius = '4px 4px 0 0';
    battWrap.appendChild(battNub);

    const battFill = document.createElement('div');
    battFill.style.width = '100%';
    battFill.style.height = '100%'; // starts full
    battFill.style.background = '#22c55e';
    battFill.style.transition = 'height 0.3s, background 0.3s';
    battFill.style.borderRadius = '4px';
    battWrap.appendChild(battFill);

    const battText = document.createElement('div');
    battText.innerText = '100%';
    battText.style.position = 'absolute';
    battText.style.top = '50%';
    battText.style.left = '50%';
    battText.style.transform = 'translate(-50%, -50%)';
    battText.style.fontWeight = 'bold';
    battText.style.color = '#fff';
    battText.style.textShadow = '1px 1px 2px rgba(0,0,0,0.8)';
    battText.style.fontSize = '24px';
    battWrap.appendChild(battText);

    devPanel.appendChild(battWrap);

    // Center Panel: Network animation
    const netPanel = document.createElement('div');
    netPanel.style.flex = '1.5';
    netPanel.style.position = 'relative';
    netPanel.style.background = '#f1f5f9';
    netPanel.style.overflow = 'hidden';
    
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    netPanel.appendChild(canvas);

    // Right Panel: Target & Hacker
    const tgtPanel = document.createElement('div');
    tgtPanel.style.flex = '1';
    tgtPanel.style.display = 'flex';
    tgtPanel.style.flexDirection = 'column';
    tgtPanel.style.background = '#fff';
    tgtPanel.style.borderLeft = '1px solid #e2e8f0';

    const srvBox = document.createElement('div');
    srvBox.style.flex = '1';
    srvBox.style.padding = '20px';
    srvBox.style.display = 'flex';
    srvBox.style.flexDirection = 'column';
    srvBox.style.alignItems = 'center';
    srvBox.style.justifyContent = 'center';
    srvBox.style.borderBottom = '2px dashed #e2e8f0';
    
    srvBox.innerHTML = '<h3 style="margin:0 0 10px 0;">שרת מרכזי</h3><div style="font-size:40px;">🖥️</div>';
    
    const srvLog = document.createElement('div');
    srvLog.style.background = '#0f172a';
    srvLog.style.color = '#38bdf8';
    srvLog.style.fontFamily = 'monospace';
    srvLog.style.fontSize = '12px';
    srvLog.style.padding = '10px';
    srvLog.style.width = '100%';
    srvLog.style.height = '80px';
    srvLog.style.overflowY = 'auto';
    srvLog.style.marginTop = '10px';
    srvLog.style.borderRadius = '4px';
    srvBox.appendChild(srvLog);

    const hackBox = document.createElement('div');
    hackBox.style.flex = '1';
    hackBox.style.padding = '20px';
    hackBox.style.display = 'flex';
    hackBox.style.flexDirection = 'column';
    hackBox.style.alignItems = 'center';
    hackBox.style.justifyContent = 'center';
    hackBox.style.background = '#fef2f2';

    hackBox.innerHTML = '<h3 style="margin:0 0 10px 0; color:#dc2626;">האקר (Man in the Middle)</h3><div style="font-size:40px;">🥷</div>';
    
    const btnReplay = document.createElement('button');
    btnReplay.innerText = 'שדר מחדש פקט גנוב (Replay Attack)';
    btnReplay.style.padding = '8px 12px';
    btnReplay.style.background = '#dc2626';
    btnReplay.style.color = '#fff';
    btnReplay.style.border = 'none';
    btnReplay.style.borderRadius = '6px';
    btnReplay.style.fontWeight = 'bold';
    btnReplay.style.cursor = 'pointer';
    btnReplay.style.marginTop = '10px';
    btnReplay.style.opacity = '0.5';
    btnReplay.style.pointerEvents = 'none';
    
    btnReplay.onclick = () => {
        initAudio();
        playSound('hack');
        logSrv('האקר מתערב ברשת... מנסה לשדר פקט ישן!', 'error');
        fireReplayAnimation();
    };
    hackBox.appendChild(btnReplay);

    tgtPanel.appendChild(srvBox);
    tgtPanel.appendChild(hackBox);

    topSection.appendChild(devPanel);
    topSection.appendChild(netPanel);
    topSection.appendChild(tgtPanel);


    // Bottom Section: Controls
    const botSection = document.createElement('div');
    botSection.style.padding = '20px';
    botSection.style.display = 'flex';
    botSection.style.flexDirection = 'column';
    botSection.style.gap = '15px';
    botSection.style.background = '#fff';

    const bTitle = document.createElement('h3');
    bTitle.innerText = 'הגדרות קריפטוגרפיה למכשיר המוגבל';
    bTitle.style.margin = '0';
    botSection.appendChild(bTitle);

    const radioGroup = document.createElement('div');
    radioGroup.style.display = 'flex';
    radioGroup.style.gap = '20px';
    
    const modes = [
        { id: 'plaintext', name: 'ללא הצפנה (Plaintext)', drain: 1, desc: 'העברת נתונים גלויה. חסכוני מאוד, ללא הגנה.' },
        { id: 'twopass', name: 'הצפנה כפולה (Two-Pass)', drain: 5, desc: 'הצפנה (סודיות) + חתימה (MAC). מעבר כפול על המידע. מאובטח אך צורך סוללה רבה.' },
        { id: 'ocb', name: 'MiniSec OCB (One-Pass)', drain: 2, desc: 'מצב הפעלה מתקדם. מצפין וחותם במעבר יחיד. אבטחה מלאה בחצי מהעלות.' }
    ];

    modes.forEach(m => {
        const wrap = document.createElement('label');
        wrap.style.display = 'flex';
        wrap.style.flexDirection = 'column';
        wrap.style.padding = '10px';
        wrap.style.border = '2px solid #e2e8f0';
        wrap.style.borderRadius = '8px';
        wrap.style.cursor = 'pointer';
        wrap.style.flex = '1';
        
        const topRow = document.createElement('div');
        topRow.style.display = 'flex';
        topRow.style.alignItems = 'center';
        topRow.style.gap = '10px';
        topRow.style.fontWeight = 'bold';
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'enc_mode';
        radio.value = m.id;
        if (m.id === state.mode) {
            radio.checked = true;
            wrap.style.borderColor = '#3b82f6';
            wrap.style.background = '#eff6ff';
        }
        
        radio.onchange = () => {
            initAudio();
            playSound('click');
            state.mode = m.id;
            // Update styles
            document.querySelectorAll('label[data-mode]').forEach(lbl => {
                lbl.style.borderColor = '#e2e8f0';
                lbl.style.background = 'transparent';
            });
            wrap.style.borderColor = '#3b82f6';
            wrap.style.background = '#eff6ff';
        };

        const title = document.createElement('span');
        title.innerText = m.name;

        topRow.appendChild(radio);
        topRow.appendChild(title);

        const desc = document.createElement('div');
        desc.innerText = m.desc;
        desc.style.fontSize = '12px';
        desc.style.color = '#64748b';
        desc.style.marginTop = '5px';
        desc.style.paddingLeft = '24px';

        const cost = document.createElement('div');
        cost.innerText = `עלות שליחה: ${m.drain}% סוללה`;
        cost.style.fontSize = '12px';
        cost.style.fontWeight = 'bold';
        cost.style.color = '#ef4444';
        cost.style.marginTop = '5px';
        cost.style.paddingLeft = '24px';

        wrap.setAttribute('data-mode', m.id);
        wrap.appendChild(topRow);
        wrap.appendChild(desc);
        wrap.appendChild(cost);
        radioGroup.appendChild(wrap);
    });

    botSection.appendChild(radioGroup);

    const btnSend = document.createElement('button');
    btnSend.innerText = '📡 צור טמפרטורה ושדר מידע';
    btnSend.style.padding = '15px';
    btnSend.style.background = '#3b82f6';
    btnSend.style.color = '#fff';
    btnSend.style.border = 'none';
    btnSend.style.borderRadius = '8px';
    btnSend.style.fontWeight = 'bold';
    btnSend.style.fontSize = '16px';
    btnSend.style.cursor = 'pointer';
    btnSend.style.boxShadow = '0 4px 6px rgba(59, 130, 246, 0.3)';
    
    btnSend.onclick = () => {
        initAudio();
        
        if (state.battery <= 0) {
            playSound('error');
            logSrv('החיישן כבה. הסוללה התרוקנה.', 'error');
            return;
        }

        playSound('send');
        
        const m = modes.find(x => x.id === state.mode);
        state.battery = Math.max(0, state.battery - m.drain);
        updateBattery();

        // Packet setup
        const isEncrypted = (state.mode === 'twopass' || state.mode === 'ocb');
        const hasMac = (state.mode === 'twopass' || state.mode === 'ocb');
        
        // Let hacker "sniff" the packet
        state.hackerHasPacket = true;
        state.lastPacketEncrypted = isEncrypted;
        state.lastPacketMac = hasMac;
        btnReplay.style.opacity = '1';
        btnReplay.style.pointerEvents = 'auto';

        fireSendAnimation(isEncrypted, hasMac, state.counter);
        state.counter++;
    };

    botSection.appendChild(btnSend);

    const btnReset = document.createElement('button');
    btnReset.innerText = '🔄 החלף סוללה (איפוס)';
    btnReset.style.padding = '8px';
    btnReset.style.background = '#f1f5f9';
    btnReset.style.color = '#475569';
    btnReset.style.border = '1px solid #cbd5e1';
    btnReset.style.borderRadius = '8px';
    btnReset.style.cursor = 'pointer';
    btnReset.onclick = () => {
        initAudio();
        playSound('click');
        state.battery = 100;
        state.counter = 1;
        state.hackerHasPacket = false;
        btnReplay.style.opacity = '0.5';
        btnReplay.style.pointerEvents = 'none';
        srvLog.innerHTML = '';
        updateBattery();
    };
    botSection.appendChild(btnReset);

    container.appendChild(topSection);
    container.appendChild(botSection);

    // --- Logic & Anim ---
    function updateBattery() {
        battText.innerText = state.battery.toFixed(0) + '%';
        battFill.style.height = state.battery + '%';
        
        if (state.battery > 50) battFill.style.background = '#22c55e';
        else if (state.battery > 20) battFill.style.background = '#eab308';
        else battFill.style.background = '#ef4444';
    }

    function logSrv(msg, type='info') {
        const line = document.createElement('div');
        line.innerText = `> ${msg}`;
        if (type === 'error') line.style.color = '#ef4444';
        if (type === 'success') line.style.color = '#22c55e';
        srvLog.appendChild(line);
        srvLog.scrollTop = srvLog.scrollHeight;
    }

    // Canvas animation
    let ctx = null;
    let packets = [];

    function resizeCanvas() {
        canvas.width = netPanel.clientWidth;
        canvas.height = netPanel.clientHeight;
        ctx = canvas.getContext('2d');
    }
    window.addEventListener('resize', resizeCanvas);
    setTimeout(resizeCanvas, 100);

    function fireSendAnimation(isEncrypted, hasMac, counterVal) {
        packets.push({
            x: 0,
            y: canvas.height / 3, // upper path
            startX: 0,
            startY: canvas.height / 3,
            targetX: canvas.width,
            targetY: canvas.height / 3,
            progress: 0,
            color: isEncrypted ? '#8b5cf6' : '#22c55e',
            text: isEncrypted ? `Enc(Temp, C=${counterVal})` : `Temp=24°C`,
            isReplay: false,
            hasMac: hasMac,
            counterVal: counterVal
        });
    }

    function fireReplayAnimation() {
        packets.push({
            x: canvas.width / 2, // starts from middle (hacker)
            y: (canvas.height / 3) * 2, // lower path
            startX: canvas.width / 2,
            startY: (canvas.height / 3) * 2,
            targetX: canvas.width,
            targetY: (canvas.height / 3) * 2,
            progress: 0,
            color: state.lastPacketEncrypted ? '#8b5cf6' : '#22c55e',
            text: state.lastPacketEncrypted ? `Enc(Temp, C=${state.counter - 1})` : `Temp=24°C`,
            isReplay: true,
            hasMac: state.lastPacketMac,
            counterVal: state.counter - 1 // Old counter!
        });
    }

    function loop() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = packets.length - 1; i >= 0; i--) {
            let p = packets[i];
            p.progress += 0.02;
            
            p.x = p.startX + (p.targetX - p.startX) * p.progress;
            p.y = p.startY + (p.targetY - p.startY) * p.progress;

            // Draw packet body
            ctx.beginPath();
            ctx.roundRect(p.x - 60, p.y - 15, 120, 30, 5);
            ctx.fillStyle = p.color;
            ctx.fill();
            
            ctx.fillStyle = '#fff';
            ctx.font = '12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.text, p.x, p.y);

            if (p.isReplay) {
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            if (p.progress >= 1) {
                // Packet reached server
                if (p.isReplay) {
                    if (p.hasMac) {
                        playSound('block');
                        logSrv(`נדחה! מתקפת שחזור זוהתה. המונה בפקט (${p.counterVal}) קטן מהמונה השמור בשרת (${state.counter}).`, 'error');
                    } else {
                        playSound('success');
                        logSrv(`התקבל נתון: Temp=24°C (האקר הצליח לשדר מחדש, השרת האמין לזה!)`, 'success');
                    }
                } else {
                    playSound('success');
                    logSrv(`התקבל נתון חוקי (מונה=${p.counterVal}). המונה בשרת עודכן.`, 'success');
                }
                packets.splice(i, 1);
            }
        }

        requestAnimationFrame(loop);
    }
    
    requestAnimationFrame(loop);
});
