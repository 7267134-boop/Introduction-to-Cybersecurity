/**
 * Simulation 15.2: Controls Matrix & Residual Risk
 * 
 * Demonstrates how applying different categories of controls (Management, Operational, Technical)
 * reduces the total risk score down to an acceptable residual risk level.
 * Features an interactive dashboard where users deploy controls to protect a core server.
 */

class ControlsMatrixSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // State
        this.state = {
            isPlaying: false,
            baseRisk: 100, // Total initial risk
            currentRisk: 100, // Residual risk
            acceptableRiskLevel: 25,
            particles: [],
            lastFrameTime: 0,
            controls: {
                management: {
                    id: 'mgmt', name: 'בקרות ניהוליות', icon: 'fa-user-tie', color: 'blue', 
                    items: [
                        { id: 'm1', name: 'מדיניות אבטחת מידע', desc: 'מסמך נהלים המחייב את כלל עובדי החברה.', reduction: 10, active: false },
                        { id: 'm2', name: 'סקר סיכונים חצי-שנתי', desc: 'מיפוי שוטף של חולשות חדשות בארגון.', reduction: 8, active: false }
                    ]
                },
                operational: {
                    id: 'ops', name: 'בקרות תפעוליות', icon: 'fa-clipboard-check', color: 'orange',
                    items: [
                        { id: 'o1', name: 'שומר פיזי ומצלמות', desc: 'אבטחת גישה פיזית לחוות השרתים.', reduction: 12, active: false },
                        { id: 'o2', name: 'הדרכות עובדים (Awareness)', desc: 'אימון עובדים לזיהוי מתקפות פישינג.', reduction: 15, active: false }
                    ]
                },
                technical: {
                    id: 'tech', name: 'בקרות טכניות', icon: 'fa-microchip', color: 'purple',
                    items: [
                        { id: 't1', name: 'חומת אש (Firewall)', desc: 'סינון תעבורת רשת עוינת מבחוץ.', reduction: 18, active: false },
                        { id: 't2', name: 'הצפנת נתונים (Encryption)', desc: 'הצפנת הדיסקים בשרת המרכזי.', reduction: 15, active: false }
                    ]
                }
            }
        };

        this.initUI();
        this.startAnimationLoop();
        this.logMessage('מערכת הדמיית בקרות אותחלה. השרת כרגע חשוף לחלוטין.', 'warning');
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.className = 'flex flex-col lg:flex-row w-full min-h-[650px] font-sans relative bg-slate-950 text-slate-200 border border-slate-800 rounded-2xl overflow-hidden';
        this.container.dir = 'rtl';

        // Right Panel - Control Bank (Takes flex-1)
        this.rightPanel = document.createElement('div');
        this.rightPanel.className = 'flex-1 lg:max-w-md bg-slate-900 border-b lg:border-b-0 lg:border-l border-slate-800 flex flex-col z-10';
        
        // Header
        const controlHeader = document.createElement('div');
        controlHeader.className = 'p-5 bg-slate-950 border-b border-slate-800';
        controlHeader.innerHTML = `
            <h3 class="text-xl font-bold text-white flex items-center">
                <i class="fa-solid fa-list-check text-emerald-500 mr-2 ml-2"></i>
                מאגר בקרות אבטחה
            </h3>
            <p class="text-xs text-slate-400 mt-1">הפעל בקרות כדי להגן על השרת המרכזי</p>
        `;
        
        // Control List Container
        this.controlsListContainer = document.createElement('div');
        this.controlsListContainer.className = 'flex-1 p-5 overflow-y-auto space-y-6';
        
        // Render control groups
        Object.values(this.state.controls).forEach(category => {
            const group = document.createElement('div');
            group.innerHTML = `<h4 class="text-sm font-bold text-${category.color}-400 mb-3 border-b border-slate-800 pb-1 flex items-center"><i class="fa-solid ${category.icon} ml-2"></i> ${category.name}</h4>`;
            
            const itemsGrid = document.createElement('div');
            itemsGrid.className = 'flex flex-col gap-2';
            
            category.items.forEach(item => {
                const btn = document.createElement('button');
                btn.id = `btn-${item.id}`;
                btn.className = `text-right p-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 transition-all group flex items-start gap-3 relative overflow-hidden`;
                
                btn.innerHTML = `
                    <div class="mt-0.5 text-${category.color}-400 group-hover:scale-110 transition-transform">
                        <i class="fa-solid fa-shield-halved"></i>
                    </div>
                    <div class="flex-1 pr-1">
                        <strong class="block text-slate-200 text-sm mb-1">${item.name}</strong>
                        <span class="block text-[11px] text-slate-400 leading-tight">${item.desc}</span>
                        <div class="mt-2 text-[10px] bg-slate-950 inline-block px-2 py-0.5 rounded text-emerald-400 border border-emerald-900/50">
                            מפחית סיכון ב-${item.reduction}%
                        </div>
                    </div>
                    <div class="status-icon absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 opacity-50 text-xl transition-all">
                        <i class="fa-regular fa-circle"></i>
                    </div>
                `;
                
                btn.onclick = () => this.toggleControl(category.id, item.id);
                itemsGrid.appendChild(btn);
            });
            
            group.appendChild(itemsGrid);
            this.controlsListContainer.appendChild(group);
        });

        // Sim Controls
        const simControls = document.createElement('div');
        simControls.className = 'p-5 bg-slate-800 border-t border-slate-700';
        simControls.innerHTML = `
            <div class="grid grid-cols-2 gap-3 mb-3">
                <button id="btn-autorun-${this.containerId}" class="bg-emerald-600 hover:bg-emerald-500 text-white py-2 px-4 rounded-xl font-bold text-sm transition-all shadow-lg shadow-emerald-900/50">
                    <i class="fa-solid fa-play ml-1"></i> הרצה אוטומטית
                </button>
                <button id="btn-reset-${this.containerId}" class="bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-xl font-bold text-sm transition-all">
                    <i class="fa-solid fa-rotate-left ml-1"></i> איפוס
                </button>
            </div>
            <div id="sim-log-${this.containerId}" class="bg-slate-950 rounded-lg p-2 h-20 overflow-y-auto font-mono text-[10px] text-slate-400 border border-slate-900"></div>
        `;

        this.rightPanel.appendChild(controlHeader);
        this.rightPanel.appendChild(this.controlsListContainer);
        this.rightPanel.appendChild(simControls);

        // Left Panel - Visualizer (Takes flex-2)
        this.leftPanel = document.createElement('div');
        this.leftPanel.className = 'flex-[2] flex flex-col relative bg-slate-950 overflow-hidden min-h-[400px]';
        
        // Risk Score Dashboard
        const dashboard = document.createElement('div');
        dashboard.className = 'absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start pointer-events-none';
        dashboard.innerHTML = `
            <div class="bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700 shadow-xl pointer-events-auto min-w-[200px]">
                <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">מד סיכון נוכחי</h4>
                <div class="flex items-end justify-center gap-2 mb-2">
                    <span id="risk-score-display" class="text-5xl font-black text-rose-500 transition-colors duration-500">100</span>
                    <span class="text-sm text-slate-500 mb-1">%</span>
                </div>
                <div class="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
                    <div id="risk-bar" class="bg-rose-500 h-full rounded-full transition-all duration-1000 ease-out" style="width: 100%"></div>
                </div>
                <div class="mt-2 flex justify-between text-[10px] text-slate-500 font-bold">
                    <span>יעד: ${this.state.acceptableRiskLevel}%</span>
                    <span>100% לחשיפה מלאה</span>
                </div>
            </div>
            
            <div class="bg-slate-900/80 backdrop-blur-md p-3 rounded-xl border border-slate-700 pointer-events-auto">
                <div class="text-[10px] text-slate-400 mb-1 font-bold">מקרא הגנות:</div>
                <div class="flex gap-3 text-[10px]">
                    <span class="flex items-center gap-1"><div class="w-2 h-2 rounded-full bg-blue-500"></div> ניהולי</span>
                    <span class="flex items-center gap-1"><div class="w-2 h-2 rounded-full bg-orange-500"></div> תפעולי</span>
                    <span class="flex items-center gap-1"><div class="w-2 h-2 rounded-full bg-purple-500"></div> טכני</span>
                </div>
            </div>
        `;

        // Canvas for physical animation
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'absolute inset-0 w-full h-full z-0';
        
        // Server core graphic
        this.serverCore = document.createElement('div');
        this.serverCore.className = 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center';
        this.serverCore.innerHTML = `
            <div id="core-pulse" class="absolute inset-0 bg-rose-500/20 rounded-full animate-ping rounded-full" style="width: 120px; height: 120px; left: 50%; top: 50%; transform: translate(-50%, -50%);"></div>
            <div id="core-icon" class="relative w-24 h-24 bg-slate-900 border-4 border-rose-500 rounded-2xl shadow-[0_0_30px_rgba(244,63,94,0.3)] flex items-center justify-center transition-all duration-500 z-10">
                <i class="fa-solid fa-server text-4xl text-slate-200"></i>
            </div>
            <div class="mt-4 text-center bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700 backdrop-blur-sm z-10 relative">
                <strong class="text-white text-sm">שרת נתונים מרכזי</strong>
                <div id="core-status" class="text-xs text-rose-400 font-bold">חשוף למתקפות!</div>
            </div>
        `;

        // Defense rings container
        this.defenseRings = document.createElement('div');
        this.defenseRings.className = 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none';
        // Generate rings
        this.defenseRings.innerHTML = `
            <div id="ring-tech" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-purple-500/0 rounded-full transition-all duration-700"></div>
            <div id="ring-ops" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-orange-500/0 rounded-full border-dashed transition-all duration-700"></div>
            <div id="ring-mgmt" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border-[1px] border-blue-500/0 rounded-full border-dotted transition-all duration-700"></div>
        `;

        this.leftPanel.appendChild(this.canvas);
        this.leftPanel.appendChild(this.defenseRings);
        this.leftPanel.appendChild(this.serverCore);
        this.leftPanel.appendChild(dashboard);

        this.container.appendChild(this.rightPanel);
        this.container.appendChild(this.leftPanel);

        // Bind logic
        this.btnAutoRun = this.container.querySelector(`#btn-autorun-${this.containerId}`);
        this.btnReset = this.container.querySelector(`#btn-reset-${this.containerId}`);
        this.logContainer = this.container.querySelector(`#sim-log-${this.containerId}`);
        this.scoreDisplay = this.container.querySelector('#risk-score-display');
        this.riskBar = this.container.querySelector('#risk-bar');
        this.coreIcon = this.container.querySelector('#core-icon');
        this.corePulse = this.container.querySelector('#core-pulse');
        this.coreStatus = this.container.querySelector('#core-status');

        this.btnAutoRun.addEventListener('click', () => this.startAutoRun());
        this.btnReset.addEventListener('click', () => this.resetSimulation());

        // Setup Canvas
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.leftPanel.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    toggleControl(catId, itemId) {
        if (this.state.isPlaying) return;
        const cat = this.state.controls[catId];
        const item = cat.items.find(i => i.id === itemId);
        if (!item) return;

        item.active = !item.active;
        this.updateUIAndRisk();
        
        if (item.active) {
            this.logMessage(`הופעלה בקרה: ${item.name} (-${item.reduction}%)`, 'success');
        } else {
            this.logMessage(`כובתה בקרה: ${item.name} (+${item.reduction}%)`, 'warning');
        }
    }

    updateUIAndRisk() {
        // Calculate Risk
        let totalReduction = 0;
        
        // Update Buttons visually
        Object.values(this.state.controls).forEach(category => {
            let catActiveCount = 0;
            category.items.forEach(item => {
                const btn = this.container.querySelector(`#btn-${item.id}`);
                const icon = btn.querySelector('.status-icon');
                
                if (item.active) {
                    totalReduction += item.reduction;
                    catActiveCount++;
                    btn.classList.add(`ring-1`, `ring-${category.color}-500`, 'bg-slate-800/50');
                    btn.classList.remove('border-slate-700');
                    icon.innerHTML = `<i class="fa-solid fa-circle-check text-${category.color}-500 opacity-100"></i>`;
                } else {
                    btn.classList.remove(`ring-1`, `ring-${category.color}-500`, 'bg-slate-800/50');
                    btn.classList.add('border-slate-700');
                    icon.innerHTML = `<i class="fa-regular fa-circle"></i>`;
                }
            });

            // Update defense rings
            const ring = this.container.querySelector(`#ring-${category.id}`);
            if (catActiveCount > 0) {
                const intensity = catActiveCount === category.items.length ? '80' : '40';
                ring.className = ring.className.replace(/border-[a-z]+-500\/[0-9]+/g, `border-${category.color}-500/${intensity}`);
                ring.classList.add('shadow-[0_0_15px_rgba(0,0,0,0.5)]');
                if(catActiveCount === category.items.length) ring.classList.add(`bg-${category.color}-900/10`);
                else ring.classList.remove(`bg-${category.color}-900/10`);
            } else {
                ring.className = ring.className.replace(/border-[a-z]+-500\/[0-9]+/g, `border-${category.color}-500/0`);
                ring.classList.remove(`bg-${category.color}-900/10`);
            }
        });

        // Update total score
        const oldScore = this.state.currentRisk;
        this.state.currentRisk = Math.max(0, this.state.baseRisk - totalReduction);
        
        this.animateScore(oldScore, this.state.currentRisk);
        this.riskBar.style.width = `${this.state.currentRisk}%`;

        // Update core visual based on risk level
        if (this.state.currentRisk <= this.state.acceptableRiskLevel) {
            // Protected
            this.coreIcon.className = 'relative w-24 h-24 bg-emerald-950 border-4 border-emerald-500 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] flex items-center justify-center transition-all duration-500 z-10';
            this.corePulse.className = 'absolute inset-0 bg-emerald-500/20 rounded-full animate-ping';
            this.coreStatus.className = 'text-xs text-emerald-400 font-bold';
            this.coreStatus.innerText = 'מוגן לחלוטין (סיכון שיורי מקובל)';
            this.riskBar.className = 'bg-emerald-500 h-full rounded-full transition-all duration-1000 ease-out';
            this.scoreDisplay.className = 'text-5xl font-black text-emerald-500 transition-colors duration-500';
        } else if (this.state.currentRisk <= 60) {
            // Partial
            this.coreIcon.className = 'relative w-24 h-24 bg-amber-950 border-4 border-amber-500 rounded-2xl shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center transition-all duration-500 z-10';
            this.corePulse.className = 'absolute inset-0 bg-amber-500/20 rounded-full animate-ping';
            this.coreStatus.className = 'text-xs text-amber-400 font-bold';
            this.coreStatus.innerText = 'הגנה חלקית (סיכון טעון שיפור)';
            this.riskBar.className = 'bg-amber-500 h-full rounded-full transition-all duration-1000 ease-out';
            this.scoreDisplay.className = 'text-5xl font-black text-amber-500 transition-colors duration-500';
        } else {
            // Vulnerable
            this.coreIcon.className = 'relative w-24 h-24 bg-slate-900 border-4 border-rose-500 rounded-2xl shadow-[0_0_30px_rgba(244,63,94,0.3)] flex items-center justify-center transition-all duration-500 z-10';
            this.corePulse.className = 'absolute inset-0 bg-rose-500/20 rounded-full animate-ping';
            this.coreStatus.className = 'text-xs text-rose-400 font-bold';
            this.coreStatus.innerText = 'חשוף למתקפות!';
            this.riskBar.className = 'bg-rose-500 h-full rounded-full transition-all duration-1000 ease-out';
            this.scoreDisplay.className = 'text-5xl font-black text-rose-500 transition-colors duration-500';
        }
    }

    animateScore(start, end) {
        let startTimestamp = null;
        const duration = 600;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            this.scoreDisplay.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                this.scoreDisplay.innerHTML = end;
            }
        };
        window.requestAnimationFrame(step);
    }

    logMessage(msg, type = 'info') {
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
        let color = 'text-slate-400';
        if (type === 'success') color = 'text-emerald-400';
        if (type === 'warning') color = 'text-amber-400';
        if (type === 'error') color = 'text-rose-400';

        const p = document.createElement('div');
        p.className = `mb-1 ${color} border-b border-slate-800/50 pb-1 leading-relaxed`;
        p.innerHTML = `<span class="text-slate-600 mr-1">[${time}]</span> ${msg}`;
        
        this.logContainer.appendChild(p);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    // Animation Loop for attacks
    startAnimationLoop() {
        const loop = (timestamp) => {
            if (!this.lastFrameTime) this.lastFrameTime = timestamp;
            const dt = timestamp - this.lastFrameTime;
            this.lastFrameTime = timestamp;

            this.updateParticles(dt);
            this.drawParticles();

            window.requestAnimationFrame(loop);
        };
        window.requestAnimationFrame(loop);

        // Periodically spawn attacks
        setInterval(() => {
            if (Math.random() > 0.3) this.spawnAttack();
        }, 800);
    }

    spawnAttack() {
        if (!this.canvas.width) return;
        
        // Spawn from random edge
        const edge = Math.floor(Math.random() * 4);
        let x, y;
        switch(edge) {
            case 0: x = Math.random() * this.canvas.width; y = -10; break; // top
            case 1: x = this.canvas.width + 10; y = Math.random() * this.canvas.height; break; // right
            case 2: x = Math.random() * this.canvas.width; y = this.canvas.height + 10; break; // bottom
            case 3: x = -10; y = Math.random() * this.canvas.height; break; // left
        }

        const targetX = this.canvas.width / 2;
        const targetY = this.canvas.height / 2;
        
        const angle = Math.atan2(targetY - y, targetX - x);
        const speed = 2 + Math.random() * 2;

        this.state.particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            maxLife: 1,
            color: '#f43f5e', // rose-500
            size: 3 + Math.random() * 3,
            state: 'moving' // moving, blocked, hit
        });
    }

    updateParticles(dt) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // Radii for collision checks (approximate based on CSS sizing)
        const mgmtRadius = 160;
        const opsRadius = 128;
        const techRadius = 96;
        const coreRadius = 40;

        // Check active categories
        const mgmtActive = this.state.controls.management.items.some(i => i.active);
        const opsActive = this.state.controls.operational.items.some(i => i.active);
        const techActive = this.state.controls.technical.items.some(i => i.active);

        for (let i = this.state.particles.length - 1; i >= 0; i--) {
            let p = this.state.particles[i];

            if (p.state === 'moving') {
                p.x += p.vx;
                p.y += p.vy;

                const dist = Math.hypot(p.x - centerX, p.y - centerY);

                // Check collisions from outside in
                if (mgmtActive && dist < mgmtRadius + 5 && dist > mgmtRadius - 5 && Math.random() > 0.5) {
                    this.blockParticle(p, '#3b82f6'); // blue
                } 
                else if (opsActive && dist < opsRadius + 5 && dist > opsRadius - 5 && Math.random() > 0.4) {
                    this.blockParticle(p, '#f97316'); // orange
                }
                else if (techActive && dist < techRadius + 5 && dist > techRadius - 5 && Math.random() > 0.1) {
                    this.blockParticle(p, '#a855f7'); // purple
                }
                else if (dist < coreRadius) {
                    p.state = 'hit';
                    p.color = '#fff';
                    p.size = 15;
                    p.life = 0.8;
                    // Visual flash on core
                    this.coreIcon.style.transform = 'scale(1.1) rotate(2deg)';
                    setTimeout(() => this.coreIcon.style.transform = 'scale(1) rotate(0)', 100);
                }

            } else if (p.state === 'blocked' || p.state === 'hit') {
                p.life -= dt * 0.003;
                p.size += dt * 0.05;
                if (p.life <= 0) {
                    this.state.particles.splice(i, 1);
                }
            }
        }
    }

    blockParticle(p, color) {
        p.state = 'blocked';
        p.color = color;
        p.size = 10;
        p.life = 1;
    }

    drawParticles() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.state.particles.forEach(p => {
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Glow effect
            if (p.state !== 'moving') {
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = p.color;
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        });
        this.ctx.globalAlpha = 1;
    }

    async startAutoRun() {
        if (this.state.isPlaying) return;
        this.state.isPlaying = true;
        this.resetSimulation();
        this.state.isPlaying = true;

        this.btnAutoRun.innerHTML = `<i class="fa-solid fa-spinner fa-spin ml-1"></i> מדגים...`;
        this.btnAutoRun.classList.replace('bg-emerald-600', 'bg-emerald-800');
        this.btnAutoRun.classList.add('cursor-not-allowed');

        const sleep = ms => new Promise(r => setTimeout(r, ms));

        try {
            this.logMessage('מתחיל יישום בקרות בשלבים (Defense in Depth)...', 'system');
            await sleep(2000);

            if(!this.state.isPlaying) return;
            this.logMessage('שלב 1: החלת בקרות ניהוליות ליצירת מעטפת...', 'info');
            this.toggleControl('management', 'm1');
            await sleep(800);
            this.toggleControl('management', 'm2');
            await sleep(2000);

            if(!this.state.isPlaying) return;
            this.logMessage('שלב 2: הוספת בקרות תפעוליות להגנת הגורם האנושי והפיזי...', 'info');
            this.toggleControl('operational', 'o1');
            await sleep(800);
            this.toggleControl('operational', 'o2');
            await sleep(2000);

            if(!this.state.isPlaying) return;
            this.logMessage('שלב 3: הפעלת שכבת הליבה הטכנית לבלימה אוטומטית...', 'info');
            this.toggleControl('technical', 't1');
            await sleep(800);
            this.toggleControl('technical', 't2');
            await sleep(2000);

            if(!this.state.isPlaying) return;
            this.logMessage('הסיכון הופחת בהצלחה לסיכון שיורי של 22%. רמה תקינה.', 'success');

        } catch (e) {
            console.error(e);
        } finally {
            this.state.isPlaying = false;
            this.btnAutoRun.innerHTML = `<i class="fa-solid fa-play ml-1"></i> הרצה אוטומטית`;
            this.btnAutoRun.classList.replace('bg-emerald-800', 'bg-emerald-600');
            this.btnAutoRun.classList.remove('cursor-not-allowed');
        }
    }

    resetSimulation() {
        this.state.isPlaying = false;
        
        Object.values(this.state.controls).forEach(category => {
            category.items.forEach(item => {
                item.active = false;
            });
        });

        this.updateUIAndRisk();
        this.logContainer.innerHTML = '';
        this.logMessage('כל הבקרות כובו. השרת חשוף שוב.', 'warning');
    }
}

// Safe Initialization Pattern
window.initChap15Sim2 = function() {
    new ControlsMatrixSim('sim-container-15-2');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim2);
} else {
    window.initChap15Sim2();
}
