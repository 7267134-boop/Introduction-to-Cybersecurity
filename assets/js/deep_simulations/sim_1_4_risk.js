(function() {
    const container = document.getElementById('deep-sim-risk-container');
    if (!container) return;

    // --- State and Configuration ---
    const RISKS = [
        { id: 'r1', name: 'גניבת כרטיסי אשראי', desc: 'פריצה למסד הנתונים וגניבת 10,000 רשומות כרטיסי אשראי.', prob: 0.10, damage: 2000000, protection: 'הצפנת מסד נתונים מתקדמת', cost: 150000, icon: 'fa-credit-card' },
        { id: 'r2', name: 'מתקפת כופר (Ransomware)', desc: 'וירוס מצפין את שרתי החברה ומשבית את הפעילות לחלוטין.', prob: 0.15, damage: 1500000, protection: 'מערכת גיבויים קרה (Offline)', cost: 100000, icon: 'fa-user-lock' },
        { id: 'r3', name: 'שריפה בחוות השרתים', desc: 'שריפה פיזית שמכלה את חוות השרתים המרכזית של החברה.', prob: 0.02, damage: 5000000, protection: 'אתר התאוששות מאסון (DR)', cost: 800000, icon: 'fa-fire' },
        { id: 'r4', name: 'גניבת לפטופ מנכ"ל', desc: 'גניבת מחשב נייד המכיל תוכניות אסטרטגיות רגישות במיוחד.', prob: 0.05, damage: 1000000, protection: 'הצפנת דיסק מלאה (FDE)', cost: 2000, icon: 'fa-laptop' },
        { id: 'r5', name: 'נפילת ספק אינטרנט', desc: 'הספק המרכזי קורס והאתר יורד מהאוויר למשך יום שלם.', prob: 0.25, damage: 200000, protection: 'קו תעבורה חלופי כפול (Redundancy)', cost: 120000, icon: 'fa-network-wired' },
        { id: 'r6', name: 'הדלפת מידע ע"י עובד', desc: 'עובד ממורמר מעתיק את קוד המקור ומדליף אותו למתחרים.', prob: 0.08, damage: 1200000, protection: 'מערכת למניעת זליגת מידע (DLP)', cost: 400000, icon: 'fa-user-secret' }
    ];

    let state = {
        budget: 500000,
        score: 0,
        year: 1,
        purchasedProtections: [],
        completedYears: [], // logs of previous years
        phase: 'planning', // planning | execution | review
        currentRisks: [],
        logs: []
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        startYear();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-gradient-to-br from-slate-50 via-emerald-50/40 to-teal-50/20 rounded-2xl shadow-sm border-2 border-emerald-200 text-slate-800 font-sans p-3.5 md:p-4 overflow-hidden relative min-h-0 h-[480px] flex flex-col">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .card-hover:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5); border-color: rgba(255,255,255,0.3); }
                    .profit-text { color: #10b981; }
                    .loss-text { color: #f43f5e; }
                    .custom-scroll::-webkit-scrollbar { width: 6px; }
                    .custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
                    .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
                    .dice-roll { animation: roll 0.5s ease-in-out; }
                    @keyframes roll { 0% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.2); } 100% { transform: rotate(360deg) scale(1); } }
                </style>

                <!-- Header -->
                <div class="flex justify-between items-center mb-2.5 border-b border-slate-200 pb-2 shrink-0">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-balance-scale text-emerald-500"></i> מנהל סיכונים (CISO)
                    </h3>
                    <div class="flex gap-2 items-center">
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-teal-400 border border-teal-500/30 text-xs">
                            <i class="fas fa-calendar-alt mr-1"></i> שנה <span id="risk-year">1</span>
                        </div>
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-emerald-400 border border-emerald-500/30 text-xs">
                            <i class="fas fa-wallet mr-1"></i> תקציב: ₪<span id="risk-budget">500,000</span>
                        </div>
                        <div class="bg-slate-100 px-2.5 py-1 rounded-lg font-mono text-amber-400 border border-amber-500/30 text-xs">
                            <i class="fas fa-star mr-1"></i> ציון: <span id="risk-score">0</span>
                        </div>
                    </div>
                </div>

                <!-- Main Layout -->
                <div class="flex-1 flex flex-col min-h-0">
                    
                    <!-- Top Section: Instructions & Actions -->
                    <div class="glass-panel rounded-xl p-2.5 mb-2 flex justify-between items-center">
                        <div>
                            <h4 class="font-bold text-slate-900 mb-0.5 text-xs" id="risk-phase-title">שלב א': תכנון אסטרטגי</h4>
                            <p class="text-[10px] text-slate-500" id="risk-phase-desc">חשב את תוחלת הנזק לכל תרחיש (הסתברות × נזק פוטנציאלי). רכוש הגנה רק אם העלות שלה נמוכה מתוחלת הנזק!</p>
                        </div>
                        <button id="risk-btn-action" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg font-bold transition-all shadow-md flex items-center gap-1.5 text-xs">
                            הרץ שנת כספים <i class="fas fa-fast-forward"></i>
                        </button>
                    </div>

                    <!-- Risk Table (Planning Phase) -->
                    <div id="risk-planning-view" class="flex-1 bg-slate-100 rounded-xl border border-slate-700 overflow-hidden flex flex-col">
                        <div class="overflow-x-auto flex-1 custom-scroll">
                            <table class="w-full text-xs text-right">
                                <thead class="bg-slate-900 text-slate-600 sticky top-0 z-10 border-b border-slate-200">
                                    <tr>
                                        <th class="p-2 font-bold w-1/4">תרחיש וסיכון</th>
                                        <th class="p-2 font-bold text-center">הסתברות (%)</th>
                                        <th class="p-2 font-bold text-center">נזק פוטנציאלי</th>
                                        <th class="p-2 font-bold text-center bg-slate-100/50 border-r border-l border-slate-700">תוחלת הנזק (מחשבון)</th>
                                        <th class="p-2 font-bold w-1/4">פתרון ההגנה המוצע</th>
                                        <th class="p-2 font-bold text-center">עלות הפתרון</th>
                                        <th class="p-2 font-bold text-center">פעולה</th>
                                    </tr>
                                </thead>
                                <tbody id="risk-table-body" class="divide-y divide-slate-700/50">
                                    <!-- Injected by JS -->
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Execution View (Roll Dice) -->
                    <div id="risk-execution-view" class="flex-1 bg-slate-100 rounded-xl border border-slate-700 p-6 hidden flex-col items-center justify-center relative overflow-hidden">
                        <div class="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 via-slate-900 to-black pointer-events-none"></div>
                        <h2 class="text-3xl font-black text-white mb-8 z-10">מריץ סימולציית שנת כספים...</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl z-10" id="risk-execution-cards">
                            <!-- Cards -->
                        </div>
                    </div>

                    <!-- Review View (End of Year Summary) -->
                    <div id="risk-review-view" class="flex-1 bg-slate-100 rounded-xl border border-slate-700 p-6 hidden flex-col relative overflow-hidden">
                        <h2 class="text-2xl font-bold text-slate-900 mb-6 border-b border-slate-200 pb-4">סיכום שנת כספים <span id="risk-review-year">1</span></h2>
                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
                            <div class="glass-panel p-5 rounded-xl flex flex-col">
                                <h3 class="font-bold text-emerald-400 mb-4"><i class="fas fa-file-invoice-dollar mr-2"></i> דו"ח אירועים כלכלי</h3>
                                <div class="flex-1 overflow-y-auto custom-scroll space-y-3" id="risk-review-events"></div>
                            </div>
                            <div class="glass-panel p-5 rounded-xl flex flex-col justify-center items-center">
                                <h3 class="text-xl font-bold text-slate-600 mb-8">ביצועי CISO</h3>
                                <div class="text-6xl font-black mb-4" id="risk-review-score">0</div>
                                <p class="text-center text-slate-500 text-sm max-w-sm mb-8" id="risk-review-feedback"></p>
                                <div class="w-full bg-slate-900 p-4 rounded-lg border border-slate-700 text-center">
                                    <div class="text-sm text-slate-500 mb-1">תקציב לשנה הבאה (לאחר קיזוז נזקים):</div>
                                    <div class="text-2xl font-mono text-emerald-400 font-bold">₪<span id="risk-review-budget">0</span></div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            
            <!-- Tooltip -->
            <div id="risk-tooltip" class="absolute bg-slate-900 border border-slate-600 text-slate-700 p-3 rounded shadow-xl text-xs max-w-xs hidden z-50 pointer-events-none"></div>
        `;
    }

    function cacheDOM() {
        dom.year = document.getElementById('risk-year');
        dom.budget = document.getElementById('risk-budget');
        dom.score = document.getElementById('risk-score');
        dom.phaseTitle = document.getElementById('risk-phase-title');
        dom.phaseDesc = document.getElementById('risk-phase-desc');
        dom.btnAction = document.getElementById('risk-btn-action');
        
        dom.viewPlanning = document.getElementById('risk-planning-view');
        dom.viewExecution = document.getElementById('risk-execution-view');
        dom.viewReview = document.getElementById('risk-review-view');
        
        dom.tableBody = document.getElementById('risk-table-body');
        dom.executionCards = document.getElementById('risk-execution-cards');
        
        dom.reviewYear = document.getElementById('risk-review-year');
        dom.reviewEvents = document.getElementById('risk-review-events');
        dom.reviewScore = document.getElementById('risk-review-score');
        dom.reviewFeedback = document.getElementById('risk-review-feedback');
        dom.reviewBudget = document.getElementById('risk-review-budget');
    }

    function bindEvents() {
        dom.btnAction.addEventListener('click', handleMainAction);
    }

    function startYear() {
        state.phase = 'planning';
        state.purchasedProtections = [];
        state.budget = 500000 + (state.year * 100000); // increase base budget
        
        // Select 3 random risks for this year
        let shuffled = [...RISKS].sort(() => 0.5 - Math.random());
        state.currentRisks = shuffled.slice(0, 3);
        
        updateHeader();
        
        dom.phaseTitle.innerText = "שלב א': תכנון אסטרטגי";
        dom.phaseDesc.innerText = "חשב את תוחלת הנזק לכל תרחיש (הסתברות × נזק פוטנציאלי). רכוש הגנה רק אם העלות שלה נמוכה מתוחלת הנזק!";
        dom.btnAction.innerHTML = 'סיים תכנון והרץ שנת כספים <i class="fas fa-fast-forward"></i>';
        dom.btnAction.className = 'bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)] flex items-center gap-2';
        
        dom.viewPlanning.classList.remove('hidden');
        dom.viewExecution.classList.add('hidden');
        dom.viewReview.classList.add('hidden');
        
        renderPlanningTable();
    }

    function updateHeader() {
        dom.year.innerText = state.year;
        dom.budget.innerText = state.budget.toLocaleString();
        dom.score.innerText = state.score;
        dom.score.className = state.score >= 0 ? 'text-emerald-400' : 'text-rose-400';
    }

    function renderPlanningTable() {
        dom.tableBody.innerHTML = '';
        state.currentRisks.forEach(risk => {
            const isPurchased = state.purchasedProtections.includes(risk.id);
            const canAfford = state.budget >= risk.cost;
            const expectedLoss = risk.prob * risk.damage;
            
            const tr = document.createElement('tr');
            tr.className = `bg-slate-100 hover:bg-slate-700/50 transition-colors ${isPurchased ? 'bg-emerald-900/10' : ''}`;
            
            let actionHtml = '';
            if (isPurchased) {
                actionHtml = `<span class="px-2 py-0.5 bg-emerald-600/20 text-emerald-400 rounded border border-emerald-500/30 text-[10px] font-bold"><i class="fas fa-check"></i> נרכש</span>`;
            } else if (canAfford) {
                actionHtml = `<button class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold transition-colors" onclick="buyProtection('${risk.id}')">רכוש</button>`;
            } else {
                actionHtml = `<span class="text-[10px] text-rose-400">אין תקציב</span>`;
            }
            
            tr.innerHTML = `
                <td class="p-2">
                    <div class="flex items-center gap-2">
                        <div class="w-7 h-7 rounded bg-slate-900 flex items-center justify-center text-slate-500 border border-slate-700 shrink-0 text-xs">
                            <i class="fas ${risk.icon}"></i>
                        </div>
                        <div class="text-left direction-rtl">
                            <div class="font-bold text-slate-700 text-right text-xs">${risk.name}</div>
                            <div class="text-[9px] text-slate-500 max-w-[180px] text-right truncate">${risk.desc}</div>
                        </div>
                    </div>
                </td>
                <td class="p-2 text-center font-mono text-amber-400 font-bold">${(risk.prob * 100).toFixed(0)}%</td>
                <td class="p-2 text-center font-mono text-rose-400">₪${risk.damage.toLocaleString()}</td>
                
                <!-- Calculation Column (Interactive / Display) -->
                <td class="p-2 text-center bg-slate-100/50 border-r border-l border-slate-700 relative group">
                    <div class="font-mono text-slate-900 text-xs cursor-help border-b border-dashed border-slate-500 inline-block font-bold">
                        ₪${expectedLoss.toLocaleString()}
                    </div>
                    <!-- tooltip hint -->
                    <div class="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-black text-[10px] p-1.5 rounded border border-slate-600 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none w-36 whitespace-normal">
                        הסתברות × נזק: (${risk.prob} × ${risk.damage})
                    </div>
                </td>
                
                <td class="p-4 text-slate-600 text-xs text-right font-bold">${risk.protection}</td>
                <td class="p-4 text-center font-mono text-slate-600 font-bold">₪${risk.cost.toLocaleString()}</td>
                <td class="p-4 text-center">${actionHtml}</td>
            `;
            dom.tableBody.appendChild(tr);
        });
    }

    window.buyProtection = function(id) {
        if (state.phase !== 'planning') return;
        const risk = state.currentRisks.find(r => r.id === id);
        if (risk && state.budget >= risk.cost && !state.purchasedProtections.includes(id)) {
            
            // Financial logic check for CISO Score
            const expectedLoss = risk.prob * risk.damage;
            if (risk.cost <= expectedLoss) {
                // Good decision
                state.score += 10;
                log(`החלטה כלכלית נבונה! נרכשה הגנה [${risk.protection}] המשתלמת סטטיסטית.`, 'success');
            } else {
                // Bad decision
                state.score -= 5;
                log(`החלטה כלכלית שגויה: נרכשה הגנה [${risk.protection}] בעלות (₪${risk.cost.toLocaleString()}) שגבוהה מתוחלת הנזק (₪${expectedLoss.toLocaleString()}). בזבוז כספי ארגון!`, 'warn');
            }

            state.budget -= risk.cost;
            state.purchasedProtections.push(id);
            updateHeader();
            renderPlanningTable();
        }
    };

    function handleMainAction() {
        if (state.phase === 'planning') {
            executeYear();
        } else if (state.phase === 'review') {
            state.year++;
            startYear();
        }
    }

    function executeYear() {
        state.phase = 'execution';
        dom.phaseTitle.innerText = "שלב ב': שנת הכספים מתרחשת";
        dom.phaseDesc.innerText = "הגורל נחרץ. האם ההחלטות הסטטיסטיות שלך יוכיחו את עצמן?";
        dom.btnAction.classList.add('hidden'); // Hide button during animation
        
        dom.viewPlanning.classList.add('hidden');
        dom.viewExecution.classList.remove('hidden');
        dom.viewExecution.style.display = 'flex';
        
        dom.executionCards.innerHTML = '';

        let damagesIncured = [];
        let totalDamage = 0;

        // Process each risk with animation delays
        state.currentRisks.forEach((risk, index) => {
            setTimeout(() => {
                const card = document.createElement('div');
                card.className = 'glass-panel rounded-xl p-6 flex flex-col items-center justify-center transform scale-0 transition-transform duration-500 ease-out relative';
                
                // Roll the dice
                const diceRoll = Math.random(); // 0 to 1
                const didHappen = diceRoll <= risk.prob;
                const isProtected = state.purchasedProtections.includes(risk.id);
                
                let resultHtml = '';
                let cardClass = '';

                if (didHappen) {
                    if (isProtected) {
                        resultHtml = `
                            <div class="w-16 h-16 rounded-full bg-emerald-900/50 text-emerald-500 flex items-center justify-center text-3xl mb-4 border border-emerald-500/50">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <h4 class="font-bold text-slate-900 mb-2 text-center">התרחש אירוע!</h4>
                            <p class="text-emerald-400 text-sm text-center font-bold">ההגנה חסמה את הנזק לחלוטין!</p>
                            <p class="text-xs text-slate-500 mt-2 text-center">חסכת לארגון ₪${risk.damage.toLocaleString()}</p>
                        `;
                        cardClass = 'border-emerald-500/50 bg-emerald-900/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]';
                        state.score += 15; // Bonus for saving the day
                        damagesIncured.push({ risk, happened: true, protected: true, amount: 0 });
                    } else {
                        resultHtml = `
                            <div class="w-16 h-16 rounded-full bg-rose-900/50 text-rose-500 flex items-center justify-center text-3xl mb-4 border border-rose-500/50 dice-roll">
                                <i class="fas fa-skull-crossbones"></i>
                            </div>
                            <h4 class="font-bold text-slate-900 mb-2 text-center">אסון התממש!</h4>
                            <p class="text-rose-400 text-sm text-center font-bold">לא רכשת הגנה.</p>
                            <p class="text-xl font-mono text-rose-500 font-bold mt-2 text-center">-₪${risk.damage.toLocaleString()}</p>
                        `;
                        cardClass = 'border-rose-500/50 bg-rose-900/10 shadow-[0_0_20px_rgba(244,63,94,0.3)]';
                        state.score -= 20; // Penalty
                        totalDamage += risk.damage;
                        damagesIncured.push({ risk, happened: true, protected: false, amount: risk.damage });
                    }
                } else {
                    resultHtml = `
                        <div class="w-16 h-16 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-3xl mb-4 border border-slate-700">
                            <i class="fas fa-check"></i>
                        </div>
                        <h4 class="font-bold text-slate-600 mb-2 text-center">שנה שקטה</h4>
                        <p class="text-slate-500 text-sm text-center">האירוע לא התרחש.</p>
                    `;
                    cardClass = 'border-slate-700 bg-slate-100/50';
                    damagesIncured.push({ risk, happened: false, protected: isProtected, amount: 0 });
                }

                card.className += ` ${cardClass}`;
                card.innerHTML = `
                    <div class="absolute top-2 right-2 text-xs text-slate-500 font-mono">${(risk.prob*100).toFixed(0)}%</div>
                    <div class="text-sm font-bold text-slate-600 mb-4 border-b border-slate-200 pb-2 w-full text-center">${risk.name}</div>
                    ${resultHtml}
                `;
                
                dom.executionCards.appendChild(card);
                
                // Animate entry
                setTimeout(() => { card.style.transform = 'scale(1)'; }, 50);

            }, index * 1500); // Sequence cards
        });

        // After all animations
        setTimeout(() => {
            state.budget -= totalDamage;
            if (state.budget < 0) state.budget = 0; // Bankruptcy theoretically
            
            updateHeader();
            showReview(damagesIncured, totalDamage);
        }, state.currentRisks.length * 1500 + 1000);
    }

    function showReview(events, totalDamage) {
        state.phase = 'review';
        dom.btnAction.classList.remove('hidden');
        dom.btnAction.innerHTML = 'התחל שנת כספים חדשה <i class="fas fa-arrow-left"></i>';
        dom.btnAction.className = 'bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg shadow-emerald-950/40';
        
        dom.viewExecution.classList.add('hidden');
        dom.viewReview.classList.remove('hidden');
        dom.viewReview.style.display = 'flex';
        
        dom.reviewYear.innerText = state.year;
        dom.reviewScore.innerText = state.score;
        dom.reviewScore.className = state.score >= 0 ? 'text-6xl font-black mb-4 text-emerald-400' : 'text-6xl font-black mb-4 text-rose-500';
        dom.reviewBudget.innerText = state.budget.toLocaleString();

        let fb = '';
        if (state.score > 30) fb = "מצוין! אתה מנהל סיכונים בצורה סטטיסטית וקרה, בדיוק כמו שמצופה מ-CISO בכיר.";
        else if (state.score > 0) fb = "סביר. ביצעת כמה החלטות נכונות, אך יש מקום לשיפור בחישובי תוחלת הנזק.";
        else fb = "גרוע! אתה מבזבז את תקציב הארגון על פתרונות לא משתלמים, או חושף את הארגון לפשיטת רגל.";
        dom.reviewFeedback.innerText = fb;

        dom.reviewEvents.innerHTML = '';
        events.forEach(e => {
            const el = document.createElement('div');
            el.className = 'p-3 bg-slate-900 rounded border border-slate-700 text-sm';
            
            let status = '';
            if (!e.happened && e.protected) status = '<span class="text-amber-400">הגנה נרכשה אך האירוע לא התרחש (הימור סטטיסטי).</span>';
            else if (!e.happened && !e.protected) status = '<span class="text-slate-500">לא קרה כלום השנה.</span>';
            else if (e.happened && e.protected) status = '<span class="text-emerald-400 font-bold"><i class="fas fa-shield-alt mr-1"></i> ההגנה מנעה אסון ענק!</span>';
            else if (e.happened && !e.protected) status = `<span class="text-rose-500 font-bold"><i class="fas fa-exclamation-triangle mr-1"></i> נגרם נזק של ₪${e.amount.toLocaleString()}</span>`;
            
            el.innerHTML = `
                <div class="font-bold text-slate-900 mb-1">${e.risk.name}</div>
                <div>${status}</div>
            `;
            dom.reviewEvents.appendChild(el);
        });
    }

    function log(msg, type = 'info') {
        // We aren't explicitly using the console in this simulation to keep it clean, but kept for pattern consistency.
        state.logs.push({msg, type});
    }

    init();
})();
