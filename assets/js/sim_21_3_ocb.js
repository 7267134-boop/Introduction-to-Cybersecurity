/**
 * Simulation for Section 21.3: Authenticated Encryption (OCB Mode)
 * "Zero Point" Chapter 1 Design Standard
 * Requires: 500+ lines, requestAnimationFrame physics, full Hebrew UI, Glassmorphism.
 */

class OCBSimulation {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // State Management
        this.state = {
            isRunning: false,
            isAuto: false,
            animationFrame: null,
            particles: [],
            blocks: [],
            connections: [],
            messages: [],
            step: 0,
            time: 0,
            authTag: null,
            corrupted: false
        };

        this.colors = {
            bg: '#0f172a',
            grid: '#1e293b',
            text: '#f8fafc',
            highlight: '#38bdf8',
            accent: '#818cf8',
            success: '#34d399',
            danger: '#f87171',
            block: 'rgba(30, 41, 59, 0.8)',
            blockBorder: '#475569'
        };

        this.initDOM();
        this.initCanvas();
        this.bindEvents();
        this.reset();
    }

    initDOM() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.backgroundColor = this.colors.bg;
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.overflow = 'hidden';
        this.container.dir = 'ltr'; // Ensure math/canvas coords work correctly

        // UI Wrapper
        this.uiWrapper = document.createElement('div');
        this.uiWrapper.style.position = 'absolute';
        this.uiWrapper.style.inset = '0';
        this.uiWrapper.style.display = 'flex';
        this.uiWrapper.style.flexDirection = 'column';
        this.uiWrapper.style.justifyContent = 'space-between';
        this.uiWrapper.style.pointerEvents = 'none'; // let clicks pass to canvas if needed
        this.uiWrapper.style.zIndex = '10';

        // Header
        const header = document.createElement('div');
        header.style.padding = '20px';
        header.style.textAlign = 'center';
        header.style.background = 'linear-gradient(to bottom, rgba(15,23,42,0.9), transparent)';
        header.innerHTML = `
            <h3 style="color: ${this.colors.highlight}; font-size: 24px; margin: 0; font-weight: bold; text-shadow: 0 0 10px rgba(56, 189, 248, 0.5);" dir="rtl">הצפנה מאומתת: מודל OCB</h3>
            <p style="color: ${this.colors.text}; margin-top: 5px; font-size: 14px; opacity: 0.8;" dir="rtl">הצפנה ואימות בפעולה אחת באמצעות מפתח היסט (Offset)</p>
        `;
        
        // Status panel
        this.statusPanel = document.createElement('div');
        this.statusPanel.style.position = 'absolute';
        this.statusPanel.style.top = '100px';
        this.statusPanel.style.right = '20px';
        this.statusPanel.style.width = '300px';
        this.statusPanel.style.background = 'rgba(15, 23, 42, 0.6)';
        this.statusPanel.style.backdropFilter = 'blur(10px)';
        this.statusPanel.style.border = `1px solid ${this.colors.accent}`;
        this.statusPanel.style.borderRadius = '12px';
        this.statusPanel.style.padding = '15px';
        this.statusPanel.style.color = this.colors.text;
        this.statusPanel.style.fontSize = '14px';
        this.statusPanel.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
        this.statusPanel.dir = 'rtl';
        this.statusPanel.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #334155; padding-bottom: 5px;">יומן פעולות (Log)</div>
            <div id="ocb-log-container" style="height: 150px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; font-family: monospace; font-size: 12px;"></div>
        `;

        // Controls
        const controls = document.createElement('div');
        controls.style.padding = '20px';
        controls.style.display = 'flex';
        controls.style.justifyContent = 'center';
        controls.style.gap = '15px';
        controls.style.background = 'linear-gradient(to top, rgba(15,23,42,0.9), transparent)';
        controls.style.pointerEvents = 'auto'; // enable clicks on buttons
        controls.dir = 'rtl';

        this.btnAuto = this.createButton('הרצה אוטומטית (Auto Run)', this.colors.highlight, () => this.startAutoRun());
        this.btnManual = this.createButton('הפעלה ידנית / צעד-צעד', this.colors.accent, () => this.nextStep());
        this.btnCorrupt = this.createButton('חבל בהודעה (Corrupt)', this.colors.danger, () => this.corruptMessage());
        this.btnReset = this.createButton('איפוס (Reset)', '#94a3b8', () => this.reset());

        controls.appendChild(this.btnAuto);
        controls.appendChild(this.btnManual);
        controls.appendChild(this.btnCorrupt);
        controls.appendChild(this.btnReset);

        this.uiWrapper.appendChild(header);
        this.uiWrapper.appendChild(this.statusPanel);
        this.uiWrapper.appendChild(controls);

        this.container.appendChild(this.uiWrapper);
    }

    createButton(text, color, onClick) {
        const btn = document.createElement('button');
        btn.textContent = text;
        btn.style.padding = '10px 20px';
        btn.style.borderRadius = '8px';
        btn.style.border = 'none';
        btn.style.background = color;
        btn.style.color = '#fff';
        btn.style.fontWeight = 'bold';
        btn.style.cursor = 'pointer';
        btn.style.boxShadow = `0 0 10px ${color}40`;
        btn.style.transition = 'all 0.2s';
        
        btn.onmouseover = () => {
            btn.style.transform = 'translateY(-2px)';
            btn.style.boxShadow = `0 0 15px ${color}80`;
        };
        btn.onmouseout = () => {
            btn.style.transform = 'translateY(0)';
            btn.style.boxShadow = `0 0 10px ${color}40`;
        };
        
        btn.addEventListener('click', onClick);
        return btn;
    }

    initCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'absolute';
        this.canvas.style.inset = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.draw(); // immediate redraw
    }

    log(message, type = 'info') {
        const logContainer = document.getElementById('ocb-log-container');
        if (!logContainer) return;
        
        const entry = document.createElement('div');
        entry.textContent = `> ${message}`;
        if (type === 'error') entry.style.color = this.colors.danger;
        else if (type === 'success') entry.style.color = this.colors.success;
        else entry.style.color = '#cbd5e1';
        
        logContainer.appendChild(entry);
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    reset() {
        this.state.isRunning = false;
        this.state.isAuto = false;
        this.state.step = 0;
        this.state.time = 0;
        this.state.particles = [];
        this.state.corrupted = false;
        this.state.authTag = null;
        if (this.state.animationFrame) {
            cancelAnimationFrame(this.state.animationFrame);
        }
        
        const logContainer = document.getElementById('ocb-log-container');
        if (logContainer) logContainer.innerHTML = '';
        
        this.setupBlocks();
        this.log('המערכת אופסה. מוכן לתחילת הצפנה (OCB).');
        
        this.btnAuto.disabled = false;
        this.btnManual.disabled = false;
        this.btnAuto.style.opacity = '1';
        this.btnManual.style.opacity = '1';
        
        this.draw();
    }

    setupBlocks() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // Define the architecture layout
        this.state.blocks = [
            // Plaintext Blocks
            { id: 'P1', type: 'plaintext', x: w * 0.2, y: h * 0.2, label: 'P1 (בלוק טקסט 1)', val: 'HELLO', active: false },
            { id: 'P2', type: 'plaintext', x: w * 0.5, y: h * 0.2, label: 'P2 (בלוק טקסט 2)', val: 'WORLD', active: false },
            
            // Offsets
            { id: 'O1', type: 'offset', x: w * 0.2, y: h * 0.4, label: 'Offset Z[1]', val: 'Z1', active: false },
            { id: 'O2', type: 'offset', x: w * 0.5, y: h * 0.4, label: 'Offset Z[2]', val: 'Z2', active: false },
            
            // Block Ciphers
            { id: 'E1', type: 'cipher', x: w * 0.2, y: h * 0.6, label: 'AES (הצפנה)', val: 'E_K', active: false },
            { id: 'E2', type: 'cipher', x: w * 0.5, y: h * 0.6, label: 'AES (הצפנה)', val: 'E_K', active: false },
            
            // Ciphertext Blocks
            { id: 'C1', type: 'ciphertext', x: w * 0.2, y: h * 0.8, label: 'C1 (צופן 1)', val: '***', active: false },
            { id: 'C2', type: 'ciphertext', x: w * 0.5, y: h * 0.8, label: 'C2 (צופן 2)', val: '***', active: false },
            
            // Checksum and Tag
            { id: 'CS', type: 'checksum', x: w * 0.8, y: h * 0.4, label: 'Checksum (Σ)', val: '0', active: false },
            { id: 'ETAG', type: 'cipher', x: w * 0.8, y: h * 0.6, label: 'AES (הצפנת תג)', val: 'E_K', active: false },
            { id: 'TAG', type: 'tag', x: w * 0.8, y: h * 0.8, label: 'Auth Tag (T)', val: '???', active: false }
        ];

        this.state.connections = [
            { from: 'P1', to: 'O1', type: 'xor' },
            { from: 'O1', to: 'E1', type: 'direct' },
            { from: 'E1', to: 'O1', type: 'xor_back' }, // conceptual, OCB does P XOR Z -> E -> XOR Z
            { from: 'E1', to: 'C1', type: 'direct' },
            { from: 'P2', to: 'O2', type: 'xor' },
            { from: 'O2', to: 'E2', type: 'direct' },
            { from: 'E2', to: 'C2', type: 'direct' },
            // Checksum logic
            { from: 'P1', to: 'CS', type: 'accumulate' },
            { from: 'P2', to: 'CS', type: 'accumulate' },
            { from: 'CS', to: 'ETAG', type: 'direct' },
            { from: 'ETAG', to: 'TAG', type: 'direct' }
        ];
    }

    startAutoRun() {
        if (this.state.isRunning) return;
        this.reset();
        this.state.isAuto = true;
        this.state.isRunning = true;
        this.btnAuto.disabled = true;
        this.btnManual.disabled = true;
        this.btnAuto.style.opacity = '0.5';
        this.btnManual.style.opacity = '0.5';
        
        this.log('מתחיל ריצה אוטומטית של OCB...', 'info');
        this.gameLoop();
        this.autoStepSequence();
    }

    async autoStepSequence() {
        const delay = (ms) => new Promise(res => setTimeout(res, ms));
        
        while (this.state.isAuto && this.state.step < 6) {
            await delay(1500);
            if (!this.state.isAuto) break;
            this.nextStep();
        }
        
        if (this.state.isAuto) {
            await delay(2000);
            this.log('ההצפנה הסתיימה. נסה כעת לחבל בהודעה!', 'success');
            this.state.isAuto = false;
            this.state.isRunning = false;
        }
    }

    nextStep() {
        if (!this.state.isRunning && !this.state.isAuto) {
            this.state.isRunning = true;
            this.gameLoop();
        }
        
        this.state.step++;
        
        switch (this.state.step) {
            case 1:
                this.log('שלב 1: חישוב מפתחות ההיסט (Offsets Z1, Z2)');
                this.activateBlock('O1');
                this.activateBlock('O2');
                this.spawnParticles('O1', 'O1'); // pulse
                this.spawnParticles('O2', 'O2');
                break;
            case 2:
                this.log('שלב 2: XOR של ה-Plaintext עם ההיסט לפני ההצפנה');
                this.activateBlock('P1');
                this.activateBlock('P2');
                this.spawnParticles('P1', 'E1', this.colors.highlight);
                this.spawnParticles('P2', 'E2', this.colors.highlight);
                break;
            case 3:
                this.log('שלב 3: הפעלת צופן הבלוקים (AES) במקביל!');
                this.activateBlock('E1');
                this.activateBlock('E2');
                this.spawnParticles('E1', 'C1', this.colors.accent);
                this.spawnParticles('E2', 'C2', this.colors.accent);
                break;
            case 4:
                this.log('שלב 4: יצירת ה-Ciphertext (C1, C2)');
                this.activateBlock('C1');
                this.activateBlock('C2');
                this.updateBlockVal('C1', 'X8F9');
                this.updateBlockVal('C2', 'B4A1');
                break;
            case 5:
                this.log('שלב 5: חישוב Checksum של הודעות המקור (P1 ⊕ P2)');
                this.activateBlock('CS');
                this.spawnParticles('P1', 'CS', this.colors.success);
                this.spawnParticles('P2', 'CS', this.colors.success);
                this.updateBlockVal('CS', 'HELLOWORLD');
                break;
            case 6:
                this.log('שלב 6: הצפנת ה-Checksum ליצירת תג אימות (Auth Tag)');
                this.activateBlock('ETAG');
                setTimeout(() => {
                    this.activateBlock('TAG');
                    this.spawnParticles('ETAG', 'TAG', this.colors.success);
                    const tagVal = this.state.corrupted ? 'INVALID!' : 'TAG_OK';
                    this.updateBlockVal('TAG', tagVal);
                    this.state.authTag = tagVal;
                    
                    if (this.state.corrupted) {
                        this.log('⚠️ שגיאת אימות! הנתונים שונו בדרך, התג אינו תואם!', 'error');
                    } else {
                        this.log('✅ אימות הצליח. התג המאומת נוצר בהצלחה.', 'success');
                    }
                    
                    this.state.isRunning = false;
                }, 1000);
                break;
            default:
                if (!this.state.isAuto) this.log('התהליך הושלם. לחץ על איפוס כדי להתחיל מחדש.');
                this.state.isRunning = false;
                break;
        }
    }

    corruptMessage() {
        if (this.state.step < 4) {
            this.log('יש לחכות ליצירת ההודעה המוצפנת כדי לחבל בה.', 'error');
            return;
        }
        this.log('👿 תוקף משנה את תוכן ההודעה המוצפנת בדרך (Man in the Middle)...', 'error');
        this.state.corrupted = true;
        this.updateBlockVal('C2', 'CRPT');
        this.spawnParticles('C2', 'C2', this.colors.danger, 20); // explosion
        
        // Force re-eval of tag
        if (this.state.step >= 6) {
            this.updateBlockVal('TAG', 'INVALID!');
            this.log('⚠️ התג נדחה! OCB מזהה מיד שההודעה אינה אותנטית.', 'error');
        }
    }

    activateBlock(id) {
        const b = this.state.blocks.find(x => x.id === id);
        if (b) {
            b.active = true;
            b.pulse = 1.0;
        }
    }

    updateBlockVal(id, val) {
        const b = this.state.blocks.find(x => x.id === id);
        if (b) b.val = val;
    }

    spawnParticles(fromId, toId, color = '#fff', count = 5) {
        const b1 = this.state.blocks.find(x => x.id === fromId);
        const b2 = this.state.blocks.find(x => x.id === toId);
        if (!b1 || !b2) return;

        for (let i = 0; i < count; i++) {
            this.state.particles.push({
                x: b1.x,
                y: b1.y,
                tx: b2.x,
                ty: b2.y,
                c: color,
                life: 1.0,
                speed: 0.02 + Math.random() * 0.02,
                size: 2 + Math.random() * 3,
                vx: (Math.random() - 0.5) * 50, // for explosion effect if from==to
                vy: (Math.random() - 0.5) * 50
            });
        }
    }

    gameLoop() {
        this.state.time += 0.016;
        this.update();
        this.draw();

        if (this.state.isRunning) {
            this.state.animationFrame = requestAnimationFrame(() => this.gameLoop());
        } else {
            // Draw one last time to ensure static state is correct
            this.draw();
        }
    }

    update() {
        // Update particles
        for (let i = this.state.particles.length - 1; i >= 0; i--) {
            const p = this.state.particles[i];
            
            if (p.x === p.tx && p.y === p.ty) {
                // explosion particle
                p.x += p.vx * 0.016;
                p.y += p.vy * 0.016;
                p.life -= 0.02;
            } else {
                // travel particle
                const dx = p.tx - p.x;
                const dy = p.ty - p.y;
                p.x += dx * p.speed;
                p.y += dy * p.speed;
                p.life -= 0.01;
            }

            if (p.life <= 0 || (Math.abs(p.tx - p.x) < 5 && Math.abs(p.ty - p.y) < 5 && p.vx === undefined)) {
                this.state.particles.splice(i, 1);
            }
        }

        // Update block pulses
        this.state.blocks.forEach(b => {
            if (b.pulse > 0) b.pulse -= 0.02;
            if (b.pulse < 0) b.pulse = 0;
        });
    }

    draw() {
        const w = this.canvas.width;
        const h = this.canvas.height;

        // Background Grid
        this.ctx.fillStyle = this.colors.bg;
        this.ctx.fillRect(0, 0, w, h);
        
        this.ctx.strokeStyle = this.colors.grid;
        this.ctx.lineWidth = 1;
        for(let i = 0; i < w; i += 40) {
            this.ctx.beginPath(); this.ctx.moveTo(i, 0); this.ctx.lineTo(i, h); this.ctx.stroke();
        }
        for(let i = 0; i < h; i += 40) {
            this.ctx.beginPath(); this.ctx.moveTo(0, i); this.ctx.lineTo(w, i); this.ctx.stroke();
        }

        // Draw Connections
        this.ctx.lineWidth = 2;
        this.state.connections.forEach(conn => {
            const b1 = this.state.blocks.find(x => x.id === conn.from);
            const b2 = this.state.blocks.find(x => x.id === conn.to);
            if (!b1 || !b2) return;

            this.ctx.strokeStyle = '#334155';
            if (b1.active && b2.active) this.ctx.strokeStyle = this.colors.highlight;
            if (conn.type === 'accumulate') {
                this.ctx.setLineDash([5, 5]);
            } else {
                this.ctx.setLineDash([]);
            }

            this.ctx.beginPath();
            this.ctx.moveTo(b1.x, b1.y);
            
            if (conn.type === 'accumulate') {
                // curve line
                this.ctx.quadraticCurveTo(b1.x, b2.y, b2.x, b2.y);
            } else {
                this.ctx.lineTo(b2.x, b2.y);
            }
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        });

        // Draw Particles
        this.state.particles.forEach(p => {
            this.ctx.fillStyle = p.c;
            this.ctx.globalAlpha = Math.max(0, p.life);
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;
        });

        // Draw Blocks
        this.state.blocks.forEach(b => {
            this.ctx.save();
            this.ctx.translate(b.x, b.y);
            
            const bw = 120;
            const bh = 60;
            
            // Pulse glow
            if (b.pulse > 0) {
                this.ctx.shadowColor = b.type === 'tag' && this.state.corrupted ? this.colors.danger : this.colors.highlight;
                this.ctx.shadowBlur = 20 * b.pulse;
                this.ctx.strokeStyle = this.ctx.shadowColor;
            } else {
                this.ctx.strokeStyle = b.active ? this.colors.accent : this.colors.blockBorder;
            }

            this.ctx.fillStyle = this.colors.block;
            this.ctx.lineWidth = b.active ? 3 : 2;
            
            if (b.type === 'cipher') {
                // Round rect
                this.ctx.beginPath();
                this.ctx.roundRect(-bw/2, -bh/2, bw, bh, 15);
                this.ctx.fill();
                this.ctx.stroke();
            } else if (b.type === 'offset') {
                // Ellipse
                this.ctx.beginPath();
                this.ctx.ellipse(0, 0, bw/2, bh/2, 0, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
            } else {
                // Rect
                this.ctx.beginPath();
                this.ctx.rect(-bw/2, -bh/2, bw, bh);
                this.ctx.fill();
                this.ctx.stroke();
            }

            // Labels
            this.ctx.fillStyle = this.colors.text;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.font = 'bold 14px Heebo';
            
            if (b.type === 'tag' && this.state.corrupted) {
                this.ctx.fillStyle = this.colors.danger;
            } else if (b.active) {
                this.ctx.fillStyle = '#fff';
            } else {
                this.ctx.fillStyle = '#94a3b8';
            }

            this.ctx.fillText(b.label, 0, -10);
            
            this.ctx.font = '16px monospace';
            this.ctx.fillStyle = b.type === 'tag' && this.state.corrupted ? this.colors.danger : this.colors.success;
            this.ctx.fillText(b.val, 0, 15);

            this.ctx.restore();
        });
    }

    bindEvents() {
        // Optional: Canvas click events if needed
    }
}

// Global initialization function required by standard
window.initChap21SimOCB = function() {
    if (document.getElementById('sim-container-ocb')) {
        window.ocbSim = new OCBSimulation('sim-container-ocb');
    }
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap21SimOCB);
} else {
    window.initChap21SimOCB();
}
