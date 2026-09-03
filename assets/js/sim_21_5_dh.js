/**
 * Simulation for Section 21.5: Diffie-Hellman
 * "Zero Point" Chapter 1 Design Standard
 */

class DHSimulation {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            step: 0,
            q: 23,        // Prime
            alpha: 5,     // Primitive root
            xA: 6,        // Alice's secret
            xB: 15,       // Bob's secret
            yA: 0,        // Alice's public
            yB: 0,        // Bob's public
            k_alice: 0,   // Alice's calculated shared key
            k_bob: 0,     // Bob's calculated shared key
            isAuto: false,
            isRunning: false
        };

        this.colors = {
            bg: '#0f172a',
            panel: 'rgba(30, 41, 59, 0.8)',
            text: '#f8fafc',
            alice: '#f43f5e', // Rose
            bob: '#3b82f6',   // Blue
            public: '#eab308', // Yellow
            shared: '#8b5cf6', // Violet/Brown mix
            border: '#475569'
        };

        this.initDOM();
        this.reset();
    }

    initDOM() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.backgroundColor = this.colors.bg;
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.dir = 'rtl';

        // Header
        const header = document.createElement('div');
        header.style.padding = '20px';
        header.style.textAlign = 'center';
        header.style.borderBottom = `1px solid ${this.colors.border}`;
        header.innerHTML = `
            <h3 style="color: ${this.colors.shared}; font-size: 24px; margin: 0; font-weight: bold;">חילוף מפתחות דיפי-הלמן</h3>
            <p style="color: ${this.colors.text}; margin-top: 5px; opacity: 0.8;">יצירת מפתח משותף בסוד, מעל גבי ערוץ פומבי לחלוטין</p>
        `;
        
        // Main Content Area
        this.contentArea = document.createElement('div');
        this.contentArea.style.flex = '1';
        this.contentArea.style.display = 'flex';
        this.contentArea.style.flexDirection = 'column';
        this.contentArea.style.padding = '20px';
        this.contentArea.style.gap = '20px';
        
        // Public Channel (Top)
        this.publicPanel = document.createElement('div');
        this.publicPanel.style.background = this.colors.panel;
        this.publicPanel.style.borderRadius = '12px';
        this.publicPanel.style.padding = '15px';
        this.publicPanel.style.border = `2px dashed ${this.colors.public}`;
        this.publicPanel.style.textAlign = 'center';

        // Actors Area (Middle)
        this.actorsArea = document.createElement('div');
        this.actorsArea.style.display = 'flex';
        this.actorsArea.style.gap = '20px';
        this.actorsArea.style.flex = '1';

        this.alicePanel = this.createActorPanel('Alice', this.colors.alice);
        this.bobPanel = this.createActorPanel('Bob', this.colors.bob);

        this.actorsArea.appendChild(this.alicePanel);
        this.actorsArea.appendChild(this.bobPanel);

        this.contentArea.appendChild(this.publicPanel);
        this.contentArea.appendChild(this.actorsArea);

        // Controls
        const controls = document.createElement('div');
        controls.style.padding = '20px';
        controls.style.display = 'flex';
        controls.style.justifyContent = 'center';
        controls.style.gap = '15px';
        controls.style.borderTop = `1px solid ${this.colors.border}`;

        this.btnAuto = this.createButton('הרצה אוטומטית', this.colors.shared, () => this.startAutoRun());
        this.btnManual = this.createButton('הבא (צעד הבא)', '#38bdf8', () => this.nextStep());
        this.btnReset = this.createButton('איפוס', '#94a3b8', () => this.reset());

        controls.appendChild(this.btnAuto);
        controls.appendChild(this.btnManual);
        controls.appendChild(this.btnReset);

        this.container.appendChild(header);
        this.container.appendChild(this.contentArea);
        this.container.appendChild(controls);
    }

    createActorPanel(name, color) {
        const p = document.createElement('div');
        p.style.flex = '1';
        p.style.background = this.colors.panel;
        p.style.borderRadius = '12px';
        p.style.padding = '20px';
        p.style.border = `2px solid ${color}`;
        p.style.display = 'flex';
        p.style.flexDirection = 'column';
        p.style.alignItems = 'center';
        return p;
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
        btn.style.transition = 'all 0.2s';
        btn.addEventListener('click', onClick);
        return btn;
    }

    modExp(base, exp, mod) {
        let res = 1;
        base = base % mod;
        while (exp > 0) {
            if (exp % 2 === 1) res = (res * base) % mod;
            exp = Math.floor(exp / 2);
            base = (base * base) % mod;
        }
        return res;
    }

    reset() {
        this.state.step = 0;
        this.state.isAuto = false;
        this.state.isRunning = false;
        this.state.yA = this.modExp(this.state.alpha, this.state.xA, this.state.q);
        this.state.yB = this.modExp(this.state.alpha, this.state.xB, this.state.q);
        this.state.k_alice = this.modExp(this.state.yB, this.state.xA, this.state.q);
        this.state.k_bob = this.modExp(this.state.yA, this.state.xB, this.state.q);
        
        this.btnAuto.disabled = false;
        this.btnManual.disabled = false;
        this.btnAuto.style.opacity = '1';
        this.btnManual.style.opacity = '1';
        
        this.updateView();
    }

    async startAutoRun() {
        if (this.state.isRunning) return;
        this.reset();
        this.state.isAuto = true;
        this.state.isRunning = true;
        this.btnAuto.disabled = true;
        this.btnManual.disabled = true;
        this.btnAuto.style.opacity = '0.5';
        this.btnManual.style.opacity = '0.5';
        
        while (this.state.isAuto && this.state.step < 5) {
            await new Promise(r => setTimeout(r, 2500));
            if (!this.state.isAuto) break;
            this.nextStep();
        }
        
        this.state.isRunning = false;
    }

    nextStep() {
        if (this.state.step < 5) {
            this.state.step++;
            this.updateView();
        }
    }

    updateView() {
        const s = this.state.step;

        // Public Panel
        this.publicPanel.innerHTML = `
            <div style="color: ${this.colors.public}; font-weight: bold; margin-bottom: 10px; font-size: 18px;">🌐 ערוץ פומבי (כולם רואים)</div>
            <div style="display: flex; justify-content: center; gap: 40px; font-size: 20px; font-family: monospace; color: #fff;">
                ${s >= 1 ? `<div>Prime (q) = ${this.state.q}</div><div>Root (α) = ${this.state.alpha}</div>` : '<div style="color: #64748b;">(ריק)</div>'}
                ${s >= 3 ? `<div style="color: ${this.colors.alice};">Y_A = ${this.state.yA}</div>` : ''}
                ${s >= 3 ? `<div style="color: ${this.colors.bob};">Y_B = ${this.state.yB}</div>` : ''}
            </div>
        `;

        // Alice Panel
        this.alicePanel.innerHTML = `
            <h4 style="color: ${this.colors.alice}; font-size: 20px; margin: 0 0 15px 0;">אליס (Alice)</h4>
            <div style="width: 100%; text-align: left; direction: ltr; font-family: monospace; font-size: 16px; space-y-4">
                ${s >= 2 ? `<div style="margin-bottom: 10px; padding: 10px; background: rgba(244,63,94,0.1); border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">סוד פרטי (X_A):</div>
                    <div style="color: ${this.colors.alice}; font-weight: bold;">X_A = ${this.state.xA}</div>
                </div>` : ''}
                
                ${s >= 3 ? `<div style="margin-bottom: 10px; padding: 10px; border: 1px solid ${this.colors.alice}; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">חישוב המפתח הפומבי (Y_A):</div>
                    <div>Y_A = α^(X_A) mod q</div>
                    <div>Y_A = ${this.state.alpha}^${this.state.xA} mod ${this.state.q} = <strong style="color: #fff;">${this.state.yA}</strong></div>
                    <div style="color: ${this.colors.public}; font-size: 12px; margin-top: 5px;">* שולחת Y_A לבוב דרך הרשת</div>
                </div>` : ''}

                ${s >= 4 ? `<div style="margin-bottom: 10px; padding: 10px; background: rgba(139,92,246,0.1); border: 2px solid ${this.colors.shared}; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">חישוב המפתח המשותף (K):</div>
                    <div>K = (Y_B)^(X_A) mod q</div>
                    <div>K = ${this.state.yB}^${this.state.xA} mod ${this.state.q} = <strong style="color: ${this.colors.shared}; font-size: 20px;">${this.state.k_alice}</strong></div>
                </div>` : ''}
            </div>
        `;

        // Bob Panel
        this.bobPanel.innerHTML = `
            <h4 style="color: ${this.colors.bob}; font-size: 20px; margin: 0 0 15px 0;">בוב (Bob)</h4>
            <div style="width: 100%; text-align: left; direction: ltr; font-family: monospace; font-size: 16px;">
                ${s >= 2 ? `<div style="margin-bottom: 10px; padding: 10px; background: rgba(59,130,246,0.1); border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">סוד פרטי (X_B):</div>
                    <div style="color: ${this.colors.bob}; font-weight: bold;">X_B = ${this.state.xB}</div>
                </div>` : ''}
                
                ${s >= 3 ? `<div style="margin-bottom: 10px; padding: 10px; border: 1px solid ${this.colors.bob}; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">חישוב המפתח הפומבי (Y_B):</div>
                    <div>Y_B = α^(X_B) mod q</div>
                    <div>Y_B = ${this.state.alpha}^${this.state.xB} mod ${this.state.q} = <strong style="color: #fff;">${this.state.yB}</strong></div>
                    <div style="color: ${this.colors.public}; font-size: 12px; margin-top: 5px;">* שולח Y_B לאליס דרך הרשת</div>
                </div>` : ''}

                ${s >= 5 ? `<div style="margin-bottom: 10px; padding: 10px; background: rgba(139,92,246,0.1); border: 2px solid ${this.colors.shared}; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 12px;">חישוב המפתח המשותף (K):</div>
                    <div>K = (Y_A)^(X_B) mod q</div>
                    <div>K = ${this.state.yA}^${this.state.xB} mod ${this.state.q} = <strong style="color: ${this.colors.shared}; font-size: 20px;">${this.state.k_bob}</strong></div>
                </div>` : ''}
            </div>
        `;
    }
}

// Global initialization function required by standard
window.initChap21SimDH = function() {
    if (document.getElementById('sim-container-dh')) {
        window.dhSim = new DHSimulation('sim-container-dh');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap21SimDH);
} else {
    window.initChap21SimDH();
}
