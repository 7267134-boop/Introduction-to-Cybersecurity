/**
 * sim_14_4_detailed_risk_analysis.js
 * Simulation 14.4: Risk Matrix & Residual Risk
 * Academic level interactive simulation for Information Security Management.
 */

class Sim14_4_Risk_Matrix {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found`);
            return;
        }

        this.state = {
            likelihood: 3, // 1 to 5
            impact: 3, // 1 to 5
            isMitigated: false,
            isRunning: false,
            threatName: "תוכנת כופר (Ransomware)"
        };

        this.initDOM();
        this.bindEvents();
        this.updateMatrixVisuals();
    }

    initDOM() {
        // Build 5x5 Grid Cells
        let gridHTML = '';
        // Note: Y axis is Impact, from 5 (top) down to 1 (bottom)
        for (let y = 5; y >= 1; y--) {
            for (let x = 1; x <= 5; x++) {
                const score = x * y;
                let colorClass = 'bg-emerald-500/20 border-emerald-500/30';
                let textColor = 'text-emerald-400';
                
                if (score >= 15) {
                    colorClass = 'bg-rose-500/30 border-rose-500/50';
                    textColor = 'text-rose-400';
                } else if (score >= 8) {
                    colorClass = 'bg-orange-500/30 border-orange-500/50';
                    textColor = 'text-orange-400';
                } else if (score >= 5) {
                    colorClass = 'bg-yellow-500/20 border-yellow-500/40';
                    textColor = 'text-yellow-400';
                }

                gridHTML += `
                    <div class="relative w-full h-12 md:h-16 border rounded-md ${colorClass} flex flex-col items-center justify-center transition-all duration-300" id="cell-${x}-${y}">
                        <span class="text-xs font-bold opacity-50 ${textColor}">${score}</span>
                    </div>
                `;
            }
        }

        this.container.innerHTML = `
            <div class="sim-wrapper bg-slate-950 rounded-2xl shadow-2xl flex flex-col relative border border-slate-800" dir="rtl" style="font-family: 'Heebo', sans-serif;">
                
                <div class="p-6 border-b border-slate-800 bg-slate-900/50 rounded-t-2xl flex items-center justify-between">
                    <div>
                        <h3 class="text-2xl font-black text-white"><i class="fa-solid fa-border-all text-rose-500 mr-2"></i> מטריצת סיכונים (Risk Matrix)</h3>
                        <p class="text-slate-400 text-sm mt-1">חישוב רמת הסיכון ומעבר לסיכון שאריתי (Residual Risk)</p>
                    </div>
                    <div class="text-left bg-slate-800 p-3 rounded-lg border border-slate-700">
                        <div class="text-xs text-slate-400 mb-1">נוסחת חישוב:</div>
                        <div class="font-mono text-white text-lg"><span class="text-blue-400">R</span> = <span class="text-amber-400">L</span> × <span class="text-rose-400">I</span></div>
                    </div>
                </div>

                <div class="flex flex-col lg:flex-row p-6 gap-8">
                    <!-- Left: Controls -->
                    <div class="w-full lg:w-1/3 space-y-6">
                        
                        <div class="bg-slate-900 p-5 rounded-xl border border-slate-700">
                            <h4 class="text-white font-bold mb-4 border-b border-slate-700 pb-2">הגדרת איום מקורי:</h4>
                            
                            <!-- Threat Selection -->
                            <div class="mb-5">
                                <label class="block text-xs text-slate-400 mb-1">סוג האיום</label>
                                <select id="threat-select" class="w-full bg-slate-800 border border-slate-600 text-white rounded p-2 text-sm outline-none focus:border-blue-500">
                                    <option value="ransomware">תוכנת כופר במסד נתונים</option>
                                    <option value="fire">שריפה בחוות השרתים</option>
                                    <option value="insider">גניבת מידע ע"י עובד</option>
                                </select>
                            </div>

                            <!-- Likelihood Slider -->
                            <div class="mb-5">
                                <div class="flex justify-between mb-1">
                                    <label class="block text-xs font-bold text-amber-400">סבירות (Likelihood) - <span class="text-white" id="val-l">3</span></label>
                                </div>
                                <input type="range" id="slider-l" min="1" max="5" value="3" class="w-full accent-amber-500 cursor-pointer">
                                <div class="flex justify-between text-[10px] text-slate-500 mt-1">
                                    <span>נדיר (1)</span><span>ודאי (5)</span>
                                </div>
                            </div>
                            
                            <!-- Impact Slider -->
                            <div class="mb-5">
                                <div class="flex justify-between mb-1">
                                    <label class="block text-xs font-bold text-rose-400">השפעה (Impact) - <span class="text-white" id="val-i">3</span></label>
                                </div>
                                <input type="range" id="slider-i" min="1" max="5" value="3" class="w-full accent-rose-500 cursor-pointer">
                                <div class="flex justify-between text-[10px] text-slate-500 mt-1">
                                    <span>זניח (1)</span><span>קריטי (5)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Mitigation Action -->
                        <div class="bg-indigo-900/20 border border-indigo-500/30 p-5 rounded-xl text-center">
                            <h4 class="text-indigo-300 font-bold mb-2">טיפול בסיכון (Mitigation)</h4>
                            <p class="text-xs text-slate-300 mb-4" id="mitigation-desc">יישום בקרת אבטחה לטובת הקטנת הסיכון.</p>
                            <button id="btn-mitigate" class="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg">
                                <i class="fa-solid fa-shield-halved"></i> הפעל בקרת אבטחה
                            </button>
                        </div>
                        
                        <button id="btn-auto-run" class="w-full py-2 border border-slate-600 hover:bg-slate-800 text-slate-300 text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
                            <i class="fa-solid fa-play"></i> הרצת תרחיש אוטומטי
                        </button>
                    </div>
                    
                    <!-- Right: Matrix -->
                    <div class="w-full lg:w-2/3 flex flex-col">
                        <div class="relative w-full max-w-2xl mx-auto">
                            <!-- Y Axis Label -->
                            <div class="absolute -right-8 top-0 bottom-0 flex items-center justify-center">
                                <div class="transform -rotate-90 text-sm font-bold text-slate-400 whitespace-nowrap tracking-widest uppercase">השפעה (Impact)</div>
                            </div>
                            
                            <!-- X Axis Label -->
                            <div class="absolute -bottom-8 left-0 right-0 flex items-center justify-center">
                                <div class="text-sm font-bold text-slate-400 tracking-widest uppercase">סבירות (Likelihood)</div>
                            </div>
                            
                            <!-- Grid -->
                            <div class="grid grid-cols-5 gap-2 relative bg-slate-900 p-2 rounded-xl border border-slate-700" id="matrix-grid">
                                ${gridHTML}
                                
                                <!-- The Threat Marker -->
                                <div id="threat-marker" class="absolute w-10 h-10 -ml-5 -mt-5 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.8)] border-4 border-slate-900 flex items-center justify-center z-20 transition-all duration-700 ease-in-out pointer-events-none" style="top: 0px; left: 0px;">
                                    <i class="fa-solid fa-bomb text-slate-900 text-sm"></i>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Score Display -->
                        <div class="mt-12 bg-slate-800 rounded-xl p-4 border border-slate-700 flex justify-center items-center gap-6">
                            <div class="text-right">
                                <div class="text-sm text-slate-400">רמת סיכון נוכחית:</div>
                                <div class="text-2xl font-black" id="score-text">Medium (9)</div>
                            </div>
                            <div class="w-16 h-16 rounded-full border-4 flex items-center justify-center text-xl font-bold transition-all duration-500" id="score-circle">
                                9
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const sliderL = this.container.querySelector('#slider-l');
        const sliderI = this.container.querySelector('#slider-i');
        const selectT = this.container.querySelector('#threat-select');
        
        sliderL.addEventListener('input', (e) => {
            if(this.state.isRunning) return;
            this.state.likelihood = parseInt(e.target.value);
            this.container.querySelector('#val-l').innerText = this.state.likelihood;
            this.resetMitigationState();
            this.updateMatrixVisuals();
        });
        
        sliderI.addEventListener('input', (e) => {
            if(this.state.isRunning) return;
            this.state.impact = parseInt(e.target.value);
            this.container.querySelector('#val-i').innerText = this.state.impact;
            this.resetMitigationState();
            this.updateMatrixVisuals();
        });
        
        selectT.addEventListener('change', (e) => {
            if(this.state.isRunning) return;
            this.state.threatName = e.target.options[e.target.selectedIndex].text;
            
            // Set defaults based on threat
            if (e.target.value === 'ransomware') {
                sliderL.value = 4; sliderI.value = 5;
            } else if (e.target.value === 'fire') {
                sliderL.value = 2; sliderI.value = 5;
            } else if (e.target.value === 'insider') {
                sliderL.value = 3; sliderI.value = 4;
            }
            
            this.state.likelihood = parseInt(sliderL.value);
            this.state.impact = parseInt(sliderI.value);
            
            this.container.querySelector('#val-l').innerText = this.state.likelihood;
            this.container.querySelector('#val-i').innerText = this.state.impact;
            
            this.resetMitigationState();
            this.updateMatrixVisuals();
        });
        
        this.container.querySelector('#btn-mitigate').addEventListener('click', () => {
            if(this.state.isRunning || this.state.isMitigated) return;
            this.applyMitigation();
        });
        
        this.container.querySelector('#btn-auto-run').addEventListener('click', () => {
            if(this.state.isRunning) return;
            this.runAutoScenario();
        });
    }

    resetMitigationState() {
        this.state.isMitigated = false;
        const btn = this.container.querySelector('#btn-mitigate');
        btn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> הפעל בקרת אבטחה';
        btn.classList.replace('bg-emerald-600', 'bg-indigo-600');
        btn.classList.replace('hover:bg-emerald-500', 'hover:bg-indigo-500');
        btn.disabled = false;
        
        const desc = this.container.querySelector('#mitigation-desc');
        desc.innerText = 'יישום בקרת אבטחה לטובת הקטנת הסיכון.';
    }

    updateMatrixVisuals() {
        const x = this.state.likelihood;
        const y = this.state.impact;
        const score = x * y;
        
        // Find center of the target cell
        // Grid is 5x5. L is 1-5 (Left to Right). I is 5-1 (Top to Bottom).
        // To find position:
        // Column (left): (x - 1) * cellWidth
        // Row (top): (5 - y) * cellHeight
        // Note: LTR context inside grid because matrix-grid doesn't have dir="ltr" explicitly, wait it is inside a dir="rtl" div!
        // We must calculate based on RTL. In RTL, column 1 is on the RIGHT.
        // Wait, normally matrix likelihood is left-to-right. Let's force matrix to LTR.
        const grid = this.container.querySelector('#matrix-grid');
        grid.setAttribute('dir', 'ltr'); // Force LTR for standard graph coordinates
        
        // Reset all cells styling (remove active ring)
        for (let r = 1; r <= 5; r++) {
            for (let c = 1; c <= 5; c++) {
                const cell = this.container.querySelector(`#cell-${c}-${r}`);
                if (cell) {
                    cell.classList.remove('ring-4', 'ring-white', 'z-10', 'scale-105', 'shadow-xl');
                    cell.style.opacity = '0.5';
                }
            }
        }
        
        // Highlight active cell
        const activeCell = this.container.querySelector(`#cell-${x}-${y}`);
        if (activeCell) {
            activeCell.classList.add('ring-4', 'ring-white', 'z-10', 'scale-105', 'shadow-xl');
            activeCell.style.opacity = '1';
            
            // Move marker
            const marker = this.container.querySelector('#threat-marker');
            const gridRect = grid.getBoundingClientRect();
            const cellRect = activeCell.getBoundingClientRect();
            
            // Relative position
            const relTop = cellRect.top - gridRect.top + (cellRect.height / 2);
            const relLeft = cellRect.left - gridRect.left + (cellRect.width / 2);
            
            marker.style.top = `${relTop}px`;
            marker.style.left = `${relLeft}px`;
            
            // Change marker icon based on state
            marker.innerHTML = this.state.isMitigated 
                ? '<i class="fa-solid fa-shield-check text-emerald-500 text-lg"></i>' 
                : '<i class="fa-solid fa-bomb text-rose-500 text-lg"></i>';
        }
        
        // Update Score UI
        const scoreText = this.container.querySelector('#score-text');
        const scoreCircle = this.container.querySelector('#score-circle');
        
        scoreCircle.innerText = score;
        
        if (score >= 15) {
            scoreText.innerHTML = `High <span class="text-rose-500">(${score})</span>`;
            scoreCircle.className = "w-16 h-16 rounded-full border-4 flex items-center justify-center text-xl font-bold transition-all duration-500 border-rose-500 text-rose-500 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.5)]";
        } else if (score >= 8) {
            scoreText.innerHTML = `Medium <span class="text-orange-500">(${score})</span>`;
            scoreCircle.className = "w-16 h-16 rounded-full border-4 flex items-center justify-center text-xl font-bold transition-all duration-500 border-orange-500 text-orange-500 bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.5)]";
        } else if (score >= 5) {
            scoreText.innerHTML = `Low-Med <span class="text-yellow-500">(${score})</span>`;
            scoreCircle.className = "w-16 h-16 rounded-full border-4 flex items-center justify-center text-xl font-bold transition-all duration-500 border-yellow-500 text-yellow-500 bg-yellow-500/10 shadow-[0_0_15px_rgba(234,179,8,0.5)]";
        } else {
            scoreText.innerHTML = `Low <span class="text-emerald-500">(${score})</span>`;
            scoreCircle.className = "w-16 h-16 rounded-full border-4 flex items-center justify-center text-xl font-bold transition-all duration-500 border-emerald-500 text-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.5)]";
        }
        
        if (this.state.isMitigated) {
            scoreText.innerHTML += '<div class="text-xs text-emerald-400 mt-1">סיכון שאריתי (Residual Risk) מקובל</div>';
        }
    }

    async applyMitigation() {
        this.state.isMitigated = true;
        this.state.isRunning = true;
        
        const btn = this.container.querySelector('#btn-mitigate');
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> מיישם בקרות...';
        
        // Wait
        await new Promise(r => setTimeout(r, 1000));
        
        // Reduce likelihood and/or impact based on threat
        const threatType = this.container.querySelector('#threat-select').value;
        const desc = this.container.querySelector('#mitigation-desc');
        
        if (threatType === 'ransomware') {
            // Ransomware: Backups reduce impact drastically. EDR reduces likelihood.
            this.state.likelihood = Math.max(1, this.state.likelihood - 2);
            this.state.impact = Math.max(1, this.state.impact - 3);
            desc.innerHTML = '<span class="text-emerald-400">יושמה מערכת גיבויים שעתית ו-EDR מתקדם.</span>';
        } else if (threatType === 'fire') {
            // Fire: Sprinklers reduce impact.
            this.state.impact = Math.max(1, this.state.impact - 3);
            desc.innerHTML = '<span class="text-emerald-400">הותקנה מערכת כיבוי אש בגז - הנזק הפוטנציאלי צומצם משמעותית.</span>';
        } else {
            // Insider
            this.state.likelihood = Math.max(1, this.state.likelihood - 2);
            desc.innerHTML = '<span class="text-emerald-400">הוגדרו הרשאות מינימליות - הסבירות למקרה פחתה.</span>';
        }
        
        // Update Sliders UI
        this.container.querySelector('#slider-l').value = this.state.likelihood;
        this.container.querySelector('#slider-i').value = this.state.impact;
        this.container.querySelector('#val-l').innerText = this.state.likelihood;
        this.container.querySelector('#val-i').innerText = this.state.impact;
        
        this.updateMatrixVisuals();
        
        btn.innerHTML = '<i class="fa-solid fa-check"></i> בקרות מיושמות';
        btn.classList.replace('bg-indigo-600', 'bg-emerald-600');
        btn.classList.replace('hover:bg-indigo-500', 'hover:bg-emerald-500');
        btn.disabled = true;
        
        this.state.isRunning = false;
    }
    
    async runAutoScenario() {
        if(this.state.isRunning) return;
        this.state.isRunning = true;
        
        const autoBtn = this.container.querySelector('#btn-auto-run');
        autoBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> מריץ אוטומטית...';
        
        // Select Ransomware
        const selectT = this.container.querySelector('#threat-select');
        selectT.value = 'ransomware';
        const event = new Event('change');
        selectT.dispatchEvent(event); // will reset mitigation and update visuals, but wait, it ignores if isRunning is true!
        
        // Workaround since we blocked events while isRunning
        this.state.isRunning = false; // temp
        selectT.dispatchEvent(event);
        this.state.isRunning = true; // lock again
        
        // Move sliders to max naturally
        await new Promise(r => setTimeout(r, 1000));
        
        // Mitigate
        await this.applyMitigation(); // this handles the state lock automatically
        
        autoBtn.innerHTML = '<i class="fa-solid fa-play"></i> הרצת תרחיש אוטומטי';
        this.state.isRunning = false;
    }

    destroy() {
        window.removeEventListener('resize', this.resizeHandler);
    }
}

window.initChap14Sim4 = function() {
    if (window.sim14_4_instance) {
        window.sim14_4_instance.destroy();
    }
    window.sim14_4_instance = new Sim14_4_Risk_Matrix('sim-container-14-4');
    
    // Quick fix for matrix positioning: It needs to wait for CSS layout to settle
    setTimeout(() => {
        if(window.sim14_4_instance) {
            window.sim14_4_instance.updateMatrixVisuals();
        }
    }, 500);
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap14Sim4);
} else {
    window.initChap14Sim4();
}
