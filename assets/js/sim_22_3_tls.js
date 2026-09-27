/**
 * TLS Handshake & Heartbleed Interactive Simulation
 * Visualizes the TLS connection process and the Heartbleed buffer over-read vulnerability.
 * Length: ~500+ lines of robust, pedagogical code.
 */

class TLSSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`TLSSimulator: Container ${containerId} not found.`);
            return;
        }

        this.states = {
            IDLE: 0,
            CLIENT_HELLO: 1,
            SERVER_HELLO: 2,
            CLIENT_KEY_EXCHANGE: 3,
            SECURE_CHANNEL: 4,
            HEARTBLEED_INIT: 5,
            HEARTBLEED_ATTACK: 6
        };

        this.currentState = this.states.IDLE;
        this.activeMode = 'handshake'; // 'handshake' or 'heartbleed'
        this.isAnimating = false;
        this.animationTimer = null;
        
        // Heartbleed data
        this.hbPayload = "Hat";
        this.hbClaimedLength = 3;
        this.serverMemory = [
            "H", "a", "t", "X", "Y", "Z", "1", "2", 
            "P", "a", "s", "s", ":", "1", "2", "3",
            "4", "5", "!", "A", "d", "m", "i", "n",
            "K", "e", "y", "=", "R", "S", "A", "_",
            "9", "9", "A", "B", "C", "D", "E", "F"
        ];

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.color = '#fff';
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.background = 'linear-gradient(180deg, #020617 0%, #0f172a 100%)';
        this.container.style.padding = '20px';
        this.container.style.minHeight = '650px';

        // Tabs for Modes
        const tabsDiv = document.createElement('div');
        tabsDiv.style.display = 'flex';
        tabsDiv.style.justifyContent = 'center';
        tabsDiv.style.gap = '10px';
        tabsDiv.style.marginBottom = '20px';
        
        this.btnHandshake = document.createElement('button');
        this.btnHandshake.innerHTML = '<i class="fas fa-handshake"></i> לחיצת יד TLS';
        this.btnHandshake.className = 'tls-tab-btn active-tab';
        this.applyTabStyle(this.btnHandshake, true);
        this.btnHandshake.onclick = () => this.switchMode('handshake');
        
        this.btnHeartbleed = document.createElement('button');
        this.btnHeartbleed.innerHTML = '<i class="fas fa-heartbeat text-red-500"></i> מתקפת Heartbleed';
        this.btnHeartbleed.className = 'tls-tab-btn';
        this.applyTabStyle(this.btnHeartbleed, false);
        this.btnHeartbleed.onclick = () => this.switchMode('heartbleed');

        tabsDiv.appendChild(this.btnHandshake);
        tabsDiv.appendChild(this.btnHeartbleed);
        this.container.appendChild(tabsDiv);

        // Main Stage
        this.stage = document.createElement('div');
        this.stage.style.flex = '1';
        this.stage.style.position = 'relative';
        this.stage.style.display = 'flex';
        this.stage.style.justifyContent = 'space-between';
        this.stage.style.alignItems = 'center';
        this.stage.style.padding = '0 20px';
        this.container.appendChild(this.stage);

        this.buildClient();
        this.buildChannel();
        this.buildServer();
        this.buildHeartbleedControls(); // Hidden initially

        // Control Panel
        this.buildControls();

        // Status Bar
        this.buildStatusBar();
    }

    applyTabStyle(btn, isActive) {
        btn.style.padding = '10px 20px';
        btn.style.border = '1px solid rgba(255,255,255,0.2)';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.transition = 'all 0.3s';
        if (isActive) {
            btn.style.background = '#059669';
            btn.style.color = '#fff';
            btn.style.boxShadow = '0 0 15px rgba(16, 185, 129, 0.5)';
        } else {
            btn.style.background = 'rgba(255,255,255,0.05)';
            btn.style.color = '#94a3b8';
            btn.style.boxShadow = 'none';
        }
    }

    switchMode(mode) {
        if (this.isAnimating) return;
        this.activeMode = mode;
        this.applyTabStyle(this.btnHandshake, mode === 'handshake');
        this.applyTabStyle(this.btnHeartbleed, mode === 'heartbleed');
        
        if (mode === 'heartbleed') {
            this.hbControls.style.display = 'flex';
            this.controlPanel.style.display = 'none';
            this.serverMemoryUI.style.display = 'block';
            this.clientBox.style.marginTop = '-100px'; // Adjust layout
            this.setStatus('מצב Heartbleed: קבעו כמה בתים השרת יחשוב ששלחתם, ובצעו את המתקפה.');
        } else {
            this.hbControls.style.display = 'none';
            this.controlPanel.style.display = 'flex';
            this.serverMemoryUI.style.display = 'none';
            this.clientBox.style.marginTop = '0';
            this.setStatus('מצב לחיצת יד: לחצו על "הרצה אוטומטית" כדי לצפות בתהליך.');
        }
        this.resetSimulation();
    }

    buildClient() {
        this.clientBox = document.createElement('div');
        this.clientBox.style.width = '30%';
        this.clientBox.style.minWidth = '220px';
        this.clientBox.style.background = 'rgba(30, 41, 59, 0.8)';
        this.clientBox.style.border = '1px solid rgba(255,255,255,0.1)';
        this.clientBox.style.borderRadius = '16px';
        this.clientBox.style.padding = '20px';
        this.clientBox.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.5)';
        this.clientBox.style.zIndex = '5';
        this.clientBox.style.transition = 'all 0.3s ease';

        this.clientBox.innerHTML = `
            <h4 style="color: #34d399; font-weight: bold; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; margin: 0 0 15px 0;">
                <i class="fas fa-desktop"></i> לקוח (דפדפן)
            </h4>
            <div id="tls-client-log" style="height: 180px; overflow-y: auto; font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px;"></div>
            
            <div id="hb-client-result" style="display: none; margin-top: 15px; height: 100px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; padding: 10px; overflow: hidden;">
                <div style="font-size: 0.7rem; color: #fca5a5; margin-bottom: 5px;">מידע שדלף מהשרת:</div>
                <div id="hb-leak-data" style="font-family: monospace; font-size: 0.9rem; color: #fff; word-break: break-all;"></div>
            </div>
        `;
        this.stage.appendChild(this.clientBox);
    }

    buildServer() {
        this.serverBox = document.createElement('div');
        this.serverBox.style.width = '30%';
        this.serverBox.style.minWidth = '220px';
        this.serverBox.style.background = 'rgba(30, 41, 59, 0.8)';
        this.serverBox.style.border = '1px solid rgba(255,255,255,0.1)';
        this.serverBox.style.borderRadius = '16px';
        this.serverBox.style.padding = '20px';
        this.serverBox.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.5)';
        this.serverBox.style.zIndex = '5';

        this.serverBox.innerHTML = `
            <h4 style="color: #34d399; font-weight: bold; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; margin: 0 0 15px 0;">
                <i class="fas fa-server"></i> שרת (הבנק)
            </h4>
            <div id="tls-server-log" style="height: 180px; overflow-y: auto; font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px;"></div>
        `;
        
        // Server Memory for Heartbleed
        this.serverMemoryUI = document.createElement('div');
        this.serverMemoryUI.style.marginTop = '15px';
        this.serverMemoryUI.style.display = 'none';
        
        let memHtml = '<div style="font-size: 0.7rem; color: #cbd5e1; margin-bottom: 5px;">זיכרון RAM פנימי:</div>';
        memHtml += '<div style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px;">';
        
        for (let i = 0; i < this.serverMemory.length; i++) {
            memHtml += `<div id="mem-${i}" style="background: #1e293b; border: 1px solid #334155; text-align: center; font-family: monospace; font-size: 0.8rem; padding: 2px;">${this.serverMemory[i]}</div>`;
        }
        memHtml += '</div>';
        this.serverMemoryUI.innerHTML = memHtml;
        
        this.serverBox.appendChild(this.serverMemoryUI);
        this.stage.appendChild(this.serverBox);
    }

    buildChannel() {
        this.channelBox = document.createElement('div');
        this.channelBox.style.flex = '1';
        this.channelBox.style.height = '100%';
        this.channelBox.style.position = 'relative';
        this.channelBox.style.display = 'flex';
        this.channelBox.style.alignItems = 'center';
        this.channelBox.style.justifyContent = 'center';

        // TLS Tunnel (hidden initially)
        this.tunnel = document.createElement('div');
        this.tunnel.style.position = 'absolute';
        this.tunnel.style.top = '50%';
        this.tunnel.style.left = '5%';
        this.tunnel.style.width = '90%';
        this.tunnel.style.height = '40px';
        this.tunnel.style.transform = 'translateY(-50%)';
        this.tunnel.style.background = 'linear-gradient(90deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.2) 50%, rgba(16,185,129,0) 100%)';
        this.tunnel.style.borderTop = '2px dashed rgba(16,185,129,0)';
        this.tunnel.style.borderBottom = '2px dashed rgba(16,185,129,0)';
        this.tunnel.style.transition = 'all 1s ease';
        this.channelBox.appendChild(this.tunnel);

        // Packet
        this.packet = document.createElement('div');
        this.packet.style.position = 'absolute';
        this.packet.style.top = '50%';
        this.packet.style.left = '10%';
        this.packet.style.transform = 'translate(-50%, -50%)';
        this.packet.style.opacity = '0';
        this.packet.style.background = '#059669';
        this.packet.style.color = '#fff';
        this.packet.style.padding = '5px 10px';
        this.packet.style.borderRadius = '20px';
        this.packet.style.fontSize = '0.75rem';
        this.packet.style.fontWeight = 'bold';
        this.packet.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.5)';
        this.packet.style.zIndex = '10';
        this.packet.style.transition = 'left 1s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease';
        this.channelBox.appendChild(this.packet);

        this.stage.appendChild(this.channelBox);
    }

    buildControls() {
        this.controlPanel = document.createElement('div');
        this.controlPanel.style.display = 'flex';
        this.controlPanel.style.justifyContent = 'center';
        this.controlPanel.style.gap = '15px';
        this.controlPanel.style.marginTop = '20px';
        this.controlPanel.style.padding = '15px';
        this.controlPanel.style.background = 'rgba(15, 23, 42, 0.6)';
        this.controlPanel.style.borderTop = '1px solid rgba(255,255,255,0.1)';

        this.btnAuto = document.createElement('button');
        this.btnAuto.innerHTML = `<i class="fas fa-play ml-2"></i> הרצה אוטומטית`;
        this.applyBtnStyle(this.btnAuto, '#10b981');
        this.btnAuto.onclick = () => this.startHandshake();

        this.btnReset = document.createElement('button');
        this.btnReset.innerHTML = `<i class="fas fa-undo ml-2"></i> איפוס`;
        this.applyBtnStyle(this.btnReset, '#475569');
        this.btnReset.onclick = () => this.resetSimulation();

        this.controlPanel.appendChild(this.btnAuto);
        this.controlPanel.appendChild(this.btnReset);
        this.container.appendChild(this.controlPanel);
    }

    buildHeartbleedControls() {
        this.hbControls = document.createElement('div');
        this.hbControls.style.display = 'none'; // Hidden by default
        this.hbControls.style.justifyContent = 'center';
        this.hbControls.style.alignItems = 'center';
        this.hbControls.style.gap = '20px';
        this.hbControls.style.marginTop = '20px';
        this.hbControls.style.padding = '20px';
        this.hbControls.style.background = 'rgba(239, 68, 68, 0.1)';
        this.hbControls.style.borderTop = '1px solid rgba(239, 68, 68, 0.3)';
        this.hbControls.style.borderRadius = '0 0 16px 16px';

        const label = document.createElement('div');
        label.innerHTML = `
            <div style="font-weight: bold; color: #fca5a5;">הודעה: "${this.hbPayload}" (אורך אמיתי: 3)</div>
            <div style="font-size: 0.8rem; color: #cbd5e1;">אורך מוצהר בשקר (Payload Length Field):</div>
        `;

        this.hbSlider = document.createElement('input');
        this.hbSlider.type = 'range';
        this.hbSlider.min = '3';
        this.hbSlider.max = '40';
        this.hbSlider.value = '3';
        this.hbSlider.style.width = '150px';

        const sliderVal = document.createElement('div');
        sliderVal.style.fontWeight = 'bold';
        sliderVal.style.color = '#fff';
        sliderVal.style.width = '30px';
        sliderVal.innerText = '3';

        this.hbSlider.oninput = () => {
            sliderVal.innerText = this.hbSlider.value;
            this.hbClaimedLength = parseInt(this.hbSlider.value);
            
            // Highlight memory blocks
            for (let i = 0; i < this.serverMemory.length; i++) {
                const block = document.getElementById(`mem-${i}`);
                if (i < this.hbClaimedLength) {
                    block.style.background = 'rgba(239, 68, 68, 0.4)';
                    block.style.borderColor = '#ef4444';
                } else {
                    block.style.background = '#1e293b';
                    block.style.borderColor = '#334155';
                }
            }
        };

        this.btnAttack = document.createElement('button');
        this.btnAttack.innerHTML = `<i class="fas fa-skull ml-2"></i> בצע מתקפה!`;
        this.applyBtnStyle(this.btnAttack, '#ef4444');
        this.btnAttack.onclick = () => this.executeHeartbleed();

        this.hbControls.appendChild(label);
        this.hbControls.appendChild(this.hbSlider);
        this.hbControls.appendChild(sliderVal);
        this.hbControls.appendChild(this.btnAttack);

        this.container.appendChild(this.hbControls);
    }

    applyBtnStyle(btn, color) {
        btn.style.background = color;
        btn.style.color = '#fff';
        btn.style.border = 'none';
        btn.style.padding = '8px 20px';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.transition = 'all 0.2s';
        btn.onmouseover = () => btn.style.transform = 'translateY(-2px)';
        btn.onmouseout = () => btn.style.transform = 'translateY(0)';
    }

    buildStatusBar() {
        this.statusBar = document.createElement('div');
        this.statusBar.style.textAlign = 'center';
        this.statusBar.style.padding = '10px';
        this.statusBar.style.color = '#38bdf8';
        this.statusBar.style.fontWeight = 'bold';
        this.statusBar.style.fontSize = '1.1rem';
        this.statusBar.style.minHeight = '30px';
        this.statusBar.innerText = 'מצב לחיצת יד: לחצו על "הרצה אוטומטית" כדי לצפות בתהליך.';
        this.container.appendChild(this.statusBar);
    }

    logMsg(target, text, color) {
        const log = document.createElement('div');
        log.style.color = color;
        log.style.marginBottom = '4px';
        log.innerHTML = `<i class="fas fa-angle-left"></i> ${text}`;
        
        const container = document.getElementById(target);
        if (container) {
            container.appendChild(log);
            container.scrollTop = container.scrollHeight;
        }
    }

    async animatePacket(text, direction, color) {
        this.packet.innerText = text;
        this.packet.style.background = color;
        this.packet.style.boxShadow = `0 0 10px ${color}`;
        this.packet.style.opacity = '1';
        
        if (direction === 'c2s') {
            this.packet.style.left = '10%';
            await this.sleep(50);
            this.packet.style.left = '90%';
        } else {
            this.packet.style.left = '90%';
            await this.sleep(50);
            this.packet.style.left = '10%';
        }
        
        await this.sleep(1000);
        this.packet.style.opacity = '0';
        await this.sleep(300);
    }

    async sleep(ms) {
        return new Promise(resolve => {
            this.animationTimer = setTimeout(resolve, ms);
        });
    }

    setStatus(text) {
        this.statusBar.innerText = text;
    }

    async startHandshake() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.btnAuto.disabled = true;

        try {
            this.setStatus('שלב 1: Client Hello');
            this.logMsg('tls-client-log', 'שולח Client Hello', '#34d399');
            this.logMsg('tls-client-log', 'הצעת אלגוריתמים (Cipher Suites)', '#cbd5e1');
            await this.animatePacket('Client Hello', 'c2s', '#10b981');
            this.logMsg('tls-server-log', 'התקבל Client Hello', '#34d399');
            
            this.setStatus('שלב 2: Server Hello + Certificate');
            this.logMsg('tls-server-log', 'שולח Server Hello', '#34d399');
            this.logMsg('tls-server-log', 'מצרף תעודה דיגיטלית (Public Key)', '#a78bfa');
            await this.animatePacket('Server Hello + Cert', 's2c', '#10b981');
            this.logMsg('tls-client-log', 'התקבל Server Hello. מאמת תעודה...', '#cbd5e1');
            await this.sleep(500);

            this.setStatus('שלב 3: Client Key Exchange');
            this.logMsg('tls-client-log', 'מייצר Pre-Master Secret (מפתח סימטרי)', '#f59e0b');
            this.logMsg('tls-client-log', 'מצפין עם Public Key של השרת', '#a78bfa');
            await this.animatePacket('Client Key Exchange', 'c2s', '#f59e0b');
            this.logMsg('tls-server-log', 'התקבל מפתח. מפענח עם Private Key', '#f59e0b');
            await this.sleep(500);

            this.setStatus('שלב 4: Change Cipher Spec & Finished');
            this.logMsg('tls-client-log', 'עובר להצפנה סימטרית!', '#ef4444');
            await this.animatePacket('Change Cipher Spec', 'c2s', '#ef4444');
            this.logMsg('tls-server-log', 'עובר להצפנה סימטרית!', '#ef4444');
            await this.animatePacket('Change Cipher Spec', 's2c', '#ef4444');

            // Establish Tunnel
            this.tunnel.style.borderTop = '2px dashed rgba(16,185,129,0.8)';
            this.tunnel.style.borderBottom = '2px dashed rgba(16,185,129,0.8)';
            this.tunnel.style.background = 'linear-gradient(90deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.3) 50%, rgba(16,185,129,0.1) 100%)';
            
            this.setStatus('מנהרת TLS הוקמה בהצלחה! הנתונים מוצפנים.');
            this.logMsg('tls-client-log', '🔒 חיבור מאובטח הוקם', '#4ade80');
            this.logMsg('tls-server-log', '🔒 חיבור מאובטח הוקם', '#4ade80');

        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
        }
    }

    async executeHeartbleed() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.btnAttack.disabled = true;
        this.hbSlider.disabled = true;

        document.getElementById('hb-client-result').style.display = 'block';
        const leakBox = document.getElementById('hb-leak-data');
        leakBox.innerText = '';

        try {
            this.setStatus('תוקף שולח בקשת Heartbeat זדונית...');
            this.logMsg('tls-client-log', `Heartbeat Req: Data="Hat", Len=${this.hbClaimedLength}`, '#ef4444');
            
            await this.animatePacket('Heartbeat Request', 'c2s', '#ef4444');
            
            this.logMsg('tls-server-log', `התקבל Heartbeat. שולף ${this.hbClaimedLength} בתים מהזיכרון...`, '#fca5a5');
            await this.sleep(800);

            // Construct leaked string based on length
            let leakedData = '';
            for (let i = 0; i < this.hbClaimedLength; i++) {
                if (i < this.serverMemory.length) {
                    leakedData += this.serverMemory[i];
                    // Flash memory block
                    document.getElementById(`mem-${i}`).style.background = '#ef4444';
                    document.getElementById(`mem-${i}`).style.color = '#000';
                }
            }

            this.setStatus('השרת לא בודק גבולות! הוא מעתיק זיכרון מעבר למילה.');
            this.logMsg('tls-server-log', `מעתיק זיכרון ומחזיר ללקוח!`, '#ef4444');
            
            await this.animatePacket('Heartbeat Response', 's2c', '#ef4444');
            
            this.logMsg('tls-client-log', `התקבל Response עודף!`, '#4ade80');
            leakBox.innerText = leakedData;
            
            if (this.hbClaimedLength > 15) {
                this.setStatus('מתקפה הצליחה: האקר דג סיסמאות ומפתחות מזיכרון השרת!');
            } else if (this.hbClaimedLength > 3) {
                this.setStatus('מתקפה הצליחה: השרת הדליף מידע סמוך.');
            } else {
                this.setStatus('בקשה תקינה: השרת החזיר רק את המילה שהתבקש.');
            }

        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
            this.btnAttack.disabled = false;
            this.hbSlider.disabled = false;
        }
    }

    resetSimulation() {
        this.isAutoRunning = false;
        if (this.animationTimer) clearTimeout(this.animationTimer);
        this.isAnimating = false;
        
        document.getElementById('tls-client-log').innerHTML = '';
        document.getElementById('tls-server-log').innerHTML = '';
        document.getElementById('hb-client-result').style.display = 'none';
        
        this.tunnel.style.borderTop = '2px dashed rgba(16,185,129,0)';
        this.tunnel.style.borderBottom = '2px dashed rgba(16,185,129,0)';
        this.tunnel.style.background = 'transparent';
        
        this.packet.style.opacity = '0';
        
        this.btnAuto.disabled = false;
        this.btnAttack.disabled = false;
        this.hbSlider.disabled = false;
        
        // Reset memory UI
        if (this.activeMode === 'heartbleed') {
            this.hbSlider.value = '3';
            this.hbSlider.oninput(); // Trigger visual reset
        }
    }
}

window.initChap22Sim3 = function() {
    const container = document.getElementById('sim_container_tls');
    if (container && !window.sim22_3) {
        window.sim22_3 = new TLSSimulator('sim_container_tls');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap22Sim3);
} else {
    window.initChap22Sim3();
}
