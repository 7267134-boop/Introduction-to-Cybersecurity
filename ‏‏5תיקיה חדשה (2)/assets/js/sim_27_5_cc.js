// sim_27_5_cc.js
// Interactive Simulation: Common Criteria EAL Evaluator

window.initCcSim = function() {
    var container = document.getElementById('sim_container_27_5');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden">
            
            <!-- Left: Configurator -->
            <div class="w-1/3 bg-slate-800 border-r border-slate-700 flex flex-col p-5 shadow-lg z-10 relative overflow-y-auto">
                <h3 class="text-white font-bold mb-4 border-b border-slate-700 pb-2 text-lg"><i class="fas fa-clipboard-check text-rose-400 mr-2"></i> Project Configuration</h3>
                
                <div class="space-y-5">
                    <div>
                        <label class="block text-xs font-bold text-slate-400 mb-1">Target EAL Level:</label>
                        <select id="sim5-eal" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-rose-500 font-bold">
                            <option value="1">EAL 1 (Functionally Tested)</option>
                            <option value="4" selected>EAL 4 (Methodically Designed) - Commercial Standard</option>
                            <option value="6">EAL 6 (Semi-formally Verified) - Military Grade</option>
                            <option value="7">EAL 7 (Formally Verified) - Highest Assurance</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-400 mb-1">Project Complexity / Size:</label>
                        <select id="sim5-size" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-rose-500">
                            <option value="small">Small (e.g., Smartcard OS)</option>
                            <option value="medium" selected>Medium (e.g., Network Router)</option>
                            <option value="large">Large (e.g., Full OS like Windows)</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-400 mb-1">Allocated Budget:</label>
                        <select id="sim5-budget" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-rose-500">
                            <option value="low">$50,000 (Low)</option>
                            <option value="med" selected>$500,000 (Medium)</option>
                            <option value="high">$5,000,000+ (High)</option>
                        </select>
                    </div>

                    <div class="pt-4 border-t border-slate-700 mt-6">
                        <button class="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded transition-colors shadow-md text-base" onclick="window.sim5Evaluate()">
                            <i class="fas fa-play-circle mr-2"></i> Start Evaluation
                        </button>
                    </div>
                </div>
            </div>

            <!-- Right: Results & Log -->
            <div class="w-2/3 bg-slate-950 flex flex-col relative z-10">
                <div class="flex-1 p-6 flex flex-col items-center justify-center relative">
                    <div id="sim5-status-icon" class="text-6xl text-slate-700 mb-4 transition-all duration-300">
                        <i class="fas fa-balance-scale"></i>
                    </div>
                    <h2 id="sim5-status-title" class="text-2xl font-bold text-slate-500 mb-2 text-center">Ready to Evaluate</h2>
                    <p id="sim5-status-desc" class="text-center text-slate-400 max-w-md">Configure your project parameters on the left and start the Common Criteria evaluation process.</p>
                </div>

                <div class="bg-black border-t border-slate-800 p-4 h-48 overflow-y-auto font-mono text-[11px] leading-relaxed" id="sim5-log">
                    <div class="text-slate-600">Evaluation lab online. Awaiting TOE (Target of Evaluation)...</div>
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    var elEal = document.getElementById('sim5-eal');
    var elSize = document.getElementById('sim5-size');
    var elBudget = document.getElementById('sim5-budget');
    var elLog = document.getElementById('sim5-log');
    
    var elStatusIcon = document.getElementById('sim5-status-icon');
    var elStatusTitle = document.getElementById('sim5-status-title');
    var elStatusDesc = document.getElementById('sim5-status-desc');

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `${colorClass || 'text-slate-300'} mb-1`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    window.sim5Evaluate = function() {
        var eal = parseInt(elEal.value);
        var size = elSize.value;
        var budget = elBudget.value;
        
        elLog.innerHTML = '';
        log(`>>> STARTING COMMON CRITERIA EVALUATION FOR EAL${eal}`, 'text-white font-bold mb-2 bg-slate-800 inline-block px-2 py-1 rounded');
        
        elStatusIcon.className = "text-6xl text-blue-500 mb-4 animate-pulse";
        elStatusIcon.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        elStatusTitle.textContent = "Evaluating TOE...";
        elStatusTitle.className = "text-2xl font-bold text-blue-400 mb-2 text-center";
        elStatusDesc.textContent = "Reviewing Security Target (ST) against Protection Profile (PP)...";
        
        setTimeout(() => {
            log('[Phase 1] Security Target (ST) Review...');
            log(`--> Project Size: ${size.toUpperCase()}`);
            
            setTimeout(() => {
                log('[Phase 2] Budget constraints check...');
                
                setTimeout(() => {
                    var success = true;
                    var failReason = "";

                    // Evaluation Logic
                    if (eal >= 6 && budget !== 'high') {
                        success = false;
                        failReason = "EAL6/7 requires rigorous formal/semi-formal mathematical proofs of the entire design. Budget is vastly insufficient.";
                    }
                    else if (eal === 7 && size === 'large') {
                        success = false;
                        failReason = "EAL7 requires formal mathematical proof of the code. It is practically IMPOSSIBLE to formally prove a 'Large' system like a full OS.";
                    }
                    else if (eal === 4 && budget === 'low') {
                        success = false;
                        failReason = "EAL4 requires methodical testing, source code review, and vulnerability analysis. $50k is not enough to hire certified auditors.";
                    }
                    
                    if (success) {
                        elStatusIcon.className = "text-6xl text-emerald-500 mb-4";
                        elStatusIcon.innerHTML = '<i class="fas fa-award"></i>';
                        elStatusTitle.textContent = `EAL${eal} CERTIFICATION GRANTED`;
                        elStatusTitle.className = "text-2xl font-bold text-emerald-400 mb-2 text-center";
                        elStatusDesc.innerHTML = "The product has successfully passed the Common Criteria evaluation. It can now be sold to government and military clients.";
                        
                        log(`[Conclusion] Evaluation successful. TOE meets all requirements for EAL${eal}.`, 'text-emerald-400 font-bold mt-2');
                    } else {
                        elStatusIcon.className = "text-6xl text-rose-500 mb-4";
                        elStatusIcon.innerHTML = '<i class="fas fa-times-circle"></i>';
                        elStatusTitle.textContent = "CERTIFICATION FAILED";
                        elStatusTitle.className = "text-2xl font-bold text-rose-500 mb-2 text-center";
                        elStatusDesc.innerHTML = failReason;
                        
                        log(`[Conclusion] Evaluation FAILED.`, 'text-rose-500 font-bold mt-2');
                        log(`--> ${failReason}`, 'text-rose-400');
                    }
                }, 1000);
            }, 1000);
        }, 1000);
    };
};
