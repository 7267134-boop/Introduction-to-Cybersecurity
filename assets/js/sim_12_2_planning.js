/**
 * Simulation 12.2: Proper Planning vs Retro-fitting (The Cost of Security)
 * A highly interactive dual-track financial and timeline simulation.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-2');
    if (!container) return;

    // --- State & Variables ---
    const state = {
        month: 0,
        maxMonths: 24, // 1-12 Dev, 13-24 Prod
        isPlaying: false,
        intervalId: null,
        audioContext: null,
        tracks: {
            planned: {
                name: 'פרויקט A (תכנון מקדים)',
                budgetSpent: 0,
                securityLevel: 0, // 0 to 100
                progress: 0,
                incidents: 0,
                baseCostPerMonth: 15000,
                isLaunched: false,
                color: '#10b981'
            },
            retro: {
                name: 'פרויקט B (פיתוח מהיר, אבטחה בדיעבד)',
                budgetSpent: 0,
                securityLevel: 0,
                progress: 0,
                incidents: 0,
                baseCostPerMonth: 10000,
                isLaunched: false,
                color: '#ef4444'
            }
        },
        eventsLog: []
    };

    // --- Audio System ---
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

        if (type === 'tick') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.05, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'alert') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(100, state.audioContext.currentTime + 0.5);
            gain.gain.setValueAtTime(0.3, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.5);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.5);
        } else if (type === 'cash') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(1200, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.color = '#fff';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.padding = '20px';
    container.style.background = '#0f172a';
    container.style.position = 'relative';

    // Header Timeline
    const timelineWrap = document.createElement('div');
    timelineWrap.style.display = 'flex';
    timelineWrap.style.alignItems = 'center';
    timelineWrap.style.justifyContent = 'space-between';
    timelineWrap.style.background = '#1e293b';
    timelineWrap.style.padding = '15px 30px';
    timelineWrap.style.borderRadius = '15px';
    timelineWrap.style.marginBottom = '20px';
    timelineWrap.style.border = '1px solid #334155';
    
    const monthDisplay = document.createElement('div');
    monthDisplay.style.fontSize = '28px';
    monthDisplay.style.fontWeight = 'bold';
    monthDisplay.style.color = '#38bdf8';
    monthDisplay.innerText = 'חודש: 0 (טרום פיתוח)';

    const phaseDisplay = document.createElement('div');
    phaseDisplay.style.fontSize = '18px';
    phaseDisplay.style.color = '#94a3b8';
    phaseDisplay.innerText = 'שלב: תכנון מערכת';

    const controlsBox = document.createElement('div');
    controlsBox.style.display = 'flex';
    controlsBox.style.gap = '15px';

    const startBtn = document.createElement('button');
    startBtn.innerText = '▶ התחל סימולציה';
    startBtn.className = 'bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-full shadow-lg transition-transform hover:scale-105';
    
    const resetBtn = document.createElement('button');
    resetBtn.innerText = '🔄 איפוס';
    resetBtn.className = 'bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded-full shadow-lg';

    controlsBox.appendChild(startBtn);
    controlsBox.appendChild(resetBtn);
    
    timelineWrap.appendChild(phaseDisplay);
    timelineWrap.appendChild(monthDisplay);
    timelineWrap.appendChild(controlsBox);
    container.appendChild(timelineWrap);

    // Main Content: Two Tracks
    const tracksContainer = document.createElement('div');
    tracksContainer.style.display = 'flex';
    tracksContainer.style.gap = '20px';
    tracksContainer.style.flex = '1';
    tracksContainer.style.minHeight = '300px';

    const trackEls = {};

    ['planned', 'retro'].forEach(key => {
        const trk = state.tracks[key];
        const box = document.createElement('div');
        box.style.flex = '1';
        box.style.background = '#1e293b';
        box.style.borderRadius = '15px';
        box.style.padding = '20px';
        box.style.borderTop = `5px solid ${trk.color}`;
        box.style.display = 'flex';
        box.style.flexDirection = 'column';
        box.style.gap = '15px';
        box.style.position = 'relative';
        box.style.overflow = 'hidden';

        const title = document.createElement('h3');
        title.innerText = trk.name;
        title.style.fontSize = '22px';
        title.style.fontWeight = 'bold';
        title.style.color = '#fff';
        title.style.textAlign = 'center';
        title.style.marginBottom = '10px';
        title.style.borderBottom = '1px solid #334155';
        title.style.paddingBottom = '10px';

        // Stats Box
        const statsGrid = document.createElement('div');
        statsGrid.style.display = 'grid';
        statsGrid.style.gridTemplateColumns = '1fr 1fr';
        statsGrid.style.gap = '10px';

        const budgetBox = createStatBox('תקציב שנשרף', '$0', '#f59e0b', 'fas fa-dollar-sign');
        const secBox = createStatBox('רמת אבטחה', '0%', '#3b82f6', 'fas fa-shield-alt');
        const progBox = createStatBox('התקדמות פיתוח', '0%', '#8b5cf6', 'fas fa-tasks');
        const incBox = createStatBox('אירועי סייבר', '0', '#ef4444', 'fas fa-bug');

        statsGrid.appendChild(budgetBox.el);
        statsGrid.appendChild(secBox.el);
        statsGrid.appendChild(progBox.el);
        statsGrid.appendChild(incBox.el);

        // Visual Progress Bar
        const barWrap = document.createElement('div');
        barWrap.style.width = '100%';
        barWrap.style.height = '30px';
        barWrap.style.background = '#0f172a';
        barWrap.style.borderRadius = '15px';
        barWrap.style.overflow = 'hidden';
        barWrap.style.position = 'relative';
        barWrap.style.marginTop = '10px';

        const barFill = document.createElement('div');
        barFill.style.height = '100%';
        barFill.style.width = '0%';
        barFill.style.background = `linear-gradient(90deg, ${trk.color}, ${trk.color}aa)`;
        barFill.style.transition = 'width 0.5s ease-in-out';
        
        const barText = document.createElement('div');
        barText.innerText = 'פיתוח...';
        barText.style.position = 'absolute';
        barText.style.width = '100%';
        barText.style.textAlign = 'center';
        barText.style.lineHeight = '30px';
        barText.style.fontWeight = 'bold';
        barText.style.color = '#fff';
        barText.style.textShadow = '0 0 5px #000';

        barWrap.appendChild(barFill);
        barWrap.appendChild(barText);

        // Events Log Mini
        const logBox = document.createElement('div');
        logBox.style.flex = '1';
        logBox.style.background = '#020617';
        logBox.style.borderRadius = '10px';
        logBox.style.padding = '10px';
        logBox.style.overflowY = 'auto';
        logBox.style.fontSize = '13px';
        logBox.style.fontFamily = 'monospace';
        logBox.style.marginTop = '10px';

        box.appendChild(title);
        box.appendChild(statsGrid);
        box.appendChild(barWrap);
        box.appendChild(logBox);
        tracksContainer.appendChild(box);

        trackEls[key] = {
            budgetVal: budgetBox.val,
            secVal: secBox.val,
            progVal: progBox.val,
            incVal: incBox.val,
            barFill,
            barText,
            logBox,
            mainBox: box
        };
    });

    container.appendChild(tracksContainer);

    function createStatBox(label, initialVal, color, iconClass) {
        const el = document.createElement('div');
        el.style.background = '#334155';
        el.style.borderRadius = '10px';
        el.style.padding = '10px';
        el.style.display = 'flex';
        el.style.flexDirection = 'column';
        el.style.alignItems = 'center';
        
        const icon = document.createElement('i');
        icon.className = iconClass;
        icon.style.color = color;
        icon.style.fontSize = '20px';
        icon.style.marginBottom = '5px';

        const lbl = document.createElement('span');
        lbl.innerText = label;
        lbl.style.fontSize = '12px';
        lbl.style.color = '#94a3b8';

        const val = document.createElement('span');
        val.innerText = initialVal;
        val.style.fontSize = '18px';
        val.style.fontWeight = 'bold';
        val.style.color = '#fff';

        el.appendChild(icon);
        el.appendChild(lbl);
        el.appendChild(val);

        return { el, val };
    }

    // --- Logic ---

    function formatMoney(num) {
        return '$' + num.toLocaleString();
    }

    function logEvent(trackKey, msg, type = 'info') {
        const t = trackEls[trackKey];
        const line = document.createElement('div');
        line.style.marginBottom = '4px';
        line.style.borderBottom = '1px solid #1e293b';
        line.style.paddingBottom = '4px';
        
        let color = '#94a3b8';
        if (type === 'error') color = '#ef4444';
        if (type === 'success') color = '#10b981';
        if (type === 'warn') color = '#f59e0b';

        line.innerHTML = `<span style="color:${color}">${msg}</span>`;
        t.logBox.appendChild(line);
        t.logBox.scrollTop = t.logBox.scrollHeight;
    }

    function updateUI() {
        monthDisplay.innerText = `חודש: ${state.month}`;
        if (state.month <= 12) phaseDisplay.innerText = 'שלב: פיתוח (Development)';
        else phaseDisplay.innerText = 'שלב: ייצור באוויר (Production)';

        ['planned', 'retro'].forEach(key => {
            const trk = state.tracks[key];
            const els = trackEls[key];

            els.budgetVal.innerText = formatMoney(trk.budgetSpent);
            els.secVal.innerText = Math.min(trk.securityLevel, 100) + '%';
            els.progVal.innerText = Math.min(trk.progress, 100) + '%';
            els.incVal.innerText = trk.incidents;

            els.barFill.style.width = Math.min(trk.progress, 100) + '%';
            
            if (trk.progress >= 100 && !trk.isLaunched) {
                trk.isLaunched = true;
                els.barText.innerText = '🟢 המוצר באוויר!';
                logEvent(key, '🚀 המערכת הושקה ועברה לפרודקשן!', 'success');
                playSound('success');
            }
        });
    }

    async function tickMonth() {
        if (!state.isPlaying) return;
        
        state.month++;
        playSound('tick');

        // Logic for Planned Project (Project A)
        const p = state.tracks.planned;
        if (state.month <= 12) {
            // Development phase
            p.budgetSpent += p.baseCostPerMonth; 
            p.progress += 8.5; // Takes roughly 12 months
            
            // Security built in from start
            if (state.month === 2) {
                logEvent('planned', 'מומחה אבטחה שולב בשלב התכנון (Threat Modeling). עלות: 10k', 'success');
                p.budgetSpent += 10000;
                p.securityLevel += 30;
            } else if (state.month === 5) {
                logEvent('planned', 'יישום בקרות גישה והצפנה במסד הנתונים', 'info');
                p.securityLevel += 20;
            } else if (state.month === 10) {
                logEvent('planned', 'מבדקי חדירה (PT) לפני השקה. עלות: 15k', 'info');
                p.budgetSpent += 15000;
                p.securityLevel += 40;
            } else {
                p.securityLevel += 1;
            }
        } else {
            // Production phase
            p.budgetSpent += 5000; // Low maintenance cost
            
            // Random attacks
            if (Math.random() < 0.3) { // 30% chance of attack
                playSound('alert');
                if (p.securityLevel > 80) {
                    logEvent('planned', '🛡️ מתקפת סייבר נבלמה בהצלחה בזכות הגנות קיימות.', 'success');
                } else {
                    p.incidents++;
                    logEvent('planned', '⚠️ חדירה קלה. נדרש עדכון.', 'warn');
                    p.budgetSpent += 20000;
                }
            }
        }


        // Logic for Retro-fitted Project (Project B)
        const r = state.tracks.retro;
        if (state.month <= 12) {
            // Development phase
            r.budgetSpent += r.baseCostPerMonth; // Cheaper initially
            r.progress += 10; // Faster initially
            
            if (state.month === 1) {
                logEvent('retro', 'מתחילים לקודד מהר. "נוסיף אבטחה בסוף"', 'warn');
            }
            if (state.month === 10 && r.progress >= 100) {
                // Launched early!
                logEvent('retro', 'המוצר הושק מוקדם מהצפוי! (אבל ללא אבטחה)', 'warn');
            }
            r.securityLevel += 0.5; // Almost no security
        } else {
            // Production phase
            r.budgetSpent += 5000; 
            
            // They have to retro-fit security now because of audits/attacks
            if (state.month === 13) {
                logEvent('retro', 'ביקורת רגולטורית נכשלה. חייבים להוסיף הצפנה בדיעבד.', 'error');
                logEvent('retro', 'שינוי ארכיטקטורה יקר! השרת למטה לשבועיים.', 'error');
                r.budgetSpent += 80000; // Massive cost
                r.securityLevel += 30;
                playSound('alert');
            }

            if (Math.random() < 0.6) { // 60% chance of attack (higher because low sec)
                playSound('alert');
                if (r.securityLevel > 80) {
                    logEvent('retro', '🛡️ מתקפה נבלמה.', 'success');
                } else {
                    r.incidents++;
                    logEvent('retro', '🚨 פריצה חמורה! דליפת נתונים.', 'error');
                    r.budgetSpent += 150000; // Catastrophic cost
                    logEvent('retro', 'שכירת צוות תגובה (IR) ותביעות משפטיות: 150k$', 'error');
                    r.securityLevel += 10; // Learn the hard way
                }
            }
        }

        updateUI();

        if (state.month < state.maxMonths) {
            state.intervalId = setTimeout(tickMonth, 1200); // 1.2s per month
        } else {
            state.isPlaying = false;
            startBtn.innerText = 'הסימולציה הסתיימה';
            startBtn.disabled = true;
            startBtn.classList.add('opacity-50', 'cursor-not-allowed');
            
            // Final conclusions
            setTimeout(() => {
                const diff = r.budgetSpent - p.budgetSpent;
                alert(`סיכום 24 חודשים:\\n\\nפרויקט מתוכנן הגיע לרמת אבטחה של ${p.securityLevel}% ועלה ${formatMoney(p.budgetSpent)}.\\n\\nפרויקט "מאלתר" סבל מ-${r.incidents} פריצות ועלה ${formatMoney(r.budgetSpent)}.\\n\\nחסכון של ${formatMoney(diff)} בזכות תכנון מקדים!`);
            }, 1000);
        }
    }

    startBtn.onclick = () => {
        if (state.isPlaying) return;
        state.isPlaying = true;
        initAudio();
        startBtn.innerText = '⏳ סימולציה רצה...';
        startBtn.classList.remove('bg-blue-600', 'hover:bg-blue-500');
        startBtn.classList.add('bg-slate-600');
        tickMonth();
    };

    resetBtn.onclick = () => {
        clearTimeout(state.intervalId);
        state.isPlaying = false;
        state.month = 0;
        state.tracks.planned.budgetSpent = 0;
        state.tracks.planned.securityLevel = 0;
        state.tracks.planned.progress = 0;
        state.tracks.planned.incidents = 0;
        state.tracks.planned.isLaunched = false;
        
        state.tracks.retro.budgetSpent = 0;
        state.tracks.retro.securityLevel = 0;
        state.tracks.retro.progress = 0;
        state.tracks.retro.incidents = 0;
        state.tracks.retro.isLaunched = false;

        trackEls.planned.logBox.innerHTML = '';
        trackEls.retro.logBox.innerHTML = '';
        trackEls.planned.barText.innerText = 'פיתוח...';
        trackEls.retro.barText.innerText = 'פיתוח...';

        startBtn.innerText = '▶ התחל סימולציה';
        startBtn.disabled = false;
        startBtn.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-slate-600');
        startBtn.classList.add('bg-blue-600', 'hover:bg-blue-500');

        updateUI();
    };

    // Initial render
    updateUI();
});
