// ----------------------------------------------------------------------
// 1. Botnet DoS Attack Simulation (Intro)
// ----------------------------------------------------------------------
class SimIntro {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        // --- CORE STATES ---
        this.tick = 0;
        this.attackActive = false;
        this.attackIntensity = 1; // 1 to 10
        
        // --- ENTITIES ---
        this.attacker = { x: this.width * 0.15, y: this.height * 0.4, radius: 35, glowTimer: 0 };
        this.victim = {
            x: this.width * 0.65, y: this.height * 0.5, radius: 50,
            hp: 100, maxHp: 100, cpu: 0, ram: 0, bandwidth: 0,
            cpuHistory: new Array(50).fill(0), status: 'ONLINE'
        };
        this.bots = []; this.packets = []; this.particles = []; this.floatingTexts = [];
        
        // UI Elements
        this.ui = {
            btnStart: { x: 20, y: this.height - 60, w: 120, h: 40, text: "LAUNCH DOS", hover: false },
            btnStop: { x: 150, y: this.height - 60, w: 120, h: 40, text: "STOP DOS", hover: false },
            slider: { x: 290, y: this.height - 40, w: 150, h: 10, value: 5, handleX: 365, drag: false }
        };
        
        this.initBots();
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
        this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
        this.canvas.addEventListener('mouseleave', this.onMouseUp.bind(this));
    }
    
    initBots() {
        for (let i = 0; i < 25; i++) {
            this.bots.push({
                x: this.width * 0.35 + (Math.random() * this.width * 0.15),
                y: this.height * 0.1 + (Math.random() * this.height * 0.7),
                radius: 12 + Math.random() * 8, state: 'IDLE', targetDelay: Math.random() * 100, pulse: 0
            });
        }
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        this.attacker.x = this.width * 0.15; this.attacker.y = this.height * 0.4;
        this.victim.x = this.width * 0.65; this.victim.y = this.height * 0.5;
        this.ui.btnStart.y = this.height - 60; this.ui.btnStop.y = this.height - 60; this.ui.slider.y = this.height - 40;
        this.bots.forEach(b => {
            b.x = this.width * 0.35 + (Math.random() * this.width * 0.15);
            b.y = this.height * 0.1 + (Math.random() * this.height * 0.7);
        });
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top;
        this.ui.btnStart.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnStart);
        this.ui.btnStop.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnStop);
        if (this.ui.slider.drag) {
            let nx = Math.max(this.ui.slider.x, Math.min(this.mouseX, this.ui.slider.x + this.ui.slider.w));
            this.ui.slider.handleX = nx;
            this.attackIntensity = Math.ceil(((nx - this.ui.slider.x) / this.ui.slider.w) * 9) + 1;
        }
    }
    
    onMouseDown(e) {
        if (this.ui.btnStart.hover) {
            this.attackActive = true;
            this.bots.forEach(b => { if (b.state === 'IDLE') b.state = 'SCANNING'; });
            this.addFloatingText("BOTNET ACTIVATED", this.attacker.x, this.attacker.y - 50, '#ef4444');
        }
        if (this.ui.btnStop.hover) {
            this.attackActive = false;
            this.bots.forEach(b => { b.state = 'IDLE'; b.pulse = 0; });
            this.packets = [];
            this.addFloatingText("ATTACK HALTED", this.attacker.x, this.attacker.y - 50, '#10b981');
        }
        if (Math.hypot(this.mouseX - this.ui.slider.handleX, this.mouseY - this.ui.slider.y) < 15) this.ui.slider.drag = true;
    }
    
    onMouseUp(e) { this.ui.slider.drag = false; }
    
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    
    addFloatingText(text, x, y, color) { this.floatingTexts.push({ text, x, y, color, life: 1.0 }); }
    
    addParticle(x, y, color, type = 'explode') {
        let count = type === 'explode' ? 10 : 1;
        for(let i=0; i<count; i++) this.particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 1.0, color: color, size: Math.random() * 3 + 1 });
    }
    
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        this.bots.forEach(bot => {
            bot.pulse += 0.1;
            if (this.attackActive) {
                if (bot.state === 'SCANNING') {
                    bot.targetDelay--;
                    if (bot.targetDelay <= 0) { bot.state = 'COMPROMISED'; bot.targetDelay = 50 + Math.random() * 50; this.addParticle(bot.x, bot.y, '#a855f7'); }
                } else if (bot.state === 'COMPROMISED') {
                    bot.targetDelay--;
                    if (bot.targetDelay <= 0) bot.state = 'ATTACKING';
                } else if (bot.state === 'ATTACKING') {
                    let mod = Math.max(1, 20 - this.attackIntensity);
                    if (this.tick % Math.floor(mod + Math.random() * 10) === 0) {
                        this.packets.push({ x: bot.x, y: bot.y, tx: this.victim.x + (Math.random() * 40 - 20), ty: this.victim.y + (Math.random() * 40 - 20), speed: 4 + (this.attackIntensity * 0.5), type: 'malicious', wobble: Math.random() * Math.PI * 2 });
                    }
                }
            }
        });
        
        if (this.tick % 40 === 0 && this.victim.hp > 0) this.packets.push({ x: this.width * 0.5, y: this.height * 0.9, tx: this.victim.x, ty: this.victim.y, speed: 3, type: 'legit', wobble: 0 });
        
        let hitCount = 0; let legitHitCount = 0;
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; let dx = p.tx - p.x; let dy = p.ty - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) {
                if (p.type === 'malicious') { hitCount++; this.addParticle(p.tx, p.ty, '#ef4444', 'spark'); } 
                else if (p.type === 'legit') {
                    legitHitCount++; this.addParticle(p.tx, p.ty, '#22c55e', 'spark');
                    if (this.victim.status === 'OFFLINE') this.addFloatingText("TIMEOUT", p.tx, p.ty - 20, '#f59e0b');
                    else this.addFloatingText("200 OK", p.tx, p.ty - 20, '#22c55e');
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed;
                if (p.type === 'malicious') { p.wobble += 0.2; p.x += Math.sin(p.wobble) * 2; p.y += Math.cos(p.wobble) * 2; }
            }
        }
        
        if (hitCount > 0) {
            this.victim.cpu = Math.min(100, this.victim.cpu + hitCount * 5);
            this.victim.ram = Math.min(100, this.victim.ram + hitCount * 3);
            this.victim.hp -= hitCount * 0.5;
            this.victim.bandwidth = Math.min(100, hitCount * 15);
        } else {
            this.victim.cpu = Math.max(0, this.victim.cpu - 2);
            this.victim.ram = Math.max(0, this.victim.ram - 0.5);
            this.victim.bandwidth = Math.max(0, this.victim.bandwidth - 5);
            if (!this.attackActive && this.victim.hp < this.victim.maxHp) this.victim.hp = Math.min(this.victim.maxHp, this.victim.hp + 0.1);
        }
        
        if (this.victim.hp <= 0) {
            this.victim.hp = 0;
            if (this.victim.status !== 'OFFLINE') {
                this.victim.status = 'OFFLINE';
                this.addParticle(this.victim.x, this.victim.y, '#ef4444', 'explode');
                this.addFloatingText("SERVER CRASH", this.victim.x, this.victim.y - 60, '#ef4444');
            }
        } else { this.victim.status = this.victim.cpu > 80 ? 'STRUGGLING' : 'ONLINE'; }
        
        if (this.tick % 5 === 0) { this.victim.cpuHistory.shift(); this.victim.cpuHistory.push(this.victim.cpu); }
        
        for (let i = this.particles.length - 1; i >= 0; i--) { let pt = this.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.02; if (pt.life <= 0) this.particles.splice(i, 1); }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) { let ft = this.floatingTexts[i]; ft.y -= 1; ft.life -= 0.02; if (ft.life <= 0) this.floatingTexts.splice(i, 1); }
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, this.width, this.height);
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'; ctx.lineWidth = 1;
        for (let x = 0; x < this.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke(); }
        for (let y = 0; y < this.height; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke(); }
        
        if (this.attackActive) {
            ctx.lineWidth = 1;
            this.bots.forEach(b => {
                if (b.state === 'COMPROMISED' || b.state === 'ATTACKING') {
                    ctx.strokeStyle = `rgba(168, 85, 247, ${0.1 + Math.sin(this.tick*0.1)*0.05})`;
                    ctx.beginPath(); ctx.moveTo(this.attacker.x, this.attacker.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            });
        }
        
        this.packets.forEach(p => {
            if (p.type === 'malicious') { ctx.fillStyle = '#ef4444'; ctx.shadowBlur = 10; ctx.shadowColor = '#ef4444'; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0; } 
            else { ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill(); }
        });
        
        this.bots.forEach(b => {
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI*2); ctx.fill();
            if (b.state === 'IDLE') { ctx.strokeStyle = '#64748b'; } 
            else if (b.state === 'SCANNING') { ctx.strokeStyle = '#eab308'; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius + Math.abs(Math.sin(b.pulse))*5, 0, Math.PI*2); ctx.stroke(); } 
            else if (b.state === 'COMPROMISED') { ctx.strokeStyle = '#a855f7'; } 
            else if (b.state === 'ATTACKING') {
                ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius + Math.abs(Math.sin(b.pulse*3))*8, 0, Math.PI*2); ctx.fillStyle = `rgba(239, 68, 68, 0.2)`; ctx.fill();
            }
            ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI*2); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.textAlign = 'center'; ctx.fillText("IoT", b.x, b.y + 3);
        });
        
        this.attacker.glowTimer += 0.05; let aGlow = Math.abs(Math.sin(this.attacker.glowTimer)) * 20;
        ctx.shadowBlur = aGlow; ctx.shadowColor = '#a855f7'; ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, this.attacker.radius, 0, Math.PI*2); ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#a855f7'; ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText("C&C", this.attacker.x, this.attacker.y - 5); ctx.font = '12px Arial'; ctx.fillText("Master", this.attacker.x, this.attacker.y + 12);
        
        let vColor = this.victim.status === 'ONLINE' ? '#3b82f6' : (this.victim.status === 'STRUGGLING' ? '#f59e0b' : '#ef4444');
        ctx.shadowBlur = 15; ctx.shadowColor = vColor; ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(this.victim.x, this.victim.y, this.victim.radius, 0, Math.PI*2); ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = vColor; ctx.stroke(); ctx.shadowBlur = 0;
        
        ctx.fillStyle = '#fff'; ctx.fillRect(this.victim.x - 15, this.victim.y - 20, 30, 40);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(this.victim.x - 10, this.victim.y - 15, 20, 5); ctx.fillRect(this.victim.x - 10, this.victim.y - 5, 20, 5); ctx.fillRect(this.victim.x - 10, this.victim.y + 5, 20, 5);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText("Victim", this.victim.x, this.victim.y - 60);
        
        ctx.textAlign = 'left'; ctx.font = '12px Courier New'; ctx.fillStyle = '#94a3b8';
        let hx = this.victim.x + 60; let hy = this.victim.y - 40;
        ctx.fillText(`STATUS: ${this.victim.status}`, hx, hy); ctx.fillText(`CPU:    ${this.victim.cpu.toFixed(1)}%`, hx, hy + 15); ctx.fillText(`RAM:    ${this.victim.ram.toFixed(1)}%`, hx, hy + 30); ctx.fillText(`BW:     ${this.victim.bandwidth.toFixed(1)} Mbps`, hx, hy + 45);
        
        ctx.fillStyle = '#334155'; ctx.fillRect(this.victim.x - 40, this.victim.y + 60, 80, 8);
        ctx.fillStyle = vColor; ctx.fillRect(this.victim.x - 40, this.victim.y + 60, 80 * (this.victim.hp / this.victim.maxHp), 8);
        
        ctx.strokeStyle = '#334155'; ctx.strokeRect(hx, hy + 60, 100, 40); ctx.beginPath(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
        for (let i = 0; i < this.victim.cpuHistory.length; i++) {
            let gx = hx + (i * (100 / 50)); let gy = hy + 60 + 40 - (this.victim.cpuHistory[i] / 100) * 40;
            if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
        }
        ctx.stroke();
        
        this.drawButton(this.ui.btnStart, this.attackActive ? '#334155' : '#ef4444', '#fff');
        this.drawButton(this.ui.btnStop, !this.attackActive ? '#334155' : '#10b981', '#fff');
        
        ctx.fillStyle = '#334155'; ctx.fillRect(this.ui.slider.x, this.ui.slider.y, this.ui.slider.w, this.ui.slider.h);
        ctx.fillStyle = '#a855f7'; ctx.fillRect(this.ui.slider.x, this.ui.slider.y, this.ui.slider.handleX - this.ui.slider.x, this.ui.slider.h);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(this.ui.slider.handleX, this.ui.slider.y + 5, 8, 0, Math.PI*2); ctx.fill();
        ctx.font = '14px Arial'; ctx.textAlign = 'left'; ctx.fillText(`Intensity: ${this.attackIntensity}`, this.ui.slider.x, this.ui.slider.y - 10);
        
        this.particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life); ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill(); }); ctx.globalAlpha = 1.0;
        this.floatingTexts.forEach(ft => { ctx.fillStyle = ft.color; ctx.globalAlpha = Math.max(0, ft.life); ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y); }); ctx.globalAlpha = 1.0;
    }
    
    drawButton(btn, bgColor, textColor) {
        const ctx = this.ctx; ctx.fillStyle = btn.hover ? this.adjustColor(bgColor, 20) : bgColor; ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8); ctx.fill();
        ctx.fillStyle = textColor; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(btn.text, btn.x + btn.w/2, btn.y + btn.h/2); ctx.textBaseline = 'alphabetic';
    }
    
    adjustColor(color, amount) {
        if(color.startsWith('#') && color.length === 7) {
            let r = parseInt(color.slice(1,3), 16) + amount; let g = parseInt(color.slice(3,5), 16) + amount; let b = parseInt(color.slice(5,7), 16) + amount;
            r = Math.max(0, Math.min(255, r)).toString(16).padStart(2, '0'); g = Math.max(0, Math.min(255, g)).toString(16).padStart(2, '0'); b = Math.max(0, Math.min(255, b)).toString(16).padStart(2, '0');
            return `#${r}${g}${b}`;
        }
        return color;
    }
}

// ----------------------------------------------------------------------
// 2. SYN Flood Simulation
// ----------------------------------------------------------------------
class SimFlood {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = canvas.width; this.height = canvas.height; this.running = false;
        this.tick = 0; this.attackMode = 'OFF'; 
        
        this.server = { x: this.width * 0.75, y: this.height * 0.5, w: 120, h: 200, table: [], maxConns: 15, status: 'HEALTHY' };
        this.attackers = []; for(let i=0; i<3; i++) { this.attackers.push({ x: this.width * 0.1, y: this.height * 0.2 + (i * 120), pulse: 0 }); }
        this.legitUsers = [ { x: this.width * 0.1, y: this.height * 0.8, pulse: 0, state: 'IDLE', connTimer: 0 } ];
        this.packets = []; this.floatingTexts = []; this.particles = [];
        
        this.ui = {
            btnOff: { x: 20, y: this.height - 50, w: 80, h: 30, text: "OFF", hover: false, active: true },
            btnLow: { x: 110, y: this.height - 50, w: 80, h: 30, text: "LOW", hover: false, active: false },
            btnHigh: { x: 200, y: this.height - 50, w: 90, h: 30, text: "HIGH", hover: false, active: false }
        };
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this)); this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    resize(w, h) {
        this.width = w; this.height = h; this.server.x = this.width * 0.75; this.server.y = this.height * 0.5;
        this.attackers.forEach((a, i) => { a.x = this.width * 0.1; a.y = this.height * 0.2 + (i * 120); });
        this.legitUsers[0].x = this.width * 0.1; this.legitUsers[0].y = this.height * 0.8;
        this.ui.btnOff.y = this.height - 50; this.ui.btnLow.y = this.height - 50; this.ui.btnHigh.y = this.height - 50;
    }
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect(); this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top;
        this.ui.btnOff.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnOff); this.ui.btnLow.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnLow); this.ui.btnHigh.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnHigh);
    }
    onMouseDown(e) {
        if (this.ui.btnOff.hover) this.setMode('OFF'); if (this.ui.btnLow.hover) this.setMode('LOW'); if (this.ui.btnHigh.hover) this.setMode('HIGH');
    }
    setMode(m) { this.attackMode = m; this.ui.btnOff.active = m === 'OFF'; this.ui.btnLow.active = m === 'LOW'; this.ui.btnHigh.active = m === 'HIGH'; }
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    getRandomIP() { return `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`; }
    addFloatingText(text, x, y, color) { this.floatingTexts.push({ text, x, y, color, life: 1.0 }); }
    addParticle(x, y, color) { for(let i=0; i<8; i++) { this.particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 1.0, color: color, size: Math.random() * 3 + 2 }); } }
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        for (let i = this.server.table.length - 1; i >= 0; i--) {
            this.server.table[i].timer--; if (this.server.table[i].timer <= 0) this.server.table.splice(i, 1);
        }
        this.server.status = this.server.table.length >= this.server.maxConns ? 'DEAD' : (this.server.table.length >= this.server.maxConns * 0.7 ? 'WARNING' : 'HEALTHY');
        
        if (this.attackMode !== 'OFF') {
            let rate = this.attackMode === 'LOW' ? 40 : 8;
            if (this.tick % rate === 0) {
                let attacker = this.attackers[Math.floor(Math.random() * this.attackers.length)]; attacker.pulse = 1.0;
                this.packets.push({ x: attacker.x + 20, y: attacker.y, tx: this.server.x - this.server.w/2, ty: this.server.y + (Math.random()*100 - 50), speed: 6, type: 'SYN', isLegit: false, srcIP: this.getRandomIP() });
            }
        }
        
        let lu = this.legitUsers[0]; if (lu.pulse > 0) lu.pulse -= 0.05;
        if (lu.state === 'IDLE' && Math.random() < 0.01) {
            lu.state = 'CONNECTING'; lu.pulse = 1.0;
            this.packets.push({ x: lu.x + 20, y: lu.y, tx: this.server.x - this.server.w/2, ty: this.server.y + 80, speed: 4, type: 'SYN', isLegit: true, srcIP: '192.168.1.100' });
            lu.connTimer = 150;
        } else if (lu.state === 'CONNECTING') {
            lu.connTimer--; if (lu.connTimer <= 0) { lu.state = 'IDLE'; this.addFloatingText("TIMEOUT!", lu.x, lu.y - 20, '#ef4444'); }
        } else if (lu.state === 'CONNECTED') {
            lu.connTimer--; if (lu.connTimer <= 0) lu.state = 'IDLE';
        }
        
        this.attackers.forEach(a => { if (a.pulse > 0) a.pulse -= 0.05; });
        
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; let dx = p.tx - p.x; let dy = p.ty - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) {
                if (p.type === 'SYN') {
                    if (this.server.table.length < this.server.maxConns) {
                        this.server.table.push({ ip: p.srcIP, state: 'SYN-RECV', timer: 300, isLegit: p.isLegit });
                        let destX = p.isLegit ? lu.x : -50; let destY = p.isLegit ? lu.y : p.y;
                        this.packets.push({ x: this.server.x - this.server.w/2, y: p.ty, tx: destX, ty: destY, speed: 5, type: 'SYN-ACK', isLegit: p.isLegit, srcIP: p.srcIP });
                    } else {
                        this.addParticle(p.tx, p.ty, p.isLegit ? '#22c55e' : '#ef4444');
                        if (p.isLegit) this.addFloatingText("CONNECTION REFUSED", p.tx, p.ty - 20, '#ef4444');
                    }
                } else if (p.type === 'SYN-ACK') {
                    if (p.isLegit) this.packets.push({ x: lu.x + 20, y: lu.y, tx: this.server.x - this.server.w/2, ty: this.server.y + 80, speed: 6, type: 'ACK', isLegit: true, srcIP: p.srcIP });
                } else if (p.type === 'ACK') {
                    if (p.isLegit) {
                        let conn = this.server.table.find(c => c.ip === p.srcIP);
                        if (conn) { conn.state = 'ESTABLISHED'; conn.timer = 600; lu.state = 'CONNECTED'; lu.connTimer = 300; this.addFloatingText("CONNECTED", lu.x, lu.y - 20, '#22c55e'); }
                    }
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed;
            }
        }
        for (let i = this.particles.length - 1; i >= 0; i--) { let pt = this.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.02; if (pt.life <= 0) this.particles.splice(i, 1); }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) { let ft = this.floatingTexts[i]; ft.y -= 0.5; ft.life -= 0.01; if (ft.life <= 0) this.floatingTexts.splice(i, 1); }
    }
    
    draw() {
        const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.width, this.height);
        
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = this.server.status === 'DEAD' ? '#ef4444' : (this.server.status === 'WARNING' ? '#f59e0b' : '#3b82f6');
        ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(this.server.x - this.server.w/2, this.server.y - this.server.h/2, this.server.w, this.server.h, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText("Web Server", this.server.x, this.server.y - this.server.h/2 - 15);
        ctx.font = '12px Arial'; ctx.fillStyle = ctx.strokeStyle; ctx.fillText(this.server.status, this.server.x, this.server.y - this.server.h/2 + 20);
        
        ctx.fillStyle = '#0f172a'; ctx.fillRect(this.server.x - this.server.w/2 + 10, this.server.y - this.server.h/2 + 35, this.server.w - 20, this.server.h - 45);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '10px Courier New'; ctx.fillText(`TCB: ${this.server.table.length}/${this.server.maxConns}`, this.server.x - this.server.w/2 + 15, this.server.y - this.server.h/2 + 50);
        
        for (let i = 0; i < this.server.maxConns; i++) {
            let cx = this.server.x - this.server.w/2 + 15; let cy = this.server.y - this.server.h/2 + 65 + (i * 8);
            if (i < this.server.table.length) {
                let conn = this.server.table[i];
                ctx.fillStyle = conn.state === 'ESTABLISHED' ? '#22c55e' : (conn.isLegit ? '#eab308' : '#ef4444');
                ctx.fillRect(cx, cy, (conn.timer / 300) * 80, 6);
                ctx.fillStyle = '#fff'; ctx.fillText(conn.state.substring(0,3), cx + 2, cy + 5);
            } else {
                ctx.fillStyle = '#334155'; ctx.fillRect(cx, cy, 80, 6);
            }
        }
        
        this.attackers.forEach(a => {
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(a.x, a.y, 25, 0, Math.PI*2); ctx.fill();
            if (a.pulse > 0) { ctx.strokeStyle = `rgba(239, 68, 68, ${a.pulse})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x, a.y, 25 + (1-a.pulse)*10, 0, Math.PI*2); ctx.stroke(); }
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(a.x, a.y, 25, 0, Math.PI*2); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Spoofed", a.x, a.y + 40);
        });
        
        let lu = this.legitUsers[0];
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(lu.x, lu.y, 25, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lu.x, lu.y, 25, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Real User", lu.x, lu.y + 40); ctx.fillText(`[${lu.state}]`, lu.x, lu.y + 55);
        
        this.packets.forEach(p => {
            if (p.type === 'SYN') ctx.fillStyle = p.isLegit ? '#22c55e' : '#ef4444';
            else if (p.type === 'SYN-ACK') ctx.fillStyle = '#eab308';
            else if (p.type === 'ACK') ctx.fillStyle = '#3b82f6';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.isLegit ? 5 : 4, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.textAlign = 'center'; ctx.fillText(p.type, p.x, p.y - 8);
            if (!p.isLegit && p.type === 'SYN') { ctx.fillStyle = '#94a3b8'; ctx.fillText(p.srcIP, p.x, p.y + 12); }
        });
        
        this.particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.globalAlpha = pt.life; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill(); }); ctx.globalAlpha = 1.0;
        this.floatingTexts.forEach(ft => { ctx.fillStyle = ft.color; ctx.globalAlpha = ft.life; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y); }); ctx.globalAlpha = 1.0;
        
        this.drawButton(this.ui.btnOff, this.ui.btnOff.active ? '#475569' : '#1e293b', '#fff');
        this.drawButton(this.ui.btnLow, this.ui.btnLow.active ? '#eab308' : '#1e293b', '#fff');
        this.drawButton(this.ui.btnHigh, this.ui.btnHigh.active ? '#ef4444' : '#1e293b', '#fff');
    }
    
    drawButton(btn, bgColor, textColor) {
        const ctx = this.ctx; ctx.fillStyle = btn.hover ? this.adjustColor(bgColor, 20) : bgColor; ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 5); ctx.fill();
        ctx.fillStyle = textColor; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(btn.text, btn.x + btn.w/2, btn.y + btn.h/2); ctx.textBaseline = 'alphabetic';
    }
    adjustColor(color, amount) {
        if(color.startsWith('#') && color.length === 7) {
            let r = parseInt(color.slice(1,3), 16) + amount; let g = parseInt(color.slice(3,5), 16) + amount; let b = parseInt(color.slice(5,7), 16) + amount;
            r = Math.max(0, Math.min(255, r)).toString(16).padStart(2, '0'); g = Math.max(0, Math.min(255, g)).toString(16).padStart(2, '0'); b = Math.max(0, Math.min(255, b)).toString(16).padStart(2, '0');
            return `#${r}${g}${b}`;
        }
        return color;
    }
}

// ----------------------------------------------------------------------
// 3. DDoS Hierarchy Simulation
// ----------------------------------------------------------------------
class SimDDoS {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = canvas.width; this.height = canvas.height; this.running = false;
        this.tick = 0; this.phase = 'IDLE'; 
        this.nodes = []; this.edges = []; this.packets = [];
        this.initNetwork();
        this.ui = { btnNextPhase: { x: this.width / 2 - 75, y: this.height - 50, w: 150, h: 35, text: "START INFECTION", hover: false } };
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this)); this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    initNetwork() {
        this.nodes = []; this.edges = [];
        let attacker = { id: 0, type: 'ATTACKER', x: this.width * 0.1, y: this.height * 0.5, radius: 25, state: 'ACTIVE' }; this.nodes.push(attacker);
        let h1 = { id: 1, type: 'HANDLER', x: this.width * 0.35, y: this.height * 0.3, radius: 18, state: 'IDLE' };
        let h2 = { id: 2, type: 'HANDLER', x: this.width * 0.35, y: this.height * 0.7, radius: 18, state: 'IDLE' };
        this.nodes.push(h1, h2); this.edges.push({ source: attacker, target: h1 }, { source: attacker, target: h2 });
        let agentCount = 0;
        for (let i = 0; i < 4; i++) {
            let a = { id: 3 + agentCount++, type: 'AGENT', x: this.width * 0.65, y: this.height * 0.1 + (i * 50), radius: 10, state: 'IDLE' };
            this.nodes.push(a); this.edges.push({ source: h1, target: a });
        }
        for (let i = 0; i < 4; i++) {
            let a = { id: 3 + agentCount++, type: 'AGENT', x: this.width * 0.65, y: this.height * 0.6 + (i * 50), radius: 10, state: 'IDLE' };
            this.nodes.push(a); this.edges.push({ source: h2, target: a });
        }
        let victim = { id: 11, type: 'VICTIM', x: this.width * 0.9, y: this.height * 0.5, radius: 40, hp: 100 };
        this.nodes.push(victim); this.victimNode = victim;
        this.nodes.filter(n => n.type === 'AGENT').forEach(a => { this.edges.push({ source: a, target: victim, isAttack: true }); });
    }
    resize(w, h) {
        this.width = w; this.height = h; this.ui.btnNextPhase.x = this.width / 2 - 75; this.ui.btnNextPhase.y = this.height - 50;
        this.nodes.forEach(n => {
            if (n.type === 'ATTACKER') { n.x = this.width * 0.1; n.y = this.height * 0.5; }
            if (n.type === 'HANDLER' && n.id === 1) { n.x = this.width * 0.35; n.y = this.height * 0.3; }
            if (n.type === 'HANDLER' && n.id === 2) { n.x = this.width * 0.35; n.y = this.height * 0.7; }
            if (n.type === 'AGENT' && n.id >= 3 && n.id <= 6) { n.x = this.width * 0.65; n.y = this.height * 0.1 + ((n.id - 3) * (this.height*0.1)); }
            if (n.type === 'AGENT' && n.id >= 7 && n.id <= 10) { n.x = this.width * 0.65; n.y = this.height * 0.6 + ((n.id - 7) * (this.height*0.1)); }
            if (n.type === 'VICTIM') { n.x = this.width * 0.9; n.y = this.height * 0.5; }
        });
    }
    onMouseMove(e) { const rect = this.canvas.getBoundingClientRect(); this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top; this.ui.btnNextPhase.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnNextPhase); }
    onMouseDown(e) { if (this.ui.btnNextPhase.hover) { this.advancePhase(); } }
    advancePhase() {
        if (this.phase === 'IDLE') {
            this.phase = 'INFECTING_HANDLERS'; this.ui.btnNextPhase.text = "INFECT AGENTS";
            let attacker = this.nodes.find(n => n.type === 'ATTACKER');
            this.nodes.filter(n => n.type === 'HANDLER').forEach(h => { this.packets.push({ source: attacker, target: h, type: 'INFECT', speed: 2 }); });
        } else if (this.phase === 'INFECTING_HANDLERS') {
            this.phase = 'INFECTING_AGENTS'; this.ui.btnNextPhase.text = "LAUNCH DDoS";
            this.nodes.filter(n => n.type === 'HANDLER' && n.state === 'INFECTED').forEach(h => {
                this.nodes.filter(n => n.type === 'AGENT' && this.edges.find(e => e.source === h && e.target === n)).forEach(a => { this.packets.push({ source: h, target: a, type: 'INFECT', speed: 2 }); });
            });
        } else if (this.phase === 'INFECTING_AGENTS') {
            this.phase = 'ATTACKING'; this.ui.btnNextPhase.text = "RESET SIMULATION";
        } else if (this.phase === 'ATTACKING') {
            this.phase = 'IDLE'; this.ui.btnNextPhase.text = "START INFECTION";
            this.nodes.forEach(n => { if (n.type !== 'ATTACKER' && n.type !== 'VICTIM') n.state = 'IDLE'; });
            this.victimNode.hp = 100; this.packets = [];
        }
    }
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        if (this.phase === 'ATTACKING' && this.tick % 5 === 0) {
            let agents = this.nodes.filter(n => n.type === 'AGENT' && n.state === 'INFECTED');
            agents.forEach(a => { if (Math.random() > 0.5) this.packets.push({ source: a, target: this.victimNode, type: 'ATTACK', speed: 6 + Math.random()*2 }); });
        }
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; if (p.x === undefined) { p.x = p.source.x; p.y = p.source.y; }
            let dx = p.target.x - p.x; let dy = p.target.y - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) {
                if (p.type === 'INFECT') p.target.state = 'INFECTED';
                else if (p.type === 'ATTACK') this.victimNode.hp = Math.max(0, this.victimNode.hp - 0.2);
                this.packets.splice(i, 1);
            } else { p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed; }
        }
        if (this.phase !== 'ATTACKING' && this.victimNode.hp < 100) this.victimNode.hp = Math.min(100, this.victimNode.hp + 0.1);
    }
    
    draw() {
        const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.width, this.height);
        this.edges.forEach(e => {
            if (e.isAttack && this.phase !== 'ATTACKING') return;
            ctx.beginPath(); ctx.moveTo(e.source.x, e.source.y); ctx.lineTo(e.target.x, e.target.y);
            if (e.isAttack) { ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + Math.random()*0.3})`; ctx.lineWidth = 1; }
            else { ctx.strokeStyle = e.target.state === 'INFECTED' ? 'rgba(168, 85, 247, 0.5)' : 'rgba(100, 116, 139, 0.3)'; ctx.lineWidth = e.target.state === 'INFECTED' ? 2 : 1; }
            ctx.stroke();
        });
        this.nodes.forEach(n => {
            ctx.beginPath(); ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
            if (n.type === 'ATTACKER') { ctx.fillStyle = '#ef4444'; ctx.shadowBlur = 20; ctx.shadowColor = '#ef4444'; }
            else if (n.type === 'VICTIM') { ctx.fillStyle = n.hp > 50 ? '#3b82f6' : '#ef4444'; ctx.shadowBlur = 20; ctx.shadowColor = ctx.fillStyle; }
            else { ctx.fillStyle = n.state === 'INFECTED' ? '#a855f7' : '#1e293b'; ctx.shadowBlur = n.state === 'INFECTED' ? 10 : 0; ctx.shadowColor = '#a855f7'; }
            ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.textAlign = 'center';
            if (n.type === 'ATTACKER') ctx.fillText("Attacker", n.x, n.y - n.radius - 5);
            if (n.type === 'HANDLER') ctx.fillText("Handler", n.x, n.y - n.radius - 5);
            if (n.type === 'VICTIM') ctx.fillText(`Victim ${n.hp.toFixed(0)}%`, n.x, n.y - n.radius - 10);
        });
        this.packets.forEach(p => { ctx.fillStyle = p.type === 'INFECT' ? '#a855f7' : '#ef4444'; ctx.beginPath(); ctx.arc(p.x, p.y, p.type === 'ATTACK' ? 3 : 5, 0, Math.PI * 2); ctx.fill(); });
        
        ctx.fillStyle = this.ui.btnNextPhase.hover ? '#334155' : '#1e293b'; ctx.beginPath(); ctx.roundRect(this.ui.btnNextPhase.x, this.ui.btnNextPhase.y, this.ui.btnNextPhase.w, this.ui.btnNextPhase.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(this.ui.btnNextPhase.text, this.ui.btnNextPhase.x + this.ui.btnNextPhase.w/2, this.ui.btnNextPhase.y + this.ui.btnNextPhase.h/2); ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#94a3b8'; ctx.font = '16px Courier New'; ctx.textAlign = 'left'; ctx.fillText(`PHASE: ${this.phase}`, 20, 30);
    }
}

// ----------------------------------------------------------------------
// 4. Slowloris Simulation
// ----------------------------------------------------------------------
class SimApp {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = canvas.width; this.height = canvas.height; this.running = false;
        this.tick = 0; 
        this.server = { x: this.width * 0.75, y: this.height * 0.5, threads: [], maxThreads: 10 };
        for(let i=0; i<this.server.maxThreads; i++) { this.server.threads.push({ state: 'FREE', timer: 0, attacker: false }); }
        this.attacker = { x: this.width * 0.1, y: this.height * 0.3, active: false };
        this.legit = { x: this.width * 0.1, y: this.height * 0.7, active: true };
        this.packets = []; this.floatingTexts = [];
        this.ui = { btnToggleAttack: { x: 20, y: this.height - 50, w: 150, h: 35, text: "START SLOWLORIS", hover: false } };
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this)); this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    resize(w, h) {
        this.width = w; this.height = h; this.server.x = this.width * 0.75; this.server.y = this.height * 0.5;
        this.attacker.x = this.width * 0.1; this.attacker.y = this.height * 0.3; this.legit.x = this.width * 0.1; this.legit.y = this.height * 0.7; this.ui.btnToggleAttack.y = this.height - 50;
    }
    onMouseMove(e) { const rect = this.canvas.getBoundingClientRect(); this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top; this.ui.btnToggleAttack.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnToggleAttack); }
    onMouseDown(e) { if (this.ui.btnToggleAttack.hover) { this.attacker.active = !this.attacker.active; this.ui.btnToggleAttack.text = this.attacker.active ? "STOP SLOWLORIS" : "START SLOWLORIS"; } }
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        this.server.threads.forEach(t => { if (t.state === 'BUSY') { t.timer--; if (t.timer <= 0) t.state = 'FREE'; } });
        
        if (this.attacker.active) {
            if (this.tick % 60 === 0) {
                let freeThread = this.server.threads.findIndex(t => t.state === 'FREE');
                if (freeThread !== -1) this.packets.push({ source: this.attacker, type: 'SLOW_INIT', speed: 3, targetThread: freeThread });
            }
            if (this.tick % 150 === 0) {
                this.server.threads.forEach((t, i) => { if (t.state === 'BUSY' && t.attacker) this.packets.push({ source: this.attacker, type: 'SLOW_BYTE', speed: 1.5, targetThread: i }); });
            }
        }
        if (this.tick % 90 === 0) this.packets.push({ source: this.legit, type: 'FAST_REQ', speed: 6 });
        
        let threadHeight = 18; let startY = this.server.y - (this.server.maxThreads * threadHeight) / 2;
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; if (p.x === undefined) { p.x = p.source.x + 30; p.y = p.source.y; }
            let ty = p.targetThread !== undefined ? startY + (p.targetThread * threadHeight) + 9 : this.server.y; let tx = this.server.x - 70;
            let dx = tx - p.x; let dy = ty - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) {
                if (p.type === 'SLOW_INIT') {
                    if (this.server.threads[p.targetThread].state === 'FREE') { this.server.threads[p.targetThread].state = 'BUSY'; this.server.threads[p.targetThread].attacker = true; this.server.threads[p.targetThread].timer = 300; }
                } else if (p.type === 'SLOW_BYTE') {
                    if (this.server.threads[p.targetThread].state === 'BUSY') { this.server.threads[p.targetThread].timer = 300; }
                } else if (p.type === 'FAST_REQ') {
                    let freeThread = this.server.threads.find(t => t.state === 'FREE');
                    if (freeThread) { freeThread.state = 'BUSY'; freeThread.attacker = false; freeThread.timer = 30; this.floatingTexts.push({ text: "200 OK", x: tx, y: ty, life: 1, color: '#22c55e' }); }
                    else { this.floatingTexts.push({ text: "503 SERVICE UNAVAILABLE", x: tx, y: ty, life: 1, color: '#ef4444' }); }
                }
                this.packets.splice(i, 1);
            } else { p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed; }
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) { let ft = this.floatingTexts[i]; ft.y -= 0.5; ft.life -= 0.02; if (ft.life <= 0) this.floatingTexts.splice(i, 1); }
    }
    
    draw() {
        const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.width, this.height);
        
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Attacker", this.attacker.x, this.attacker.y+5); ctx.fillText("(Slowloris)", this.attacker.x, this.attacker.y + 45);
        
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.legit.x, this.legit.y, 30, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText("Legit User", this.legit.x, this.legit.y+5);
        
        ctx.fillStyle = '#1e293b'; let thW = 140; let thH = this.server.maxThreads * 18 + 40; ctx.fillRect(this.server.x - thW/2, this.server.y - thH/2, thW, thH);
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.strokeRect(this.server.x - thW/2, this.server.y - thH/2, thW, thH);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Arial'; ctx.fillText("Web Server Threads", this.server.x, this.server.y - thH/2 + 20);
        
        let activeCount = this.server.threads.filter(t => t.state === 'BUSY').length;
        let startY = this.server.y - thH/2 + 35;
        this.server.threads.forEach((t, i) => {
            let ty = startY + (i * 18); ctx.fillStyle = '#0f172a'; ctx.fillRect(this.server.x - thW/2 + 10, ty, thW - 20, 14);
            if (t.state === 'BUSY') {
                ctx.fillStyle = t.attacker ? '#ef4444' : '#22c55e'; ctx.fillRect(this.server.x - thW/2 + 10, ty, (t.timer / 300) * (thW - 20), 14);
                ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.textAlign = 'left'; ctx.fillText(t.attacker ? "LOCKED (WAITING...)" : "PROCESSING...", this.server.x - thW/2 + 15, ty + 11);
                if (t.attacker) ctx.fillText("⏳", this.server.x + thW/2 - 25, ty + 11);
            } else { ctx.fillStyle = '#64748b'; ctx.font = '10px Arial'; ctx.textAlign = 'left'; ctx.fillText("FREE", this.server.x - thW/2 + 15, ty + 11); }
        });
        
        if (activeCount === this.server.maxThreads) { ctx.fillStyle = '#ef4444'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText("SERVER DENYING NEW CONNECTIONS!", this.server.x, this.server.y + thH/2 + 25); }
        
        this.packets.forEach(p => {
            ctx.fillStyle = p.type.startsWith('SLOW') ? '#ef4444' : '#22c55e'; ctx.beginPath(); ctx.arc(p.x, p.y, p.type === 'SLOW_BYTE' ? 3 : 5, 0, Math.PI*2); ctx.fill();
            if (p.type === 'SLOW_BYTE') { ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText("X-a:b", p.x, p.y - 10); } 
            else if (p.type === 'FAST_REQ') { ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText("GET / HTTP", p.x, p.y - 10); }
        });
        
        this.floatingTexts.forEach(ft => { ctx.fillStyle = ft.color; ctx.globalAlpha = ft.life; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y); }); ctx.globalAlpha = 1.0;
        
        ctx.fillStyle = this.ui.btnToggleAttack.hover ? '#334155' : (this.attacker.active ? '#ef4444' : '#1e293b'); ctx.beginPath(); ctx.roundRect(this.ui.btnToggleAttack.x, this.ui.btnToggleAttack.y, this.ui.btnToggleAttack.w, this.ui.btnToggleAttack.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(this.ui.btnToggleAttack.text, this.ui.btnToggleAttack.x + this.ui.btnToggleAttack.w/2, this.ui.btnToggleAttack.y + this.ui.btnToggleAttack.h/2); ctx.textBaseline = 'alphabetic';
    }
}

// ----------------------------------------------------------------------
// 5. Reflection & Amplification Simulation
// ----------------------------------------------------------------------
class SimReflection {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = canvas.width; this.height = canvas.height; this.running = false;
        this.tick = 0; this.attackActive = false;
        this.attacker = { x: this.width * 0.1, y: this.height * 0.8, pulse: 0 };
        this.victim = { x: this.width * 0.9, y: this.height * 0.8, bandwidth: 0, maxBandwidth: 15000, status: 'ONLINE' };
        this.reflectors = []; for (let i = 0; i < 4; i++) { this.reflectors.push({ x: this.width * 0.5, y: this.height * 0.15 + (i * 50), pulse: 0 }); }
        this.packets = []; this.particles = []; this.floatingTexts = [];
        this.stats = { requestsSent: 0, bytesSent: 0, bytesReceived: 0, currentBAF: 0 };
        this.ui = { btnLaunch: { x: 20, y: this.height - 50, w: 120, h: 35, text: "LAUNCH ATTACK", hover: false } };
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this)); this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    resize(w, h) { this.width = w; this.height = h; this.attacker.x = this.width * 0.1; this.attacker.y = this.height * 0.8; this.victim.x = this.width * 0.9; this.victim.y = this.height * 0.8; this.reflectors.forEach((r, i) => { r.x = this.width * 0.5; r.y = this.height * 0.15 + (i * 50); }); this.ui.btnLaunch.y = this.height - 50; }
    onMouseMove(e) { const rect = this.canvas.getBoundingClientRect(); this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top; this.ui.btnLaunch.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnLaunch); }
    onMouseDown(e) { if (this.ui.btnLaunch.hover) { this.attackActive = !this.attackActive; this.ui.btnLaunch.text = this.attackActive ? "STOP ATTACK" : "LAUNCH ATTACK"; } }
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        if (this.attacker.pulse > 0) this.attacker.pulse -= 0.05;
        this.reflectors.forEach(r => { if (r.pulse > 0) r.pulse -= 0.05; });
        this.victim.bandwidth = Math.max(0, this.victim.bandwidth - 300);
        
        if (this.attackActive && this.tick % 10 === 0) {
            let r = this.reflectors[Math.floor(Math.random() * this.reflectors.length)]; this.attacker.pulse = 1.0;
            this.packets.push({ x: this.attacker.x, y: this.attacker.y - 30, tx: r.x, ty: r.y, speed: 8, type: 'REQ', sizeBytes: 64, targetReflector: r });
            this.stats.requestsSent++; this.stats.bytesSent += 64;
        }
        
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; let dx = p.tx - p.x; let dy = p.ty - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) {
                if (p.type === 'REQ') {
                    p.targetReflector.pulse = 1.0; this.floatingTexts.push({ text: "ANY?", x: p.tx - 20, y: p.ty, life: 1, color: '#eab308' });
                    let ampSize = 3000 + Math.random() * 1000;
                    this.packets.push({ x: p.tx, y: p.ty, tx: this.victim.x, ty: this.victim.y - 30, speed: 5, type: 'RES', sizeBytes: ampSize });
                } else if (p.type === 'RES') {
                    this.victim.bandwidth += p.sizeBytes; this.stats.bytesReceived += p.sizeBytes;
                    for (let j=0; j<5; j++) this.particles.push({ x: this.victim.x, y: this.victim.y - 30, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, life: 1, size: Math.random()*4+2, color: '#ef4444' });
                }
                this.packets.splice(i, 1);
            } else { p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed; }
        }
        
        this.stats.currentBAF = this.stats.bytesSent > 0 ? (this.stats.bytesReceived / this.stats.bytesSent).toFixed(1) : 0;
        this.victim.status = this.victim.bandwidth > this.victim.maxBandwidth * 0.8 ? 'CRITICAL (PIPE FULL)' : 'ONLINE';
        
        for (let i = this.particles.length - 1; i >= 0; i--) { let pt = this.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.05; if (pt.life <= 0) this.particles.splice(i, 1); }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) { let ft = this.floatingTexts[i]; ft.y -= 0.5; ft.life -= 0.02; if (ft.life <= 0) this.floatingTexts.splice(i, 1); }
    }
    
    draw() {
        const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.width, this.height);
        
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = `rgba(239, 68, 68, ${this.attacker.pulse > 0 ? 1 : 0.5})`; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center'; ctx.fillText("Attacker", this.attacker.x, this.attacker.y+5); ctx.fillStyle = '#eab308'; ctx.fillText("Spoofed IP!", this.attacker.x, this.attacker.y + 50);
        
        let vColor = this.victim.status === 'ONLINE' ? '#3b82f6' : '#ef4444';
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.victim.x, this.victim.y, 40, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = vColor; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText("Victim", this.victim.x, this.victim.y+5);
        
        ctx.fillStyle = '#334155'; ctx.fillRect(this.victim.x - 30, this.victim.y - 80, 60, 10);
        let bwRatio = Math.min(1, this.victim.bandwidth / this.victim.maxBandwidth);
        ctx.fillStyle = bwRatio > 0.8 ? '#ef4444' : '#22c55e'; ctx.fillRect(this.victim.x - 30, this.victim.y - 80, 60 * bwRatio, 10);
        ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("ISP Link Capacity", this.victim.x, this.victim.y - 85);
        
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("DNS Reflectors (Amplifiers)", this.width * 0.5, this.height * 0.1);
        this.reflectors.forEach(r => {
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(r.x, r.y, 20, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = `rgba(168, 85, 247, ${r.pulse > 0 ? 1 : 0.5})`; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("DNS", r.x, r.y+4);
        });
        
        this.packets.forEach(p => {
            if (p.type === 'REQ') { ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText("64B", p.x, p.y - 5); } 
            else { ctx.fillStyle = '#ef4444'; let s = Math.min(20, p.sizeBytes / 150); ctx.fillRect(p.x - s/2, p.y - s/2, s, s); ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText(Math.floor(p.sizeBytes) + "B", p.x, p.y - s - 5); }
        });
        
        this.particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life); ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill(); }); ctx.globalAlpha = 1.0;
        this.floatingTexts.forEach(ft => { ctx.fillStyle = ft.color; ctx.globalAlpha = Math.max(0, ft.life); ctx.font = 'bold 12px Arial'; ctx.fillText(ft.text, ft.x, ft.y); }); ctx.globalAlpha = 1.0;
        
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(this.width - 220, 20, 200, 100, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '12px Courier New'; let sy = 40; let sx = this.width - 210;
        ctx.fillText(`Attack Stats:`, sx, sy); ctx.fillStyle = '#94a3b8'; ctx.fillText(`Reqs Sent:  ${this.stats.requestsSent}`, sx, sy + 20); ctx.fillText(`Bytes Sent: ${this.stats.bytesSent} B`, sx, sy + 35);
        ctx.fillStyle = '#ef4444'; ctx.fillText(`Bytes Rcvd: ${this.stats.bytesReceived} B`, sx, sy + 50); ctx.fillStyle = '#eab308'; ctx.fillText(`BAF (x):    ${this.stats.currentBAF}`, sx, sy + 65);
        
        ctx.fillStyle = this.ui.btnLaunch.hover ? '#334155' : (this.attackActive ? '#ef4444' : '#1e293b'); ctx.beginPath(); ctx.roundRect(this.ui.btnLaunch.x, this.ui.btnLaunch.y, this.ui.btnLaunch.w, this.ui.btnLaunch.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(this.ui.btnLaunch.text, this.ui.btnLaunch.x + this.ui.btnLaunch.w/2, this.ui.btnLaunch.y + this.ui.btnLaunch.h/2); ctx.textBaseline = 'alphabetic';
    }
}

// ----------------------------------------------------------------------
// 6. Defenses (SYN Cookies & Egress Filtering) Simulation
// ----------------------------------------------------------------------
class SimDefense {
    constructor(canvas) {
        this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.width = canvas.width; this.height = canvas.height; this.running = false;
        this.tick = 0; this.activeSim = 'EGRESS';
        this.internalNet = { x: this.width * 0.15, y: this.height * 0.4, ipBase: '192.168.1.' }; this.egressRouter = { x: this.width * 0.5, y: this.height * 0.4, radius: 40 }; this.internet = { x: this.width * 0.85, y: this.height * 0.4 };
        this.attacker = { x: this.width * 0.1, y: this.height * 0.7, pulse: 0 }; this.server = { x: this.width * 0.8, y: this.height * 0.7, secret: 'S3CR3T', memory: 0 };
        this.packets = []; this.particles = []; this.floatingTexts = [];
        this.ui = { btnEgress: { x: this.width/2 - 110, y: 20, w: 100, h: 30, text: "EGRESS FILTER", hover: false, active: true }, btnCookies: { x: this.width/2 + 10, y: 20, w: 100, h: 30, text: "SYN COOKIES", hover: false, active: false } };
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this)); this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    resize(w, h) {
        this.width = w; this.height = h;
        this.internalNet.x = this.width * 0.15; this.internalNet.y = this.height * 0.5; this.egressRouter.x = this.width * 0.5; this.egressRouter.y = this.height * 0.5; this.internet.x = this.width * 0.85; this.internet.y = this.height * 0.5;
        this.attacker.x = this.width * 0.15; this.attacker.y = this.height * 0.5; this.server.x = this.width * 0.85; this.server.y = this.height * 0.5;
        this.ui.btnEgress.x = this.width/2 - 110; this.ui.btnCookies.x = this.width/2 + 10;
    }
    onMouseMove(e) { const rect = this.canvas.getBoundingClientRect(); this.mouseX = e.clientX - rect.left; this.mouseY = e.clientY - rect.top; this.ui.btnEgress.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnEgress); this.ui.btnCookies.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnCookies); }
    onMouseDown(e) { if (this.ui.btnEgress.hover) this.setMode('EGRESS'); if (this.ui.btnCookies.hover) this.setMode('COOKIES'); }
    setMode(m) { this.activeSim = m; this.ui.btnEgress.active = m === 'EGRESS'; this.ui.btnCookies.active = m === 'COOKIES'; this.packets = []; this.floatingTexts = []; }
    isInside(x, y, rect) { return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }
    start() { this.running = true; this.loop(); }
    loop() { if (!this.running) return; this.update(); this.draw(); requestAnimationFrame(() => this.loop()); }
    
    update() {
        this.tick++;
        if (this.activeSim === 'EGRESS') this.updateEgress(); else this.updateCookies();
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i]; let dx = p.tx - p.x; let dy = p.ty - p.y; let dist = Math.hypot(dx, dy);
            if (dist < p.speed) { if (p.onArrive) p.onArrive(p); this.packets.splice(i, 1); } 
            else { p.x += (dx / dist) * p.speed; p.y += (dy / dist) * p.speed; }
        }
        for (let i = this.particles.length - 1; i >= 0; i--) { let pt = this.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.05; if (pt.life <= 0) this.particles.splice(i, 1); }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) { let ft = this.floatingTexts[i]; ft.y -= 0.5; ft.life -= 0.01; if (ft.life <= 0) this.floatingTexts.splice(i, 1); }
    }
    
    updateEgress() {
        if (this.tick % 80 === 0) {
            let isSpoofed = Math.random() > 0.5; let srcIP = isSpoofed ? "10.0.0.5" : "192.168.1.55";
            this.packets.push({ x: this.internalNet.x + 30, y: this.internalNet.y, tx: this.egressRouter.x - this.egressRouter.radius, ty: this.egressRouter.y, speed: 3, srcIP: srcIP, isSpoofed: isSpoofed, state: 'TO_ROUTER',
                onArrive: (p) => {
                    if (p.isSpoofed) { this.floatingTexts.push({ text: "DROP! (Spoofed)", x: this.egressRouter.x, y: this.egressRouter.y - 40, life: 1, color: '#ef4444' }); for(let j=0; j<10; j++) this.particles.push({ x: p.tx, y: p.ty, vx: (Math.random()-0.5)*5, vy: (Math.random()-0.5)*5, life: 1, size: 3, color: '#ef4444' }); } 
                    else { this.floatingTexts.push({ text: "PASS", x: this.egressRouter.x, y: this.egressRouter.y - 40, life: 1, color: '#22c55e' }); this.packets.push({ x: this.egressRouter.x + this.egressRouter.radius, y: this.egressRouter.y, tx: this.internet.x, ty: this.internet.y, speed: 4, srcIP: p.srcIP, isSpoofed: p.isSpoofed, state: 'TO_INTERNET', onArrive: (pp) => {} }); }
                }
            });
        }
    }
    
    updateCookies() {
        if (this.tick % 100 === 0) {
            let isLegit = Math.random() > 0.5; let srcIP = isLegit ? "Real_IP" : "Fake_IP"; this.attacker.pulse = 1.0;
            this.packets.push({ x: this.attacker.x, y: this.attacker.y, tx: this.server.x - 40, ty: this.server.y, speed: 4, type: 'SYN', srcIP: srcIP, isLegit: isLegit,
                onArrive: (p) => {
                    this.floatingTexts.push({ text: "Calc Hash()", x: this.server.x, y: this.server.y - 50, life: 1, color: '#a855f7' });
                    this.packets.push({ x: this.server.x - 40, y: this.server.y, tx: p.isLegit ? this.attacker.x + 30 : -50, ty: p.isLegit ? this.attacker.y : this.server.y, speed: 5, type: 'SYN-ACK', cookie: 'HASH', isLegit: p.isLegit,
                        onArrive: (pp) => {
                            if (pp.isLegit) { this.packets.push({ x: this.attacker.x + 30, y: this.attacker.y, tx: this.server.x - 40, ty: this.server.y, speed: 5, type: 'ACK', cookie: 'HASH', onArrive: (ppp) => { this.floatingTexts.push({ text: "Verify - OK!", x: this.server.x, y: this.server.y - 50, life: 1, color: '#22c55e' }); this.server.memory += 5; } }); }
                        }
                    });
                }
            });
        }
        if (this.attacker.pulse > 0) this.attacker.pulse -= 0.05; this.server.memory = Math.max(0, this.server.memory - 0.1);
    }
    
    draw() {
        const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.width, this.height);
        if (this.activeSim === 'EGRESS') this.drawEgress(ctx); else this.drawCookies(ctx);
        this.particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life); ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill(); }); ctx.globalAlpha = 1.0;
        this.floatingTexts.forEach(ft => { ctx.fillStyle = ft.color; ctx.globalAlpha = Math.max(0, ft.life); ctx.font = 'bold 14px Courier New'; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y); }); ctx.globalAlpha = 1.0;
        this.drawButton(this.ui.btnEgress, this.ui.btnEgress.active ? '#3b82f6' : '#1e293b', '#fff'); this.drawButton(this.ui.btnCookies, this.ui.btnCookies.active ? '#a855f7' : '#1e293b', '#fff');
    }
    
    drawEgress(ctx) {
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(this.internalNet.x, this.internalNet.y); ctx.lineTo(this.internet.x, this.internet.y); ctx.stroke();
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.internalNet.x, this.internalNet.y, 40, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.textAlign = 'center'; ctx.fillText("Internal Net", this.internalNet.x, this.internalNet.y - 5); ctx.font = '10px Arial'; ctx.fillText("192.168.1.x", this.internalNet.x, this.internalNet.y + 10);
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.egressRouter.x, this.egressRouter.y, this.egressRouter.radius, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#eab308'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("ISP Router", this.egressRouter.x, this.egressRouter.y - 5); ctx.font = '10px Courier New'; ctx.fillText("Egress Filter", this.egressRouter.x, this.egressRouter.y + 10);
        ctx.fillStyle = '#020617'; ctx.fillRect(this.egressRouter.x - 30, this.egressRouter.y + 45, 60, 30); ctx.strokeStyle = '#eab308'; ctx.strokeRect(this.egressRouter.x - 30, this.egressRouter.y + 45, 60, 30); ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText("Allow: 192.*", this.egressRouter.x, this.egressRouter.y + 57); ctx.fillText("Deny:  ALL", this.egressRouter.x, this.egressRouter.y + 68);
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.internet.x, this.internet.y, 40, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#10b981'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("Internet", this.internet.x, this.internet.y);
        this.packets.forEach(p => { ctx.fillStyle = p.isSpoofed ? '#ef4444' : '#22c55e'; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText(p.srcIP, p.x, p.y - 12); });
    }
    
    drawCookies(ctx) {
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.textAlign = 'center'; ctx.fillText("Client", this.attacker.x, this.attacker.y);
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.server.x, this.server.y, 40, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#a855f7'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText("Server", this.server.x, this.server.y - 10);
        ctx.fillStyle = '#334155'; ctx.fillRect(this.server.x - 30, this.server.y + 10, 60, 10); ctx.fillStyle = '#ef4444'; ctx.fillRect(this.server.x - 30, this.server.y + 10, Math.min(60, this.server.memory), 10); ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("TCB Memory", this.server.x, this.server.y + 30);
        ctx.fillStyle = '#94a3b8'; ctx.font = '12px Courier New'; ctx.textAlign = 'left'; ctx.fillText("SYN Cookies Defense:", 20, 80); ctx.fillText("1. Client sends SYN", 20, 100); ctx.fillText("2. Server calculates Hash()", 20, 115); ctx.fillText("3. Server sends SYN-ACK(Seq) and DROPS state", 20, 130); ctx.fillText("4. Legit Client sends ACK(Ack=Seq+1)", 20, 145); ctx.fillText("5. Server verifies Hash and allocates memory", 20, 160);
        this.packets.forEach(p => { ctx.fillStyle = p.type === 'SYN' ? '#ef4444' : (p.type === 'SYN-ACK' ? '#eab308' : '#22c55e'); ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.textAlign = 'center'; if (p.cookie) { ctx.fillText(`${p.type} [${p.cookie}]`, p.x, p.y - 10); } else { ctx.fillText(p.type, p.x, p.y - 10); } });
    }
    
    drawButton(btn, bgColor, textColor) { const ctx = this.ctx; ctx.fillStyle = btn.hover ? this.adjustColor(bgColor, 20) : bgColor; ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 5); ctx.fill(); ctx.fillStyle = textColor; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(btn.text, btn.x + btn.w/2, btn.y + btn.h/2); ctx.textBaseline = 'alphabetic'; }
    adjustColor(color, amount) { if(color.startsWith('#') && color.length === 7) { let r = parseInt(color.slice(1,3), 16) + amount; let g = parseInt(color.slice(3,5), 16) + amount; let b = parseInt(color.slice(5,7), 16) + amount; r = Math.max(0, Math.min(255, r)).toString(16).padStart(2, '0'); g = Math.max(0, Math.min(255, g)).toString(16).padStart(2, '0'); b = Math.max(0, Math.min(255, b)).toString(16).padStart(2, '0'); return `#${r}${g}${b}`; } return color; }
}

// ----------------------------------------------------------------------
// Initialization & Intersection Observer (Lifecycle Fix)
// ----------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const sims = [
        { btnId: "btn-start-sim-intro", containerId: "sim-container-tab-intro", class: SimIntro },
        { btnId: "btn-start-sim-flood", containerId: "sim-container-tab-flood", class: SimFlood },
        { btnId: "btn-start-sim-ddos", containerId: "sim-container-tab-ddos", class: SimDDoS },
        { btnId: "btn-start-sim-app", containerId: "sim-container-tab-app", class: SimApp },
        { btnId: "btn-start-sim-reflection", containerId: "sim-container-tab-reflection", class: SimReflection },
        { btnId: "btn-start-sim-defense", containerId: "sim-container-tab-defense", class: SimDefense }
    ];

    sims.forEach(simConf => {
        const btn = document.getElementById(simConf.btnId);
        const container = document.getElementById(simConf.containerId);
        if (!btn || !container) return;

        let simInstance = null;
        let isInitialized = false;

        btn.addEventListener("click", () => {
            // Hide the button wrapper (its parent div)
            btn.parentElement.style.display = 'none';

            // Create Canvas
            const canvas = document.createElement("canvas");
            canvas.style.position = "absolute";
            canvas.style.top = "0";
            canvas.style.left = "0";
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            container.appendChild(canvas);

            const resizeCanvas = () => {
                const rect = container.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    canvas.width = rect.width;
                    canvas.height = rect.height;
                    if (simInstance) {
                        simInstance.resize(rect.width, rect.height);
                    }
                }
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (!isInitialized) {
                            resizeCanvas();
                            simInstance = new simConf.class(canvas);
                            simInstance.start();
                            isInitialized = true;
                        } else {
                            resizeCanvas();
                        }
                    }
                });
            }, { threshold: 0.1 });

            observer.observe(container);
            window.addEventListener('resize', () => {
                if (isInitialized && container.getBoundingClientRect().width > 0) {
                    resizeCanvas();
                }
            });
        });
    });
});
