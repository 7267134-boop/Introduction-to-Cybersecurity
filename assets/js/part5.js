// ----------------------------------------------------------------------
// 5. Reflection & Amplification Simulation
// ----------------------------------------------------------------------
class SimReflection {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        this.tick = 0;
        this.attackActive = false;
        
        this.attacker = { x: this.width * 0.1, y: this.height * 0.8, pulse: 0 };
        this.victim = { x: this.width * 0.9, y: this.height * 0.8, bandwidth: 0, maxBandwidth: 15000, status: 'ONLINE' };
        
        this.reflectors = [];
        for (let i = 0; i < 4; i++) {
            this.reflectors.push({
                x: this.width * 0.5,
                y: this.height * 0.15 + (i * 50),
                pulse: 0
            });
        }
        
        this.packets = [];
        this.particles = [];
        this.floatingTexts = [];
        
        // Stats
        this.stats = { requestsSent: 0, bytesSent: 0, bytesReceived: 0, currentBAF: 0 };
        
        this.ui = {
            btnLaunch: { x: 20, y: this.height - 50, w: 120, h: 35, text: "LAUNCH ATTACK", hover: false }
        };
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        this.attacker.x = this.width * 0.1; this.attacker.y = this.height * 0.8;
        this.victim.x = this.width * 0.9; this.victim.y = this.height * 0.8;
        this.reflectors.forEach((r, i) => {
            r.x = this.width * 0.5;
            r.y = this.height * 0.15 + (i * 50);
        });
        this.ui.btnLaunch.y = this.height - 50;
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        this.ui.btnLaunch.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnLaunch);
    }
    
    onMouseDown(e) {
        if (this.ui.btnLaunch.hover) {
            this.attackActive = !this.attackActive;
            this.ui.btnLaunch.text = this.attackActive ? "STOP ATTACK" : "LAUNCH ATTACK";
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
        
        // Decay pulses
        if (this.attacker.pulse > 0) this.attacker.pulse -= 0.05;
        this.reflectors.forEach(r => { if (r.pulse > 0) r.pulse -= 0.05; });
        this.victim.bandwidth = Math.max(0, this.victim.bandwidth - 300);
        
        if (this.attackActive && this.tick % 10 === 0) {
            // Send spoofed request
            let r = this.reflectors[Math.floor(Math.random() * this.reflectors.length)];
            this.attacker.pulse = 1.0;
            this.packets.push({
                x: this.attacker.x, y: this.attacker.y - 30,
                tx: r.x, ty: r.y,
                speed: 8, type: 'REQ', sizeBytes: 64, targetReflector: r
            });
            this.stats.requestsSent++;
            this.stats.bytesSent += 64;
        }
        
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i];
            let dx = p.tx - p.x;
            let dy = p.ty - p.y;
            let dist = Math.hypot(dx, dy);
            
            if (dist < p.speed) {
                if (p.type === 'REQ') {
                    // Reflector hit, send massive response to victim
                    p.targetReflector.pulse = 1.0;
                    this.floatingTexts.push({ text: "ANY?", x: p.tx - 20, y: p.ty, life: 1, color: '#eab308' });
                    
                    let ampSize = 3000 + Math.random() * 1000;
                    this.packets.push({
                        x: p.tx, y: p.ty,
                        tx: this.victim.x, ty: this.victim.y - 30,
                        speed: 5, type: 'RES', sizeBytes: ampSize
                    });
                } else if (p.type === 'RES') {
                    // Victim hit
                    this.victim.bandwidth += p.sizeBytes;
                    this.stats.bytesReceived += p.sizeBytes;
                    for (let j=0; j<5; j++) {
                        this.particles.push({
                            x: this.victim.x, y: this.victim.y - 30,
                            vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10,
                            life: 1, size: Math.random()*4+2, color: '#ef4444'
                        });
                    }
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed;
                p.y += (dy / dist) * p.speed;
            }
        }
        
        this.stats.currentBAF = this.stats.bytesSent > 0 ? (this.stats.bytesReceived / this.stats.bytesSent).toFixed(1) : 0;
        this.victim.status = this.victim.bandwidth > this.victim.maxBandwidth * 0.8 ? 'CRITICAL (PIPE FULL)' : 'ONLINE';
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let pt = this.particles[i];
            pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.05;
            if (pt.life <= 0) this.particles.splice(i, 1);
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
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = `rgba(239, 68, 68, ${this.attacker.pulse > 0 ? 1 : 0.5})`; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Attacker", this.attacker.x, this.attacker.y+5);
        ctx.fillStyle = '#eab308'; ctx.fillText("Spoofed IP!", this.attacker.x, this.attacker.y + 50);
        
        // Victim
        let vColor = this.victim.status === 'ONLINE' ? '#3b82f6' : '#ef4444';
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.victim.x, this.victim.y, 40, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = vColor; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText("Victim", this.victim.x, this.victim.y+5);
        
        // ISP Pipe Bottleneck
        ctx.fillStyle = '#334155'; ctx.fillRect(this.victim.x - 30, this.victim.y - 80, 60, 10);
        let bwRatio = Math.min(1, this.victim.bandwidth / this.victim.maxBandwidth);
        ctx.fillStyle = bwRatio > 0.8 ? '#ef4444' : '#22c55e';
        ctx.fillRect(this.victim.x - 30, this.victim.y - 80, 60 * bwRatio, 10);
        ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("ISP Link Capacity", this.victim.x, this.victim.y - 85);
        
        // Reflectors
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("DNS Reflectors (Amplifiers)", this.width * 0.5, this.height * 0.1);
        this.reflectors.forEach(r => {
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(r.x, r.y, 20, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = `rgba(168, 85, 247, ${r.pulse > 0 ? 1 : 0.5})`; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("DNS", r.x, r.y+4);
        });
        
        // Packets
        this.packets.forEach(p => {
            if (p.type === 'REQ') {
                ctx.fillStyle = '#eab308';
                ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText("64B", p.x, p.y - 5);
            } else {
                ctx.fillStyle = '#ef4444';
                // Draw large block for massive response
                let s = Math.min(20, p.sizeBytes / 150);
                ctx.fillRect(p.x - s/2, p.y - s/2, s, s);
                ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText(Math.floor(p.sizeBytes) + "B", p.x, p.y - s - 5);
            }
        });
        
        // Particles & Text
        this.particles.forEach(pt => {
            ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life);
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalAlpha = 1.0;
        
        this.floatingTexts.forEach(ft => {
            ctx.fillStyle = ft.color; ctx.globalAlpha = Math.max(0, ft.life);
            ctx.font = 'bold 12px Arial'; ctx.fillText(ft.text, ft.x, ft.y);
        });
        ctx.globalAlpha = 1.0;
        
        // Stats HUD
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(this.width - 220, 20, 200, 100, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '12px Courier New';
        let sy = 40; let sx = this.width - 210;
        ctx.fillText(`Attack Stats:`, sx, sy);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Reqs Sent:  ${this.stats.requestsSent}`, sx, sy + 20);
        ctx.fillText(`Bytes Sent: ${this.stats.bytesSent} B`, sx, sy + 35);
        ctx.fillStyle = '#ef4444';
        ctx.fillText(`Bytes Rcvd: ${this.stats.bytesReceived} B`, sx, sy + 50);
        ctx.fillStyle = '#eab308';
        ctx.fillText(`BAF (x):    ${this.stats.currentBAF}`, sx, sy + 65);
        
        // UI
        ctx.fillStyle = this.ui.btnLaunch.hover ? '#334155' : (this.attackActive ? '#ef4444' : '#1e293b');
        ctx.beginPath(); ctx.roundRect(this.ui.btnLaunch.x, this.ui.btnLaunch.y, this.ui.btnLaunch.w, this.ui.btnLaunch.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.ui.btnLaunch.text, this.ui.btnLaunch.x + this.ui.btnLaunch.w/2, this.ui.btnLaunch.y + this.ui.btnLaunch.h/2);
        ctx.textBaseline = 'alphabetic';
    }
}
