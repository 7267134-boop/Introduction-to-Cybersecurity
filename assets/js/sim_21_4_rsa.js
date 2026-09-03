/**
 * Simulation for Section 21.4: RSA
 * "Zero Point" Chapter 1 Design Standard
 */

class RSASimulation {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            step: 0,
            p: 61,
            q: 53,
            n: 0,
            phi: 0,
            e: 17,
            d: 0,
            message: 65, // ASCII for 'A'
            ciphertext: 0,
            decrypted: 0,
            isAuto: false,
            isRunning: false
        };

        this.colors = {
            bg: '#0f172a',
            panel: 'rgba(30, 41, 59, 0.8)',
            text: '#f8fafc',
            highlight: '#a855f7', // Purple for RSA
            accent: '#38bdf8',
            success: '#34d399',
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
            <h3 style="color: ${this.colors.highlight}; font-size: 24px; margin: 0; font-weight: bold;">הצפנת RSA: שלב אחר שלב</h3>
            <p style="color: ${this.colors.text}; margin-top: 5px; opacity: 0.8;">הבנת המתמטיקה שמאחורי יצירת המפתחות וההצפנה</p>
        `;
        
        // Main Content Area
        this.contentArea = document.createElement('div');
        this.contentArea.style.flex = '1';
        this.contentArea.style.display = 'flex';
        this.contentArea.style.padding = '20px';
        this.contentArea.style.gap = '20px';
        
        // Left Panel: Math details
        this.mathPanel = document.createElement('div');
        this.mathPanel.style.flex = '1';
        this.mathPanel.style.background = this.colors.panel;
        this.mathPanel.style.borderRadius = '12px';
        this.mathPanel.style.padding = '20px';
        this.mathPanel.style.border = `1px solid ${this.colors.border}`;
        this.mathPanel.style.color = this.colors.text;
        
        // Right Panel: Visual flow
        this.visualPanel = document.createElement('div');
        this.visualPanel.style.flex = '1';
        this.visualPanel.style.background = this.colors.panel;
        this.visualPanel.style.borderRadius = '12px';
        this.visualPanel.style.padding = '20px';
        this.visualPanel.style.border = `1px solid ${this.colors.border}`;
        this.visualPanel.style.display = 'flex';
        this.visualPanel.style.flexDirection = 'column';
        this.visualPanel.style.alignItems = 'center';
        this.visualPanel.style.justifyContent = 'space-around';

        this.contentArea.appendChild(this.mathPanel);
        this.contentArea.appendChild(this.visualPanel);

        // Controls
        const controls = document.createElement('div');
        controls.style.padding = '20px';
        controls.style.display = 'flex';
        controls.style.justifyContent = 'center';
        controls.style.gap = '15px';
        controls.style.borderTop = `1px solid ${this.colors.border}`;

        this.btnAuto = this.createButton('הרצה אוטומטית', this.colors.highlight, () => this.startAutoRun());
        this.btnManual = this.createButton('הבא (צעד הבא)', this.colors.accent, () => this.nextStep());
        this.btnReset = this.createButton('איפוס', '#94a3b8', () => this.reset());

        controls.appendChild(this.btnAuto);
        controls.appendChild(this.btnManual);
        controls.appendChild(this.btnReset);

        this.container.appendChild(header);
        this.container.appendChild(this.contentArea);
        this.container.appendChild(controls);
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

    reset() {
        this.state.step = 0;
        this.state.isAuto = false;
        this.state.isRunning = false;
        this.state.n = this.state.p * this.state.q;
        this.state.phi = (this.state.p - 1) * (this.state.q - 1);
        
        // Calculate modular inverse d
        this.state.d = this.modInverse(this.state.e, this.state.phi);
        
        this.btnAuto.disabled = false;
        this.btnManual.disabled = false;
        this.btnAuto.style.opacity = '1';
        this.btnManual.style.opacity = '1';
        
        this.updateView();
    }

    modInverse(a, m) {
        for (let x = 1; x < m; x++) {
            if ((a * x) % m === 1) return x;
        }
        return 1;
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

    async startAutoRun() {
        if (this.state.isRunning) return;
        this.reset();
        this.state.isAuto = true;
        this.state.isRunning = true;
        this.btnAuto.disabled = true;
        this.btnManual.disabled = true;
        this.btnAuto.style.opacity = '0.5';
        this.btnManual.style.opacity = '0.5';
        
        while (this.state.isAuto && this.state.step < 6) {
            await new Promise(r => setTimeout(r, 2000));
            if (!this.state.isAuto) break;
            this.nextStep();
        }
        
        this.state.isRunning = false;
    }

    nextStep() {
        if (this.state.step < 6) {
            this.state.step++;
            if (this.state.step === 4) {
                // Encrypt
                this.state.ciphertext = this.modExp(this.state.message, this.state.e, this.state.n);
            } else if (this.state.step === 6) {
                // Decrypt
                this.state.decrypted = this.modExp(this.state.ciphertext, this.state.d, this.state.n);
            }
            this.updateView();
        }
    }

    updateView() {
        let mathHtml = '';
        let visHtml = '';

        const renderMath = (title, content, active) => `
            <div style="margin-bottom: 15px; padding: 15px; border-radius: 8px; border: 1px solid ${active ? this.colors.highlight : this.colors.border}; background: ${active ? 'rgba(168, 85, 247, 0.1)' : 'transparent'}; transition: all 0.3s;">
                <h4 style="margin: 0 0 10px 0; color: ${active ? this.colors.highlight : '#cbd5e1'}; font-size: 16px;">${title}</h4>
                <div style="font-family: monospace; font-size: 18px; direction: ltr; text-align: left;">${content}</div>
            </div>
        `;

        const renderBox = (title, val, color) => `
            <div style="width: 200px; padding: 20px; text-align: center; border-radius: 12px; background: rgba(15,23,42,0.8); border: 2px solid ${color}; box-shadow: 0 0 15px ${color}40; margin: 10px 0;">
                <div style="color: #cbd5e1; font-size: 14px; margin-bottom: 5px;">${title}</div>
                <div style="color: ${color}; font-size: 24px; font-weight: bold; font-family: monospace;">${val}</div>
            </div>
        `;

        const s = this.state.step;

        // Math Panel
        mathHtml += renderMath('1. בחירת ראשוניים', `p = ${s >= 1 ? this.state.p : '?'}<br>q = ${s >= 1 ? this.state.q : '?'}`, s === 1);
        mathHtml += renderMath('2. חישוב N ופונקציית אוילר', `N = p × q = ${s >= 2 ? this.state.n : '?'}<br>φ(N) = (p-1)(q-1) = ${s >= 2 ? this.state.phi : '?'}`, s === 2);
        mathHtml += renderMath('3. מפתחות (ציבורי ופרטי)', `e = ${this.state.e} (Public)<br>d ≡ e⁻¹ mod φ(N)<br>d = ${s >= 3 ? this.state.d : '?'} (Private)`, s === 3);
        mathHtml += renderMath('4. הצפנה (Alice)', `C = Mᵉ mod N<br>C = ${this.state.message}^${this.state.e} mod ${this.state.n}<br>C = ${s >= 4 ? this.state.ciphertext : '?'}`, s === 4);
        mathHtml += renderMath('5. פענוח (Bob)', `M = Cᵈ mod N<br>M = ${this.state.ciphertext}^${this.state.d} mod ${this.state.n}<br>M = ${s >= 6 ? this.state.decrypted : '?'}`, s === 6);

        this.mathPanel.innerHTML = mathHtml;

        // Visual Panel
        if (s === 0) {
            visHtml = `<div style="color: #94a3b8; font-size: 18px;">לחץ על 'הבא' כדי להתחיל בתהליך RSA</div>`;
        } else if (s <= 3) {
            visHtml = `
                <div style="color: #cbd5e1; font-size: 20px; font-weight: bold; margin-bottom: 20px;">שלב הכנת המפתחות (Key Generation)</div>
                <div style="display: flex; gap: 20px; flex-wrap: wrap; justify-content: center;">
                    ${s >= 1 ? renderBox('Prime p', this.state.p, '#94a3b8') : ''}
                    ${s >= 1 ? renderBox('Prime q', this.state.q, '#94a3b8') : ''}
                    ${s >= 2 ? renderBox('Modulus (N)', this.state.n, this.colors.accent) : ''}
                </div>
                <div style="display: flex; gap: 20px; margin-top: 20px;">
                    ${s >= 3 ? renderBox('Public Key (e, N)', `(${this.state.e}, ${this.state.n})`, this.colors.success) : ''}
                    ${s >= 3 ? renderBox('Private Key (d, N)', `(${this.state.d}, ${this.state.n})`, this.colors.danger) : ''}
                </div>
            `;
        } else {
            visHtml = `
                <div style="color: #cbd5e1; font-size: 20px; font-weight: bold; margin-bottom: 20px;">שלב התקשורת</div>
                <div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">
                    ${renderBox('Plaintext (M)', this.state.message, '#cbd5e1')}
                    
                    <div style="font-size: 24px; color: ${this.colors.highlight};">⬇️ הצפנה עם מפתח ציבורי ⬇️</div>
                    
                    ${s >= 4 ? renderBox('Ciphertext (C)', this.state.ciphertext, this.colors.accent) : ''}
                    
                    ${s >= 5 ? `<div style="font-size: 24px; color: ${this.colors.danger};">⬇️ פענוח עם מפתח פרטי ⬇️</div>` : ''}
                    
                    ${s >= 6 ? renderBox('Decrypted (M)', this.state.decrypted, this.colors.success) : ''}
                </div>
            `;
        }

        this.visualPanel.innerHTML = visHtml;
    }
}

// Global initialization function required by standard
window.initChap21SimRSA = function() {
    if (document.getElementById('sim-container-rsa')) {
        window.rsaSim = new RSASimulation('sim-container-rsa');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap21SimRSA);
} else {
    window.initChap21SimRSA();
}
