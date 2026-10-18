// ----------------------------------------------------------------------
// 4. Slowloris Simulation
// ----------------------------------------------------------------------
class SimApp {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        this.tick = 0;
        
        this.server = {
            x: this.width * 0.75, y: this.height * 0.5,
            threads: [],
            maxThreads: 10
        };
        for(let i=0; i<this.server.maxThreads; i++) {
            this.server.threads.push({ state: 'FREE', timer: 0, attacker: false });
        }
        
        this.attacker = { x: this.width * 0.1, y: this.height * 0.3, active: false };
        this.legit = { x: this.width * 0.1, y: this.height * 0.7, active: true };
        
        this.packets = [];
        this.floatingTexts = [];
        
        this.ui = {
            btnToggleAttack: { x: 20, y: this.height - 50, w: 150, h: 35, text: "START SLOWLORIS", hover: false }
        };
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        this.server.x = this.width * 0.75; this.server.y = this.height * 0.5;
        this.attacker.x = this.width * 0.1; this.attacker.y = this.height * 0.3;
        this.legit.x = this.width * 0.1; this.legit.y = this.height * 0.7;
        this.ui.btnToggleAttack.y = this.height - 50;
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        this.ui.btnToggleAttack.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnToggleAttack);
    }
    
    onMouseDown(e) {
        if (this.ui.btnToggleAttack.hover) {
            this.attacker.active = !this.attacker.active;
            this.ui.btnToggleAttack.text = this.attacker.active ? "STOP SLOWLORIS" : "START SLOWLORIS";
        }
    }
    
    isInside(x, y, rect) {
        return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
    }
    
    start() {
        this.running = true;
        this.loop();
    }
    
    loop() {
        if (!this.running) return;
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
    
    update() {
        this.tick++;
        
        // Threads timeout
        this.server.threads.forEach(t => {
            if (t.state === 'BUSY') {
                t.timer--;
                if (t.timer <= 0) t.state = 'FREE';
            }
        });
        
        // Attacker Logic (Slowloris)
        if (this.attacker.active) {
            if (this.tick % 60 === 0) {
                // Try to consume a thread
                let freeThread = this.server.threads.findIndex(t => t.state === 'FREE');
                if (freeThread !== -1) {
                    this.packets.push({ source: this.attacker, type: 'SLOW_INIT', speed: 3, targetThread: freeThread });
                }
            }
            if (this.tick % 150 === 0) {
                // Keep-alive bytes
                this.server.threads.forEach((t, i) => {
                    if (t.state === 'BUSY' && t.attacker) {
                        this.packets.push({ source: this.attacker, type: 'SLOW_BYTE', speed: 1.5, targetThread: i });
                    }
                });
            }
        }
        
        // Legit User Logic (Fast HTTP)
        if (this.tick % 90 === 0) {
            this.packets.push({ source: this.legit, type: 'FAST_REQ', speed: 6 });
        }
        
        // Process Packets
        let threadHeight = 18;
        let startY = this.server.y - (this.server.maxThreads * threadHeight) / 2;
        
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i];
            if (p.x === undefined) { p.x = p.source.x + 30; p.y = p.source.y; }
            
            let ty = p.targetThread !== undefined ? startY + (p.targetThread * threadHeight) + 9 : this.server.y;
            let tx = this.server.x - 70;
            
            let dx = tx - p.x;
            let dy = ty - p.y;
            let dist = Math.hypot(dx, dy);
            
            if (dist < p.speed) {
                if (p.type === 'SLOW_INIT') {
                    if (this.server.threads[p.targetThread].state === 'FREE') {
                        this.server.threads[p.targetThread].state = 'BUSY';
                        this.server.threads[p.targetThread].attacker = true;
                        this.server.threads[p.targetThread].timer = 300; // Long timeout
                    }
                } else if (p.type === 'SLOW_BYTE') {
                    if (this.server.threads[p.targetThread].state === 'BUSY') {
                        this.server.threads[p.targetThread].timer = 300; // Reset timeout (keep-alive)
                    }
                } else if (p.type === 'FAST_REQ') {
                    let freeThread = this.server.threads.find(t => t.state === 'FREE');
                    if (freeThread) {
                        freeThread.state = 'BUSY';
                        freeThread.attacker = false;
                        freeThread.timer = 30; // Fast request, frees up quickly
                        this.floatingTexts.push({ text: "200 OK", x: tx, y: ty, life: 1, color: '#22c55e' });
                    } else {
                        this.floatingTexts.push({ text: "503 SERVICE UNAVAILABLE", x: tx, y: ty, life: 1, color: '#ef4444' });
                    }
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed;
                p.y += (dy / dist) * p.speed;
            }
        }
        
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            let ft = this.floatingTexts[i];
            ft.y -= 0.5; ft.life -= 0.02;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);
        
        // Attacker
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Attacker", this.attacker.x, this.attacker.y+5);
        ctx.fillText("(Slowloris)", this.attacker.x, this.attacker.y + 45);
        
        // Legit User
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(this.legit.x, this.legit.y, 30, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText("Legit User", this.legit.x, this.legit.y+5);
        
        // Server Threads Pool
        ctx.fillStyle = '#1e293b';
        let thW = 140;
        let thH = this.server.maxThreads * 18 + 40;
        ctx.fillRect(this.server.x - thW/2, this.server.y - thH/2, thW, thH);
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.strokeRect(this.server.x - thW/2, this.server.y - thH/2, thW, thH);
        
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Arial';
        ctx.fillText("Web Server Threads", this.server.x, this.server.y - thH/2 + 20);
        
        let activeCount = this.server.threads.filter(t => t.state === 'BUSY').length;
        
        let startY = this.server.y - thH/2 + 35;
        this.server.threads.forEach((t, i) => {
            let ty = startY + (i * 18);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(this.server.x - thW/2 + 10, ty, thW - 20, 14);
            
            if (t.state === 'BUSY') {
                ctx.fillStyle = t.attacker ? '#ef4444' : '#22c55e';
                ctx.fillRect(this.server.x - thW/2 + 10, ty, (t.timer / 300) * (thW - 20), 14);
                
                ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.textAlign = 'left';
                ctx.fillText(t.attacker ? "LOCKED (WAITING...)" : "PROCESSING...", this.server.x - thW/2 + 15, ty + 11);
                
                // Draw tiny hourglass if attacker
                if (t.attacker) {
                    ctx.fillText("⏳", this.server.x + thW/2 - 25, ty + 11);
                }
            } else {
                ctx.fillStyle = '#64748b'; ctx.font = '10px Arial'; ctx.textAlign = 'left';
                ctx.fillText("FREE", this.server.x - thW/2 + 15, ty + 11);
            }
        });
        
        if (activeCount === this.server.maxThreads) {
            ctx.fillStyle = '#ef4444'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
            ctx.fillText("SERVER DENYING NEW CONNECTIONS!", this.server.x, this.server.y + thH/2 + 25);
        }
        
        // Packets
        this.packets.forEach(p => {
            ctx.fillStyle = p.type.startsWith('SLOW') ? '#ef4444' : '#22c55e';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.type === 'SLOW_BYTE' ? 3 : 5, 0, Math.PI*2); ctx.fill();
            if (p.type === 'SLOW_BYTE') {
                ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText("X-a:b", p.x, p.y - 10);
            } else if (p.type === 'FAST_REQ') {
                ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText("GET / HTTP/1.1", p.x, p.y - 10);
            }
        });
        
        // Floating Text
        this.floatingTexts.forEach(ft => {
            ctx.fillStyle = ft.color; ctx.globalAlpha = ft.life;
            ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
            ctx.fillText(ft.text, ft.x, ft.y);
        });
        ctx.globalAlpha = 1.0;
        
        // UI
        ctx.fillStyle = this.ui.btnToggleAttack.hover ? '#334155' : (this.attacker.active ? '#ef4444' : '#1e293b');
        ctx.beginPath(); ctx.roundRect(this.ui.btnToggleAttack.x, this.ui.btnToggleAttack.y, this.ui.btnToggleAttack.w, this.ui.btnToggleAttack.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.ui.btnToggleAttack.text, this.ui.btnToggleAttack.x + this.ui.btnToggleAttack.w/2, this.ui.btnToggleAttack.y + this.ui.btnToggleAttack.h/2);
        ctx.textBaseline = 'alphabetic';
    }
}
