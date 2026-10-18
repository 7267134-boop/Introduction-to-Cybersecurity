/**
 * Simulation 16.5: Policy & Access Control
 * 
 * Interactive access control matrix for Physical Security zones.
 */

class PolicySim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // Entities: roles and zones
        this.roles = [
            { id: 'ceo', name: 'מנכ"ל (CEO)', icon: 'fa-user-tie', color: 'indigo', clearance: 'L2' },
            { id: 'it', name: 'מנהל רשת (IT)', icon: 'fa-user-gear', color: 'emerald', clearance: 'L3' },
            { id: 'cleaner', name: 'עובד ניקיון', icon: 'fa-broom', color: 'amber', clearance: 'L1' },
            { id: 'visitor', name: 'אורח', icon: 'fa-user-tag', color: 'slate', clearance: 'L0' }
        ];

        this.zones = [
            { id: 'lobby', name: 'לובי / קבלה', icon: 'fa-door-open', req: 'L0', desc: 'אזור ציבורי בסיסי.' },
            { id: 'office', name: 'משרדים כלליים', icon: 'fa-briefcase', req: 'L1', desc: 'אזור עבודה. דורש תג עובד.' },
            { id: 'executive', name: 'קומת הנהלה', icon: 'fa-crown', req: 'L2', desc: 'אזור ממודר למנהלים בלבד.' },
            { id: 'datacenter', name: 'חדר שרתים (Core)', icon: 'fa-server', req: 'L3', desc: 'אזור קריטי. גישה לצוות IT מורשה בלבד.' }
        ];

        // Access Matrix configuration (true = allowed, false = denied by default)
        this.matrix = {
            'ceo': { lobby: true, office: true, executive: true, datacenter: false },
            'it': { lobby: true, office: true, executive: true, datacenter: true },
            'cleaner': { lobby: true, office: true, executive: false, datacenter: false },
            'visitor': { lobby: true, office: false, executive: false, datacenter: false }
        };

        this.state = {
            activeRole: 'it',
            logs: []
        };

        this.buildUI();
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full h-[600px] flex flex-col font-sans bg-slate-900 border border-slate-700 text-slate-200 overflow-hidden rounded-2xl relative shadow-2xl';
        
        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-6 border-b border-slate-800 flex justify-between items-center z-10';
        header.innerHTML = `
            <div>
                <h3 class="text-xl font-black text-white mb-1"><i class="fa-solid fa-id-card-clip text-indigo-500 mr-2 ml-2"></i> מנגנון בקרת גישה (Access Control Matrix)</h3>
                <p class="text-sm text-slate-400">הדמיית מודל הרשאות מבוסס תפקיד (RBAC) במרחב הפיזי.</p>
            </div>
            <div class="bg-indigo-900/30 text-indigo-300 px-4 py-2 rounded-xl border border-indigo-500/30 font-mono text-sm font-bold flex items-center gap-2">
                <i class="fa-solid fa-shield-halved"></i>
                POLICY ENFORCEMENT ENGINE
            </div>
        `;
        
        // Main Content
        const content = document.createElement('div');
        content.className = 'flex-1 flex flex-col lg:flex-row';
        
        // Left - Roles
        const rolesPanel = document.createElement('div');
        rolesPanel.className = 'flex-1 p-6 border-l border-slate-800 flex flex-col bg-slate-900/50';
        rolesPanel.innerHTML = `<h4 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 text-center">בחר ישות (Role)</h4>`;
        
        const rolesContainer = document.createElement('div');
        rolesContainer.className = 'flex flex-col gap-4';
        
        this.roles.forEach(role => {
            const btn = document.createElement('button');
            btn.className = `p-4 rounded-xl border-2 text-right transition-all flex items-center gap-4 ${this.state.activeRole === role.id ? `bg-${role.color}-900/40 border-${role.color}-500 shadow-[0_0_15px_rgba(var(--tw-color-${role.color}-500),0.3)]` : 'bg-slate-800 border-slate-700 hover:border-slate-500 hover:bg-slate-700 opacity-70'}`;
            btn.onclick = () => this.setActiveRole(role.id);
            btn.id = `role-btn-${role.id}-${this.containerId}`;
            
            btn.innerHTML = `
                <div class="w-12 h-12 rounded-full bg-${role.color}-500/20 text-${role.color}-400 flex items-center justify-center text-xl shrink-0">
                    <i class="fa-solid ${role.icon}"></i>
                </div>
                <div>
                    <div class="font-bold text-white text-lg">${role.name}</div>
                    <div class="text-xs font-mono text-${role.color}-300 mt-1">Clearance: ${role.clearance}</div>
                </div>
            `;
            rolesContainer.appendChild(btn);
        });
        
        rolesPanel.appendChild(rolesContainer);
        
        // Right - Zones Map & Logs
        const rightPanel = document.createElement('div');
        rightPanel.className = 'flex-[2] flex flex-col bg-slate-950 p-6 relative';
        
        const mapContainer = document.createElement('div');
        mapContainer.className = 'grid grid-cols-2 gap-4 flex-1';
        
        this.zones.forEach(zone => {
            const el = document.createElement('div');
            el.className = `bg-slate-800 border-2 border-slate-700 rounded-2xl p-5 flex flex-col items-center justify-center relative transition-all group overflow-hidden cursor-pointer`;
            el.id = `zone-${zone.id}-${this.containerId}`;
            el.onclick = () => this.attemptAccess(zone.id);
            
            el.innerHTML = `
                <div class="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <i class="fa-solid ${zone.icon} text-4xl text-slate-500 mb-3 transition-colors duration-300" id="zone-icon-${zone.id}-${this.containerId}"></i>
                <h4 class="font-bold text-white text-lg">${zone.name}</h4>
                <div class="text-[10px] text-slate-400 font-mono mt-1 border border-slate-700 bg-slate-900 px-2 py-0.5 rounded">Req: ${zone.req}</div>
                
                <div class="absolute inset-0 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300 z-10" id="zone-overlay-${zone.id}-${this.containerId}">
                    <div class="text-center transform scale-50 transition-transform duration-300" id="zone-status-${zone.id}-${this.containerId}"></div>
                </div>
            `;
            mapContainer.appendChild(el);
        });
        
        const logsPanel = document.createElement('div');
        logsPanel.className = 'mt-6 bg-slate-900 border border-slate-800 rounded-xl p-4 h-32 overflow-y-auto font-mono text-[11px]';
        logsPanel.id = `logs-${this.containerId}`;
        
        rightPanel.appendChild(mapContainer);
        rightPanel.appendChild(logsPanel);
        
        content.appendChild(rolesPanel);
        content.appendChild(rightPanel);
        
        this.container.appendChild(header);
        this.container.appendChild(content);
        
        // Initial setup
        this.updateZoneVisuals();
        this.logMessage('מערכת בקרת גישה מוכנה. בחר ישות ונסה להיכנס לאזורים השונים.', 'system');
    }

    setActiveRole(roleId) {
        // Reset old button UI
        const oldBtn = document.getElementById(`role-btn-${this.state.activeRole}-${this.containerId}`);
        if(oldBtn) {
            oldBtn.className = oldBtn.className.replace(/bg-[a-z]+-900\/40/, 'bg-slate-800');
            oldBtn.className = oldBtn.className.replace(/border-[a-z]+-500/, 'border-slate-700');
            oldBtn.className = oldBtn.className.replace(/shadow-\[.*?\]/, '');
            oldBtn.classList.add('hover:border-slate-500', 'hover:bg-slate-700', 'opacity-70');
        }
        
        this.state.activeRole = roleId;
        
        const role = this.roles.find(r => r.id === roleId);
        
        // Set new button UI
        const newBtn = document.getElementById(`role-btn-${roleId}-${this.containerId}`);
        if(newBtn) {
            newBtn.classList.remove('bg-slate-800', 'border-slate-700', 'hover:border-slate-500', 'hover:bg-slate-700', 'opacity-70');
            newBtn.classList.add(`bg-${role.color}-900/40`, `border-${role.color}-500`, `shadow-[0_0_15px_rgba(var(--tw-color-${role.color}-500),0.3)]`);
        }
        
        this.updateZoneVisuals();
        this.logMessage(`הוחלפה זהות משתמש ל: ${role.name} (${role.clearance})`, 'info');
    }

    updateZoneVisuals() {
        // Visualize the access matrix for the current role
        this.zones.forEach(zone => {
            const hasAccess = this.matrix[this.state.activeRole][zone.id];
            const el = document.getElementById(`zone-${zone.id}-${this.containerId}`);
            const icon = document.getElementById(`zone-icon-${zone.id}-${this.containerId}`);
            
            if(hasAccess) {
                el.className = el.className.replace(/border-[a-z]+-500/, 'border-slate-700').replace(/bg-[a-z]+-900\/30/, 'bg-slate-800');
                el.classList.add('border-slate-700');
                icon.className = icon.className.replace(/text-[a-z]+-500/, 'text-slate-500');
            } else {
                el.className = el.className.replace(/border-[a-z]+-500/, 'border-slate-700').replace(/bg-[a-z]+-900\/30/, 'bg-slate-800');
                icon.className = icon.className.replace(/text-[a-z]+-500/, 'text-slate-500');
            }
        });
    }

    attemptAccess(zoneId) {
        const role = this.roles.find(r => r.id === this.state.activeRole);
        const zone = this.zones.find(z => z.id === zoneId);
        const hasAccess = this.matrix[this.state.activeRole][zoneId];
        
        const overlay = document.getElementById(`zone-overlay-${zone.id}-${this.containerId}`);
        const status = document.getElementById(`zone-status-${zone.id}-${this.containerId}`);
        
        overlay.classList.remove('opacity-0');
        
        if (hasAccess) {
            status.innerHTML = `
                <i class="fa-solid fa-check-circle text-5xl text-emerald-500 mb-2 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]"></i>
                <div class="font-black text-emerald-400 text-xl tracking-wider">ACCESS GRANTED</div>
            `;
            status.classList.remove('scale-50');
            status.classList.add('scale-100');
            
            this.logMessage(`[ACCESS GRANTED] ${role.name} נכנס ל-${zone.name}.`, 'success');
        } else {
            status.innerHTML = `
                <i class="fa-solid fa-hand text-5xl text-rose-500 mb-2 drop-shadow-[0_0_10px_rgba(225,29,72,0.8)]"></i>
                <div class="font-black text-rose-500 text-xl tracking-wider">ACCESS DENIED</div>
            `;
            status.classList.remove('scale-50');
            status.classList.add('scale-100');
            
            this.logMessage(`[ACCESS DENIED] ניסיון גישה לא מורשה של ${role.name} ל-${zone.name}. הופעלה התרעה.`, 'alert');
        }
        
        // Hide overlay after animation
        setTimeout(() => {
            overlay.classList.add('opacity-0');
            status.classList.remove('scale-100');
            status.classList.add('scale-50');
        }, 1500);
    }

    logMessage(msg, type = 'info') {
        const container = document.getElementById(`logs-${this.containerId}`);
        const div = document.createElement('div');
        div.className = `flex gap-2 items-start mb-1 opacity-0 animate-[slideUp_0.3s_forwards]`;
        
        let icon = 'fa-info-circle text-blue-400';
        let textColor = 'text-slate-300';
        if (type === 'success') { icon = 'fa-unlock-keyhole text-emerald-400'; textColor = 'text-emerald-300'; }
        if (type === 'alert') { icon = 'fa-ban text-rose-500'; textColor = 'text-rose-400'; }
        if (type === 'system') icon = 'fa-terminal text-slate-500';

        const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });
        
        div.innerHTML = `
            <span class="text-slate-600 shrink-0">[${time}]</span>
            <i class="fa-solid ${icon} mt-0.5 shrink-0"></i>
            <span class="${textColor} break-words">${msg}</span>
        `;
        
        container.insertBefore(div, container.firstChild);
        
        if (container.children.length > 30) {
            container.removeChild(container.lastChild);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-5')) {
        new PolicySim('sim-container-16-5');
    }
});
