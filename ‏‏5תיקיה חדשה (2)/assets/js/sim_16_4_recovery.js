/**
 * Simulation 16.4: Recovery & Failover
 * 
 * Visualizes DNS routing traffic from users to Main Site, and failing over to Hot Site.
 */

class RecoverySim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            mainSiteStatus: 'online', // online, failed
            hotSiteStatus: 'standby', // standby, active
            dnsRoute: 'main', // main, hot
            packets: [],
            lastFrameTime: 0,
            canvasCtx: null,
            canvasWidth: 0,
            canvasHeight: 0
        };

        this.buildUI();
        this.initCanvas();
        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.animate(t));
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full h-[550px] relative bg-slate-950 font-sans overflow-hidden border border-slate-700 text-slate-200 rounded-2xl';
        
        // Canvas
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'absolute inset-0 w-full h-full';
        this.container.appendChild(this.canvas);
        
        // Overlay UI
        const overlay = document.createElement('div');
        overlay.className = 'absolute inset-0 pointer-events-none flex flex-col p-6';
        
        overlay.innerHTML = `
            <div class="flex justify-between items-start mb-auto z-10">
                <div class="bg-slate-900/80 backdrop-blur border border-slate-700 p-4 rounded-xl shadow-lg pointer-events-auto">
                    <h3 class="font-bold text-lg text-white mb-2">Global DNS Routing</h3>
                    <div class="flex items-center gap-3">
                        <div class="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" id="dns-led-${this.containerId}"></div>
                        <span class="font-mono text-sm" id="dns-text-${this.containerId}">ROUTING TO MAIN SITE</span>
                    </div>
                </div>
                
                <div class="flex flex-col gap-3 pointer-events-auto">
                    <button id="btn-fail-${this.containerId}" class="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fa-solid fa-bomb"></i> הדמיית קריסת אתר ראשי
                    </button>
                    <button id="btn-recover-${this.containerId}" class="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 opacity-50 cursor-not-allowed" disabled>
                        <i class="fa-solid fa-hammer"></i> שיקום אתר ראשי (Failback)
                    </button>
                </div>
            </div>
            
            <!-- Labels -->
            <div class="absolute right-10 top-[20%] text-center opacity-80">
                <i class="fa-solid fa-users text-4xl text-slate-400 mb-2"></i>
                <div class="font-bold text-slate-300">משתמשי קצה</div>
            </div>
            
            <div class="absolute left-20 top-[20%] text-center">
                <div class="w-32 h-32 rounded-2xl border-4 border-emerald-500 bg-slate-900 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-colors duration-500" id="site-main-${this.containerId}">
                    <i class="fa-solid fa-building text-5xl text-emerald-400" id="icon-main-${this.containerId}"></i>
                </div>
                <div class="font-black text-xl text-white mt-3">אתר מרכזי (Main)</div>
                <div class="text-xs text-emerald-400 font-bold" id="status-main-${this.containerId}">ONLINE</div>
            </div>
            
            <div class="absolute left-20 bottom-[15%] text-center">
                <div class="w-32 h-32 rounded-2xl border-4 border-slate-700 bg-slate-900 flex items-center justify-center transition-colors duration-500" id="site-hot-${this.containerId}">
                    <i class="fa-solid fa-server text-5xl text-slate-500" id="icon-hot-${this.containerId}"></i>
                </div>
                <div class="font-black text-xl text-white mt-3">אתר חם (Hot Site)</div>
                <div class="text-xs text-slate-500 font-bold uppercase" id="status-hot-${this.containerId}">Standby / Synced</div>
            </div>
        `;
        
        this.container.appendChild(overlay);
        
        this.btnFail = document.getElementById(`btn-fail-${this.containerId}`);
        this.btnRecover = document.getElementById(`btn-recover-${this.containerId}`);
        this.elDnsText = document.getElementById(`dns-text-${this.containerId}`);
        this.elDnsLed = document.getElementById(`dns-led-${this.containerId}`);
        
        this.btnFail.addEventListener('click', () => this.triggerFailover());
        this.btnRecover.addEventListener('click', () => this.triggerFailback());
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    initCanvas() {
        this.canvasCtx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }

    resizeCanvas() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.canvasWidth = rect.width;
        this.canvasHeight = rect.height;
    }
    
    triggerFailover() {
        if (this.state.mainSiteStatus === 'failed') return;
        
        this.state.mainSiteStatus = 'failed';
        this.btnFail.disabled = true;
        this.btnFail.classList.add('opacity-50', 'cursor-not-allowed');
        
        // Visual update Main Site
        document.getElementById(`site-main-${this.containerId}`).className = 'w-32 h-32 rounded-2xl border-4 border-rose-600 bg-rose-950 flex items-center justify-center shadow-[0_0_30px_rgba(225,29,72,0.4)] transition-colors duration-500';
        document.getElementById(`icon-main-${this.containerId}`).className = 'fa-solid fa-building text-5xl text-rose-500 opacity-50';
        document.getElementById(`status-main-${this.containerId}`).innerText = 'DESTROYED / OFFLINE';
        document.getElementById(`status-main-${this.containerId}`).className = 'text-xs text-rose-500 font-bold uppercase animate-pulse';
        
        // Failover process
        this.elDnsText.innerText = 'DETECTING OUTAGE...';
        this.elDnsLed.className = 'w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)] animate-ping';
        this.state.dnsRoute = 'none'; // Packets drop
        
        setTimeout(() => {
            this.state.hotSiteStatus = 'active';
            this.state.dnsRoute = 'hot';
            
            // Visual update Hot site
            document.getElementById(`site-hot-${this.containerId}`).className = 'w-32 h-32 rounded-2xl border-4 border-emerald-500 bg-slate-900 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-colors duration-500';
            document.getElementById(`icon-hot-${this.containerId}`).className = 'fa-solid fa-server text-5xl text-emerald-400';
            document.getElementById(`status-hot-${this.containerId}`).innerText = 'ACTIVE (PRIMARY)';
            document.getElementById(`status-hot-${this.containerId}`).className = 'text-xs text-emerald-400 font-bold uppercase';
            
            this.elDnsText.innerText = 'FAILOVER COMPLETE - ROUTING TO HOT SITE';
            this.elDnsLed.className = 'w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]';
            
            this.btnRecover.disabled = false;
            this.btnRecover.classList.remove('opacity-50', 'cursor-not-allowed');
        }, 3000);
    }
    
    triggerFailback() {
        this.state.mainSiteStatus = 'online';
        this.btnRecover.disabled = true;
        this.btnRecover.classList.add('opacity-50', 'cursor-not-allowed');
        
        // Restore Main
        document.getElementById(`site-main-${this.containerId}`).className = 'w-32 h-32 rounded-2xl border-4 border-emerald-500 bg-slate-900 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-colors duration-500';
        document.getElementById(`icon-main-${this.containerId}`).className = 'fa-solid fa-building text-5xl text-emerald-400';
        document.getElementById(`status-main-${this.containerId}`).innerText = 'ONLINE';
        document.getElementById(`status-main-${this.containerId}`).className = 'text-xs text-emerald-400 font-bold uppercase';
        
        // Routing back
        this.state.dnsRoute = 'main';
        this.elDnsText.innerText = 'ROUTING TO MAIN SITE';
        this.elDnsLed.className = 'w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]';
        
        // Standby Hot
        this.state.hotSiteStatus = 'standby';
        document.getElementById(`site-hot-${this.containerId}`).className = 'w-32 h-32 rounded-2xl border-4 border-slate-700 bg-slate-900 flex items-center justify-center transition-colors duration-500';
        document.getElementById(`icon-hot-${this.containerId}`).className = 'fa-solid fa-server text-5xl text-slate-500';
        document.getElementById(`status-hot-${this.containerId}`).innerText = 'Standby / Synced';
        document.getElementById(`status-hot-${this.containerId}`).className = 'text-xs text-slate-500 font-bold uppercase';
        
        this.btnFail.disabled = false;
        this.btnFail.classList.remove('opacity-50', 'cursor-not-allowed');
    }

    animate(timestamp) {
        if(!this.canvasCtx) return;
        
        const dt = (timestamp - this.lastFrameTime) / 1000;
        this.lastFrameTime = timestamp;
        
        const ctx = this.canvasCtx;
        ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        // Coordinates
        const usersX = this.canvasWidth - 100;
        const usersY = this.canvasHeight * 0.25;
        
        const mainX = 80 + 64; // Left + half width
        const mainY = this.canvasHeight * 0.2 + 64;
        
        const hotX = 80 + 64;
        const hotY = this.canvasHeight - (this.canvasHeight * 0.15) - 64;
        
        // Draw path lines
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        ctx.moveTo(usersX, usersY);
        ctx.lineTo(mainX, mainY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(usersX, usersY);
        ctx.lineTo(hotX, hotY);
        ctx.stroke();
        
        // Draw sync line between Main and Hot
        ctx.beginPath();
        ctx.moveTo(mainX, mainY + 70);
        ctx.lineTo(hotX, hotY - 70);
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        
        ctx.setLineDash([]);
        
        // Spawn packets
        if (Math.random() < 0.1) {
            this.state.packets.push({
                x: usersX,
                y: usersY,
                route: this.state.dnsRoute,
                progress: 0, // 0 to 1
                active: true
            });
        }
        
        // Update and draw packets
        ctx.fillStyle = '#38bdf8'; // Normal packet color
        
        for (let i = this.state.packets.length - 1; i >= 0; i--) {
            const p = this.state.packets[i];
            if (!p.active) {
                this.state.packets.splice(i, 1);
                continue;
            }
            
            p.progress += dt * 0.5; // Speed
            
            if (p.progress >= 1) {
                p.active = false;
                
                // Draw ripple at destination if successful
                if ((p.route === 'main' && this.state.mainSiteStatus === 'online') || 
                    (p.route === 'hot' && this.state.hotSiteStatus === 'active')) {
                    ctx.beginPath();
                    ctx.arc(p.route === 'main' ? mainX : hotX, p.route === 'main' ? mainY : hotY, 30, 0, Math.PI*2);
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
                    ctx.fill();
                }
                continue;
            }
            
            let targetX, targetY;
            if (p.route === 'main') {
                targetX = mainX; targetY = mainY;
            } else if (p.route === 'hot') {
                targetX = hotX; targetY = hotY;
            } else {
                // Drop packet (DNS dead)
                p.active = false;
                continue;
            }
            
            // Linear interpolation
            p.x = usersX + (targetX - usersX) * p.progress;
            p.y = usersY + (targetY - usersY) * p.progress;
            
            // If main is failed, packets sent to main crash before arriving
            if (p.route === 'main' && this.state.mainSiteStatus === 'failed') {
                if (p.progress > 0.8) {
                    ctx.fillStyle = '#ef4444'; // Red dropped packet
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 5, 0, Math.PI*2);
                    ctx.fill();
                    p.active = false;
                    continue;
                }
            }
            
            ctx.fillStyle = (p.route === 'hot') ? '#a78bfa' : '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.fillStyle;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
        }
        
        // Draw Sync data (Main to Hot) if main is online
        if (this.state.mainSiteStatus === 'online' && Math.random() < 0.05) {
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.arc(mainX, mainY + 70 + (Math.random() * (hotY - mainY - 140)), 3, 0, Math.PI*2);
            ctx.fill();
        }
        
        requestAnimationFrame((t) => this.animate(t));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-4')) {
        new RecoverySim('sim-container-16-4');
    }
});
