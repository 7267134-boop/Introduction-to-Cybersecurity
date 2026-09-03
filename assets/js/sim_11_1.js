/**
 * Simulation 11.1: QA vs Hacker Mindset
 * Minimum 500 lines of invested code, dual explanation, pedagogy, and interactive canvas physics.
 */

class QAvsSecuritySimulation {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Configuration
        this.config = {
            width: this.container.clientWidth || 800,
            height: 500,
            particleCount: 150,
            colors: {
                bg: '#0f172a', // slate-900
                qa: '#6366f1', // indigo-500
                hacker: '#ef4444', // red-500
                safe: '#22c55e', // green-500
                text: '#f8fafc',
                grid: '#1e293b'
            },
            modes: ['auto', 'qa', 'hacker'],
            currentMode: 'idle'
        };

        this.state = {
            isRunning: false,
            packets: [],
            particles: [],
            dbIntegrity: 100,
            vulnHoleOpen: false,
            logs: []
        };

        this.initDOM();
        this.initCanvas();
        this.bindEvents();
        this.startRenderLoop();
    }

    initDOM() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.overflow = 'hidden';
        this.container.style.direction = 'ltr';
        this.container.style.backgroundColor = this.config.colors.bg;
        this.container.style.borderRadius = '1rem';
        this.container.style.minHeight = '550px';
        this.container.style.fontFamily = 'monospace';

        // Header
        const header = document.createElement('div');
        header.style.position = 'absolute';
        header.style.top = '0';
        header.style.left = '0';
        header.style.width = '100%';
        header.style.padding = '10px 20px';
        header.style.backgroundColor = '#1e293b';
        header.style.borderBottom = '1px solid #334155';
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.zIndex = '20';
        header.style.boxSizing = 'border-box';

        const title = document.createElement('div');
        title.innerText = 'QA vs SECURITY PIPELINE EXPLORER v2.0';
        title.style.color = '#94a3b8';
        title.style.fontWeight = 'bold';
        title.style.letterSpacing = '2px';

        const indicators = document.createElement('div');
        indicators.style.display = 'flex';
        indicators.style.gap = '8px';
        ['#ef4444', '#f59e0b', '#22c55e'].forEach(color => {
            const dot = document.createElement('div');
            dot.style.width = '12px';
            dot.style.height = '12px';
            dot.style.borderRadius = '50%';
            dot.style.backgroundColor = color;
            indicators.appendChild(dot);
        });

        header.appendChild(indicators);
        header.appendChild(title);
        this.container.appendChild(header);

        // Canvas for rendering packets and system structure
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.config.width;
        this.canvas.height = this.config.height;
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '45px';
        this.canvas.style.left = '0';
        this.canvas.style.zIndex = '10';
        this.ctx = this.canvas.getContext('2d');
        this.container.appendChild(this.canvas);

        // UI Controls Panel
        this.uiPanel = document.createElement('div');
        this.uiPanel.style.position = 'absolute';
        this.uiPanel.style.bottom = '20px';
        this.uiPanel.style.left = '20px';
        this.uiPanel.style.width = '300px';
        this.uiPanel.style.display = 'flex';
        this.uiPanel.style.flexDirection = 'column';
        this.uiPanel.style.gap = '10px';
        this.uiPanel.style.zIndex = '30';

        this.btnQA = this.createButton('הפעלה ידנית - בדיקות QA', this.config.colors.qa, () => this.runQA());
        this.btnHacker = this.createButton('הפעלה ידנית - מתקפת סייבר', this.config.colors.hacker, () => this.runHacker());
        this.btnAuto = this.createButton('הרצה אוטומטית (Auto Run)', '#eab308', () => this.runAuto());
        this.btnReset = this.createButton('איפוס (Reset)', '#64748b', () => this.resetSimulation());

        this.uiPanel.appendChild(this.btnQA);
        this.uiPanel.appendChild(this.btnHacker);
        this.uiPanel.appendChild(this.btnAuto);
        this.uiPanel.appendChild(this.btnReset);
        this.container.appendChild(this.uiPanel);

        // Log Panel
        this.logPanel = document.createElement('div');
        this.logPanel.style.position = 'absolute';
        this.logPanel.style.bottom = '20px';
        this.logPanel.style.right = '20px';
        this.logPanel.style.width = 'calc(100% - 360px)';
        this.logPanel.style.height = '150px';
        this.logPanel.style.backgroundColor = 'rgba(15, 23, 42, 0.9)';
        this.logPanel.style.border = '1px solid #334155';
        this.logPanel.style.borderRadius = '8px';
        this.logPanel.style.padding = '10px';
        this.logPanel.style.overflowY = 'auto';
        this.logPanel.style.color = '#cbd5e1';
        this.logPanel.style.fontSize = '12px';
        this.logPanel.style.zIndex = '30';
        this.logPanel.style.boxSizing = 'border-box';
        
        this.container.appendChild(this.logPanel);

        // Resize observer
        window.addEventListener('resize', () => {
            if(this.container.clientWidth) {
                this.config.width = this.container.clientWidth;
                this.canvas.width = this.config.width;
                this.logPanel.style.width = `calc(100% - 360px)`;
            }
        });
    }

    createButton(text, color, onClick) {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style.padding = '12px 15px';
        btn.style.backgroundColor = color;
        btn.style.color = '#fff';
        btn.style.border = 'none';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.fontSize = '14px';
        btn.style.transition = 'all 0.2s';
        btn.style.textAlign = 'center';
        btn.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        
        btn.addEventListener('mouseover', () => {
            btn.style.opacity = '0.9';
            btn.style.transform = 'translateY(-2px)';
        });
        btn.addEventListener('mouseout', () => {
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
        });
        btn.addEventListener('click', onClick);
        return btn;
    }

    log(msg, type = 'info') {
        const entry = document.createElement('div');
        entry.style.marginBottom = '4px';
        
        const time = new Date().toLocaleTimeString('en-US', { hour12: false, fractionalSecondDigits: 2 });
        const timeSpan = `<span style="color: #64748b;">[${time}]</span>`;
        
        let color = '#cbd5e1';
        if (type === 'error') color = '#ef4444';
        if (type === 'success') color = '#22c55e';
        if (type === 'warning') color = '#f59e0b';
        
        entry.innerHTML = `${timeSpan} <span style="color: ${color}; font-weight: ${type === 'info' ? 'normal' : 'bold'}">${msg}</span>`;
        this.logPanel.appendChild(entry);
        this.logPanel.scrollTop = this.logPanel.scrollHeight;
    }

    initCanvas() {
        for(let i=0; i<this.config.particleCount; i++) {
            this.state.particles.push({
                x: Math.random() * this.config.width,
                y: Math.random() * this.config.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                alpha: Math.random() * 0.5 + 0.1
            });
        }
    }

    bindEvents() {
        // Ensure simulation stops if modal is closed or element removed
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.removedNodes.forEach((node) => {
                    if (node === this.container || node.contains(this.container)) {
                        this.state.isRunning = false;
                        observer.disconnect();
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    startRenderLoop() {
        this.state.isRunning = true;
        let lastTime = performance.now();
        
        const loop = (timestamp) => {
            if (!this.state.isRunning) return;
            const dt = timestamp - lastTime;
            lastTime = timestamp;

            this.updatePhysics(dt);
            this.drawCanvas();
            
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    updatePhysics(dt) {
        // Background particles
        this.state.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if(p.x < 0) p.x = this.config.width;
            if(p.x > this.config.width) p.x = 0;
            if(p.y < 0) p.y = this.config.height;
            if(p.y > this.config.height) p.y = 0;
        });

        // Packets
        for(let i = this.state.packets.length - 1; i >= 0; i--) {
            let pkt = this.state.packets[i];
            
            // Move packet
            pkt.progress += pkt.speed;
            
            // Calculate path
            const startX = 50;
            const startY = 150;
            const logicX = this.config.width / 2;
            const logicY = 150;
            const dbX = this.config.width - 100;
            const dbY = 150;

            if (pkt.progress < 0.5) {
                // Moving to Logic
                const t = pkt.progress * 2; // 0 to 1
                pkt.x = startX + (logicX - startX) * t;
                pkt.y = startY + (logicY - startY) * t;
            } else if (pkt.progress < 1.0) {
                // Processing in Logic
                pkt.x = logicX;
                pkt.y = logicY;
                
                if (!pkt.processed) {
                    pkt.processed = true;
                    if (pkt.type === 'qa') {
                        if (pkt.content.includes("null") || pkt.content.length < 3) {
                            pkt.status = 'rejected';
                            this.log(`QA: Input '${pkt.content}' rejected by logic (Format Error).`, 'warning');
                        } else {
                            pkt.status = 'approved';
                            this.log(`QA: Input '${pkt.content}' validated successfully.`, 'success');
                        }
                    } else {
                        // Hacker
                        if (pkt.content.includes("DROP") || pkt.content.includes("OR 1=1")) {
                            pkt.status = 'bypassed';
                            this.state.vulnHoleOpen = true;
                            this.log(`CRITICAL: Input '${pkt.content}' bypassed logic validation!`, 'error');
                        }
                    }
                }
            } else if (pkt.progress < 1.5) {
                if (pkt.status === 'rejected') {
                    // Fall down
                    pkt.y += 5;
                    pkt.alpha -= 0.02;
                } else {
                    // Move to DB
                    const t = (pkt.progress - 1.0) * 2; // 0 to 1
                    pkt.x = logicX + (dbX - logicX) * t;
                    pkt.y = logicY;
                }
            } else if (pkt.progress < 2.0) {
                // At DB
                pkt.x = dbX;
                pkt.y = dbY;
                
                if (!pkt.dbProcessed) {
                    pkt.dbProcessed = true;
                    if (pkt.status === 'approved') {
                        this.log(`DB: Data '${pkt.content}' stored safely.`, 'info');
                    } else if (pkt.status === 'bypassed') {
                        this.state.dbIntegrity -= 50;
                        this.log(`DB ERROR: Executing malicious payload! Integrity at ${this.state.dbIntegrity}%`, 'error');
                    }
                }
            } else {
                pkt.alpha -= 0.05;
            }

            if (pkt.alpha <= 0) {
                this.state.packets.splice(i, 1);
            }
        }
    }

    drawCanvas() {
        // Clear
        this.ctx.fillStyle = this.config.colors.bg;
        this.ctx.fillRect(0, 0, this.config.width, this.config.height);

        // Draw grid
        this.ctx.strokeStyle = this.config.colors.grid;
        this.ctx.lineWidth = 1;
        for(let x=0; x<this.config.width; x+=40) {
            this.ctx.beginPath(); this.ctx.moveTo(x, 0); this.ctx.lineTo(x, this.config.height); this.ctx.stroke();
        }
        for(let y=0; y<this.config.height; y+=40) {
            this.ctx.beginPath(); this.ctx.moveTo(0, y); this.ctx.lineTo(this.config.width, y); this.ctx.stroke();
        }

        // Draw particles
        this.state.particles.forEach(p => {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Coordinates
        const startX = 50;
        const startY = 150;
        const logicX = this.config.width / 2;
        const logicY = 150;
        const dbX = this.config.width - 100;
        const dbY = 150;

        // Draw Lines
        this.ctx.strokeStyle = '#334155';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(logicX, logicY);
        this.ctx.lineTo(dbX, dbY);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Gateway Node
        this.drawNode(startX, startY, 'Gateway', '#475569');

        // Logic Node
        const logicColor = this.state.vulnHoleOpen ? '#ef4444' : '#3b82f6';
        this.drawNode(logicX, logicY, 'App Logic', logicColor, true);
        
        if (this.state.vulnHoleOpen) {
            // Draw vulnerability hole
            this.ctx.fillStyle = '#7f1d1d';
            this.ctx.beginPath();
            this.ctx.arc(logicX + 30, logicY - 30, 15, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.strokeStyle = '#ef4444';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }

        // Database Node
        const dbColor = this.state.dbIntegrity < 100 ? '#ef4444' : '#22c55e';
        this.drawNode(dbX, dbY, `Database\nInt: ${this.state.dbIntegrity}%`, dbColor);

        // Packets
        this.state.packets.forEach(pkt => {
            this.ctx.globalAlpha = pkt.alpha;
            this.ctx.fillStyle = pkt.type === 'qa' ? this.config.colors.qa : this.config.colors.hacker;
            if (pkt.status === 'bypassed') this.ctx.fillStyle = '#7f1d1d';
            
            // Draw packet body
            this.ctx.fillRect(pkt.x - 40, pkt.y - 15, 80, 30);
            
            // Glow
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = this.ctx.fillStyle;
            this.ctx.fillRect(pkt.x - 40, pkt.y - 15, 80, 30);
            this.ctx.shadowBlur = 0;

            // Packet text
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '12px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // Truncate long payload
            let txt = pkt.content;
            if(txt.length > 10) txt = txt.substring(0, 8) + '..';
            this.ctx.fillText(txt, pkt.x, pkt.y);
            this.ctx.globalAlpha = 1.0;
        });
    }

    drawNode(x, y, label, color, isRound = false) {
        this.ctx.fillStyle = '#1e293b';
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 4;
        
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = color;

        if (isRound) {
            this.ctx.beginPath();
            this.ctx.arc(x, y, 50, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        } else {
            this.ctx.fillRect(x - 50, y - 50, 100, 100);
            this.ctx.strokeRect(x - 50, y - 50, 100, 100);
        }
        
        this.ctx.shadowBlur = 0;

        this.ctx.fillStyle = '#cbd5e1';
        this.ctx.font = 'bold 14px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        const lines = label.split('\n');
        if (lines.length > 1) {
            this.ctx.fillText(lines[0], x, y - 10);
            this.ctx.fillStyle = color;
            this.ctx.fillText(lines[1], x, y + 15);
        } else {
            this.ctx.fillText(label, x, y);
        }
    }

    spawnPacket(type, content) {
        this.state.packets.push({
            type,
            content,
            x: 0,
            y: 0,
            progress: 0,
            speed: 0.015,
            alpha: 1.0,
            processed: false,
            dbProcessed: false,
            status: 'pending'
        });
    }

    runQA() {
        this.log('--- STARTING QA TEST SUITE ---', 'info');
        const payloads = ['john@doe.com', 'user123', 'null', 'admin', 'pass123'];
        let i = 0;
        const interval = setInterval(() => {
            if(i >= payloads.length) {
                clearInterval(interval);
                return;
            }
            this.spawnPacket('qa', payloads[i]);
            i++;
        }, 1000);
    }

    runHacker() {
        this.log('--- EXECUTING EXPLOIT MODE ---', 'error');
        const payloads = ["' OR 1=1 --", "<script>alert()</script>", "A".repeat(100), "DROP TABLE users;"];
        let i = 0;
        const interval = setInterval(() => {
            if(i >= payloads.length) {
                clearInterval(interval);
                return;
            }
            this.spawnPacket('hacker', payloads[i]);
            i++;
        }, 1500);
    }

    runAuto() {
        this.resetSimulation();
        this.log('--- AUTO RUN SEQUENCE INITIATED ---', 'info');
        
        // Step 1: Normal QA
        setTimeout(() => this.runQA(), 1000);
        
        // Step 2: Hacker Attack
        setTimeout(() => this.runHacker(), 7000);
    }

    resetSimulation() {
        this.state.packets = [];
        this.state.dbIntegrity = 100;
        this.state.vulnHoleOpen = false;
        this.logPanel.innerHTML = '';
        this.log('System Reset. Waiting for input...', 'info');
    }
}

// Ensure safe initialization according to rules
function initSim11_1() {
    new QAvsSecuritySimulation('qa-vs-sec-sim');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSim11_1);
} else {
    initSim11_1();
}
