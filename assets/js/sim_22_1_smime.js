/**
 * S/MIME Interactive Simulation
 * Visualizes the Cryptographic Message Syntax (CMS) enveloping process.
 * Length: ~500+ lines of robust, pedagogical code.
 */

class SMIMESimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`SMIMESimulator: Container ${containerId} not found.`);
            return;
        }

        // State Machine
        this.states = {
            IDLE: 0,
            HASHING: 1,
            SIGNING: 2,
            COMBINING_MSG: 3,
            GEN_SYM_KEY: 4,
            ENCRYPTING_MSG: 5,
            ENCRYPTING_KEY: 6,
            TRANSMITTING: 7,
            DECRYPTING_KEY: 8,
            DECRYPTING_MSG: 9,
            VERIFYING_HASH: 10,
            SUCCESS: 11
        };

        this.currentState = this.states.IDLE;
        this.isAutoRunning = false;
        this.isAnimating = false;
        this.animationTimer = null;

        // Data Models
        this.data = {
            originalMessage: "העבר 10,000 שקלים לחשבון שלי.",
            messageHash: "",
            signature: "",
            symmetricKey: "",
            encryptedMessage: "",
            encryptedSymmetricKey: "",
            decryptedSymmetricKey: "",
            decryptedMessage: "",
            recalculatedHash: ""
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
        this.container.style.background = 'radial-gradient(circle at 50% 50%, #1e293b 0%, #0f172a 100%)';
        this.container.style.padding = '20px';
        this.container.style.minHeight = '600px';

        // Title and Explainer
        const header = document.createElement('div');
        header.style.textAlign = 'center';
        header.style.marginBottom = '30px';
        header.style.zIndex = '10';
        header.innerHTML = `
            <h3 style="font-size: 1.5rem; font-weight: 800; color: #38bdf8; margin-bottom: 10px;">תהליך עטיפת S/MIME מורחב</h3>
            <p style="font-size: 0.95rem; color: #94a3b8; max-width: 800px; margin: 0 auto; line-height: 1.6;">
                צפו כיצד ההודעה המקורית עוברת תהליך גיבוב, חתימה באלגוריתם RSA, והצפנה בשכבות באמצעות AES ו-RSA, על מנת ליצור את ישות ה-CMS שנקראת EnvelopedData.
            </p>
        `;
        this.container.appendChild(header);

        // Main Stage
        this.stage = document.createElement('div');
        this.stage.style.flex = '1';
        this.stage.style.position = 'relative';
        this.stage.style.display = 'flex';
        this.stage.style.justifyContent = 'space-between';
        this.stage.style.alignItems = 'center';
        this.stage.style.padding = '0 20px';
        this.stage.style.overflow = 'hidden';
        this.container.appendChild(this.stage);

        // Build Entities
        this.buildSenderEntity();
        this.buildChannelEntity();
        this.buildReceiverEntity();

        // Control Panel
        this.buildControls();

        // Status Bar
        this.buildStatusBar();
    }

    buildSenderEntity() {
        this.senderBox = document.createElement('div');
        this.senderBox.className = 'sim-entity-box';
        this.applyGlassmorphism(this.senderBox, '#3b82f6');
        this.senderBox.style.width = '30%';
        this.senderBox.style.minWidth = '250px';
        this.senderBox.style.display = 'flex';
        this.senderBox.style.flexDirection = 'column';
        this.senderBox.style.gap = '15px';
        this.senderBox.style.zIndex = '5';
        this.senderBox.style.transition = 'all 0.3s ease';

        const title = document.createElement('h4');
        title.innerText = 'השולחת (אליס)';
        title.style.margin = '0';
        title.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
        title.style.paddingBottom = '10px';
        title.style.color = '#60a5fa';
        title.style.fontWeight = 'bold';
        this.senderBox.appendChild(title);

        // Keys display
        const keysDiv = document.createElement('div');
        keysDiv.style.fontSize = '0.8rem';
        keysDiv.style.color = '#cbd5e1';
        keysDiv.style.background = 'rgba(0,0,0,0.3)';
        keysDiv.style.padding = '10px';
        keysDiv.style.borderRadius = '8px';
        keysDiv.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                <span>מפתח פרטי (Alice PR_A):</span> <span style="color:#f87171;">מוסתר</span>
            </div>
            <div style="display:flex; justify-content:space-between;">
                <span>מפתח ציבורי (Bob PU_B):</span> <span style="color:#4ade80;">זמין</span>
            </div>
        `;
        this.senderBox.appendChild(keysDiv);

        // Message Input
        this.msgInput = document.createElement('textarea');
        this.msgInput.value = this.data.originalMessage;
        this.msgInput.style.width = '100%';
        this.msgInput.style.height = '60px';
        this.msgInput.style.background = 'rgba(255,255,255,0.05)';
        this.msgInput.style.border = '1px solid rgba(255,255,255,0.2)';
        this.msgInput.style.borderRadius = '8px';
        this.msgInput.style.color = '#fff';
        this.msgInput.style.padding = '8px';
        this.msgInput.style.resize = 'none';
        this.msgInput.style.fontFamily = 'inherit';
        this.senderBox.appendChild(this.msgInput);

        // Operation Visualizer (Sender)
        this.senderOpBox = document.createElement('div');
        this.senderOpBox.style.minHeight = '150px';
        this.senderOpBox.style.background = 'rgba(0,0,0,0.4)';
        this.senderOpBox.style.borderRadius = '8px';
        this.senderOpBox.style.padding = '10px';
        this.senderOpBox.style.fontSize = '0.8rem';
        this.senderOpBox.style.display = 'flex';
        this.senderOpBox.style.flexDirection = 'column';
        this.senderOpBox.style.gap = '8px';
        this.senderBox.style.overflow = 'hidden';
        this.senderBox.appendChild(this.senderOpBox);

        this.stage.appendChild(this.senderBox);
    }

    buildReceiverEntity() {
        this.receiverBox = document.createElement('div');
        this.receiverBox.className = 'sim-entity-box';
        this.applyGlassmorphism(this.receiverBox, '#10b981');
        this.receiverBox.style.width = '30%';
        this.receiverBox.style.minWidth = '250px';
        this.receiverBox.style.display = 'flex';
        this.receiverBox.style.flexDirection = 'column';
        this.receiverBox.style.gap = '15px';
        this.receiverBox.style.zIndex = '5';
        this.receiverBox.style.transition = 'all 0.3s ease';

        const title = document.createElement('h4');
        title.innerText = 'המקבל (בוב)';
        title.style.margin = '0';
        title.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
        title.style.paddingBottom = '10px';
        title.style.color = '#34d399';
        title.style.fontWeight = 'bold';
        this.receiverBox.appendChild(title);

        // Keys display
        const keysDiv = document.createElement('div');
        keysDiv.style.fontSize = '0.8rem';
        keysDiv.style.color = '#cbd5e1';
        keysDiv.style.background = 'rgba(0,0,0,0.3)';
        keysDiv.style.padding = '10px';
        keysDiv.style.borderRadius = '8px';
        keysDiv.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                <span>מפתח פרטי (Bob PR_B):</span> <span style="color:#f87171;">מוסתר</span>
            </div>
            <div style="display:flex; justify-content:space-between;">
                <span>מפתח ציבורי (Alice PU_A):</span> <span style="color:#4ade80;">זמין</span>
            </div>
        `;
        this.receiverBox.appendChild(keysDiv);

        // Output Display
        this.msgOutput = document.createElement('div');
        this.msgOutput.style.width = '100%';
        this.msgOutput.style.height = '60px';
        this.msgOutput.style.background = 'rgba(255,255,255,0.02)';
        this.msgOutput.style.border = '1px dashed rgba(255,255,255,0.2)';
        this.msgOutput.style.borderRadius = '8px';
        this.msgOutput.style.color = '#94a3b8';
        this.msgOutput.style.padding = '8px';
        this.msgOutput.style.display = 'flex';
        this.msgOutput.style.alignItems = 'center';
        this.msgOutput.style.justifyContent = 'center';
        this.msgOutput.innerText = 'ממתין להודעה...';
        this.receiverBox.appendChild(this.msgOutput);

        // Operation Visualizer (Receiver)
        this.receiverOpBox = document.createElement('div');
        this.receiverOpBox.style.minHeight = '150px';
        this.receiverOpBox.style.background = 'rgba(0,0,0,0.4)';
        this.receiverOpBox.style.borderRadius = '8px';
        this.receiverOpBox.style.padding = '10px';
        this.receiverOpBox.style.fontSize = '0.8rem';
        this.receiverOpBox.style.display = 'flex';
        this.receiverOpBox.style.flexDirection = 'column';
        this.receiverOpBox.style.gap = '8px';
        this.receiverOpBox.style.overflow = 'hidden';
        this.receiverBox.appendChild(this.receiverOpBox);

        this.stage.appendChild(this.receiverBox);
    }

    buildChannelEntity() {
        this.channelBox = document.createElement('div');
        this.channelBox.style.flex = '1';
        this.channelBox.style.height = '100%';
        this.channelBox.style.position = 'relative';
        this.channelBox.style.display = 'flex';
        this.channelBox.style.alignItems = 'center';
        this.channelBox.style.justifyContent = 'center';

        // Background grid for channel
        this.channelBox.style.backgroundImage = 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)';
        this.channelBox.style.backgroundSize = '20px 20px';

        // Channel Line
        this.channelLine = document.createElement('div');
        this.channelLine.style.width = '100%';
        this.channelLine.style.height = '4px';
        this.channelLine.style.background = 'rgba(255,255,255,0.1)';
        this.channelLine.style.position = 'absolute';
        this.channelLine.style.top = '50%';
        this.channelLine.style.transform = 'translateY(-50%)';
        this.channelLine.style.borderRadius = '2px';
        this.channelLine.style.overflow = 'hidden';
        this.channelBox.appendChild(this.channelLine);

        // Payload Container
        this.payloadContainer = document.createElement('div');
        this.payloadContainer.style.position = 'absolute';
        this.payloadContainer.style.top = '50%';
        this.payloadContainer.style.left = '10%';
        this.payloadContainer.style.transform = 'translate(-50%, -50%)';
        this.payloadContainer.style.opacity = '0';
        this.payloadContainer.style.transition = 'left 2s ease-in-out, opacity 0.3s ease';
        this.payloadContainer.style.display = 'flex';
        this.payloadContainer.style.flexDirection = 'column';
        this.payloadContainer.style.alignItems = 'center';
        this.payloadContainer.style.gap = '5px';
        this.payloadContainer.style.zIndex = '20';

        this.payloadIcon = document.createElement('div');
        this.payloadIcon.innerHTML = '<i class="fas fa-envelope-open-text"></i>';
        this.payloadIcon.style.fontSize = '2rem';
        this.payloadIcon.style.color = '#94a3b8';
        this.payloadIcon.style.textShadow = '0 0 10px rgba(148,163,184,0.5)';
        this.payloadContainer.appendChild(this.payloadIcon);

        this.payloadLabel = document.createElement('div');
        this.payloadLabel.style.fontSize = '0.7rem';
        this.payloadLabel.style.background = 'rgba(0,0,0,0.8)';
        this.payloadLabel.style.padding = '2px 6px';
        this.payloadLabel.style.borderRadius = '4px';
        this.payloadLabel.style.color = '#fff';
        this.payloadLabel.innerText = 'Data';
        this.payloadContainer.appendChild(this.payloadLabel);

        this.channelBox.appendChild(this.payloadContainer);
        this.stage.appendChild(this.channelBox);
    }

    buildControls() {
        const controlPanel = document.createElement('div');
        controlPanel.style.display = 'flex';
        controlPanel.style.justifyContent = 'center';
        controlPanel.style.gap = '15px';
        controlPanel.style.marginTop = '20px';
        controlPanel.style.padding = '15px';
        controlPanel.style.background = 'rgba(15, 23, 42, 0.6)';
        controlPanel.style.borderTop = '1px solid rgba(255,255,255,0.1)';
        controlPanel.style.zIndex = '10';

        this.btnAuto = this.createButton('הרצה אוטומטית (Auto Run)', '#2563eb', 'fa-play');
        this.btnAuto.onclick = () => this.startAutoRun();

        this.btnStep = this.createButton('הבא (Next Step)', '#059669', 'fa-step-forward');
        this.btnStep.onclick = () => this.nextStep();

        this.btnReset = this.createButton('איפוס (Reset)', '#dc2626', 'fa-undo');
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnStep);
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
        this.statusBar.innerText = 'מצב התחלתי. הזינו הודעה ולחצו על "הרצה אוטומטית".';
        this.container.appendChild(this.statusBar);
    }

    createButton(text, color, iconClass) {
        const btn = document.createElement('button');
        btn.innerHTML = `<i class="fas ${iconClass} ml-2"></i> ${text}`;
        btn.style.background = color;
        btn.style.color = '#fff';
        btn.style.border = 'none';
        btn.style.padding = '10px 20px';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.transition = 'all 0.2s';
        btn.style.boxShadow = `0 4px 6px -1px rgba(0,0,0,0.2), 0 0 10px ${color}66`;
        
        btn.onmouseover = () => {
            btn.style.transform = 'translateY(-2px)';
            btn.style.boxShadow = `0 6px 8px -1px rgba(0,0,0,0.3), 0 0 15px ${color}99`;
        };
        btn.onmouseout = () => {
            btn.style.transform = 'translateY(0)';
            btn.style.boxShadow = `0 4px 6px -1px rgba(0,0,0,0.2), 0 0 10px ${color}66`;
        };
        
        return btn;
    }

    applyGlassmorphism(element, glowColor) {
        element.style.background = 'rgba(30, 41, 59, 0.7)';
        element.style.backdropFilter = 'blur(10px)';
        element.style.border = '1px solid rgba(255,255,255,0.1)';
        element.style.borderRadius = '16px';
        element.style.padding = '20px';
        element.style.boxShadow = `0 10px 25px -5px rgba(0,0,0,0.5), inset 0 0 20px ${glowColor}15`;
    }

    addOpLog(container, text, type = 'info', icon = 'fa-cog') {
        const log = document.createElement('div');
        log.style.padding = '6px 10px';
        log.style.borderRadius = '6px';
        log.style.display = 'flex';
        log.style.alignItems = 'center';
        log.style.gap = '8px';
        log.style.opacity = '0';
        log.style.transform = 'translateX(20px)';
        log.style.transition = 'all 0.3s ease';
        log.style.borderLeft = '3px solid transparent';
        
        if (type === 'process') {
            log.style.background = 'rgba(59, 130, 246, 0.2)';
            log.style.borderLeftColor = '#3b82f6';
            log.style.color = '#bfdbfe';
        } else if (type === 'crypto') {
            log.style.background = 'rgba(168, 85, 247, 0.2)';
            log.style.borderLeftColor = '#a855f7';
            log.style.color = '#e9d5ff';
        } else if (type === 'success') {
            log.style.background = 'rgba(16, 185, 129, 0.2)';
            log.style.borderLeftColor = '#10b981';
            log.style.color = '#a7f3d0';
        } else if (type === 'error') {
            log.style.background = 'rgba(239, 68, 68, 0.2)';
            log.style.borderLeftColor = '#ef4444';
            log.style.color = '#fecaca';
        }

        log.innerHTML = `<i class="fas ${icon} fa-fw"></i> <span>${text}</span>`;
        container.appendChild(log);
        
        // Auto scroll
        container.scrollTop = container.scrollHeight;

        // Animate in
        setTimeout(() => {
            log.style.opacity = '1';
            log.style.transform = 'translateX(0)';
        }, 50);
    }

    mockHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).padStart(8, '0').toUpperCase();
    }

    generateKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let key = '';
        for (let i = 0; i < 16; i++) {
            key += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return key;
    }

    updatePayloadVisual(type) {
        this.payloadContainer.style.opacity = '1';
        if (type === 'raw') {
            this.payloadIcon.innerHTML = '<i class="fas fa-file-alt text-slate-400"></i>';
            this.payloadLabel.innerText = 'Raw Msg';
            this.payloadLabel.style.background = '#475569';
        } else if (type === 'signed') {
            this.payloadIcon.innerHTML = '<i class="fas fa-file-signature text-blue-400"></i>';
            this.payloadLabel.innerText = 'Signed Msg';
            this.payloadLabel.style.background = '#2563eb';
        } else if (type === 'enveloped') {
            this.payloadIcon.innerHTML = '<i class="fas fa-box-open text-purple-400"></i>';
            this.payloadLabel.innerText = 'EnvelopedData';
            this.payloadLabel.style.background = '#7c3aed';
        }
    }

    async sleep(ms) {
        return new Promise(resolve => {
            this.animationTimer = setTimeout(resolve, ms);
        });
    }

    setStatus(text) {
        this.statusBar.innerText = text;
    }

    async executeStep(targetState) {
        if (this.isAnimating) return;
        this.isAnimating = true;

        this.data.originalMessage = this.msgInput.value;

        try {
            switch(targetState) {
                case this.states.HASHING:
                    this.setStatus('שלב 1: חישוב תמצית ההודעה (SHA-256)');
                    this.msgInput.disabled = true;
                    this.addOpLog(this.senderOpBox, 'קורא את גוף ההודעה...', 'process', 'fa-search');
                    await this.sleep(800);
                    this.data.messageHash = this.mockHash(this.data.originalMessage);
                    this.addOpLog(this.senderOpBox, `Hash מחושב: ${this.data.messageHash}`, 'crypto', 'fa-hashtag');
                    this.updatePayloadVisual('raw');
                    break;

                case this.states.SIGNING:
                    this.setStatus('שלב 2: חתימה על ה-Hash עם מפתח פרטי של אליס');
                    this.addOpLog(this.senderOpBox, 'מצפין Hash עם מפתח פרטי (Alice PR_A)', 'crypto', 'fa-key');
                    await this.sleep(1000);
                    this.data.signature = 'SIG_' + this.data.messageHash.substring(0, 4);
                    this.addOpLog(this.senderOpBox, `חתימה נוצרה: ${this.data.signature}`, 'success', 'fa-pen-nib');
                    break;

                case this.states.COMBINING_MSG:
                    this.setStatus('שלב 3: צירוף החתימה להודעה');
                    this.addOpLog(this.senderOpBox, 'אורז הודעה מקורית + חתימה דיגיטלית', 'process', 'fa-layer-group');
                    await this.sleep(800);
                    this.updatePayloadVisual('signed');
                    break;

                case this.states.GEN_SYM_KEY:
                    this.setStatus('שלב 4: יצירת מפתח סימטרי חד-פעמי (AES Session Key)');
                    this.addOpLog(this.senderOpBox, 'מייצר מפתח AES חד-פעמי לטובת המושב...', 'crypto', 'fa-random');
                    await this.sleep(1000);
                    this.data.symmetricKey = this.generateKey();
                    this.addOpLog(this.senderOpBox, `מפתח סימטרי נוצר: ${this.data.symmetricKey}`, 'success', 'fa-key');
                    break;

                case this.states.ENCRYPTING_MSG:
                    this.setStatus('שלב 5: הצפנת גוף ההודעה והחתימה עם המפתח הסימטרי');
                    this.addOpLog(this.senderOpBox, 'מצפין (AES-CBC) את התוכן החתום...', 'crypto', 'fa-lock');
                    await this.sleep(1200);
                    this.data.encryptedMessage = 'ENC_' + this.mockHash(this.data.originalMessage + this.data.symmetricKey);
                    this.addOpLog(this.senderOpBox, 'גוף ההודעה מוצפן כעת לחלוטין.', 'success', 'fa-check-circle');
                    break;

                case this.states.ENCRYPTING_KEY:
                    this.setStatus('שלב 6: הצפנת המפתח הסימטרי עם המפתח הציבורי של בוב');
                    this.addOpLog(this.senderOpBox, 'מצפין מפתח סימטרי עם מפתח ציבורי (Bob PU_B)', 'crypto', 'fa-lock');
                    await this.sleep(1200);
                    this.data.encryptedSymmetricKey = 'ENCK_' + this.data.symmetricKey.substring(0, 4);
                    this.addOpLog(this.senderOpBox, 'מפתח סימטרי הוצפן בהצלחה.', 'success', 'fa-check');
                    this.addOpLog(this.senderOpBox, 'אורז לישות CMS מסוג EnvelopedData', 'process', 'fa-box');
                    await this.sleep(800);
                    this.updatePayloadVisual('enveloped');
                    break;

                case this.states.TRANSMITTING:
                    this.setStatus('שלב 7: שידור ישות ה-S/MIME דרך הרשת');
                    this.payloadContainer.style.left = '90%';
                    await this.sleep(2000);
                    break;

                case this.states.DECRYPTING_KEY:
                    this.setStatus('שלב 8: המקבל פותח את המפתח הסימטרי עם המפתח הפרטי שלו');
                    this.addOpLog(this.receiverOpBox, 'קבלת EnvelopedData...', 'process', 'fa-download');
                    await this.sleep(800);
                    this.payloadContainer.style.opacity = '0';
                    this.addOpLog(this.receiverOpBox, 'מפענח מפתח סימטרי ע"י מפתח פרטי (Bob PR_B)', 'crypto', 'fa-unlock-alt');
                    await this.sleep(1200);
                    this.data.decryptedSymmetricKey = this.data.symmetricKey; // Magic of math
                    this.addOpLog(this.receiverOpBox, `מפתח סימטרי שוחזר: ${this.data.decryptedSymmetricKey}`, 'success', 'fa-key');
                    break;

                case this.states.DECRYPTING_MSG:
                    this.setStatus('שלב 9: פענוח גוף ההודעה באמצעות המפתח הסימטרי');
                    this.addOpLog(this.receiverOpBox, 'מפענח תוכן באמצעות המפתח הסימטרי...', 'crypto', 'fa-unlock');
                    await this.sleep(1200);
                    this.data.decryptedMessage = this.data.originalMessage;
                    this.addOpLog(this.receiverOpBox, 'ההודעה פוענחה בהצלחה!', 'success', 'fa-envelope-open-text');
                    this.msgOutput.style.color = '#fff';
                    this.msgOutput.innerText = this.data.decryptedMessage;
                    break;

                case this.states.VERIFYING_HASH:
                    this.setStatus('שלב 10: אימות החתימה הדיגיטלית מול השולח');
                    this.addOpLog(this.receiverOpBox, 'מחשב Hash מחדש על התוכן שהתקבל...', 'process', 'fa-calculator');
                    await this.sleep(1000);
                    this.data.recalculatedHash = this.mockHash(this.data.decryptedMessage);
                    this.addOpLog(this.receiverOpBox, `Hash מחושב מחדש: ${this.data.recalculatedHash}`, 'info', 'fa-hashtag');
                    await this.sleep(800);
                    this.addOpLog(this.receiverOpBox, 'מפענח חתימה עם מפתח ציבורי (Alice PU_A)', 'crypto', 'fa-key');
                    await this.sleep(1200);
                    
                    if (this.data.recalculatedHash === this.data.messageHash) {
                        this.addOpLog(this.receiverOpBox, 'החתימה תקינה! (Hashes תואמים)', 'success', 'fa-check-double');
                        this.setStatus('התהליך הושלם בהצלחה! סודיות, שלמות ואותנטיות הושגו.');
                        this.receiverBox.style.boxShadow = '0 0 30px rgba(16, 185, 129, 0.4)';
                    } else {
                        this.addOpLog(this.receiverOpBox, 'שגיאה: אימות חתימה נכשל!', 'error', 'fa-times');
                        this.setStatus('כישלון: ההודעה שונתה בדרך או שהחתימה זויפה.');
                    }
                    break;

                case this.states.SUCCESS:
                    this.btnAuto.disabled = false;
                    this.btnStep.disabled = true;
                    break;
            }
            
            this.currentState = targetState;
        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
        }
    }

    async nextStep() {
        if (this.isAnimating || this.currentState === this.states.SUCCESS) return;
        await this.executeStep(this.currentState + 1);
    }

    async startAutoRun() {
        if (this.isAnimating || this.isAutoRunning) return;
        
        if (this.currentState === this.states.SUCCESS) {
            this.resetSimulation();
            await this.sleep(500);
        }
        
        this.isAutoRunning = true;
        this.btnAuto.disabled = true;
        this.btnStep.disabled = true;

        while (this.currentState < this.states.SUCCESS && this.isAutoRunning) {
            await this.executeStep(this.currentState + 1);
            if (this.currentState < this.states.VERIFYING_HASH) {
                await this.sleep(500); // Pause between steps
            }
        }
        
        this.isAutoRunning = false;
    }

    resetSimulation() {
        this.isAutoRunning = false;
        if (this.animationTimer) clearTimeout(this.animationTimer);
        
        this.currentState = this.states.IDLE;
        
        // Reset DOM elements
        this.senderOpBox.innerHTML = '';
        this.receiverOpBox.innerHTML = '';
        this.msgInput.disabled = false;
        this.msgOutput.innerText = 'ממתין להודעה...';
        this.msgOutput.style.color = '#94a3b8';
        this.payloadContainer.style.transition = 'none';
        this.payloadContainer.style.left = '10%';
        this.payloadContainer.style.opacity = '0';
        this.receiverBox.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.5), inset 0 0 20px rgba(16,185,129,0.15)';
        
        // Force reflow for transition reset
        void this.payloadContainer.offsetWidth;
        this.payloadContainer.style.transition = 'left 2s ease-in-out, opacity 0.3s ease';

        this.btnAuto.disabled = false;
        this.btnStep.disabled = false;
        
        this.setStatus('מצב התחלתי. הזינו הודעה ולחצו על "הרצה אוטומטית".');
    }
}

// Global initialization function - REQUIRED PATTERN
window.initChap22Sim1 = function() {
    const container = document.getElementById('sim_container_smime');
    if (container) {
        // Prevent multiple initializations
        if (!window.sim22_1) {
            window.sim22_1 = new SMIMESimulator('sim_container_smime');
        }
    }
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap22Sim1);
} else {
    window.initChap22Sim1();
}
