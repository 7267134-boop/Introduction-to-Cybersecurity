/**
 * Simulation for Section 21.1: Secure Hash Functions
 * Demonstrates the Avalanche Effect and one-way nature of hashes.
 * "Zero Point" Chapter 1 Design Standard
 */

class HashSimulation {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.state = {
            input: "HELLO",
            hashBuffer: [0x6745, 0xefcd, 0x98ba, 0x1032], // simplified state
            rounds: 0,
            maxRounds: 16,
            isRunning: false,
            isAuto: false,
            showBinary: false
        };

        this.colors = {
            bg: '#0f172a',
            panel: '#1e293b',
            text: '#f8fafc',
            accent: '#3b82f6',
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
            <h3 style="color: ${this.colors.accent}; font-size: 24px; margin: 0; font-weight: bold; text-shadow: 0 0 10px rgba(59,130,246,0.5);">פונקציית גיבוב - אפקט המפולת</h3>
            <p style="color: ${this.colors.text}; margin-top: 5px; opacity: 0.8; font-size: 14px;">כל שינוי קטן בקלט גורר שינוי בלתי צפוי בכל הפלט</p>
        `;
        
        // Main Content Area
        this.contentArea = document.createElement('div');
        this.contentArea.style.flex = '1';
        this.contentArea.style.display = 'flex';
        this.contentArea.style.flexDirection = 'column';
        this.contentArea.style.padding = '20px';
        this.contentArea.style.gap = '20px';
        
        // Input Area
        this.inputPanel = document.createElement('div');
        this.inputPanel.style.background = this.colors.panel;
        this.inputPanel.style.borderRadius = '12px';
        this.inputPanel.style.padding = '20px';
        this.inputPanel.style.border = `1px solid ${this.colors.border}`;
        
        const inputLabel = document.createElement('label');
        inputLabel.textContent = 'טקסט קלט (Message):';
        inputLabel.style.color = this.colors.text;
        inputLabel.style.fontWeight = 'bold';
        inputLabel.style.display = 'block';
        inputLabel.style.marginBottom = '10px';

        this.inputField = document.createElement('input');
        this.inputField.type = 'text';
        this.inputField.value = this.state.input;
        this.inputField.style.width = '100%';
        this.inputField.style.padding = '12px';
        this.inputField.style.background = '#020617';
        this.inputField.style.border = `1px solid ${this.colors.accent}`;
        this.inputField.style.color = '#fff';
        this.inputField.style.borderRadius = '8px';
        this.inputField.style.fontSize = '18px';
        this.inputField.style.fontFamily = 'monospace';
        this.inputField.style.textAlign = 'center';
        this.inputField.addEventListener('input', (e) => {
            this.state.input = e.target.value || " ";
            this.updateView();
        });

        this.inputPanel.appendChild(inputLabel);
        this.inputPanel.appendChild(this.inputField);

        // Blender Area (Visual)
        this.blenderArea = document.createElement('div');
        this.blenderArea.style.flex = '1';
        this.blenderArea.style.background = this.colors.panel;
        this.blenderArea.style.borderRadius = '12px';
        this.blenderArea.style.padding = '20px';
        this.blenderArea.style.border = `1px solid ${this.colors.border}`;
        this.blenderArea.style.display = 'flex';
        this.blenderArea.style.flexDirection = 'column';
        this.blenderArea.style.alignItems = 'center';
        this.blenderArea.style.justifyContent = 'center';
        this.blenderArea.style.position = 'relative';

        this.visuals = document.createElement('div');
        this.visuals.style.width = '100%';
        this.visuals.style.display = 'flex';
        this.visuals.style.justifyContent = 'center';
        this.visuals.style.gap = '15px';
        this.visuals.style.flexWrap = 'wrap';

        this.blenderArea.appendChild(this.visuals);

        // Output Area
        this.outputPanel = document.createElement('div');
        this.outputPanel.style.background = this.colors.panel;
        this.outputPanel.style.borderRadius = '12px';
        this.outputPanel.style.padding = '20px';
        this.outputPanel.style.border = `1px solid ${this.colors.success}`;
        this.outputPanel.style.textAlign = 'center';
        
        const outputLabel = document.createElement('div');
        outputLabel.textContent = 'פלט הגיבוב (Hash Output):';
        outputLabel.style.color = this.colors.success;
        outputLabel.style.fontWeight = 'bold';
        outputLabel.style.marginBottom = '10px';

        this.outputField = document.createElement('div');
        this.outputField.style.fontFamily = 'monospace';
        this.outputField.style.fontSize = '24px';
        this.outputField.style.color = '#fff';
        this.outputField.style.wordBreak = 'break-all';
        this.outputField.style.letterSpacing = '2px';
        this.outputField.style.background = '#020617';
        this.outputField.style.padding = '15px';
        this.outputField.style.borderRadius = '8px';

        this.outputPanel.appendChild(outputLabel);
        this.outputPanel.appendChild(this.outputField);

        // Controls
        const controls = document.createElement('div');
        controls.style.padding = '20px';
        controls.style.display = 'flex';
        controls.style.justifyContent = 'center';
        controls.style.gap = '15px';
        controls.style.background = this.colors.panel;
        controls.style.borderTop = `1px solid ${this.colors.border}`;

        this.btnBinary = this.createButton('הצג בינארי', '#64748b', () => {
            this.state.showBinary = !this.state.showBinary;
            this.btnBinary.textContent = this.state.showBinary ? 'הצג הקסדצימלי' : 'הצג בינארי';
            this.updateView();
        });

        controls.appendChild(this.btnBinary);

        this.contentArea.appendChild(this.inputPanel);
        this.contentArea.appendChild(this.blenderArea);
        this.contentArea.appendChild(this.outputPanel);

        this.container.appendChild(header);
        this.container.appendChild(this.contentArea);
        this.container.appendChild(controls);

        this.updateView();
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

    // A simple hash function to simulate avalanche effect visually
    simpleHash(str) {
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0, ch; i < str.length; i++) {
            ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return [h1 >>> 0, h2 >>> 0]; // Returns two 32-bit uints
    }

    toHex(num) {
        return num.toString(16).padStart(8, '0');
    }

    toBin(num) {
        return num.toString(2).padStart(32, '0');
    }

    updateView() {
        const [h1, h2] = this.simpleHash(this.state.input);
        
        // Update Output
        if (this.state.showBinary) {
            this.outputField.innerHTML = `<span style="color:${this.colors.accent}">${this.toBin(h1).slice(0, 16)}</span><span style="color:${this.colors.warning}">${this.toBin(h1).slice(16)}</span><br/><span style="color:${this.colors.danger}">${this.toBin(h2).slice(0, 16)}</span><span style="color:${this.colors.success}">${this.toBin(h2).slice(16)}</span>`;
        } else {
            this.outputField.innerHTML = `<span style="color:${this.colors.accent}">${this.toHex(h1)}</span><span style="color:${this.colors.warning}">${this.toHex(h2)}</span>`;
        }

        // Update Visuals (Blocks)
        this.visuals.innerHTML = '';
        const combined = this.toBin(h1) + this.toBin(h2);
        
        // Draw 64 little squares representing bits
        for (let i = 0; i < 64; i++) {
            const bit = combined[i];
            const block = document.createElement('div');
            block.style.width = '20px';
            block.style.height = '20px';
            block.style.borderRadius = '4px';
            block.style.display = 'flex';
            block.style.alignItems = 'center';
            block.style.justifyContent = 'center';
            block.style.fontSize = '10px';
            block.style.fontWeight = 'bold';
            block.style.color = '#fff';
            
            if (bit === '1') {
                block.style.background = this.colors.accent;
                block.style.boxShadow = `0 0 8px ${this.colors.accent}`;
                block.textContent = '1';
            } else {
                block.style.background = '#334155';
                block.textContent = '0';
            }

            // Simple animation
            block.style.transition = 'background 0.3s, box-shadow 0.3s, transform 0.1s';
            block.style.transform = `scale(${Math.random() * 0.2 + 0.9})`;

            this.visuals.appendChild(block);
        }
    }
}

// Global initialization function required by standard
window.initChap21SimHash = function() {
    if (document.getElementById('sim-container-hash')) {
        window.hashSim = new HashSimulation('sim-container-hash');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap21SimHash);
} else {
    window.initChap21SimHash();
}
