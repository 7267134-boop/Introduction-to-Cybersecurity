/**
 * Simulation 12.4: Sandboxing and AppSec
 * Features two modules:
 * 1. Sandboxing Visualizer (Root vs Sandbox)
 * 2. Real-time Password Entropy and Brute-Force Calculator
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-4');
    if (!container) return;

    // --- State ---
    const state = {
        audioContext: null,
        sandboxHacked: false,
        rootHacked: false,
        password: '',
        entropy: 0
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

        if (type === 'bounce') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.5, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'steal') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(1200, state.audioContext.currentTime + 0.3);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.background = '#0f172a';
    container.style.overflow = 'hidden';

    // Module 1: Sandboxing (Top)
    const topPanel = document.createElement('div');
    topPanel.style.display = 'flex';
    topPanel.style.width = '100%';
    topPanel.style.height = '60%';
    topPanel.style.borderBottom = '2px solid #334155';

    // Left: Root App
    const rootEnv = createEnvironment('אפליקציה פגיעה (הרשאות Root)', '#ef4444', false);
    // Right: Sandboxed App
    const sandboxEnv = createEnvironment('אפליקציה פגיעה (בתוך Sandbox)', '#10b981', true);

    topPanel.appendChild(rootEnv.el);
    topPanel.appendChild(sandboxEnv.el);

    // Module 2: Password Entropy (Bottom)
    const bottomPanel = document.createElement('div');
    bottomPanel.style.display = 'flex';
    bottomPanel.style.flexDirection = 'column';
    bottomPanel.style.padding = '20px';
    bottomPanel.style.height = '40%';
    bottomPanel.style.background = '#1e293b';

    const pwTitle = document.createElement('h3');
    pwTitle.innerText = 'מחשבון אנטרופיה (Brute-Force Simulator)';
    pwTitle.style.color = '#fff';
    pwTitle.style.marginBottom = '15px';
    pwTitle.style.fontSize = '18px';

    const pwInputWrap = document.createElement('div');
    pwInputWrap.style.display = 'flex';
    pwInputWrap.style.gap = '15px';
    
    const pwInput = document.createElement('input');
    pwInput.type = 'text';
    pwInput.placeholder = 'הכנס סיסמה כדי לבדוק את חוזקה...';
    pwInput.className = 'w-full bg-slate-900 text-white border-2 border-slate-700 rounded-lg p-3 text-xl focus:border-blue-500 focus:outline-none';
    
    const crackBtn = document.createElement('button');
    crackBtn.innerText = '🚀 הפעל פיצוח';
    crackBtn.className = 'bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-6 rounded-lg whitespace-nowrap';
    
    pwInputWrap.appendChild(pwInput);
    pwInputWrap.appendChild(crackBtn);

    const statsWrap = document.createElement('div');
    statsWrap.style.marginTop = '15px';
    statsWrap.style.display = 'grid';
    statsWrap.style.gridTemplateColumns = 'repeat(3, 1fr)';
    statsWrap.style.gap = '15px';

    const entropyBox = createStatBox('אנטרופיה (Bits)', '0');
    const timeBox = createStatBox('זמן פיצוח משוער', 'מיידי');
    const visualBox = document.createElement('div');
    visualBox.style.background = '#020617';
    visualBox.style.borderRadius = '8px';
    visualBox.style.border = '1px solid #334155';
    visualBox.style.padding = '10px';
    visualBox.style.color = '#10b981';
    visualBox.style.fontFamily = 'monospace';
    visualBox.style.fontSize = '12px';
    visualBox.style.overflow = 'hidden';
    visualBox.style.display = 'flex';
    visualBox.style.flexDirection = 'column';
    visualBox.innerText = 'ממתין לסיסמה...';

    statsWrap.appendChild(entropyBox.el);
    statsWrap.appendChild(timeBox.el);
    statsWrap.appendChild(visualBox);

    bottomPanel.appendChild(pwTitle);
    bottomPanel.appendChild(pwInputWrap);
    bottomPanel.appendChild(statsWrap);

    container.appendChild(topPanel);
    container.appendChild(bottomPanel);

    // --- Helper Functions ---

    function createStatBox(label, val) {
        const el = document.createElement('div');
        el.style.background = '#334155';
        el.style.borderRadius = '8px';
        el.style.padding = '15px';
        el.style.textAlign = 'center';
        
        const lbl = document.createElement('div');
        lbl.innerText = label;
        lbl.style.fontSize = '12px';
        lbl.style.color = '#cbd5e1';

        const v = document.createElement('div');
        v.innerText = val;
        v.style.fontSize = '24px';
        v.style.fontWeight = 'bold';
        v.style.color = '#fff';
        v.style.marginTop = '5px';

        el.appendChild(lbl);
        el.appendChild(v);
        return { el, v };
    }

    function createEnvironment(titleText, color, isSandboxed) {
        const el = document.createElement('div');
        el.style.flex = '1';
        el.style.display = 'flex';
        el.style.flexDirection = 'column';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        el.style.position = 'relative';
        if (isSandboxed) {
            el.style.borderRight = '1px solid #334155';
        }

        const title = document.createElement('h4');
        title.innerText = titleText;
        title.style.color = '#fff';
        title.style.marginBottom = '20px';
        title.style.position = 'absolute';
        title.style.top = '15px';

        // Disk
        const disk = document.createElement('div');
        disk.innerHTML = '<i class="fas fa-hdd"></i><br>System Disk<br><span style="font-size:10px">/etc/shadow</span>';
        disk.style.position = 'absolute';
        disk.style.bottom = '30px';
        disk.style.left = '50%';
        disk.style.transform = 'translateX(-50%)';
        disk.style.color = '#fff';
        disk.style.textAlign = 'center';
        disk.style.fontSize = '24px';

        // App Container
        const app = document.createElement('div');
        app.style.width = '120px';
        app.style.height = '120px';
        app.style.borderRadius = '15px';
        app.style.background = '#334155';
        app.style.border = `3px solid ${color}`;
        app.style.display = 'flex';
        app.style.alignItems = 'center';
        app.style.justifyContent = 'center';
        app.style.flexDirection = 'column';
        app.style.position = 'relative';
        app.style.zIndex = '10';
        app.innerHTML = '<i class="fab fa-chrome text-3xl mb-2"></i><span style="font-size:12px">Web Browser</span>';

        if (isSandboxed) {
            // Draw Sandbox outline
            const sbBox = document.createElement('div');
            sbBox.style.position = 'absolute';
            sbBox.style.width = '160px';
            sbBox.style.height = '160px';
            sbBox.style.border = '4px dashed #10b981';
            sbBox.style.borderRadius = '20px';
            sbBox.style.top = '50%';
            sbBox.style.left = '50%';
            sbBox.style.transform = 'translate(-50%, -50%)';
            sbBox.style.zIndex = '5';
            
            const sbLabel = document.createElement('div');
            sbLabel.innerText = 'Sandbox (Isolate)';
            sbLabel.style.position = 'absolute';
            sbLabel.style.top = '-25px';
            sbLabel.style.color = '#10b981';
            sbLabel.style.fontSize = '12px';
            sbLabel.style.fontWeight = 'bold';
            
            sbBox.appendChild(sbLabel);
            el.appendChild(sbBox);
        }

        const hackBtn = document.createElement('button');
        hackBtn.innerText = 'פרץ לאפליקציה!';
        hackBtn.className = 'mt-6 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded shadow-lg relative z-20';
        
        hackBtn.onclick = async () => {
            initAudio();
            hackBtn.disabled = true;
            hackBtn.classList.add('opacity-50');
            app.style.background = '#7f1d1d';
            app.style.borderColor = '#ef4444';
            app.innerHTML = '<i class="fas fa-user-secret text-4xl mb-2 text-white"></i><span style="font-size:12px; color:#fff">HACKED</span>';
            playSound('bounce');
            
            await new Promise(r => setTimeout(r, 1000));
            
            // Hacker tries to steal file
            const dataParticle = document.createElement('div');
            dataParticle.innerHTML = '<i class="fas fa-file-alt"></i>';
            dataParticle.style.position = 'absolute';
            dataParticle.style.color = '#ef4444';
            dataParticle.style.fontSize = '24px';
            dataParticle.style.transition = 'all 0.5s ease-in';
            
            // Start at app center
            dataParticle.style.top = '50%';
            dataParticle.style.left = '50%';
            dataParticle.style.transform = 'translate(-50%, -50%)';
            
            el.appendChild(dataParticle);

            // Move towards disk
            setTimeout(() => {
                dataParticle.style.top = 'calc(100% - 60px)';
                
                setTimeout(() => {
                    if (isSandboxed) {
                        // Sandbox blocks it!
                        playSound('bounce');
                        dataParticle.style.color = '#10b981';
                        dataParticle.innerHTML = '<i class="fas fa-shield-alt"></i>';
                        // Bounce back
                        dataParticle.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                        dataParticle.style.top = '50%';
                        setTimeout(() => dataParticle.remove(), 500);
                        
                        const msg = document.createElement('div');
                        msg.innerText = 'ACCESS DENIED by Sandbox';
                        msg.style.color = '#10b981';
                        msg.style.position = 'absolute';
                        msg.style.bottom = '100px';
                        msg.style.fontWeight = 'bold';
                        el.appendChild(msg);

                    } else {
                        // Root access! Steals files
                        playSound('steal');
                        dataParticle.style.color = '#f59e0b';
                        dataParticle.innerHTML = '<i class="fas fa-file-archive"></i>';
                        disk.style.color = '#ef4444'; // Disk compromised
                        
                        const msg = document.createElement('div');
                        msg.innerText = 'SYSTEM COMPROMISED!';
                        msg.style.color = '#ef4444';
                        msg.style.position = 'absolute';
                        msg.style.bottom = '100px';
                        msg.style.fontWeight = 'bold';
                        el.appendChild(msg);
                    }
                }, 500);
            }, 100);
        };

        el.appendChild(title);
        el.appendChild(app);
        el.appendChild(hackBtn);
        el.appendChild(disk);

        return { el, app };
    }


    // --- Entropy Logic ---
    pwInput.addEventListener('input', (e) => {
        const pw = e.target.value;
        state.password = pw;
        
        let pool = 0;
        if (/[a-z]/.test(pw)) pool += 26;
        if (/[A-Z]/.test(pw)) pool += 26;
        if (/[0-9]/.test(pw)) pool += 10;
        if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;

        let entropy = 0;
        if (pw.length > 0 && pool > 0) {
            entropy = pw.length * Math.log2(pool);
        }
        
        state.entropy = Math.floor(entropy);
        entropyBox.v.innerText = state.entropy;

        if (state.entropy < 30) entropyBox.v.style.color = '#ef4444';
        else if (state.entropy < 60) entropyBox.v.style.color = '#f59e0b';
        else entropyBox.v.style.color = '#10b981';

        // Calculate time (assume 10 billion guesses / sec for modern offline attack)
        const guessesPerSec = 10_000_000_000;
        const totalCombos = Math.pow(pool, pw.length);
        const seconds = totalCombos / guessesPerSec;

        let timeStr = 'מיידי';
        if (pw.length === 0) timeStr = '-';
        else if (seconds < 60) timeStr = 'פחות מדקה';
        else if (seconds < 3600) timeStr = Math.round(seconds/60) + ' דקות';
        else if (seconds < 86400) timeStr = Math.round(seconds/3600) + ' שעות';
        else if (seconds < 31536000) timeStr = Math.round(seconds/86400) + ' ימים';
        else if (seconds < 3153600000) timeStr = Math.round(seconds/31536000) + ' שנים';
        else timeStr = 'מאות שנים (Secure)';

        timeBox.v.innerText = timeStr;
        if (seconds < 3600) timeBox.v.style.color = '#ef4444';
        else if (seconds < 31536000) timeBox.v.style.color = '#f59e0b';
        else timeBox.v.style.color = '#10b981';
    });

    crackBtn.onclick = () => {
        if (!state.password) return;
        initAudio();
        playSound('bounce');
        visualBox.innerHTML = '';
        visualBox.style.color = '#ef4444';
        
        let i = 0;
        const speed = state.entropy > 50 ? 50 : 20;
        const interval = setInterval(() => {
            const r = Math.random().toString(36).substring(2, 10);
            const line = document.createElement('div');
            line.innerText = `[TRY] ${r} -> Hash: ${Math.random().toString(16).substring(2)}`;
            visualBox.prepend(line);
            if (visualBox.childNodes.length > 5) {
                visualBox.removeChild(visualBox.lastChild);
            }
            i++;
            if (i > 30) {
                clearInterval(interval);
                visualBox.innerHTML = `<div style="color:#10b981; font-weight:bold; font-size:14px; text-align:center; margin-top:20px;">
                    ${state.entropy > 40 ? 'CRACK FAILED (Timeout)' : 'PASSWORD CRACKED!'} <br>
                    ${state.entropy > 40 ? 'האנטרופיה גבוהה מדי' : 'הסיסמה נפרצה בהצלחה'}
                </div>`;
                if (state.entropy <= 40) playSound('steal');
            }
        }, speed);
    };

});
