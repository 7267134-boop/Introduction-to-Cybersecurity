(function() {
    const container = document.getElementById('deep-sim-blp-container');
    if (!container) return;

    let state = {
        levels: [
            { id: 4, name: 'Top Secret (סודי ביותר)', color: 'bg-rose-900/50', border: 'border-rose-500', text: 'text-rose-400' },
            { id: 3, name: 'Secret (סודי)', color: 'bg-orange-900/50', border: 'border-orange-500', text: 'text-orange-400' },
            { id: 2, name: 'Confidential (שמור)', color: 'bg-amber-900/50', border: 'border-amber-500', text: 'text-amber-400' },
            { id: 1, name: 'Unclassified (בלתי מסווג)', color: 'bg-emerald-900/50', border: 'border-emerald-500', text: 'text-emerald-400' }
        ],
        files: [
            { id: 'f4', name: 'Nuclear_Codes.txt', level: 4 },
            { id: 'f3', name: 'Agent_List.pdf', level: 3 },
            { id: 'f2', name: 'Base_Map.jpg', level: 2 },
            { id: 'f1', name: 'Cafeteria_Menu.doc', level: 1 }
        ],
        userLevel: 2 // Default: Confidential
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .level-row { display: flex; align-items: center; border: 2px solid; border-radius: 8px; margin-bottom: 10px; padding: 10px; position: relative; transition: all 0.3s; }
                    .file-item { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; font-family: monospace; font-size: 12px; }
                    .user-avatar { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); z-index: 10; transition: top 0.5s ease-in-out, left 0.5s; }
                    .blp-btn { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.2); }
                    .blp-btn:hover { background: rgba(255,255,255,0.1); }
                    
                    /* Feedbacks */
                    @keyframes flashGreen { 0% { box-shadow: 0 0 0 rgba(16, 185, 129, 0); } 50% { box-shadow: 0 0 20px rgba(16, 185, 129, 1); } 100% { box-shadow: 0 0 0 rgba(16, 185, 129, 0); } }
                    @keyframes flashRed { 0% { box-shadow: 0 0 0 rgba(225, 29, 72, 0); } 50% { box-shadow: 0 0 20px rgba(225, 29, 72, 1); } 100% { box-shadow: 0 0 0 rgba(225, 29, 72, 0); } }
                    .anim-success { animation: flashGreen 1s; }
                    .anim-fail { animation: flashRed 1s; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-layer-group text-emerald-400"></i> מודל Bell-LaPadula (MAC הסודיות)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">המטרה: למנוע דליפת מידע מסווג לרמות נמוכות יותר.</p>
                    </div>
                </div>

                <div class="flex-1 flex gap-6">
                    
                    <!-- Left: Control Panel -->
                    <div class="w-1/3 glass-panel rounded-xl p-4 flex flex-col gap-4">
                        <h4 class="font-bold text-slate-300 border-b border-slate-700 pb-2">סיווג המשתמש (Clearance)</h4>
                        
                        <div class="flex flex-col gap-2 mb-4" id="blp-user-levels">
                            <!-- Injected -->
                        </div>
                        
                        <div class="bg-emerald-900/30 border border-emerald-900/50 p-3 rounded text-sm text-emerald-200 mt-auto">
                            <div class="font-bold mb-2 border-b border-emerald-800/50 pb-1">חוקי המודל:</div>
                            <ul class="list-disc pl-5 space-y-1 text-xs">
                                <li><strong>No Read Up (Simple Security):</strong> אסור למשתמש לקרוא מידע ברמת סיווג גבוהה משלו.</li>
                                <li><strong>No Write Down (*-Property):</strong> אסור למשתמש לכתוב מידע לרמת סיווג נמוכה משלו (כדי למנוע דליפה).</li>
                            </ul>
                        </div>
                        
                        <div id="blp-feedback" class="mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-slate-700 bg-black/50">
                            ממתין לפעולה...
                        </div>
                    </div>

                    <!-- Right: The Levels System -->
                    <div class="w-2/3 glass-panel rounded-xl p-6 relative flex flex-col justify-between" id="blp-levels-container">
                        <!-- User Avatar -->
                        <div id="blp-avatar" class="user-avatar bg-emerald-600 text-white rounded-full w-12 h-12 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.8)] border-2 border-white">
                            <i class="fas fa-user-secret text-lg"></i>
                            <span class="text-[8px] font-bold mt-[-2px]">You</span>
                        </div>
                        
                        <!-- Levels Injected Here -->
                    </div>
                    
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.userLevels = document.getElementById('blp-user-levels');
        dom.levelsContainer = document.getElementById('blp-levels-container');
        dom.feedback = document.getElementById('blp-feedback');
    }

    function bindEvents() {
        dom.userLevels.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (btn) {
                state.userLevel = parseInt(btn.dataset.level);
                updateUI();
                dom.feedback.innerHTML = `<span class="text-slate-400">הסיווג שלך שונה לרמה ${state.userLevel}</span>`;
                dom.feedback.className = "mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-slate-700 bg-black/50";
            }
        });
        
        dom.levelsContainer.addEventListener('click', (e) => {
            if (e.target.closest('.btn-read')) {
                const targetLvl = parseInt(e.target.closest('.btn-read').dataset.level);
                const fileEl = e.target.closest('.file-item');
                handleAction('read', targetLvl, fileEl);
            }
            if (e.target.closest('.btn-write')) {
                const targetLvl = parseInt(e.target.closest('.btn-write').dataset.level);
                const fileEl = e.target.closest('.file-item');
                handleAction('write', targetLvl, fileEl);
            }
        });
    }
    
    function handleAction(action, targetLvl, fileEl) {
        fileEl.classList.remove('anim-success', 'anim-fail');
        void fileEl.offsetWidth; // Trigger reflow
        
        if (action === 'read') {
            // No Read Up: userLevel >= targetLvl
            if (state.userLevel >= targetLvl) {
                fileEl.classList.add('anim-success');
                dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle mr-2"></i> מורשה קריאה! (No Read Up נשמר)</span>`;
                dom.feedback.className = "mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-emerald-900/50 bg-emerald-900/20";
            } else {
                fileEl.classList.add('anim-fail');
                dom.feedback.innerHTML = `<span class="text-rose-400"><i class="fas fa-ban mr-2"></i> נדחה! No Read Up: הסיווג שלך נמוך מדי!</span>`;
                dom.feedback.className = "mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-rose-900/50 bg-rose-900/20";
            }
        } else if (action === 'write') {
            // No Write Down: userLevel <= targetLvl
            if (state.userLevel <= targetLvl) {
                fileEl.classList.add('anim-success');
                dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle mr-2"></i> מורשה כתיבה! (*-Property נשמר)</span>`;
                dom.feedback.className = "mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-emerald-900/50 bg-emerald-900/20";
            } else {
                fileEl.classList.add('anim-fail');
                dom.feedback.innerHTML = `<span class="text-rose-400"><i class="fas fa-ban mr-2"></i> נדחה! No Write Down: אסור לכתוב לרמה נמוכה משלך (דלף מידע)!</span>`;
                dom.feedback.className = "mt-4 p-3 rounded font-bold text-sm text-center min-h-[50px] flex items-center justify-center border border-rose-900/50 bg-rose-900/20";
            }
        }
    }

    function updateUI() {
        // User Levels Buttons
        dom.userLevels.innerHTML = '';
        [4,3,2,1].forEach(lvl => {
            const data = state.levels.find(l => l.id === lvl);
            const isActive = state.userLevel === lvl;
            dom.userLevels.innerHTML += `
                <button data-level="${lvl}" class="text-right p-3 rounded border ${isActive ? data.border + ' bg-emerald-900/40 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'} transition-all">
                    <div class="font-bold ${data.text}">${data.name}</div>
                    <div class="text-[10px] text-slate-400">Lvl ${lvl}</div>
                </button>
            `;
        });

        // Levels & Files
        // Keep avatar by selecting it first, or just re-inject it
        let html = `
            <div id="blp-avatar" class="user-avatar bg-emerald-600 text-white rounded-full w-12 h-12 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.8)] border-2 border-white" style="top: calc(${ (4 - state.userLevel) * 25 + 12.5 }% - 24px); left: -24px;">
                <i class="fas fa-user-secret text-lg"></i>
                <span class="text-[8px] font-bold mt-[-2px]">You</span>
            </div>
        `;
        
        state.levels.forEach(lvl => {
            const file = state.files.find(f => f.level === lvl.id);
            
            html += `
                <div class="level-row ${lvl.color} ${lvl.border} h-1/4" id="lvl-row-${lvl.id}">
                    <div class="ml-8 mr-auto">
                        <div class="font-bold ${lvl.text} text-lg mb-1">${lvl.name}</div>
                        <div class="file-item text-slate-300">
                            <i class="fas fa-file-alt"></i> ${file.name}
                            <div class="mr-4 flex gap-2">
                                <button class="btn-read blp-btn bg-slate-800 text-slate-200" data-level="${lvl.id}"><i class="fas fa-eye mr-1"></i> Read</button>
                                <button class="btn-write blp-btn bg-slate-800 text-slate-200" data-level="${lvl.id}"><i class="fas fa-edit mr-1"></i> Write</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        dom.levelsContainer.innerHTML = html;
    }

    init();
})();
