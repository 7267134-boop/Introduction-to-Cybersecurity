/**
 * Simulation 15.1: Risk Response Simulator
 * 
 * Demonstrates the process of prioritizing risks from a risk register,
 * choosing a response strategy (Avoid, Mitigate, Transfer, Accept), 
 * and monitoring the total residual risk score.
 */

class RiskResponseSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // State
        this.state = {
            isPlaying: false,
            autoRunTimeout: null,
            totalRiskScore: 0,
            originalTotalRisk: 0,
            activeRiskIndex: null,
            risks: [
                { id: 'risk1', name: 'מתקפת כופרה (Ransomware) על שרת המסד נתונים', baseLikelihood: 4, baseImpact: 5, category: 'Technical', response: null, mitigatedLikelihood: 4, mitigatedImpact: 5 },
                { id: 'risk2', name: 'גניבת לפטופ עם נתונים רגישים מרכב עובד', baseLikelihood: 3, baseImpact: 4, category: 'Physical', response: null, mitigatedLikelihood: 3, mitigatedImpact: 4 },
                { id: 'risk3', name: 'פריצה לחשבון מנהל עקב סיסמה חלשה', baseLikelihood: 5, baseImpact: 5, category: 'Human', response: null, mitigatedLikelihood: 5, mitigatedImpact: 5 },
                { id: 'risk4', name: 'שריפה בחוות השרתים המרכזית (Data Center)', baseLikelihood: 1, baseImpact: 5, category: 'Environmental', response: null, mitigatedLikelihood: 1, mitigatedImpact: 5 },
                { id: 'risk5', name: 'דליפת מידע עקב שימוש ב-USB נייד נגוע', baseLikelihood: 4, baseImpact: 3, category: 'Human', response: null, mitigatedLikelihood: 4, mitigatedImpact: 3 }
            ],
            historyLog: []
        };

        this.calculateInitialRisk();
        this.buildUI();
        this.renderRisks();
        this.updateTotalRiskUI(this.state.totalRiskScore);
        this.logMessage('מערכת פנקס סיכונים הופעלה. מחכה לפעולה...', 'system');
    }

    calculateInitialRisk() {
        this.state.originalTotalRisk = this.state.risks.reduce((acc, risk) => acc + (risk.baseLikelihood * risk.baseImpact), 0);
        this.state.totalRiskScore = this.state.originalTotalRisk;
    }

    buildUI() {
        // Tailwind Responsive Layout Setup (flex-col to lg:flex-row)
        this.container.innerHTML = '';
        this.container.className = 'flex flex-col lg:flex-row w-full min-h-[600px] font-sans relative bg-slate-950 text-slate-200 border border-slate-800 rounded-2xl overflow-hidden';
        this.container.dir = 'rtl';

        // Left Panel (Visualizer & Risk Register) - takes flex-2
        this.leftPanel = document.createElement('div');
        this.leftPanel.className = 'flex-[2] flex flex-col min-h-[400px] border-b lg:border-b-0 lg:border-l border-slate-800 relative';
        
        // Header for Risk Register
        const registerHeader = document.createElement('div');
        registerHeader.className = 'p-5 bg-slate-900 border-b border-slate-800 flex justify-between items-center';
        registerHeader.innerHTML = `
            <div>
                <h3 class="text-xl font-bold text-white flex items-center">
                    <i class="fa-solid fa-list-check text-indigo-500 mr-2 ml-2"></i>
                    פנקס סיכונים ארגוני (Risk Register)
                </h3>
                <p class="text-xs text-slate-400 mt-1">בחר סיכון כדי לנהל אותו ולהקצות תגובה מתאימה</p>
            </div>
            <div class="text-center bg-slate-950 p-2 rounded-lg border border-slate-800 min-w-[80px]">
                <div class="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Total Risk Score</div>
                <div class="text-3xl font-black text-rose-500 transition-colors duration-500" id="total-risk-score-display">${this.state.totalRiskScore}</div>
            </div>
        `;
        
        // Risks List Container
        this.risksListContainer = document.createElement('div');
        this.risksListContainer.className = 'flex-1 p-5 overflow-y-auto space-y-3 bg-slate-950';
        
        this.leftPanel.appendChild(registerHeader);
        this.leftPanel.appendChild(this.risksListContainer);

        // Right Panel (Controls & Details) - takes flex-1
        this.rightPanel = document.createElement('div');
        this.rightPanel.className = 'flex-1 bg-slate-900 flex flex-col z-10 lg:max-w-md';

        // Details view (Top of right panel)
        this.detailsView = document.createElement('div');
        this.detailsView.className = 'flex-1 p-6 overflow-y-auto';
        this.renderEmptyDetails();

        // Controls (Bottom of right panel)
        const controlsWrap = document.createElement('div');
        controlsWrap.className = 'p-5 bg-slate-800 border-t border-slate-700 mt-auto flex flex-col gap-3 shadow-[0_-10px_20px_rgba(0,0,0,0.3)]';
        
        controlsWrap.innerHTML = `
            <div class="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider text-center">בקרות סימולציה</div>
            <div class="grid grid-cols-2 gap-3">
                <button id="btn-autorun-${this.containerId}" class="bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/50">
                    <i class="fa-solid fa-play"></i> הרצה אוטומטית
                </button>
                <button id="btn-reset-${this.containerId}" class="bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                    <i class="fa-solid fa-rotate-left"></i> איפוס
                </button>
            </div>
            <div id="sim-log-${this.containerId}" class="mt-3 bg-slate-950 rounded-lg p-3 h-24 overflow-y-auto font-mono text-[11px] text-slate-400 border border-slate-900">
            </div>
        `;

        this.rightPanel.appendChild(this.detailsView);
        this.rightPanel.appendChild(controlsWrap);

        this.container.appendChild(this.leftPanel);
        this.container.appendChild(this.rightPanel);

        // Bind events
        this.btnAutoRun = this.container.querySelector(`#btn-autorun-${this.containerId}`);
        this.btnReset = this.container.querySelector(`#btn-reset-${this.containerId}`);
        this.logContainer = this.container.querySelector(`#sim-log-${this.containerId}`);
        this.scoreDisplay = this.container.querySelector('#total-risk-score-display');

        this.btnAutoRun.addEventListener('click', () => this.startAutoRun());
        this.btnReset.addEventListener('click', () => this.resetSimulation());
    }

    renderEmptyDetails() {
        this.detailsView.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center opacity-50">
                <i class="fa-solid fa-hand-pointer text-4xl mb-4 text-slate-500"></i>
                <h4 class="text-lg font-bold text-slate-300">לא נבחר סיכון</h4>
                <p class="text-sm text-slate-400 mt-2">לחץ על אחד הסיכונים מהפנקס משמאל כדי לנהל אותו ולקבוע את אסטרטגיית המענה.</p>
            </div>
        `;
    }

    renderRisks() {
        this.risksListContainer.innerHTML = '';
        
        // Sort risks by base score (Prioritize)
        const sortedRisks = [...this.state.risks].sort((a, b) => {
            const scoreA = a.mitigatedLikelihood * a.mitigatedImpact;
            const scoreB = b.mitigatedLikelihood * b.mitigatedImpact;
            return scoreB - scoreA;
        });

        sortedRisks.forEach((risk, index) => {
            const riskScore = risk.mitigatedLikelihood * risk.mitigatedImpact;
            
            // Determine severity color
            let severityColor = 'text-emerald-400';
            let bgSeverity = 'bg-emerald-900/20 border-emerald-800/50';
            let icon = 'fa-check-circle';
            
            if (riskScore >= 15) {
                severityColor = 'text-rose-500';
                bgSeverity = 'bg-rose-950/30 border-rose-900/50';
                icon = 'fa-triangle-exclamation';
            } else if (riskScore >= 8) {
                severityColor = 'text-amber-400';
                bgSeverity = 'bg-amber-900/20 border-amber-800/50';
                icon = 'fa-circle-exclamation';
            }

            // Check if active
            const isActive = this.state.activeRiskIndex === this.state.risks.findIndex(r => r.id === risk.id);
            const activeClass = isActive ? 'ring-2 ring-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)] bg-slate-800 scale-[1.02] z-10' : 'hover:bg-slate-900 hover:border-slate-700 opacity-90';

            // Check if responded
            const responseBadge = risk.response ? 
                `<span class="px-2 py-1 bg-indigo-900/50 text-indigo-300 border border-indigo-700 rounded text-[10px] font-bold"><i class="fa-solid fa-shield-halved mr-1"></i> ${this.getResponseHebrew(risk.response)}</span>` : 
                `<span class="px-2 py-1 bg-slate-800 text-slate-400 rounded text-[10px] border border-slate-700">ממתין לטיפול</span>`;

            const card = document.createElement('div');
            card.className = `p-4 rounded-xl border cursor-pointer transition-all duration-300 ${bgSeverity} ${activeClass} flex items-center justify-between group mb-3 relative`;
            card.onclick = () => this.selectRisk(risk.id);

            card.innerHTML = `
                <div class="flex items-center gap-4 w-full pr-2">
                    <div class="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800 group-hover:scale-110 transition-transform shrink-0">
                        <i class="fa-solid ${icon} ${severityColor} text-lg"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                            <span class="font-mono bg-slate-900 px-1.5 rounded border border-slate-700 text-slate-300">#${index + 1}</span>
                            ${this.getCategoryIcon(risk.category)} ${this.getCategoryHebrew(risk.category)}
                        </div>
                        <h4 class="font-bold text-slate-200 text-sm md:text-base truncate" title="${risk.name}">${risk.name}</h4>
                        <div class="mt-2 flex gap-2">
                            ${responseBadge}
                        </div>
                    </div>
                    <div class="text-center min-w-[50px] shrink-0 pl-2 border-r border-slate-800">
                        <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Score</div>
                        <div class="text-xl font-black ${severityColor}">${riskScore}</div>
                    </div>
                </div>
            `;
            
            this.risksListContainer.appendChild(card);
        });
    }

    selectRisk(id) {
        if (this.state.isPlaying) return; // Block manual interaction during auto-run
        const index = this.state.risks.findIndex(r => r.id === id);
        if (index === -1) return;

        this.state.activeRiskIndex = index;
        this.renderRisks(); // highlight active
        this.renderRiskDetails(this.state.risks[index]);
    }

    renderRiskDetails(risk) {
        const originalScore = risk.baseLikelihood * risk.baseImpact;
        const currentScore = risk.mitigatedLikelihood * risk.mitigatedImpact;

        this.detailsView.innerHTML = `
            <div class="animate-fade-in relative h-full flex flex-col">
                
                <div class="flex items-start justify-between mb-2">
                    <h3 class="text-xl font-bold text-white pr-2">${risk.name}</h3>
                    <button id="close-details-${this.containerId}" class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors shrink-0">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
                
                <div class="flex items-center gap-2 mb-6 border-b border-slate-700 pb-4">
                    <span class="px-2 py-1 bg-slate-800 rounded text-xs text-slate-300 border border-slate-700">${this.getCategoryHebrew(risk.category)}</span>
                    <span class="text-xs text-slate-500">|</span>
                    <span class="text-xs text-slate-400">ציון מקורי: ${originalScore}</span>
                </div>

                <!-- Score Visualization -->
                <div class="mb-6 bg-slate-950 p-4 rounded-xl border border-slate-800 relative overflow-hidden shrink-0">
                    <div class="absolute right-0 top-0 w-1 h-full ${currentScore > 14 ? 'bg-rose-500' : currentScore > 7 ? 'bg-amber-500' : 'bg-emerald-500'} transition-colors duration-300"></div>
                    <h4 class="text-xs font-bold text-slate-400 mb-4 uppercase text-center">חישוב סיכון שיורי (Residual Risk)</h4>
                    
                    <div class="flex justify-between items-center mb-2">
                        <div class="text-center flex-1">
                            <div class="text-[10px] text-slate-500 mb-1">סבירות</div>
                            <div class="text-2xl font-black text-white">${risk.mitigatedLikelihood}</div>
                            <div class="text-[10px] text-slate-400 mt-1 line-through h-4">${risk.baseLikelihood !== risk.mitigatedLikelihood ? 'היה: ' + risk.baseLikelihood : ''}</div>
                        </div>
                        <div class="text-slate-600"><i class="fa-solid fa-xmark"></i></div>
                        <div class="text-center flex-1">
                            <div class="text-[10px] text-slate-500 mb-1">עוצמה</div>
                            <div class="text-2xl font-black text-white">${risk.mitigatedImpact}</div>
                            <div class="text-[10px] text-slate-400 mt-1 line-through h-4">${risk.baseImpact !== risk.mitigatedImpact ? 'היה: ' + risk.baseImpact : ''}</div>
                        </div>
                        <div class="text-slate-600 font-bold text-xl">=</div>
                        <div class="text-center flex-1">
                            <div class="text-[10px] text-slate-500 mb-1">סיכון שיורי</div>
                            <div class="text-3xl font-black transition-colors duration-300 ${currentScore > 14 ? 'text-rose-500' : currentScore > 7 ? 'text-amber-500' : 'text-emerald-500'} drop-shadow-md">${currentScore}</div>
                        </div>
                    </div>
                </div>

                <!-- Strategy Selection -->
                <div class="flex-1 overflow-y-auto pr-1">
                    <h4 class="text-sm font-bold text-white mb-3 flex items-center">
                        <i class="fa-solid fa-shield-cat text-indigo-400 ml-2"></i> בחר אסטרטגיית מענה:
                    </h4>
                    
                    <div class="grid grid-cols-1 gap-2.5">
                        ${this.createStrategyButton(risk, 'mitigate', 'הפחתה / צמצום (Mitigate)', 'החלת בקרות אבטחה טכניות או נהלים כדי להוריד את הסבירות או עוצמת הפגיעה.', 'fa-shield-halved', 'border-blue-700 bg-blue-900/20 text-blue-300')}
                        ${this.createStrategyButton(risk, 'transfer', 'העברה / שיתוף (Transfer)', 'רכישת פוליסת ביטוח סייבר או מיקור חוץ כדי להעביר את ההשפעה הכלכלית לגורם שלישי.', 'fa-handshake-angle', 'border-purple-700 bg-purple-900/20 text-purple-300')}
                        ${this.createStrategyButton(risk, 'avoid', 'הימנעות (Avoid)', 'הפסקת הפעילות המסוכנת כליל. מוריד את הסיכון ל-0 אך פוגע עסקית.', 'fa-ban', 'border-emerald-700 bg-emerald-900/20 text-emerald-300')}
                        ${this.createStrategyButton(risk, 'accept', 'קבלה (Accept)', 'החלטה מודעת לספוג את הסיכון ללא כל פעולה נוספת, עקב עלויות גבוהות של בקרות.', 'fa-check-double', 'border-slate-600 bg-slate-800 text-slate-300')}
                    </div>
                </div>
            </div>
        `;
        
        // Bind close button
        const closeBtn = this.detailsView.querySelector(`#close-details-${this.containerId}`);
        closeBtn.addEventListener('click', () => {
            this.state.activeRiskIndex = null;
            this.renderEmptyDetails();
            this.renderRisks();
        });
        
        // Bind strategy buttons
        ['mitigate', 'transfer', 'avoid', 'accept'].forEach(strategy => {
            const btn = this.detailsView.querySelector(`#btn-strategy-${strategy}`);
            if (btn) {
                btn.addEventListener('click', () => this.applyStrategy(risk.id, strategy));
            }
        });
    }

    createStrategyButton(risk, strategyId, title, desc, icon, activeColors) {
        const isActive = risk.response === strategyId;
        const baseClasses = 'p-3 rounded-lg border transition-all flex gap-3 text-sm relative overflow-hidden group cursor-pointer';
        const colorClass = isActive ? activeColors + ' ring-1 ring-white/20 shadow-lg' : 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-400';
        const checkIcon = isActive ? `<div class="absolute left-3 top-3 text-white"><i class="fa-solid fa-circle-check"></i></div>` : '';

        return `
            <div id="btn-strategy-${strategyId}" class="${baseClasses} ${colorClass}">
                <div class="mt-0.5 text-lg w-6 text-center"><i class="fa-solid ${icon}"></i></div>
                <div class="flex-1 pr-1 text-right">
                    <strong class="block mb-0.5 ${isActive ? 'text-white' : 'text-slate-200'}">${title}</strong>
                    <span class="text-[11px] opacity-80 leading-tight block">${desc}</span>
                </div>
                ${checkIcon}
            </div>
        `;
    }

    applyStrategy(riskId, strategy) {
        const risk = this.state.risks.find(r => r.id === riskId);
        if (!risk) return;

        risk.response = strategy;
        
        // Reset to base first
        risk.mitigatedLikelihood = risk.baseLikelihood;
        risk.mitigatedImpact = risk.baseImpact;

        // Apply mathematical effects based on strategy
        switch (strategy) {
            case 'mitigate':
                // Mitigate usually lowers likelihood or impact by ~50%
                risk.mitigatedLikelihood = Math.max(1, Math.ceil(risk.baseLikelihood * 0.5));
                if (risk.category !== 'Environmental') {
                    risk.mitigatedImpact = Math.max(1, Math.ceil(risk.baseImpact * 0.7));
                }
                this.logMessage(`הופעלה בקרת צמצום (Mitigation) על <span class="text-white">${risk.name}</span>. סבירות ועוצמה ירדו.`, 'success');
                break;
            case 'transfer':
                // Transfer lowers impact drastically (financial), likelihood remains same
                risk.mitigatedImpact = Math.max(1, Math.ceil(risk.baseImpact * 0.3));
                this.logMessage(`הסיכון הועבר (Transfer) לחברת ביטוח. ההשפעה הכלכלית פחתה דרסטית.`, 'success');
                break;
            case 'avoid':
                // Avoid sets likelihood and impact to 0
                risk.mitigatedLikelihood = 0;
                risk.mitigatedImpact = 0;
                this.logMessage(`הפעילות העסקית בוטלה (Avoidance). הסיכון ירד לאפס.`, 'warning');
                break;
            case 'accept':
                // Accept leaves it as is
                this.logMessage(`הנהלת הארגון בחרה לקבל (Accept) את הסיכון ללא שינוי עקב עלויות בקרות גבוהות.`, 'info');
                break;
        }

        // Update all views
        this.updateTotalRisk();
        this.renderRisks();
        this.renderRiskDetails(risk);
    }

    updateTotalRisk() {
        const oldScore = this.state.totalRiskScore;
        this.state.totalRiskScore = this.state.risks.reduce((acc, risk) => acc + (risk.mitigatedLikelihood * risk.mitigatedImpact), 0);
        
        this.animateValue(this.scoreDisplay, oldScore, this.state.totalRiskScore, 600);
        this.updateTotalRiskUI(this.state.totalRiskScore);
    }

    updateTotalRiskUI(score) {
        if (score > this.state.originalTotalRisk * 0.7) {
            this.scoreDisplay.className = 'text-3xl font-black text-rose-500 transition-colors duration-500';
        } else if (score > this.state.originalTotalRisk * 0.3) {
            this.scoreDisplay.className = 'text-3xl font-black text-amber-400 transition-colors duration-500';
        } else {
            this.scoreDisplay.className = 'text-3xl font-black text-emerald-400 transition-colors duration-500';
        }
    }

    animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = end;
            }
        };
        window.requestAnimationFrame(step);
    }

    logMessage(msg, type = 'info') {
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
        let color = 'text-slate-400';
        if (type === 'success') color = 'text-emerald-400';
        if (type === 'warning') color = 'text-amber-400';
        if (type === 'error') color = 'text-rose-400';
        if (type === 'system') color = 'text-blue-400';

        const p = document.createElement('div');
        p.className = `mb-1 ${color} border-b border-slate-800/50 pb-1 leading-relaxed`;
        p.innerHTML = `<span class="text-slate-600 mr-2">[${time}]</span> ${msg}`;
        
        this.logContainer.appendChild(p);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    async startAutoRun() {
        if (this.state.isPlaying) return;
        this.state.isPlaying = true;
        this.resetSimulation();
        this.state.isPlaying = true; // set again because reset clears it
        
        this.btnAutoRun.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> מריץ...`;
        this.btnAutoRun.classList.replace('bg-indigo-600', 'bg-indigo-800');
        this.btnAutoRun.classList.add('cursor-not-allowed');
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));

        try {
            this.logMessage('מתחיל תהליך תגובה לסיכונים אוטומטי (Auto-Run)...', 'system');
            await sleep(1500);

            // 1. Ransomware - Mitigate
            if(!this.state.isPlaying) return;
            this.selectRisk('risk1');
            this.logMessage('מנתח סיכון: תקיפת כופרה. רמת חומרה קריטית.', 'info');
            await sleep(1500);
            if(!this.state.isPlaying) return;
            this.applyStrategy('risk1', 'mitigate');
            await sleep(2500);

            // 2. Server Fire - Transfer
            if(!this.state.isPlaying) return;
            this.selectRisk('risk4');
            this.logMessage('מנתח סיכון: שריפה בחוות שרתים. סבירות נמוכה, נזק אדיר.', 'info');
            await sleep(1500);
            if(!this.state.isPlaying) return;
            this.applyStrategy('risk4', 'transfer');
            await sleep(2500);

            // 3. Weak Password - Avoid/Mitigate
            if(!this.state.isPlaying) return;
            this.selectRisk('risk3');
            this.logMessage('מנתח סיכון: פריצה עקב סיסמה חלשה. סיכון אנושי גבוה.', 'info');
            await sleep(1500);
            if(!this.state.isPlaying) return;
            this.applyStrategy('risk3', 'mitigate');
            await sleep(2500);

            // 4. Laptop Theft - Accept
            if(!this.state.isPlaying) return;
            this.selectRisk('risk2');
            this.logMessage('מנתח סיכון: גניבת לפטופ. בקרות הצפנה כבר קיימות בארגון.', 'info');
            await sleep(1500);
            if(!this.state.isPlaying) return;
            this.applyStrategy('risk2', 'accept');
            await sleep(2500);
            
            // 5. USB Leak - Avoid
            if(!this.state.isPlaying) return;
            this.selectRisk('risk5');
            this.logMessage('מנתח סיכון: דליפת מידע דרך USB. החלטה לנתק פורטים.', 'info');
            await sleep(1500);
            if(!this.state.isPlaying) return;
            this.applyStrategy('risk5', 'avoid');
            await sleep(2500);

            if(!this.state.isPlaying) return;
            this.state.activeRiskIndex = null;
            this.renderEmptyDetails();
            this.renderRisks();
            this.logMessage('סיום תהליך אוטומטי. רמת הסיכון הכוללת ירדה משמעותית למצב "סיכון שיורי מקובל" (Acceptable Residual Risk).', 'system');

        } catch (e) {
            console.error(e);
        } finally {
            this.state.isPlaying = false;
            this.btnAutoRun.innerHTML = `<i class="fa-solid fa-play"></i> הרצה אוטומטית`;
            this.btnAutoRun.classList.replace('bg-indigo-800', 'bg-indigo-600');
            this.btnAutoRun.classList.remove('cursor-not-allowed');
        }
    }

    resetSimulation() {
        this.state.isPlaying = false;
        this.state.activeRiskIndex = null;
        
        // Reset all risks
        this.state.risks.forEach(r => {
            r.response = null;
            r.mitigatedLikelihood = r.baseLikelihood;
            r.mitigatedImpact = r.baseImpact;
        });

        this.calculateInitialRisk();
        this.scoreDisplay.innerHTML = this.state.originalTotalRisk;
        this.updateTotalRiskUI(this.state.originalTotalRisk);
        
        this.logContainer.innerHTML = '';
        this.logMessage('מערכת אופסה למצב התחלתי.', 'system');
        
        this.renderRisks();
        this.renderEmptyDetails();
    }

    getCategoryIcon(cat) {
        const icons = {
            'Technical': '<i class="fa-solid fa-server text-blue-400"></i>',
            'Physical': '<i class="fa-solid fa-building text-amber-500"></i>',
            'Human': '<i class="fa-solid fa-users text-purple-400"></i>',
            'Environmental': '<i class="fa-solid fa-fire text-rose-500"></i>'
        };
        return icons[cat] || '';
    }

    getCategoryHebrew(cat) {
        const heb = {
            'Technical': 'טכני',
            'Physical': 'פיזי',
            'Human': 'גורם אנושי',
            'Environmental': 'סביבתי / טבע'
        };
        return heb[cat] || cat;
    }

    getResponseHebrew(res) {
        const heb = {
            'mitigate': 'הפחתה',
            'transfer': 'העברה',
            'avoid': 'הימנעות',
            'accept': 'קבלה'
        };
        return heb[res] || res;
    }
}

// Global initialization function (Safe Initialization Pattern)
window.initChap15Sim1 = function() {
    new RiskResponseSim('sim-container-15-1');
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim1);
} else {
    window.initChap15Sim1();
}
