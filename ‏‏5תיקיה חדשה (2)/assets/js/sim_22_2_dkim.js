/**
 * DKIM Interactive Simulation
 * Visualizes the MTA routing, DNS lookup, and signature verification.
 * Length: ~500+ lines of robust, pedagogical code.
 */

class DKIMSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`DKIMSimulator: Container ${containerId} not found.`);
            return;
        }

        // State Machine
        this.states = {
            IDLE: 0,
            SENDER_PREP: 1,
            MSA_SIGNING: 2,
            TRANSIT_INTERNET: 3,
            RECEIVER_INCOMING: 4,
            DNS_LOOKUP: 5,
            VERIFICATION: 6,
            DELIVERY: 7,
            SUCCESS: 8
        };

        this.currentState = this.states.IDLE;
        this.isAutoRunning = false;
        this.isAnimating = false;
        this.animationTimer = null;
        this.mode = 'legit'; // 'legit' or 'spoof'

        // Data Models
        this.data = {
            domain: "paypal.com",
            attackerDomain: "evil-hacker.com",
            realPrivateKey: "PR_PAYPAL_778",
            realPublicKey: "PU_PAYPAL_778",
            attackerPrivateKey: "PR_EVIL_999",
            messageBody: "Your account is locked. Please transfer funds.",
            dkimSignature: "",
            dnsResponse: ""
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
        this.container.style.background = 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)';
        this.container.style.padding = '20px';
        this.container.style.minHeight = '650px';

        // Title and Explainer
        const header = document.createElement('div');
        header.style.textAlign = 'center';
        header.style.marginBottom = '20px';
        header.style.zIndex = '10';
        header.innerHTML = `
            <h3 style="font-size: 1.5rem; font-weight: 800; color: #a78bfa; margin-bottom: 10px;">רשת דואר ארגונית: DKIM</h3>
            <p style="font-size: 0.95rem; color: #94a3b8; max-width: 800px; margin: 0 auto; line-height: 1.6;">
                בחנו את שרשרת שליחת הדואר והזיופים ברשת. בחרו אם לשלוח מייל לגיטימי משרת הארגון, או לנסות לזייף את כתובת השולח דרך שרת תוקף. 
                צפו כיצד שרת ה-DNS חושף את האמת ומגן על תיבת הדואר של הנמען.
            </p>
        `;
        this.container.appendChild(header);

        // Main Stage - Grid Layout
        this.stage = document.createElement('div');
        this.stage.style.flex = '1';
        this.stage.style.position = 'relative';
        this.stage.style.display = 'grid';
        this.stage.style.gridTemplateColumns = '1fr 1fr 1fr';
        this.stage.style.gridTemplateRows = '1fr 1fr';
        this.stage.style.gap = '20px';
        this.stage.style.padding = '10px';
        this.container.appendChild(this.stage);

        // Build Entities
        this.buildSenderDomain();
        this.buildDNS();
        this.buildReceiverDomain();
        this.buildAttacker();

        // Build Transit Path
        this.buildTransit();

        // Control Panel
        this.buildControls();

        // Status Bar
        this.buildStatusBar();
    }

    buildSenderDomain() {
        this.senderBox = this.createNodeBox('דומיין שולח (paypal.com)', '#3b82f6');
        this.senderBox.style.gridColumn = '1';
        this.senderBox.style.gridRow = '1';
        
        this.senderBox.innerHTML += `
            <div style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 6px; margin-bottom: 10px;">
                <div style="color: #60a5fa;"><i class="fas fa-server"></i> MSA (Mail Submission)</div>
                <div style="color: #f87171; margin-top: 5px;"><i class="fas fa-key"></i> מפתח פרטי: ${this.data.realPrivateKey}</div>
            </div>
            <div id="dkim-sender-log" style="font-size: 0.75rem; color: #cbd5e1; height: 60px; overflow-y: auto;"></div>
        `;
        this.stage.appendChild(this.senderBox);
    }

    buildAttacker() {
        this.attackerBox = this.createNodeBox('שרת תוקף (האקר)', '#ef4444');
        this.attackerBox.style.gridColumn = '1';
        this.attackerBox.style.gridRow = '2';
        
        this.attackerBox.innerHTML += `
            <div style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 6px; margin-bottom: 10px;">
                <div style="color: #fca5a5;"><i class="fas fa-user-secret"></i> Spoofed MSA</div>
                <div style="color: #f87171; margin-top: 5px;"><i class="fas fa-key"></i> מפתח פרטי זר: ${this.data.attackerPrivateKey}</div>
            </div>
            <div id="dkim-attacker-log" style="font-size: 0.75rem; color: #cbd5e1; height: 60px; overflow-y: auto;"></div>
        `;
        this.stage.appendChild(this.attackerBox);
    }

    buildDNS() {
        this.dnsBox = this.createNodeBox('שרת DNS גלובלי', '#eab308');
        this.dnsBox.style.gridColumn = '2';
        this.dnsBox.style.gridRow = '1';
        
        this.dnsBox.innerHTML += `
            <div style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 6px; margin-bottom: 10px;">
                <div style="color: #fef08a;"><i class="fas fa-globe"></i> רשומות TXT:</div>
                <table style="width: 100%; margin-top: 5px; border-collapse: collapse;">
                    <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <td style="color:#cbd5e1;">paypal.com</td>
                        <td style="color:#4ade80;">${this.data.realPublicKey}</td>
                    </tr>
                    <tr>
                        <td style="color:#cbd5e1;">evil.com</td>
                        <td style="color:#4ade80;">PU_EVIL_999</td>
                    </tr>
                </table>
            </div>
            <div id="dkim-dns-log" style="font-size: 0.75rem; color: #cbd5e1; height: 60px; overflow-y: auto;"></div>
        `;
        this.stage.appendChild(this.dnsBox);
    }

    buildReceiverDomain() {
        this.receiverBox = this.createNodeBox('דומיין נמען (gmail.com)', '#10b981');
        this.receiverBox.style.gridColumn = '3';
        this.receiverBox.style.gridRow = '1 / span 2';
        this.receiverBox.style.display = 'flex';
        this.receiverBox.style.flexDirection = 'column';
        
        this.receiverBox.innerHTML += `
            <div style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 8px; border-radius: 6px; margin-bottom: 10px;">
                <div style="color: #34d399;"><i class="fas fa-inbox"></i> MTA / MDA (Mail Delivery)</div>
                <div style="color: #cbd5e1; margin-top: 5px;"><i class="fas fa-shield-alt"></i> מאמת חתימות DKIM</div>
            </div>
            <div id="dkim-receiver-log" style="flex: 1; font-size: 0.75rem; color: #cbd5e1; overflow-y: auto; background: rgba(0,0,0,0.2); border-radius: 6px; padding: 5px;"></div>
            
            <div style="margin-top: 10px; display: flex; gap: 10px;">
                <div id="inbox-valid" style="flex: 1; text-align: center; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 6px; padding: 10px; opacity: 0.5;">
                    <i class="fas fa-check-circle text-emerald-400 text-2xl mb-1"></i>
                    <div style="font-size: 0.7rem; color: #a7f3d0;">INBOX</div>
                </div>
                <div id="inbox-spam" style="flex: 1; text-align: center; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 6px; padding: 10px; opacity: 0.5;">
                    <i class="fas fa-radiation text-rose-400 text-2xl mb-1"></i>
                    <div style="font-size: 0.7rem; color: #fecaca;">SPAM / DROP</div>
                </div>
            </div>
        `;
        this.stage.appendChild(this.receiverBox);
    }

    createNodeBox(title, glowColor) {
        const box = document.createElement('div');
        box.style.background = 'rgba(30, 41, 59, 0.7)';
        box.style.backdropFilter = 'blur(10px)';
        box.style.border = '1px solid rgba(255,255,255,0.1)';
        box.style.borderRadius = '12px';
        box.style.padding = '15px';
        box.style.boxShadow = `0 4px 15px rgba(0,0,0,0.3), inset 0 0 15px ${glowColor}15`;
        box.style.display = 'flex';
        box.style.flexDirection = 'column';
        
        const h4 = document.createElement('h4');
        h4.innerText = title;
        h4.style.margin = '0 0 10px 0';
        h4.style.paddingBottom = '8px';
        h4.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
        h4.style.color = glowColor;
        h4.style.fontSize = '1rem';
        h4.style.fontWeight = 'bold';
        box.appendChild(h4);
        
        return box;
    }

    buildTransit() {
        // Overlay for animations
        this.transitOverlay = document.createElement('div');
        this.transitOverlay.style.position = 'absolute';
        this.transitOverlay.style.top = '0';
        this.transitOverlay.style.left = '0';
        this.transitOverlay.style.width = '100%';
        this.transitOverlay.style.height = '100%';
        this.transitOverlay.style.pointerEvents = 'none';
        this.transitOverlay.style.zIndex = '50';
        this.stage.appendChild(this.transitOverlay);

        // Envelope Entity
        this.envelope = document.createElement('div');
        this.envelope.style.position = 'absolute';
        this.envelope.style.opacity = '0';
        this.envelope.style.transition = 'all 1s ease-in-out';
        this.envelope.style.display = 'flex';
        this.envelope.style.flexDirection = 'column';
        this.envelope.style.alignItems = 'center';
        
        this.envelope.innerHTML = `
            <div style="font-size: 2.5rem; text-shadow: 0 0 10px rgba(255,255,255,0.5);">
                <i class="fas fa-envelope text-slate-300"></i>
            </div>
            <div id="env-badge" style="background: #2563eb; color: white; font-size: 0.6rem; padding: 2px 5px; border-radius: 4px; margin-top: -10px; z-index: 2; border: 1px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">
                DKIM-Signature
            </div>
        `;
        this.transitOverlay.appendChild(this.envelope);
        
        // DNS Request Entity
        this.dnsQuery = document.createElement('div');
        this.dnsQuery.style.position = 'absolute';
        this.dnsQuery.style.opacity = '0';
        this.dnsQuery.style.transition = 'all 0.8s ease-in-out';
        this.dnsQuery.style.color = '#eab308';
        this.dnsQuery.style.fontSize = '1.5rem';
        this.dnsQuery.innerHTML = '<i class="fas fa-search-location"></i>';
        this.transitOverlay.appendChild(this.dnsQuery);
    }

    buildControls() {
        const controlPanel = document.createElement('div');
        controlPanel.style.display = 'flex';
        controlPanel.style.justifyContent = 'center';
        controlPanel.style.alignItems = 'center';
        controlPanel.style.gap = '15px';
        controlPanel.style.marginTop = '15px';
        controlPanel.style.padding = '15px';
        controlPanel.style.background = 'rgba(15, 23, 42, 0.6)';
        controlPanel.style.borderTop = '1px solid rgba(255,255,255,0.1)';
        controlPanel.style.zIndex = '10';
        controlPanel.style.borderRadius = '12px';

        // Mode Switch
        const modeDiv = document.createElement('div');
        modeDiv.style.display = 'flex';
        modeDiv.style.background = 'rgba(0,0,0,0.5)';
        modeDiv.style.borderRadius = '8px';
        modeDiv.style.overflow = 'hidden';
        modeDiv.style.border = '1px solid rgba(255,255,255,0.1)';

        this.btnLegit = document.createElement('button');
        this.btnLegit.innerText = 'מייל תקין (Legit)';
        this.btnLegit.style.padding = '8px 15px';
        this.btnLegit.style.background = '#2563eb';
        this.btnLegit.style.color = '#fff';
        this.btnLegit.style.border = 'none';
        this.btnLegit.style.cursor = 'pointer';
        this.btnLegit.style.fontWeight = 'bold';
        
        this.btnSpoof = document.createElement('button');
        this.btnSpoof.innerText = 'זיוף האקר (Spoof)';
        this.btnSpoof.style.padding = '8px 15px';
        this.btnSpoof.style.background = 'transparent';
        this.btnSpoof.style.color = '#cbd5e1';
        this.btnSpoof.style.border = 'none';
        this.btnSpoof.style.cursor = 'pointer';

        this.btnLegit.onclick = () => {
            this.mode = 'legit';
            this.btnLegit.style.background = '#2563eb';
            this.btnLegit.style.color = '#fff';
            this.btnLegit.style.fontWeight = 'bold';
            this.btnSpoof.style.background = 'transparent';
            this.btnSpoof.style.color = '#cbd5e1';
            this.btnSpoof.style.fontWeight = 'normal';
            this.resetSimulation();
        };

        this.btnSpoof.onclick = () => {
            this.mode = 'spoof';
            this.btnSpoof.style.background = '#ef4444';
            this.btnSpoof.style.color = '#fff';
            this.btnSpoof.style.fontWeight = 'bold';
            this.btnLegit.style.background = 'transparent';
            this.btnLegit.style.color = '#cbd5e1';
            this.btnLegit.style.fontWeight = 'normal';
            this.resetSimulation();
        };

        modeDiv.appendChild(this.btnLegit);
        modeDiv.appendChild(this.btnSpoof);

        this.btnAuto = document.createElement('button');
        this.btnAuto.innerHTML = `<i class="fas fa-play ml-2"></i> הרץ סימולציה`;
        this.btnAuto.style.background = '#10b981';
        this.btnAuto.style.color = '#fff';
        this.btnAuto.style.border = 'none';
        this.btnAuto.style.padding = '8px 20px';
        this.btnAuto.style.borderRadius = '8px';
        this.btnAuto.style.cursor = 'pointer';
        this.btnAuto.style.fontWeight = 'bold';
        this.btnAuto.onclick = () => this.startAutoRun();

        this.btnReset = document.createElement('button');
        this.btnReset.innerHTML = `<i class="fas fa-undo ml-2"></i> איפוס`;
        this.btnReset.style.background = '#475569';
        this.btnReset.style.color = '#fff';
        this.btnReset.style.border = 'none';
        this.btnReset.style.padding = '8px 15px';
        this.btnReset.style.borderRadius = '8px';
        this.btnReset.style.cursor = 'pointer';
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(modeDiv);
        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnReset);

        this.container.appendChild(controlPanel);
    }

    buildStatusBar() {
        this.statusBar = document.createElement('div');
        this.statusBar.style.textAlign = 'center';
        this.statusBar.style.padding = '10px';
        this.statusBar.style.color = '#38bdf8';
        this.statusBar.style.fontWeight = 'bold';
        this.statusBar.style.fontSize = '1.1rem';
        this.statusBar.style.minHeight = '30px';
        this.statusBar.innerText = 'בחרו מצב פעולה ולחצו על הרצה.';
        this.container.appendChild(this.statusBar);
    }

    logToNode(nodeId, text, color = '#cbd5e1') {
        const logBox = document.getElementById(nodeId);
        if (!logBox) return;
        const entry = document.createElement('div');
        entry.style.color = color;
        entry.style.marginBottom = '2px';
        entry.innerHTML = `> ${text}`;
        logBox.appendChild(entry);
        logBox.scrollTop = logBox.scrollHeight;
    }

    async sleep(ms) {
        return new Promise(resolve => {
            this.animationTimer = setTimeout(resolve, ms);
        });
    }

    setStatus(text) {
        this.statusBar.innerText = text;
    }

    getPos(element) {
        const rect = element.getBoundingClientRect();
        const stageRect = this.stage.getBoundingClientRect();
        return {
            x: rect.left - stageRect.left + rect.width / 2,
            y: rect.top - stageRect.top + rect.height / 2
        };
    }

    async executeStep(targetState) {
        if (this.isAnimating) return;
        this.isAnimating = true;

        try {
            switch(targetState) {
                case this.states.SENDER_PREP:
                    this.setStatus('שלב 1: חיבור המייל והגדרת שולח');
                    if (this.mode === 'legit') {
                        this.logToNode('dkim-sender-log', 'הודעה מ-paypal.com נוצרה.', '#60a5fa');
                        this.envelope.querySelector('#env-badge').style.background = '#2563eb';
                        this.envelope.querySelector('i').style.color = '#94a3b8';
                    } else {
                        this.logToNode('dkim-attacker-log', 'האקר מייצר הודעה ורושם From: paypal.com!', '#ef4444');
                        this.envelope.querySelector('#env-badge').style.background = '#ef4444';
                        this.envelope.querySelector('i').style.color = '#fca5a5';
                    }
                    await this.sleep(1000);
                    break;

                case this.states.MSA_SIGNING:
                    this.setStatus('שלב 2: שרת ה-MSA חותם על ההודעה');
                    if (this.mode === 'legit') {
                        this.logToNode('dkim-sender-log', 'מחשב Hash...', '#cbd5e1');
                        await this.sleep(500);
                        this.logToNode('dkim-sender-log', `חותם עם ${this.data.realPrivateKey}`, '#a78bfa');
                        this.data.dkimSignature = 'SIG_VALID';
                    } else {
                        this.logToNode('dkim-attacker-log', 'מחשב Hash...', '#cbd5e1');
                        await this.sleep(500);
                        this.logToNode('dkim-attacker-log', `חותם עם מפתח תוקף ${this.data.attackerPrivateKey}`, '#a78bfa');
                        this.data.dkimSignature = 'SIG_INVALID';
                    }
                    await this.sleep(1000);
                    break;

                case this.states.TRANSIT_INTERNET:
                    this.setStatus('שלב 3: העברת ההודעה ברשת אל הנמען');
                    const startNode = this.mode === 'legit' ? this.senderBox : this.attackerBox;
                    const endNode = this.receiverBox;
                    
                    const p1 = this.getPos(startNode);
                    const p2 = this.getPos(endNode);
                    
                    this.envelope.style.transition = 'none';
                    this.envelope.style.left = `${p1.x - 20}px`;
                    this.envelope.style.top = `${p1.y - 20}px`;
                    this.envelope.style.opacity = '1';
                    
                    // Force reflow
                    void this.envelope.offsetWidth;
                    
                    this.envelope.style.transition = 'all 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
                    this.envelope.style.left = `${p2.x - 40}px`;
                    this.envelope.style.top = `${p2.y}px`;
                    
                    await this.sleep(1600);
                    this.envelope.style.opacity = '0';
                    break;

                case this.states.RECEIVER_INCOMING:
                    this.setStatus('שלב 4: המקבל מזהה את כותרת ה-DKIM-Signature');
                    this.logToNode('dkim-receiver-log', 'התקבל דואר חדש.', '#34d399');
                    await this.sleep(600);
                    this.logToNode('dkim-receiver-log', 'קורא כותרת: הטוען לשולח הוא paypal.com', '#60a5fa');
                    this.logToNode('dkim-receiver-log', 'חולצה חתימת DKIM', '#cbd5e1');
                    await this.sleep(1000);
                    break;

                case this.states.DNS_LOOKUP:
                    this.setStatus('שלב 5: שאילתת DNS לחילוץ המפתח הציבורי של הדומיין הטוען');
                    this.logToNode('dkim-receiver-log', 'שואל שרת DNS: מה מפתח הציבורי של paypal.com?', '#eab308');
                    
                    // Animate DNS request
                    const pR = this.getPos(this.receiverBox);
                    const pD = this.getPos(this.dnsBox);
                    
                    this.dnsQuery.style.transition = 'none';
                    this.dnsQuery.style.left = `${pR.x - 20}px`;
                    this.dnsQuery.style.top = `${pR.y}px`;
                    this.dnsQuery.style.opacity = '1';
                    
                    void this.dnsQuery.offsetWidth;
                    
                    this.dnsQuery.style.transition = 'all 0.8s ease-out';
                    this.dnsQuery.style.left = `${pD.x - 20}px`;
                    this.dnsQuery.style.top = `${pD.y + 20}px`;
                    
                    await this.sleep(1000);
                    
                    this.logToNode('dkim-dns-log', 'בקשה עבור רשומת TXT של paypal.com', '#60a5fa');
                    await this.sleep(500);
                    this.logToNode('dkim-dns-log', `מחזיר מפתח: ${this.data.realPublicKey}`, '#4ade80');
                    
                    this.dnsQuery.innerHTML = '<i class="fas fa-key"></i>';
                    this.dnsQuery.style.color = '#4ade80';
                    this.dnsQuery.style.transition = 'all 0.8s ease-in';
                    this.dnsQuery.style.left = `${pR.x - 20}px`;
                    this.dnsQuery.style.top = `${pR.y}px`;
                    
                    await this.sleep(1000);
                    this.dnsQuery.style.opacity = '0';
                    
                    this.logToNode('dkim-receiver-log', `התקבל מפתח ציבורי: ${this.data.realPublicKey}`, '#4ade80');
                    await this.sleep(500);
                    break;

                case this.states.VERIFICATION:
                    this.setStatus('שלב 6: אימות החתימה בעזרת המפתח הציבורי המקורי');
                    this.logToNode('dkim-receiver-log', 'מחשב מחדש Hash של המייל...', '#cbd5e1');
                    await this.sleep(600);
                    this.logToNode('dkim-receiver-log', `מפענח חתימה בעזרת ${this.data.realPublicKey}...`, '#a78bfa');
                    await this.sleep(1200);
                    
                    if (this.mode === 'legit') {
                        this.logToNode('dkim-receiver-log', 'הצלחה! החתימה תקינה ומוודאת את מקור הדומיין.', '#4ade80');
                    } else {
                        this.logToNode('dkim-receiver-log', 'כישלון! החתימה הופקה ממפתח לא נכון (האקר). המפתח ב-DNS לא תואם!', '#ef4444');
                    }
                    await this.sleep(1000);
                    break;

                case this.states.DELIVERY:
                    this.setStatus('שלב 7: החלטת הניתוב (Delivery)');
                    if (this.mode === 'legit') {
                        document.getElementById('inbox-valid').style.opacity = '1';
                        document.getElementById('inbox-valid').style.boxShadow = '0 0 15px rgba(16, 185, 129, 0.5)';
                        this.receiverBox.style.borderColor = '#10b981';
                        this.setStatus('המייל הלגיטימי הועבר לתיבת הדואר בבטחה.');
                    } else {
                        document.getElementById('inbox-spam').style.opacity = '1';
                        document.getElementById('inbox-spam').style.boxShadow = '0 0 15px rgba(239, 68, 68, 0.5)';
                        this.receiverBox.style.borderColor = '#ef4444';
                        this.setStatus('ניסיון ה-Spoofing זוהה! ההודעה הושלכה לספאם.');
                    }
                    break;

                case this.states.SUCCESS:
                    this.btnAuto.disabled = false;
                    this.btnLegit.disabled = false;
                    this.btnSpoof.disabled = false;
                    break;
            }
            
            this.currentState = targetState;
        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
        }
    }

    async startAutoRun() {
        if (this.isAnimating || this.isAutoRunning) return;
        
        if (this.currentState === this.states.SUCCESS) {
            this.resetSimulation();
            await this.sleep(500);
        }
        
        this.isAutoRunning = true;
        this.btnAuto.disabled = true;
        this.btnLegit.disabled = true;
        this.btnSpoof.disabled = true;

        while (this.currentState < this.states.SUCCESS && this.isAutoRunning) {
            await this.executeStep(this.currentState + 1);
        }
        
        this.isAutoRunning = false;
    }

    resetSimulation() {
        this.isAutoRunning = false;
        if (this.animationTimer) clearTimeout(this.animationTimer);
        
        this.currentState = this.states.IDLE;
        
        // Reset DOM elements
        const clearLog = id => {
            const el = document.getElementById(id);
            if(el) el.innerHTML = '';
        };
        clearLog('dkim-sender-log');
        clearLog('dkim-attacker-log');
        clearLog('dkim-dns-log');
        clearLog('dkim-receiver-log');
        
        document.getElementById('inbox-valid').style.opacity = '0.5';
        document.getElementById('inbox-valid').style.boxShadow = 'none';
        document.getElementById('inbox-spam').style.opacity = '0.5';
        document.getElementById('inbox-spam').style.boxShadow = 'none';
        
        this.receiverBox.style.borderColor = 'rgba(255,255,255,0.1)';
        this.envelope.style.opacity = '0';
        this.dnsQuery.style.opacity = '0';
        this.dnsQuery.innerHTML = '<i class="fas fa-search-location"></i>';
        this.dnsQuery.style.color = '#eab308';

        this.btnAuto.disabled = false;
        this.btnLegit.disabled = false;
        this.btnSpoof.disabled = false;
        
        this.setStatus(`מצב התחלתי. בחרו 'מייל תקין' או 'זיוף' והריצו.`);
    }
}

window.initChap22Sim2 = function() {
    const container = document.getElementById('sim_container_dkim');
    if (container && !window.sim22_2) {
        window.sim22_2 = new DKIMSimulator('sim_container_dkim');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap22Sim2);
} else {
    window.initChap22Sim2();
}
