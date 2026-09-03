/**
 * sim_14_3_risk_approaches.js
 * Simulation 14.3: Risk Assessment Approaches
 * Academic level interactive simulation for Information Security Management.
 */

class Sim14_3_Risk_Approaches {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found`);
            return;
        }

        // Configuration
        this.totalBudget = 100000;
        this.assets = [
            { id: 'core_db', name: 'מאגר הלקוחות המרכזי', icon: 'fa-database', riskLevel: 'high', optimalBudget: 60000, currentBudget: 0, coverage: 0 },
            { id: 'hr_sys', name: 'מערכת שכר (HR)', icon: 'fa-users-cog', riskLevel: 'medium', optimalBudget: 30000, currentBudget: 0, coverage: 0 },
            { id: 'guest_wifi', name: 'אינטרנט אלחוטי לאורחים', icon: 'fa-wifi', riskLevel: 'low', optimalBudget: 5000, currentBudget: 0, coverage: 0 }
        ];

        this.approaches = {
            'baseline': {
                name: 'גישת קו בסיס (Baseline)',
                desc: 'חלוקה שווה וגורפת של התקציב לכלל המערכות לפי סטנדרט אחיד.',
                costOfAssessment: 0,
                calculate: (budget) => {
                    const split = budget / 3;
                    return [split, split, split];
                }
            },
            'informal': {
                name: 'גישה לא פורמלית (Informal)',
                desc: 'הקצאה לפי תחושות בטן של מומחים. מדויק חלקית אך לא עקבי.',
                costOfAssessment: 5000, // Small cost for expert time
                calculate: (budget) => {
                    // Random guess that slightly favors high risk but misses the mark
                    const remaining = budget - 5000;
                    if (remaining <= 0) return [0,0,0];
                    return [remaining * 0.45, remaining * 0.35, remaining * 0.20]; 
                }
            },
            'formal': {
                name: 'גישה פורמלית (Formal)',
                desc: 'ניתוח עומק מקיף. מדויק מאוד אך עלות ההערכה עצמה גבוהה מדי.',
                costOfAssessment: 40000, // Huge cost for consultants and time
                calculate: (budget) => {
                    const remaining = budget - 40000;
                    if (remaining <= 0) return [0,0,0];
                    // Perfect distribution proportionally
                    return [remaining * (60/95), remaining * (30/95), remaining * (5/95)];
                }
            },
            'combined': {
                name: 'גישה משולבת (Combined)',
                desc: 'ניתוח מהיר לקביעת קו בסיס, וניתוח מעמיק רק למערכת הקריטית.',
                costOfAssessment: 15000, // Medium cost
                calculate: (budget) => {
                    const remaining = budget - 15000;
                    if (remaining <= 0) return [0,0,0];
                    // Good distribution prioritizing high risk accurately without wasting too much on analysis
                    return [remaining * 0.70, remaining * 0.25, remaining * 0.05];
                }
            }
        };

        this.state = {
            currentApproach: null,
            isRunning: false
        };

        this.initDOM();
        this.bindEvents();
    }

    initDOM() {
        let assetsHTML = '';
        this.assets.forEach(asset => {
            const riskColor = asset.riskLevel === 'high' ? 'rose' : (asset.riskLevel === 'medium' ? 'amber' : 'emerald');
            
            assetsHTML += `
                <div class="bg-slate-800 p-4 rounded-xl border-2 border-slate-700 relative overflow-hidden group">
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-${riskColor}-900/50 flex items-center justify-center text-${riskColor}-400">
                                <i class="fa-solid ${asset.icon} text-lg"></i>
                            </div>
                            <div>
                                <h4 class="text-slate-200 font-bold text-sm">${asset.name}</h4>
                                <span class="text-xs text-${riskColor}-400 font-bold bg-${riskColor}-900/30 px-2 py-0.5 rounded">סיכון: ${asset.riskLevel.toUpperCase()}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="space-y-3 mt-4 relative z-10">
                        <div>
                            <div class="flex justify-between text-xs mb-1">
                                <span class="text-slate-400">תקציב הגנה הוקצה:</span>
                                <span class="font-bold text-blue-400" id="budget-val-${asset.id}">$0</span>
                            </div>
                            <div class="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div class="h-full bg-blue-500 w-0 transition-all duration-1000" id="budget-bar-${asset.id}"></div>
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between text-xs mb-1">
                                <span class="text-slate-400">רמת כיסוי / הגנה:</span>
                                <span class="font-bold text-emerald-400" id="coverage-val-${asset.id}">0%</span>
                            </div>
                            <div class="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div class="h-full bg-emerald-500 w-0 transition-all duration-1000" id="coverage-bar-${asset.id}"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        this.container.innerHTML = `
            <div class="sim-wrapper bg-slate-950 rounded-2xl shadow-2xl flex flex-col border border-slate-800" dir="rtl" style="font-family: 'Heebo', sans-serif;">
                
                <!-- Header & Global Stats -->
                <div class="p-6 border-b border-slate-800 flex flex-col lg:flex-row justify-between items-center gap-6 bg-slate-900/50 rounded-t-2xl">
                    <div>
                        <h3 class="text-2xl font-black text-white"><i class="fa-solid fa-scale-balanced text-indigo-400 mr-2"></i> מודל הקצאת משאבים</h3>
                        <p class="text-slate-400 text-sm mt-1">כיצד נשקיע 100,000$ בצורה החכמה ביותר?</p>
                    </div>
                    
                    <div class="flex gap-6 bg-slate-900 p-4 rounded-xl border border-slate-700">
                        <div class="text-center">
                            <div class="text-xs text-slate-400 font-bold mb-1">תקציב כולל</div>
                            <div class="text-xl font-mono text-white">$100,000</div>
                        </div>
                        <div class="w-px bg-slate-700"></div>
                        <div class="text-center">
                            <div class="text-xs text-slate-400 font-bold mb-1">עלות תהליך ההערכה</div>
                            <div class="text-xl font-mono text-rose-400" id="assessment-cost">$0</div>
                        </div>
                        <div class="w-px bg-slate-700"></div>
                        <div class="text-center">
                            <div class="text-xs text-slate-400 font-bold mb-1">תקציב נותר להגנה</div>
                            <div class="text-xl font-mono text-emerald-400" id="remaining-budget">$100,000</div>
                        </div>
                    </div>
                </div>
                
                <div class="flex flex-col lg:flex-row flex-1">
                    <!-- Controls Sidebar -->
                    <div class="w-full lg:w-72 bg-slate-900 p-6 border-l border-slate-800 flex flex-col gap-4">
                        <h4 class="text-white font-bold text-sm mb-2 border-b border-slate-700 pb-2">בחר גישה להערכת סיכונים:</h4>
                        
                        <button class="approach-btn group relative overflow-hidden bg-slate-800 border border-slate-600 hover:border-blue-500 rounded-xl p-4 text-right transition-all" data-approach="baseline">
                            <div class="font-bold text-blue-400 mb-1">Baseline</div>
                            <div class="text-xs text-slate-400">קו בסיס (חלוקה שווה)</div>
                        </button>
                        
                        <button class="approach-btn group relative overflow-hidden bg-slate-800 border border-slate-600 hover:border-amber-500 rounded-xl p-4 text-right transition-all" data-approach="informal">
                            <div class="font-bold text-amber-400 mb-1">Informal</div>
                            <div class="text-xs text-slate-400">לא פורמלי (תחושת בטן)</div>
                        </button>
                        
                        <button class="approach-btn group relative overflow-hidden bg-slate-800 border border-slate-600 hover:border-purple-500 rounded-xl p-4 text-right transition-all" data-approach="formal">
                            <div class="font-bold text-purple-400 mb-1">Formal</div>
                            <div class="text-xs text-slate-400">פורמלי מלא (יקר)</div>
                        </button>
                        
                        <button class="approach-btn group relative overflow-hidden bg-slate-800 border border-slate-600 hover:border-emerald-500 rounded-xl p-4 text-right transition-all" data-approach="combined">
                            <div class="font-bold text-emerald-400 mb-1">Combined</div>
                            <div class="text-xs text-slate-400">משולב (עלות-תועלת מקסימלית)</div>
                        </button>
                        
                        <div class="mt-auto pt-4">
                            <button id="btn-auto-compare" class="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg">
                                <i class="fa-solid fa-play"></i> הרצה השוואתית
                            </button>
                        </div>
                    </div>
                    
                    <!-- Main Display -->
                    <div class="flex-1 p-6 flex flex-col">
                        
                        <!-- Dynamic Explanation Box -->
                        <div id="approach-explanation" class="bg-indigo-900/20 border border-indigo-500/30 rounded-xl p-4 mb-6 hidden animate-[fadeIn_0.5s_ease-out]">
                            <h4 class="font-bold text-indigo-300 mb-1" id="exp-title"></h4>
                            <p class="text-slate-300 text-sm leading-relaxed" id="exp-desc"></p>
                            <div class="mt-2 text-xs font-mono text-indigo-200" id="exp-calc"></div>
                        </div>
                        
                        <!-- Assets Grid -->
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                            ${assetsHTML}
                        </div>
                        
                        <!-- Conclusion / Overall Score -->
                        <div class="mt-8 bg-slate-900 rounded-xl border border-slate-700 p-6 flex items-center justify-between">
                            <div>
                                <h4 class="text-slate-300 font-bold mb-1">ציון הגנה כללי משוקלל:</h4>
                                <p class="text-slate-500 text-xs">מחושב לפי כיסוי המערכות ביחס לחשיבותן.</p>
                            </div>
                            <div class="relative w-24 h-24 flex items-center justify-center">
                                <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="40" fill="none" stroke="#1e293b" stroke-width="8"></circle>
                                    <circle id="total-score-circle" cx="50" cy="50" r="40" fill="none" stroke="#10b981" stroke-width="8" stroke-dasharray="251" stroke-dashoffset="251" class="transition-all duration-1000 ease-out"></circle>
                                </svg>
                                <span class="absolute text-xl font-bold text-white" id="total-score-text">0%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const btns = this.container.querySelectorAll('.approach-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (this.state.isRunning) return;
                
                // UI active state
                btns.forEach(b => {
                    b.classList.remove('ring-2', 'ring-indigo-500', 'bg-slate-700');
                });
                const target = e.currentTarget;
                target.classList.add('ring-2', 'ring-indigo-500', 'bg-slate-700');
                
                const approachId = target.getAttribute('data-approach');
                this.simulateApproach(approachId);
            });
        });
        
        this.container.querySelector('#btn-auto-compare').addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.runAutoCompare();
        });
    }

    async simulateApproach(approachId) {
        const approach = this.approaches[approachId];
        this.state.currentApproach = approachId;
        
        // Show Explanation
        const expBox = this.container.querySelector('#approach-explanation');
        expBox.classList.remove('hidden');
        this.container.querySelector('#exp-title').innerText = approach.name;
        this.container.querySelector('#exp-desc').innerText = approach.desc;
        
        const remaining = this.totalBudget - approach.costOfAssessment;
        this.container.querySelector('#exp-calc').innerText = `תקציב כולל: 100,000$ | עלות ההערכה: ${approach.costOfAssessment}$ | נותר להגנה בפועל: ${remaining}$`;
        
        // Update Header Stats
        this.animateNumber('assessment-cost', approach.costOfAssessment, '$', 500);
        this.animateNumber('remaining-budget', remaining, '$', 500);
        
        // Calculate allocations
        const allocations = approach.calculate(this.totalBudget);
        
        let totalWeightedCoverage = 0;
        let totalWeight = 0;

        for (let i = 0; i < this.assets.length; i++) {
            const asset = this.assets[i];
            const allocated = allocations[i];
            
            // Calculate coverage (cap at 100%)
            // If allocated > optimal, it's wasted money but coverage is 100%
            let coverageRatio = allocated / asset.optimalBudget;
            if (coverageRatio > 1) coverageRatio = 1;
            const coveragePerc = Math.floor(coverageRatio * 100);
            
            // Update Bars
            const budgetBar = this.container.querySelector(`#budget-bar-${asset.id}`);
            const budgetVal = this.container.querySelector(`#budget-val-${asset.id}`);
            const coverageBar = this.container.querySelector(`#coverage-bar-${asset.id}`);
            const coverageVal = this.container.querySelector(`#coverage-val-${asset.id}`);
            
            // Visual width for budget (relative to max possible allocated which is ~100k)
            budgetBar.style.width = `${(allocated / 100000) * 100}%`;
            this.animateNumber(budgetVal.id, allocated, '$', 800);
            
            coverageBar.style.width = `${coveragePerc}%`;
            this.animateNumber(coverageVal.id, coveragePerc, '', 800, '%');
            
            // Color logic for coverage
            if (coveragePerc < 50) coverageBar.className = 'h-full transition-all duration-1000 bg-rose-500';
            else if (coveragePerc < 80) coverageBar.className = 'h-full transition-all duration-1000 bg-amber-500';
            else coverageBar.className = 'h-full transition-all duration-1000 bg-emerald-500';

            // Calculate weighted total score
            // High risk = weight 3, Med = 2, Low = 1
            const weight = asset.riskLevel === 'high' ? 3 : (asset.riskLevel === 'medium' ? 2 : 1);
            totalWeightedCoverage += coveragePerc * weight;
            totalWeight += weight;
        }

        // Update Total Score Circle
        const finalScore = Math.floor(totalWeightedCoverage / totalWeight);
        const circle = this.container.querySelector('#total-score-circle');
        const text = this.container.querySelector('#total-score-text');
        
        const circumference = 251; // 2 * pi * 40
        const offset = circumference - (finalScore / 100) * circumference;
        circle.style.strokeDashoffset = offset;
        
        if (finalScore < 50) circle.style.stroke = '#ef4444';
        else if (finalScore < 80) circle.style.stroke = '#f59e0b';
        else circle.style.stroke = '#10b981';
        
        this.animateNumber('total-score-text', finalScore, '', 1000, '%');
    }

    animateNumber(elementId, targetValue, prefix = '', duration = 1000, suffix = '') {
        const el = document.getElementById(elementId);
        if (!el) return;
        
        const startValue = parseInt(el.innerText.replace(/[^0-9]/g, '')) || 0;
        const startTime = performance.now();
        
        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quad
            const easeProgress = progress * (2 - progress);
            const currentVal = Math.floor(startValue + (targetValue - startValue) * easeProgress);
            
            el.innerText = `${prefix}${currentVal.toLocaleString()}${suffix}`;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.innerText = `${prefix}${targetValue.toLocaleString()}${suffix}`;
            }
        };
        requestAnimationFrame(update);
    }

    async runAutoCompare() {
        this.state.isRunning = true;
        const btn = this.container.querySelector('#btn-auto-compare');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> מריץ השוואה...';
        
        const approachesList = ['baseline', 'informal', 'formal', 'combined'];
        
        for (const appId of approachesList) {
            // highlight button
            const btns = this.container.querySelectorAll('.approach-btn');
            btns.forEach(b => b.classList.remove('ring-2', 'ring-indigo-500', 'bg-slate-700'));
            const targetBtn = this.container.querySelector(`[data-approach="${appId}"]`);
            targetBtn.classList.add('ring-2', 'ring-indigo-500', 'bg-slate-700');
            
            await this.simulateApproach(appId);
            
            // Wait to let user read the results
            await new Promise(r => setTimeout(r, 4000));
        }
        
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-play"></i> הרצה השוואתית';
        this.state.isRunning = false;
    }
    
    destroy() {
        // cleanup
    }
}

window.initChap14Sim3 = function() {
    if (window.sim14_3_instance) {
        window.sim14_3_instance.destroy();
    }
    window.sim14_3_instance = new Sim14_3_Risk_Approaches('sim-container-14-3');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap14Sim3);
} else {
    window.initChap14Sim3();
}
