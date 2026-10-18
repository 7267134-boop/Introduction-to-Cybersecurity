/**
 * Simulation for Section 21.2: HMAC
 * Demonstrates the usage of a secret key combined with a message.
 * "Zero Point" Chapter 1 Design Standard
 */

class HMACSimulation {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.state = {
            message: "HELLO",
            secretKey: "MYSECRET",
            currentKey: "MYSECRET",
            showBinary: false
        };

        this.colors = {
            bg: '#0f172a',
            panel: '#1e293b',
            text: '#f8fafc',
            accent: '#10b981', // Green for HMAC
            success: '#10b981',
            warning: '#f59e0b',
            danger: '#ef4444',
            border: '#334155'
        };

        this.initDOM();
    }

    initDOM() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.backgroundColor = this.colors.bg;
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.dir = 'rtl';
        this.container.style.borderRadius = '12px';
        this.container.style.overflow = 'hidden';
        this.container.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
        this.container.style.minHeight = '550px';

        // Header
        const header = document.createElement('div');
        header.style.padding = '20px';
        header.style.textAlign = 'center';
        header.style.borderBottom = `1px solid ${this.colors.border}`;
        header.style.background = 'linear-gradient(90deg, #1e293b, #0f172a, #1e293b)';
        header.innerHTML = `
            <h3 style="color: ${this.colors.accent}; font-size: 24px; margin: 0; font-weight: bold; text-shadow: 0 0 10px rgba(16,185,129,0.5);">מערכת HMAC - אימות מבוסס מפתח סודי</h3>
            <p style="color: ${this.colors.text}; margin-top: 5px; opacity: 0.8; font-size: 14px;">רק מי שמחזיק במפתח הסודי הנכון יכול לייצר את ה-MAC הנכון</p>
        `;
        
        // Main Content Area
        this.contentArea = document.createElement('div');
        this.contentArea.style.flex = '1';
        this.contentArea.style.display = 'flex';
        this.contentArea.style.flexDirection = 'column';
        this.contentArea.style.padding = '20px';
        this.contentArea.style.gap = '20px';
        
        // Inputs Area
        this.inputsWrapper = document.createElement('div');
        this.inputsWrapper.style.display = 'flex';
        this.inputsWrapper.style.gap = '20px';

        // Message Input
        this.msgPanel = document.createElement('div');
        this.msgPanel.style.flex = '1';
        this.msgPanel.style.background = this.colors.panel;
        this.msgPanel.style.borderRadius = '12px';
        this.msgPanel.style.padding = '20px';
        this.msgPanel.style.border = `1px solid ${this.colors.border}`;
        
        const msgLabel = document.createElement('label');
        msgLabel.textContent = 'טקסט ההודעה:';
        msgLabel.style.color = this.colors.text;
        msgLabel.style.fontWeight = 'bold';
        msgLabel.style.display = 'block';
        msgLabel.style.marginBottom = '10px';

        this.msgField = document.createElement('input');
        this.msgField.type = 'text';
        this.msgField.value = this.state.message;
        this.msgField.style.width = '100%';
        this.msgField.style.padding = '12px';
        this.msgField.style.background = '#020617';
        this.msgField.style.border = `1px solid #38bdf8`;
        this.msgField.style.color = '#fff';
        this.msgField.style.borderRadius = '8px';
        this.msgField.style.fontSize = '18px';
        this.msgField.addEventListener('input', (e) => {
            this.state.message = e.target.value || " ";
            this.updateView();
        });

        this.msgPanel.appendChild(msgLabel);
        this.msgPanel.appendChild(this.msgField);

        // Key Input
        this.keyPanel = document.createElement('div');
        this.keyPanel.style.flex = '1';
        this.keyPanel.style.background = this.colors.panel;
        this.keyPanel.style.borderRadius = '12px';
        this.keyPanel.style.padding = '20px';
        this.keyPanel.style.border = `1px solid ${this.colors.danger}`;
        
        const keyLabel = document.createElement('label');
        keyLabel.textContent = 'מפתח סודי משותף (Secret Key):';
        keyLabel.style.color = this.colors.danger;
        keyLabel.style.fontWeight = 'bold';
        keyLabel.style.display = 'block';
        keyLabel.style.marginBottom = '10px';

        this.keyField = document.createElement('input');
        this.keyField.type = 'text';
        this.keyField.value = this.state.currentKey;
        this.keyField.style.width = '100%';
        this.keyField.style.padding = '12px';
        this.keyField.style.background = '#2a0a0a';
        this.keyField.style.border = `1px solid ${this.colors.danger}`;
        this.keyField.style.color = '#fff';
        this.keyField.style.borderRadius = '8px';
        this.keyField.style.fontSize = '18px';
        this.keyField.addEventListener('input', (e) => {
            this.state.currentKey = e.target.value || " ";
            this.updateView();
        });

        this.keyPanel.appendChild(keyLabel);
        this.keyPanel.appendChild(this.keyField);

        this.inputsWrapper.appendChild(this.msgPanel);
        this.inputsWrapper.appendChild(this.keyPanel);

        // Validation Area
        this.validationPanel = document.createElement('div');
        this.validationPanel.style.background = this.colors.panel;
        this.validationPanel.style.borderRadius = '12px';
        this.validationPanel.style.padding = '30px';
        this.validationPanel.style.border = `2px solid ${this.colors.border}`;
        this.validationPanel.style.textAlign = 'center';
        this.validationPanel.style.transition = 'all 0.3s ease';

        this.statusText = document.createElement('div');
        this.statusText.style.fontSize = '24px';
        this.statusText.style.fontWeight = 'bold';
        this.statusText.style.marginBottom = '15px';

        this.macOutput = document.createElement('div');
        this.macOutput.style.fontFamily = 'monospace';
        this.macOutput.style.fontSize = '20px';
        this.macOutput.style.color = '#fff';
        this.macOutput.style.background = '#020617';
        this.macOutput.style.padding = '15px';
        this.macOutput.style.borderRadius = '8px';
        this.macOutput.style.letterSpacing = '2px';
        this.macOutput.style.wordBreak = 'break-all';

        this.validationPanel.appendChild(this.statusText);
        this.validationPanel.appendChild(this.macOutput);

        this.contentArea.appendChild(this.inputsWrapper);
        this.contentArea.appendChild(this.validationPanel);

        this.container.appendChild(header);
        this.container.appendChild(this.contentArea);

        this.updateView();
    }

    // A simple HMAC simulation
    simpleHMAC(key, message) {
        let h1 = 0xcafebabe, h2 = 0xdeadbeef;
        const combined = key + "|" + message + "|" + key; // Pseudo inner/outer pad simulation
        for (let i = 0, ch; i < combined.length; i++) {
            ch = combined.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return this.toHex(h1 >>> 0) + this.toHex(h2 >>> 0);
    }

    toHex(num) {
        return num.toString(16).padStart(8, '0');
    }

    updateView() {
        const expectedMac = this.simpleHMAC(this.state.secretKey, this.state.message);
        const currentMac = this.simpleHMAC(this.state.currentKey, this.state.message);

        this.macOutput.innerHTML = `<div>Expected (Server): <span style="color:${this.colors.success}">${expectedMac}</span></div>
                                    <div style="margin-top:10px;">Generated (Client): <span style="color:${currentMac === expectedMac ? this.colors.success : this.colors.danger}">${currentMac}</span></div>`;

        if (this.state.currentKey === this.state.secretKey) {
            this.validationPanel.style.borderColor = this.colors.success;
            this.validationPanel.style.boxShadow = `0 0 15px rgba(16,185,129,0.3)`;
            this.statusText.textContent = '✅ אימות עבר בהצלחה (המפתח תקין)';
            this.statusText.style.color = this.colors.success;
        } else {
            this.validationPanel.style.borderColor = this.colors.danger;
            this.validationPanel.style.boxShadow = `0 0 15px rgba(239,68,68,0.3)`;
            this.statusText.textContent = '❌ אימות נכשל! (מפתח סודי שגוי)';
            this.statusText.style.color = this.colors.danger;
        }
    }
}

window.initChap21SimHMAC = function() {
    if (document.getElementById('sim-container-hmac')) {
        window.hmacSim = new HMACSimulation('sim-container-hmac');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap21SimHMAC);
} else {
    window.initChap21SimHMAC();
}
