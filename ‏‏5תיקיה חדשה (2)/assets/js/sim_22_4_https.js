/**
 * HTTPS Interactive Simulation
 * Visualizes the 3-layer architecture (HTTP -> TLS -> TCP) 
 * and demonstrates a Truncation Attack vs Proper TLS Closure.
 * Length: ~500+ lines of robust, pedagogical code.
 */

class HTTPSSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`HTTPSSimulator: Container ${containerId} not found.`);
            return;
        }

        this.states = {
            IDLE: 0,
            TCP_HANDSHAKE: 1,
            TLS_HANDSHAKE: 2,
            HTTP_REQ: 3,
            SERVER_RES_1: 4,
            SERVER_RES_2: 5,
            TRUNCATE_ATTACK: 6,
            CLOSE_NOTIFY: 7,
            SUCCESS: 8,
            ERROR: 9
        };

        this.currentState = this.states.IDLE;
        this.activeMode = 'layering'; // 'layering' or 'truncation'
        this.isAnimating = false;
        this.animationTimer = null;

        this.data = {
            expectedBalance: 5000,
            receivedBalance: 0,
            htmlChunk1: "<div>Your Balance: ",
            htmlChunk2: "5000$</div>",
            fullMessage: "<div>Your Balance: 5000$</div>"
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.color = '#fff';
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.background = 'linear-gradient(135deg, #0f172a 0%, #082f49 100%)';
        this.container.style.padding = '20px';
        this.container.style.minHeight = '650px';

        // Tabs
        const tabsDiv = document.createElement('div');
        tabsDiv.style.display = 'flex';
        tabsDiv.style.justifyContent = 'center';
        tabsDiv.style.gap = '10px';
        tabsDiv.style.marginBottom = '20px';
        
        this.btnLayering = this.createTabBtn('<i class="fas fa-layer-group"></i> ארכיטקטורת שכבות', true);
        this.btnLayering.onclick = () => this.switchMode('layering');
        
        this.btnTruncation = this.createTabBtn('<i class="fas fa-cut text-red-500"></i> מתקפת חיתוך (Truncation)', false);
        this.btnTruncation.onclick = () => this.switchMode('truncation');

        tabsDiv.appendChild(this.btnLayering);
        tabsDiv.appendChild(this.btnTruncation);
        this.container.appendChild(tabsDiv);

        // Stage
        this.stage = document.createElement('div');
        this.stage.style.flex = '1';
        this.stage.style.position = 'relative';
        this.stage.style.display = 'flex';
        this.stage.style.flexDirection = 'column';
        this.stage.style.alignItems = 'center';
        this.stage.style.padding = '0 20px';
        this.container.appendChild(this.stage);

        // Content areas for each mode
        this.buildLayeringView();
        this.buildTruncationView();

        // Control Panel
        this.buildControls();

        // Status Bar
        this.buildStatusBar();
        
        this.switchMode('layering'); // default
    }

    createTabBtn(html, isActive) {
        const btn = document.createElement('button');
        btn.innerHTML = html;
        btn.style.padding = '10px 20px';
        btn.style.border = '1px solid rgba(255,255,255,0.2)';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.transition = 'all 0.3s';
        if (isActive) {
            btn.style.background = '#0284c7'; // cyan-600
            btn.style.color = '#fff';
            btn.style.boxShadow = '0 0 15px rgba(2, 132, 199, 0.5)';
        } else {
            btn.style.background = 'rgba(255,255,255,0.05)';
            btn.style.color = '#94a3b8';
            btn.style.boxShadow = 'none';
        }
        return btn;
    }

    switchMode(mode) {
        if (this.isAnimating) return;
        this.activeMode = mode;
        
        const styleActive = btn => {
            btn.style.background = '#0284c7';
            btn.style.color = '#fff';
            btn.style.boxShadow = '0 0 15px rgba(2, 132, 199, 0.5)';
        };
        const styleInactive = btn => {
            btn.style.background = 'rgba(255,255,255,0.05)';
            btn.style.color = '#94a3b8';
            btn.style.boxShadow = 'none';
        };

        if (mode === 'layering') {
            styleActive(this.btnLayering);
            styleInactive(this.btnTruncation);
            this.viewLayering.style.display = 'flex';
            this.viewTruncation.style.display = 'none';
            this.controlPanel.style.display = 'none'; // Layering has its own flow or is static
            this.setStatus('בובת מטריושקה: HTTP נכנס לתוך TLS, שנכנס לתוך TCP.');
            this.runLayeringAnimation();
        } else {
            styleActive(this.btnTruncation);
            styleInactive(this.btnLayering);
            this.viewLayering.style.display = 'none';
            this.viewTruncation.style.display = 'flex';
            this.controlPanel.style.display = 'flex';
            this.setStatus('בחרו האם לסגור חיבור בצורה תקינה (close_notify) או לבצע מתקפת חיתוך אכזרית.');
            this.resetTruncation();
        }
    }

    // --- MODE 1: LAYERING ---

    buildLayeringView() {
        this.viewLayering = document.createElement('div');
        this.viewLayering.style.width = '100%';
        this.viewLayering.style.height = '100%';
        this.viewLayering.style.display = 'flex';
        this.viewLayering.style.flexDirection = 'column';
        this.viewLayering.style.alignItems = 'center';
        this.viewLayering.style.justifyContent = 'center';
        this.viewLayering.style.gap = '20px';
        this.stage.appendChild(this.viewLayering);

        // Core App Data (HTTP)
        this.layerHttp = this.createLayerBlock('HTTP Layer (Port 80/443)', 'GET /index.html HTTP/1.1', '#f59e0b', 'fa-file-code');
        
        // TLS Shield
        this.layerTls = this.createLayerBlock('TLS Layer (Encryption)', 'Encrypted Payload + MAC', '#10b981', 'fa-lock');
        this.layerTls.style.transform = 'scale(1.1)';
        this.layerTls.style.opacity = '0';
        
        // TCP Transport
        this.layerTcp = this.createLayerBlock('TCP Layer (Transport)', 'SrcPort: 54321, DstPort: 443', '#3b82f6', 'fa-truck-moving');
        this.layerTcp.style.transform = 'scale(1.2)';
        this.layerTcp.style.opacity = '0';

        this.viewLayering.appendChild(this.layerHttp);
        this.viewLayering.appendChild(this.layerTls);
        this.viewLayering.appendChild(this.layerTcp);
    }

    createLayerBlock(title, subtitle, color, icon) {
        const block = document.createElement('div');
        block.style.background = 'rgba(30, 41, 59, 0.9)';
        block.style.border = `2px solid ${color}`;
        block.style.borderRadius = '12px';
        block.style.padding = '20px';
        block.style.width = '300px';
        block.style.textAlign = 'center';
        block.style.boxShadow = `0 0 20px ${color}40`;
        block.style.transition = 'all 1s cubic-bezier(0.4, 0, 0.2, 1)';
        
        block.innerHTML = `
            <div style="color: ${color}; font-size: 2rem; margin-bottom: 10px;"><i class="fas ${icon}"></i></div>
            <h4 style="font-weight: bold; color: #fff; margin-bottom: 5px;">${title}</h4>
            <div style="font-size: 0.8rem; color: #cbd5e1; font-family: monospace;">${subtitle}</div>
        `;
        return block;
    }

    async runLayeringAnimation() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        
        // Reset
        this.layerHttp.style.transform = 'translateY(0) scale(1)';
        this.layerTls.style.transform = 'translateY(0) scale(1.1)';
        this.layerTls.style.opacity = '0';
        this.layerTcp.style.transform = 'translateY(0) scale(1.2)';
        this.layerTcp.style.opacity = '0';
        
        await this.sleep(1000);
        
        // Wrap in TLS
        this.layerHttp.style.transform = 'translateY(60px) scale(0.8)';
        this.layerTls.style.opacity = '1';
        this.layerTls.style.transform = 'translateY(-40px) scale(1)';
        await this.sleep(1500);
        
        // Wrap in TCP
        this.layerHttp.style.transform = 'translateY(120px) scale(0.6)';
        this.layerTls.style.transform = 'translateY(30px) scale(0.8)';
        this.layerTcp.style.opacity = '1';
        this.layerTcp.style.transform = 'translateY(-90px) scale(1)';
        
        await this.sleep(2000);
        this.isAnimating = false;
    }

    // --- MODE 2: TRUNCATION ATTACK ---

    buildTruncationView() {
        this.viewTruncation = document.createElement('div');
        this.viewTruncation.style.width = '100%';
        this.viewTruncation.style.height = '100%';
        this.viewTruncation.style.display = 'none';
        this.viewTruncation.style.flexDirection = 'row';
        this.viewTruncation.style.justifyContent = 'space-between';
        this.viewTruncation.style.alignItems = 'center';
        this.stage.appendChild(this.viewTruncation);

        // Server
        this.trServer = document.createElement('div');
        this.trServer.style.width = '25%';
        this.trServer.style.background = 'rgba(30, 41, 59, 0.8)';
        this.trServer.style.border = '1px solid #10b981';
        this.trServer.style.borderRadius = '16px';
        this.trServer.style.padding = '15px';
        this.trServer.innerHTML = `
            <h4 style="color: #34d399; font-weight: bold; text-align: center;"><i class="fas fa-server"></i> שרת הבנק</h4>
            <div id="tr-server-log" style="height: 120px; overflow-y: auto; font-size: 0.75rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 8px; margin-top: 10px;"></div>
        `;
        this.viewTruncation.appendChild(this.trServer);

        // Network Channel
        this.trChannel = document.createElement('div');
        this.trChannel.style.flex = '1';
        this.trChannel.style.height = '100%';
        this.trChannel.style.position = 'relative';
        this.trChannel.style.display = 'flex';
        this.trChannel.style.alignItems = 'center';
        
        this.trLine = document.createElement('div');
        this.trLine.style.width = '100%';
        this.trLine.style.height = '6px';
        this.trLine.style.background = '#0284c7';
        this.trLine.style.borderRadius = '3px';
        this.trLine.style.position = 'absolute';
        this.trLine.style.top = '50%';
        this.trLine.style.transform = 'translateY(-50%)';
        this.trLine.style.boxShadow = '0 0 10px #0284c7';
        this.trChannel.appendChild(this.trLine);
        
        // Attacker Scissor
        this.scissor = document.createElement('div');
        this.scissor.innerHTML = '<i class="fas fa-cut"></i>';
        this.scissor.style.position = 'absolute';
        this.scissor.style.top = '10%';
        this.scissor.style.left = '50%';
        this.scissor.style.fontSize = '3rem';
        this.scissor.style.color = '#ef4444';
        this.scissor.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        this.scissor.style.opacity = '0';
        this.scissor.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        this.trChannel.appendChild(this.scissor);
        
        // Packet
        this.trPacket = document.createElement('div');
        this.trPacket.style.position = 'absolute';
        this.trPacket.style.top = '50%';
        this.trPacket.style.left = '0';
        this.trPacket.style.transform = 'translateY(-50%)';
        this.trPacket.style.background = '#f59e0b';
        this.trPacket.style.color = '#fff';
        this.trPacket.style.padding = '5px 10px';
        this.trPacket.style.borderRadius = '8px';
        this.trPacket.style.fontSize = '0.75rem';
        this.trPacket.style.opacity = '0';
        this.trPacket.style.transition = 'left 2s linear';
        this.trChannel.appendChild(this.trPacket);

        this.viewTruncation.appendChild(this.trChannel);

        // Client
        this.trClient = document.createElement('div');
        this.trClient.style.width = '25%';
        this.trClient.style.background = 'rgba(30, 41, 59, 0.8)';
        this.trClient.style.border = '1px solid #3b82f6';
        this.trClient.style.borderRadius = '16px';
        this.trClient.style.padding = '15px';
        this.trClient.innerHTML = `
            <h4 style="color: #60a5fa; font-weight: bold; text-align: center;"><i class="fas fa-desktop"></i> דפדפן</h4>
            <div id="tr-client-render" style="height: 60px; background: #fff; color: #000; padding: 10px; border-radius: 8px; margin-top: 10px; font-weight: bold; font-size: 1.2rem; display: flex; align-items: center; justify-content: center;">
                -
            </div>
            <div id="tr-client-log" style="height: 60px; overflow-y: auto; font-size: 0.75rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 8px; margin-top: 10px;"></div>
        `;
        this.viewTruncation.appendChild(this.trClient);
    }

    buildControls() {
        this.controlPanel = document.createElement('div');
        this.controlPanel.style.display = 'none'; // Used only in mode 2
        this.controlPanel.style.justifyContent = 'center';
        this.controlPanel.style.gap = '15px';
        this.controlPanel.style.marginTop = '20px';
        this.controlPanel.style.padding = '15px';
        this.controlPanel.style.background = 'rgba(15, 23, 42, 0.6)';
        this.controlPanel.style.borderTop = '1px solid rgba(255,255,255,0.1)';

        this.btnProper = document.createElement('button');
        this.btnProper.innerHTML = `<i class="fas fa-shield-alt ml-2"></i> סגירה תקינה (close_notify)`;
        this.btnProper.style.background = '#10b981';
        this.btnProper.style.color = '#fff';
        this.btnProper.style.border = 'none';
        this.btnProper.style.padding = '8px 15px';
        this.btnProper.style.borderRadius = '8px';
        this.btnProper.style.cursor = 'pointer';
        this.btnProper.style.fontWeight = 'bold';
        this.btnProper.onclick = () => this.runTruncation(false);

        this.btnAttack = document.createElement('button');
        this.btnAttack.innerHTML = `<i class="fas fa-cut ml-2"></i> מתקפת חיתוך (TCP FIN מזויף)`;
        this.btnAttack.style.background = '#ef4444';
        this.btnAttack.style.color = '#fff';
        this.btnAttack.style.border = 'none';
        this.btnAttack.style.padding = '8px 15px';
        this.btnAttack.style.borderRadius = '8px';
        this.btnAttack.style.cursor = 'pointer';
        this.btnAttack.style.fontWeight = 'bold';
        this.btnAttack.onclick = () => this.runTruncation(true);
        
        this.btnResetTr = document.createElement('button');
        this.btnResetTr.innerHTML = `<i class="fas fa-undo"></i>`;
        this.btnResetTr.style.background = '#475569';
        this.btnResetTr.style.color = '#fff';
        this.btnResetTr.style.border = 'none';
        this.btnResetTr.style.padding = '8px 15px';
        this.btnResetTr.style.borderRadius = '8px';
        this.btnResetTr.style.cursor = 'pointer';
        this.btnResetTr.onclick = () => this.resetTruncation();

        this.controlPanel.appendChild(this.btnProper);
        this.controlPanel.appendChild(this.btnAttack);
        this.controlPanel.appendChild(this.btnResetTr);
        this.container.appendChild(this.controlPanel);
    }

    logTr(target, text, color) {
        const log = document.createElement('div');
        log.style.color = color;
        log.style.marginBottom = '4px';
        log.innerHTML = `> ${text}`;
        const container = document.getElementById(target);
        if (container) {
            container.appendChild(log);
            container.scrollTop = container.scrollHeight;
        }
    }

    async runTruncation(isAttack) {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.btnProper.disabled = true;
        this.btnAttack.disabled = true;

        this.resetTruncation();

        try {
            // Part 1: Send first chunk
            this.setStatus('השרת מתחיל לשלוח את דף ה-HTML (Chunk 1)...');
            this.logTr('tr-server-log', 'שולח: "Your Balance: "', '#cbd5e1');
            
            this.trPacket.innerText = 'Chunk 1';
            this.trPacket.style.opacity = '1';
            this.trPacket.style.transition = 'left 1s linear';
            this.trPacket.style.left = '0';
            
            await this.sleep(50);
            this.trPacket.style.left = '90%';
            
            await this.sleep(1000);
            this.trPacket.style.opacity = '0';
            this.logTr('tr-client-log', 'התקבל חלק ראשון.', '#cbd5e1');
            document.getElementById('tr-client-render').innerText = "Your Balance: ";

            await this.sleep(1000);

            if (isAttack) {
                // ATTACK: Cut the connection before Chunk 2
                this.setStatus('מתקפה: האקר שולח פאקט TCP FIN מזויף לחיתוך החיבור!');
                this.scissor.style.opacity = '1';
                this.scissor.style.top = '50%';
                await this.sleep(500);
                this.scissor.style.transform = 'translate(-50%, -50%) rotate(-45deg)'; // Snip
                this.trLine.style.borderRight = '10px solid #0f172a'; // break line
                await this.sleep(500);
                
                this.logTr('tr-client-log', '⚠️ חיבור TCP נסגר פתאום!', '#ef4444');
                this.logTr('tr-client-log', 'לא התקבל TLS close_notify!', '#ef4444');
                
                // Show Error on Client
                const render = document.getElementById('tr-client-render');
                render.style.background = '#ef4444';
                render.style.color = '#fff';
                render.innerHTML = '<i class="fas fa-exclamation-triangle"></i> שגיאת אבטחה: הדף נחתך!';
                
                this.setStatus('הדפדפן מזהה שהחיבור נחתך ללא אישור TLS, ומונע הצגת נתונים שגויים/חלקיים.');

            } else {
                // PROPER: Send Chunk 2
                this.setStatus('השרת שולח את סיום הנתונים ואז מודיע על סגירה (close_notify).');
                this.logTr('tr-server-log', 'שולח: "5000$"', '#cbd5e1');
                
                this.trPacket.innerText = 'Chunk 2';
                this.trPacket.style.left = '0';
                this.trPacket.style.opacity = '1';
                await this.sleep(50);
                this.trPacket.style.left = '90%';
                
                await this.sleep(1000);
                this.trPacket.style.opacity = '0';
                this.logTr('tr-client-log', 'התקבל חלק שני.', '#cbd5e1');
                document.getElementById('tr-client-render').innerText = "Your Balance: 5000$";
                
                await this.sleep(1000);
                
                // Close Notify
                this.logTr('tr-server-log', 'שולח TLS close_notify', '#10b981');
                this.trPacket.innerText = 'close_notify';
                this.trPacket.style.background = '#10b981';
                this.trPacket.style.left = '0';
                this.trPacket.style.opacity = '1';
                await this.sleep(50);
                this.trPacket.style.left = '90%';
                
                await this.sleep(1000);
                this.trPacket.style.opacity = '0';
                this.logTr('tr-client-log', 'התקבל close_notify. סוגר חיבור בטחה.', '#10b981');
                this.trLine.style.opacity = '0.3';
                
                this.setStatus('החיבור נסגר בצורה מאובטחת והמידע המלא הוצג למשתמש.');
            }

        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
            this.btnProper.disabled = false;
            this.btnAttack.disabled = false;
        }
    }

    resetTruncation() {
        document.getElementById('tr-server-log').innerHTML = '';
        document.getElementById('tr-client-log').innerHTML = '';
        const render = document.getElementById('tr-client-render');
        render.style.background = '#fff';
        render.style.color = '#000';
        render.innerText = '-';
        
        this.trLine.style.borderRight = 'none';
        this.trLine.style.opacity = '1';
        
        this.scissor.style.opacity = '0';
        this.scissor.style.top = '10%';
        this.scissor.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        
        this.trPacket.style.opacity = '0';
        this.trPacket.style.left = '0';
        this.trPacket.style.background = '#f59e0b';
        
        this.btnProper.disabled = false;
        this.btnAttack.disabled = false;
    }

    async sleep(ms) {
        return new Promise(resolve => {
            this.animationTimer = setTimeout(resolve, ms);
        });
    }

    setStatus(text) {
        this.statusBar.innerText = text;
    }
}

window.initChap22Sim4 = function() {
    const container = document.getElementById('sim_container_https');
    if (container && !window.sim22_4) {
        window.sim22_4 = new HTTPSSimulator('sim_container_https');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap22Sim4);
} else {
    window.initChap22Sim4();
}
