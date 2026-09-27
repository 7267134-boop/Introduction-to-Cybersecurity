(function() {
    const container = document.getElementById('deep-sim-dac-container');
    if (!container) return;

    // DAC (Discretionary Access Control) Simulation
    // Bob owns file1, Alice owns file2. They can pass permissions to each other and to Eve.
    
    let state = {
        users: ['Alice', 'Bob', 'Eve'],
        files: [
            { id: 'f1', name: 'SecretRecipe.txt', owner: 'Alice', perms: { 'Alice': ['R','W'], 'Bob': [], 'Eve': [] } },
            { id: 'f2', name: 'ProjectPlan.pdf', owner: 'Bob', perms: { 'Alice': [], 'Bob': ['R','W'], 'Eve': [] } }
        ],
        activeUser: 'Alice'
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
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[500px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .user-card { border: 2px solid #475569; transition: all 0.2s; cursor: pointer; }
                    .user-card.active { border-color: #10b981; background: rgba(16, 185, 129, 0.1); box-shadow: 0 0 15px rgba(16, 185, 129, 0.3); transform: translateY(-2px); }
                    .user-card:hover:not(.active) { border-color: #64748b; background: rgba(100, 116, 139, 0.1); }
                    
                    .perm-chk { appearance: none; width: 16px; height: 16px; border: 1px solid #475569; border-radius: 3px; outline: none; cursor: pointer; position: relative; background: #1e293b; transition: all 0.2s; }
                    .perm-chk:checked { background: #10b981; border-color: #10b981; }
                    .perm-chk:checked::after { content: '✔'; position: absolute; color: white; font-size: 10px; top: -1px; left: 3px; }
                    .perm-chk:disabled { opacity: 0.5; cursor: not-allowed; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-users-cog text-emerald-400"></i> מודל DAC (Discretionary Access Control)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Users -->
                    <div class="lg:w-1/4 flex flex-col gap-4">
                        <h4 class="font-bold text-slate-300 mb-2">מי אתה עכשיו?</h4>
                        <div id="dac-users-list" class="flex flex-col gap-3">
                            <!-- Injected -->
                        </div>
                        
                        <div class="mt-auto bg-emerald-900/30 p-4 rounded-xl border border-emerald-900/50">
                            <div class="text-emerald-400 font-bold mb-1"><i class="fas fa-info-circle"></i> חוק ה-DAC:</div>
                            <div class="text-xs text-slate-400">הבעלים של קובץ מחליט (לפי שיקול דעתו) למי מותר לקרוא או לכתוב אליו.</div>
                        </div>
                    </div>

                    <!-- Right: Files -->
                    <div class="lg:w-3/4 glass-panel rounded-xl p-6 flex flex-col relative">
                        <h4 class="text-xl font-bold text-slate-200 mb-6 border-b border-slate-700 pb-2">מערכת הקבצים (File System)</h4>
                        
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="text-slate-400 text-sm border-b border-slate-700">
                                        <th class="pb-3 text-right">קובץ</th>
                                        <th class="pb-3 text-center">בעלים (Owner)</th>
                                        <th class="pb-3 text-center">Alice</th>
                                        <th class="pb-3 text-center">Bob</th>
                                        <th class="pb-3 text-center">Eve</th>
                                    </tr>
                                </thead>
                                <tbody id="dac-files-list">
                                    <!-- Injected -->
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="mt-8 pt-4 border-t border-slate-700 flex justify-between items-center">
                            <div id="dac-action-feedback" class="text-sm font-bold h-6"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.usersList = document.getElementById('dac-users-list');
        dom.filesList = document.getElementById('dac-files-list');
        dom.feedback = document.getElementById('dac-action-feedback');
    }

    function bindEvents() {
        // Event delegation for users
        dom.usersList.addEventListener('click', (e) => {
            const card = e.target.closest('.user-card');
            if (card) {
                state.activeUser = card.dataset.user;
                updateUI();
                showFeedback(`התחברת בתור ${state.activeUser}`, "text-emerald-400");
            }
        });
        
        // Event delegation for permissions
        dom.filesList.addEventListener('change', (e) => {
            if (e.target.classList.contains('perm-chk')) {
                const fileId = e.target.dataset.file;
                const targetUser = e.target.dataset.user;
                const permType = e.target.dataset.type; // 'R' or 'W'
                const isChecked = e.target.checked;
                
                handlePermissionChange(fileId, targetUser, permType, isChecked);
            }
        });
    }
    
    function showFeedback(msg, colorClass="text-emerald-400") {
        dom.feedback.innerHTML = `<span class="${colorClass}">${msg}</span>`;
        setTimeout(() => { dom.feedback.innerHTML = ""; }, 3000);
    }
    
    function handlePermissionChange(fileId, targetUser, permType, isChecked) {
        const file = state.files.find(f => f.id === fileId);
        
        // Only owner can change permissions in this simple DAC
        if (file.owner !== state.activeUser) {
            showFeedback(`שגיאה: רק הבעלים (${file.owner}) יכול לשנות הרשאות לקובץ זה!`, "text-rose-500");
            updateUI(); // Revert checkbox visually
            return;
        }
        
        // Prevent owner from removing their own full access just for simulation sanity
        if (targetUser === file.owner && !isChecked) {
            showFeedback("אזהרה: אינך יכול להסיר הרשאות מעצמך (הבעלים).", "text-amber-500");
            updateUI();
            return;
        }
        
        const userPerms = file.perms[targetUser];
        
        if (isChecked && !userPerms.includes(permType)) {
            userPerms.push(permType);
            showFeedback(`${state.activeUser} העניק הרשאת ${permType === 'R' ? 'קריאה' : 'כתיבה'} ל-${targetUser} על ${file.name}`);
        } else if (!isChecked && userPerms.includes(permType)) {
            file.perms[targetUser] = userPerms.filter(p => p !== permType);
            showFeedback(`${state.activeUser} הסיר הרשאת ${permType === 'R' ? 'קריאה' : 'כתיבה'} מ-${targetUser} על ${file.name}`, "text-amber-500");
        }
        
        updateUI();
    }

    function getUserIcon(user) {
        if(user === 'Alice') return 'fa-user text-teal-400';
        if(user === 'Bob') return 'fa-user-tie text-emerald-400';
        return 'fa-user-ninja text-rose-400';
    }

    function updateUI() {
        // Render Users
        dom.usersList.innerHTML = '';
        state.users.forEach(user => {
            const isActive = state.activeUser === user;
            dom.usersList.innerHTML += `
                <div class="user-card p-3 rounded-xl flex items-center gap-3 bg-slate-800 ${isActive ? 'active' : ''}" data-user="${user}">
                    <div class="text-2xl w-8 text-center"><i class="fas ${getUserIcon(user)}"></i></div>
                    <div class="font-bold text-slate-200">${user}</div>
                    ${isActive ? '<div class="ml-auto text-emerald-400"><i class="fas fa-check-circle"></i></div>' : ''}
                </div>
            `;
        });

        // Render Files Table
        dom.filesList.innerHTML = '';
        state.files.forEach(file => {
            const isOwner = file.owner === state.activeUser;
            
            let html = `
                <tr class="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                    <td class="py-4 text-right">
                        <div class="font-bold text-white flex items-center gap-2">
                            <i class="fas fa-file-alt text-slate-400"></i> ${file.name}
                        </div>
                    </td>
                    <td class="py-4 text-center">
                        <span class="bg-slate-700 px-2 py-1 rounded text-xs text-amber-300 font-bold">
                            <i class="fas fa-crown mr-1"></i>${file.owner}
                        </span>
                    </td>
            `;
            
            // Loop through all 3 columns (Alice, Bob, Eve)
            state.users.forEach(colUser => {
                const perms = file.perms[colUser];
                const hasR = perms.includes('R');
                const hasW = perms.includes('W');
                
                // Active user can edit ONLY if they are the owner
                // (or if we simulated root/admin, but we don't here).
                const disabled = !isOwner ? 'disabled' : '';
                
                html += `
                    <td class="py-4 text-center">
                        <div class="flex items-center justify-center gap-2">
                            <label class="flex flex-col items-center gap-1 cursor-pointer" title="Read">
                                <span class="text-[10px] text-slate-500 font-bold">R</span>
                                <input type="checkbox" class="perm-chk" data-file="${file.id}" data-user="${colUser}" data-type="R" ${hasR ? 'checked' : ''} ${disabled}>
                            </label>
                            <label class="flex flex-col items-center gap-1 cursor-pointer" title="Write">
                                <span class="text-[10px] text-slate-500 font-bold">W</span>
                                <input type="checkbox" class="perm-chk" data-file="${file.id}" data-user="${colUser}" data-type="W" ${hasW ? 'checked' : ''} ${disabled}>
                            </label>
                        </div>
                    </td>
                `;
            });
            
            html += `</tr>`;
            dom.filesList.innerHTML += html;
        });
    }

    init();
})();
