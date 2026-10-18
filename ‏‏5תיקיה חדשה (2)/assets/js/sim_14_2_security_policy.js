/**
 * sim_14_2_security_policy.js
 * Simulation 14.2: Security Policy Enforcement & Access Control
 * Academic level interactive simulation for Information Security Management.
 */

class Sim14_2_Policy_Enforcement {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found`);
            return;
        }

        this.roles = [
            { id: 'ceo', name: 'מנכ"ל', icon: 'fa-user-tie', color: 'text-purple-400' },
            { id: 'it', name: 'איש תמיכה', icon: 'fa-headset', color: 'text-blue-400' },
            { id: 'finance', name: 'מנהל חשבונות', icon: 'fa-calculator', color: 'text-emerald-400' },
            { id: 'employee', name: 'עובד רגיל', icon: 'fa-user', color: 'text-slate-400' }
        ];

        this.dataTypes = [
            { id: 'financial', name: 'דוחות כספיים', icon: 'fa-file-invoice-dollar', sensitivity: 'High' },
            { id: 'sourcecode', name: 'קוד מקור', icon: 'fa-code', sensitivity: 'High' },
            { id: 'customers', name: 'מאגר לקוחות', icon: 'fa-users', sensitivity: 'Medium' },
            { id: 'public', name: 'מידע ציבורי', icon: 'fa-globe', sensitivity: 'Low' }
        ];

        // Initial default policy (Least Privilege)
        this.policyMatrix = {
            'ceo': { 'financial': true, 'sourcecode': false, 'customers': true, 'public': true },
            'it': { 'financial': false, 'sourcecode': true, 'customers': false, 'public': true },
            'finance': { 'financial': true, 'sourcecode': false, 'customers': false, 'public': true },
            'employee': { 'financial': false, 'sourcecode': false, 'customers': false, 'public': true }
        };

        this.state = {
            isRunning: false,
            logs: [],
            activeRequest: null // { role, data, isAllowed, progress }
        };

        this.initDOM();
        this.bindEvents();
        
        // Setup Canvas Physics
        this.canvas = this.container.querySelector('#policy-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        this.resizeHandler = () => this.resizeCanvas();
        window.addEventListener('resize', this.resizeHandler);
        
        this.lastTime = performance.now();
        this.animate = this.animate.bind(this);
        this.animationFrame = requestAnimationFrame(this.animate);
        
        this.log("מערכת אכיפת מדיניות אותחלה. עיקרון 'הרשאות מינימליות' מופעל כברירת מחדל.", "system");
    }

    initDOM() {
        // Build the HTML structure
        let matrixHTML = `<table class="w-full text-right border-collapse text-sm">
            <thead>
                <tr>
                    <th class="p-2 border-b border-slate-700 bg-slate-800 text-slate-300">תפקיד \\ מידע</th>
                    ${this.dataTypes.map(d => `<th class="p-2 border-b border-slate-700 bg-slate-800 text-slate-300 text-center"><i class="fa-solid ${d.icon} mb-1 block text-lg"></i>${d.name}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
        `;
        
        this.roles.forEach(role => {
            matrixHTML += `<tr>
                <td class="p-3 border-b border-slate-800 font-bold ${role.color}"><i class="fa-solid ${role.icon} ml-2"></i>${role.name}</td>
                ${this.dataTypes.map(d => `
                    <td class="p-2 border-b border-slate-800 text-center">
                        <button class="policy-toggle-btn w-full py-1.5 rounded-md font-bold transition-all text-xs" 
                                data-role="${role.id}" data-data="${d.id}">
                        </button>
                    </td>
                `).join('')}
            </tr>`;
        });
        matrixHTML += `</tbody></table>`;

        this.container.innerHTML = `
            <div class="sim-wrapper bg-slate-950 rounded-2xl shadow-2xl overflow-hidden flex flex-col relative border border-slate-800" dir="rtl" style="font-family: 'Heebo', sans-serif;">
                
                <!-- Top Section: Matrix & Controls -->
                <div class="flex flex-col lg:flex-row border-b border-slate-800">
                    <!-- Matrix Panel -->
                    <div class="flex-1 p-6 bg-slate-900">
                        <h3 class="text-xl font-bold text-white mb-4"><i class="fa-solid fa-table-list text-blue-400 ml-2"></i>הגדרת מדיניות גישה (Access Control Matrix)</h3>
                        <p class="text-slate-400 text-sm mb-4">לחץ על התאים כדי לשנות את הרשאות הגישה. זכור ליישם את עיקרון ההרשאות המינימליות (Least Privilege).</p>
                        <div class="overflow-x-auto rounded-lg border border-slate-700">
                            ${matrixHTML}
                        </div>
                    </div>
                    
                    <!-- Controls Panel -->
                    <div class="w-full lg:w-80 p-6 bg-slate-950 flex flex-col gap-3 justify-center border-r border-slate-800">
                        <h4 class="text-white font-bold mb-2">סימולציית אירועים:</h4>
                        <button id="btn-random-req" class="py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md">
                            <i class="fa-solid fa-shuffle"></i> בקשת גישה אקראית
                        </button>
                        <button id="btn-insider-threat" class="py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.3)] hover:shadow-[0_0_20px_rgba(225,29,72,0.5)] mt-4">
                            <i class="fa-solid fa-user-ninja"></i> הדמיית איום פנימי (Insider)
                        </button>
                    </div>
                </div>
                
                <!-- Bottom Section: Visualization & Logs -->
                <div class="flex flex-col lg:flex-row min-h-[400px] lg:min-h-0 lg:h-72">
                    <!-- Canvas Visualization (LTR for coordinates) -->
                    <div class="flex-1 relative bg-slate-900 border-l border-slate-800 overflow-hidden" dir="ltr" id="policy-canvas-container">
                        <canvas id="policy-canvas" class="absolute inset-0 w-full h-full"></canvas>
                        
                        <!-- Static Overlay HTML for visual -->
                        <div class="absolute top-1/2 left-8 transform -translate-y-1/2 flex flex-col items-center">
                            <div class="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center shadow-lg" id="vis-user-icon">
                                <i class="fa-solid fa-user text-2xl text-slate-400"></i>
                            </div>
                            <span class="mt-2 text-xs font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded" id="vis-user-name">משתמש</span>
                        </div>
                        
                        <div class="absolute top-1/2 right-8 transform -translate-y-1/2 flex flex-col items-center">
                            <div class="w-20 h-24 rounded-lg bg-slate-800 border-2 border-slate-600 flex items-center justify-center shadow-lg relative overflow-hidden" id="vis-server-icon">
                                <i class="fa-solid fa-server text-4xl text-slate-400"></i>
                                <div class="absolute inset-0 bg-blue-500/10" id="vis-server-glow"></div>
                            </div>
                            <span class="mt-2 text-xs font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded" id="vis-server-name">שרת קבצים</span>
                        </div>
                    </div>
                    
                    <!-- Live Logs -->
                    <div class="w-full lg:w-96 bg-slate-950 flex flex-col min-h-[200px] lg:min-h-0">
                        <div class="p-2 border-b border-slate-800 bg-slate-900 text-xs text-slate-400 font-bold uppercase tracking-wider">יומן מערכת האכיפה (Enforcement Log)</div>
                        <div class="flex-1 p-3 overflow-y-auto font-mono text-sm space-y-2" id="policy-log">
                            <!-- Logs -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.logContainer = this.container.querySelector('#policy-log');
        this.updateMatrixUI();
    }

    bindEvents() {
        const toggleBtns = this.container.querySelectorAll('.policy-toggle-btn');
        toggleBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (this.state.isRunning) return;
                const roleId = e.currentTarget.getAttribute('data-role');
                const dataId = e.currentTarget.getAttribute('data-data');
                // Toggle state
                this.policyMatrix[roleId][dataId] = !this.policyMatrix[roleId][dataId];
                this.updateMatrixUI();
                this.log(`מדיניות עודכנה: ${this.roles.find(r=>r.id===roleId).name} -> ${this.dataTypes.find(d=>d.id===dataId).name} = ${this.policyMatrix[roleId][dataId] ? 'ALLOWED' : 'DENIED'}`, 'info');
            });
        });
        
        this.container.querySelector('#btn-random-req').addEventListener('click', () => {
            if (this.state.isRunning) return;
            const randomRole = this.roles[Math.floor(Math.random() * this.roles.length)];
            const randomData = this.dataTypes[Math.floor(Math.random() * this.dataTypes.length)];
            this.simulateAccessRequest(randomRole, randomData);
        });
        
        this.container.querySelector('#btn-insider-threat').addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.runInsiderThreatScenario();
        });
    }

    updateMatrixUI() {
        const toggleBtns = this.container.querySelectorAll('.policy-toggle-btn');
        toggleBtns.forEach(btn => {
            const roleId = btn.getAttribute('data-role');
            const dataId = btn.getAttribute('data-data');
            const isAllowed = this.policyMatrix[roleId][dataId];
            
            if (isAllowed) {
                btn.className = 'policy-toggle-btn w-full py-1.5 rounded-md font-bold transition-all text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-700 hover:bg-emerald-800/60 shadow-[inset_0_0_8px_rgba(16,185,129,0.2)]';
                btn.innerHTML = '<i class="fa-solid fa-check mr-1"></i> מורשה';
            } else {
                btn.className = 'policy-toggle-btn w-full py-1.5 rounded-md font-bold transition-all text-xs bg-rose-900/40 text-rose-400 border border-rose-700 hover:bg-rose-800/60 shadow-[inset_0_0_8px_rgba(225,29,72,0.2)]';
                btn.innerHTML = '<i class="fa-solid fa-xmark mr-1"></i> חסום';
            }
        });
    }

    log(msg, type = 'info') {
        const colors = {
            'info': 'text-slate-300',
            'success': 'text-emerald-400',
            'warning': 'text-amber-400',
            'danger': 'text-rose-400',
            'system': 'text-blue-400'
        };
        
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const entry = document.createElement('div');
        entry.className = `border-b border-slate-800/50 pb-2 mb-2 ${colors[type]} animate-[slideUp_0.3s_ease-out]`;
        entry.innerHTML = `<span class="text-slate-500 text-xs mr-2">[${time}]</span> ${msg}`;
        
        this.logContainer.appendChild(entry);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    resizeCanvas() {
        const container = this.container.querySelector('#policy-canvas-container');
        if (!container) return;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    async simulateAccessRequest(role, dataType, isMalicious = false) {
        this.state.isRunning = true;
        
        // Update Visuals
        const userIcon = this.container.querySelector('#vis-user-icon');
        const userName = this.container.querySelector('#vis-user-name');
        const serverIcon = this.container.querySelector('#vis-server-icon');
        const serverName = this.container.querySelector('#vis-server-name');
        
        userIcon.innerHTML = `<i class="fa-solid ${role.icon} text-2xl ${role.color}"></i>`;
        userName.innerText = role.name;
        serverName.innerText = dataType.name;
        
        this.log(`מתקבלת בקשת גישה מ-${role.name} ל${dataType.name}...`, 'system');
        
        // Is it allowed by policy?
        const isAllowed = this.policyMatrix[role.id][dataType.id];
        
        // Start animation data packet
        this.state.activeRequest = {
            progress: 0,
            isAllowed: isAllowed,
            isMalicious: isMalicious,
            role: role,
            data: dataType,
            status: 'traveling'
        };
        
        // Wait for animation to reach halfway (simulated firewall check)
        await this.sleep(1200);
        
        if (isAllowed) {
            this.state.activeRequest.status = 'allowed';
            serverIcon.style.borderColor = '#10b981'; // Green
            serverIcon.style.boxShadow = '0 0 20px rgba(16,185,129,0.4)';
            
            if (isMalicious) {
                this.log(`נזק קריטי! מדיניות לקויה איפשרה לאיום פנימי לגשת ל${dataType.name}!`, 'danger');
                serverIcon.style.borderColor = '#ef4444'; // Red breach
                serverIcon.style.boxShadow = '0 0 30px rgba(239,68,68,0.8)';
            } else {
                this.log(`הגישה אושרה. המדיניות מתירה את הפעולה.`, 'success');
            }
        } else {
            this.state.activeRequest.status = 'denied';
            this.log(`הגישה נדחתה. מנגנון האכיפה (Enforcement) חסם את הפעולה בהתאם למדיניות.`, isMalicious ? 'success' : 'warning');
            
            // Firewall flash red
        }
        
        await this.sleep(1500);
        
        // Cleanup
        this.state.activeRequest = null;
        serverIcon.style.borderColor = '';
        serverIcon.style.boxShadow = '';
        this.state.isRunning = false;
    }

    async runInsiderThreatScenario() {
        this.log("--- מתחיל תרחיש איום פנימי (Insider Threat) ---", 'system');
        this.log("עובד רגיל מנסה לגנוב את קוד המקור של החברה לפני שהוא מתפטר.", 'info');
        
        const employee = this.roles.find(r => r.id === 'employee');
        const sourceCode = this.dataTypes.find(d => d.id === 'sourcecode');
        
        await this.simulateAccessRequest(employee, sourceCode, true);
        
        if (this.policyMatrix['employee']['sourcecode']) {
            this.log("מסקנה: עיקרון Least Privilege הופר. למשתמש הייתה גישה מיותרת שהובילה לדלף מידע.", 'danger');
        } else {
            this.log("מסקנה: פריצה נמנעה! עיקרון Least Privilege הציל את הארגון.", 'success');
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    animate(time) {
        if (!this.ctx) return;
        const dt = (time - this.lastTime) / 1000;
        this.lastTime = time;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw dashed connection line
        this.ctx.beginPath();
        this.ctx.moveTo(80, this.canvas.height / 2);
        this.ctx.lineTo(this.canvas.width - 100, this.canvas.height / 2);
        this.ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Draw Firewall (Middle)
        const fwX = this.canvas.width / 2;
        const fwY = this.canvas.height / 2;
        
        this.ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
        this.ctx.fillRect(fwX - 10, fwY - 40, 20, 80);
        this.ctx.strokeStyle = '#475569';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(fwX - 10, fwY - 40, 20, 80);
        
        // Animate Request
        if (this.state.activeRequest) {
            const req = this.state.activeRequest;
            
            // Progress goes from 0 to 1 over ~2.5 seconds total
            if (req.status === 'traveling') {
                req.progress += dt * 0.5; // reaches 0.5 (firewall) in 1s
                if (req.progress > 0.5) req.progress = 0.5;
            } else if (req.status === 'allowed') {
                req.progress += dt * 0.8;
                if (req.progress > 1) req.progress = 1;
            } else if (req.status === 'denied') {
                // Shake and fade at firewall
                req.progress = 0.5; 
            }
            
            // Draw Packet
            const startX = 80;
            const endX = this.canvas.width - 100;
            const currentX = startX + (endX - startX) * req.progress;
            
            let pColor = req.isMalicious ? '#ef4444' : '#3b82f6';
            if (req.status === 'denied') pColor = '#f59e0b';
            
            this.ctx.beginPath();
            this.ctx.arc(currentX, fwY, 8, 0, Math.PI * 2);
            this.ctx.fillStyle = pColor;
            this.ctx.shadowColor = pColor;
            this.ctx.shadowBlur = 15;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            // Firewall Effect
            if (req.status === 'denied') {
                this.ctx.strokeStyle = '#ef4444';
                this.ctx.lineWidth = 4;
                this.ctx.shadowColor = '#ef4444';
                this.ctx.shadowBlur = 20;
                this.ctx.strokeRect(fwX - 10, fwY - 40, 20, 80);
                this.ctx.shadowBlur = 0;
                
                // Draw X
                this.ctx.beginPath();
                this.ctx.moveTo(fwX - 15, fwY - 15);
                this.ctx.lineTo(fwX + 15, fwY + 15);
                this.ctx.moveTo(fwX + 15, fwY - 15);
                this.ctx.lineTo(fwX - 15, fwY + 15);
                this.ctx.strokeStyle = '#ef4444';
                this.ctx.stroke();
            } else if (req.status === 'allowed') {
                this.ctx.strokeStyle = '#10b981';
                this.ctx.lineWidth = 4;
                this.ctx.shadowColor = '#10b981';
                this.ctx.shadowBlur = 10;
                this.ctx.strokeRect(fwX - 10, fwY - 40, 20, 80);
                this.ctx.shadowBlur = 0;
            }
        }

        this.animationFrame = requestAnimationFrame(this.animate);
    }
    
    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        window.removeEventListener('resize', this.resizeHandler);
    }
}

// Global initialization
window.initChap14Sim2 = function() {
    if (window.sim14_2_instance) {
        window.sim14_2_instance.destroy();
    }
    window.sim14_2_instance = new Sim14_2_Policy_Enforcement('sim-container-14-2');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap14Sim2);
} else {
    window.initChap14Sim2();
}
