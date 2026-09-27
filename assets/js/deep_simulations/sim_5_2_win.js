(function() {
    const container = document.getElementById('deep-sim-win-container');
    if (!container) return;

    let state = {
        users: [
            { 
                username: "Alice", 
                sid: "S-1-5-21-1001",
                groups: [
                    { name: "Users", sid: "S-1-5-32-545" }
                ]
            },
            { 
                username: "AdminBob", 
                sid: "S-1-5-21-1002",
                groups: [
                    { name: "Users", sid: "S-1-5-32-545" },
                    { name: "Administrators", sid: "S-1-5-32-544" }
                ]
            }
        ],
        files: [
            {
                name: "Salary_Report.xlsx",
                dacl: [
                    { type: "Allow", sid: "S-1-5-32-544", principal: "Administrators", mask: "Full Control" },
                    { type: "Deny", sid: "S-1-5-21-1001", principal: "Alice", mask: "Read" },
                    { type: "Allow", sid: "S-1-5-32-545", principal: "Users", mask: "Read" }
                ]
            }
        ],
        activeUserIdx: null,
        showToken: false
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
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .win-btn { padding: 8px 16px; border-radius: 4px; font-weight: bold; cursor: pointer; transition: all 0.2s; border: 1px solid; }
                    .win-btn.btn-login { background: #059669; border-color: #047857; color: white; }
                    .win-btn.btn-login:hover { background: #047857; }
                    
                    .access-token { background: linear-gradient(135deg, #1e293b, #0f172a); border: 2px solid #10b981; border-radius: 12px; padding: 15px; box-shadow: 0 0 20px rgba(16, 185, 129, 0.3); transform: scale(0.9); opacity: 0; transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
                    .access-token.visible { transform: scale(1); opacity: 1; }
                    
                    .ace-row { display: grid; grid-template-columns: 80px 1fr 100px; gap: 10px; padding: 8px; border-bottom: 1px solid #334155; align-items: center; font-size: 12px; }
                    .ace-allow { color: #10b981; }
                    .ace-deny { color: #ef4444; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fab fa-windows text-teal-400"></i> אבטחה ב-Windows: מזהי SID ו-Access Token
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Logon -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl flex-1">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-sign-in-alt text-teal-400 mr-2"></i> מסך התחברות</h4>
                            
                            <div class="flex gap-2 mb-4">
                                <button class="win-btn btn-login flex-1" id="win-btn-alice">Login as Alice</button>
                                <button class="win-btn btn-login flex-1 bg-slate-700 border-slate-600" id="win-btn-bob">Login as AdminBob</button>
                            </div>
                            
                            <!-- Access Token Display -->
                            <div id="win-access-token" class="access-token mt-6">
                                <div class="flex items-center gap-3 border-b border-emerald-900/60 pb-2 mb-3">
                                    <i class="fas fa-id-card text-3xl text-teal-400"></i>
                                    <div>
                                        <div class="font-bold text-white text-lg">Access Token</div>
                                        <div class="text-[10px] text-teal-300">נוצר ע"י תהליך LSASS</div>
                                    </div>
                                </div>
                                
                                <div class="text-xs text-slate-400 mb-1">User SID:</div>
                                <div class="font-mono text-sm text-white bg-black/50 p-1 rounded border border-slate-700 mb-3" id="win-token-user"></div>
                                
                                <div class="text-xs text-slate-400 mb-1">Group SIDs:</div>
                                <div class="font-mono text-xs text-slate-300 bg-black/50 p-2 rounded border border-slate-700 space-y-1" id="win-token-groups"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Resource & ACL -->
                    <div class="lg:w-2/3 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl flex-1 relative">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-folder text-yellow-500 mr-2"></i> קובץ יעד ורשימת בקרת גישה (DACL)</h4>
                            
                            <div class="flex items-center gap-4 bg-slate-800 p-3 rounded-lg border border-slate-600 mb-4">
                                <i class="fas fa-file-excel text-4xl text-green-600"></i>
                                <div>
                                    <div class="font-bold text-lg text-white">${state.files[0].name}</div>
                                    <div class="text-xs text-slate-400">NTFS File System</div>
                                </div>
                                
                                <button id="win-btn-access" class="ml-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors opacity-50 cursor-not-allowed" disabled>
                                    נסה לפתוח קובץ
                                </button>
                            </div>
                            
                            <!-- DACL Display -->
                            <div class="bg-black/80 border border-slate-700 rounded-lg overflow-hidden">
                                <div class="bg-slate-800 p-2 text-xs font-bold text-slate-300 grid grid-cols-[80px_1fr_100px] gap-10">
                                    <div>Type</div>
                                    <div>Principal (SID)</div>
                                    <div>Access</div>
                                </div>
                                <div id="win-dacl-list">
                                    <!-- Injected -->
                                </div>
                            </div>
                            
                            <div class="mt-4 bg-emerald-900/20 p-3 rounded text-xs text-emerald-200 border border-emerald-900/50">
                                <i class="fas fa-info-circle mr-1"></i> <strong>חוקי פענוח DACL:</strong> 
                                Windows קורא את הרשימה מלמעלה למטה. אם יש <strong>Deny</strong>, הוא דורס מיד כל Allow בהמשך. אם הגענו לסוף ולא נמצא Allow, הגישה נדחית (Implicit Deny).
                            </div>
                            
                            <!-- Result Overlay -->
                            <div id="win-result-overlay" class="absolute inset-0 bg-slate-900/90 backdrop-blur flex flex-col items-center justify-center rounded-xl z-20 opacity-0 pointer-events-none transition-opacity duration-300">
                                <div id="win-result-icon" class="text-6xl mb-4"></div>
                                <div id="win-result-text" class="text-2xl font-bold text-white mb-2"></div>
                                <div id="win-result-desc" class="text-slate-300 text-center max-w-md px-4"></div>
                                <button id="win-btn-close-result" class="mt-6 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors">סגור</button>
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.btnAlice = document.getElementById('win-btn-alice');
        dom.btnBob = document.getElementById('win-btn-bob');
        dom.btnAccess = document.getElementById('win-btn-access');
        
        dom.tokenContainer = document.getElementById('win-access-token');
        dom.tokenUser = document.getElementById('win-token-user');
        dom.tokenGroups = document.getElementById('win-token-groups');
        
        dom.daclList = document.getElementById('win-dacl-list');
        
        dom.resOverlay = document.getElementById('win-result-overlay');
        dom.resIcon = document.getElementById('win-result-icon');
        dom.resText = document.getElementById('win-result-text');
        dom.resDesc = document.getElementById('win-result-desc');
        dom.btnCloseRes = document.getElementById('win-btn-close-result');
    }

    function bindEvents() {
        dom.btnAlice.addEventListener('click', () => login(0));
        dom.btnBob.addEventListener('click', () => login(1));
        
        dom.btnAccess.addEventListener('click', () => {
            if (state.activeUserIdx !== null) checkAccess();
        });
        
        dom.btnCloseRes.addEventListener('click', () => {
            dom.resOverlay.classList.remove('opacity-100', 'pointer-events-auto');
            dom.resOverlay.classList.add('opacity-0', 'pointer-events-none');
        });
    }

    function login(idx) {
        state.activeUserIdx = idx;
        state.showToken = true;
        
        if (idx === 0) {
            dom.btnAlice.className = "win-btn btn-login flex-1 bg-teal-600 border-teal-500";
            dom.btnBob.className = "win-btn btn-login flex-1 bg-slate-700 border-slate-600";
        } else {
            dom.btnAlice.className = "win-btn btn-login flex-1 bg-slate-700 border-slate-600";
            dom.btnBob.className = "win-btn btn-login flex-1 bg-emerald-600 border-emerald-500";
        }
        
        dom.btnAccess.disabled = false;
        dom.btnAccess.classList.remove('opacity-50', 'cursor-not-allowed');
        
        updateUI();
    }

    function checkAccess() {
        const user = state.users[state.activeUserIdx];
        const dacl = state.files[0].dacl;
        
        // Collect all SIDs from Token (User + Groups)
        const tokenSids = [user.sid, ...user.groups.map(g => g.sid)];
        
        let accessGranted = false;
        let matchReason = "";
        
        // Windows evaluates DACL top to bottom
        for (let i = 0; i < dacl.length; i++) {
            const ace = dacl[i];
            
            if (tokenSids.includes(ace.sid)) {
                if (ace.type === "Deny") {
                    accessGranted = false;
                    matchReason = `נחסם על ידי רשומת Deny עבור SID: ${ace.sid} (${ace.principal}).<br><span class="text-rose-400 text-xs">חוק: Deny דורס Allow תמיד!</span>`;
                    break;
                } else if (ace.type === "Allow") {
                    accessGranted = true;
                    matchReason = `אושר על ידי רשומת Allow עבור SID: ${ace.sid} (${ace.principal}).`;
                    break;
                }
            }
        }
        
        if (!accessGranted && !matchReason) {
            matchReason = "נחסם (Implicit Deny). לא נמצאה רשומת Allow תואמת לאף אחד מה-SIDs בטוקן.";
        }
        
        showResult(accessGranted, matchReason);
    }
    
    function showResult(granted, reason) {
        if (granted) {
            dom.resIcon.innerHTML = `<i class="fas fa-check-circle text-emerald-500"></i>`;
            dom.resText.innerText = "גישה אושרה!";
            dom.resText.className = "text-2xl font-bold text-emerald-400 mb-2";
        } else {
            dom.resIcon.innerHTML = `<i class="fas fa-times-circle text-rose-500"></i>`;
            dom.resText.innerText = "גישה נדחתה!";
            dom.resText.className = "text-2xl font-bold text-rose-400 mb-2";
        }
        
        dom.resDesc.innerHTML = reason;
        
        dom.resOverlay.classList.remove('opacity-0', 'pointer-events-none');
        dom.resOverlay.classList.add('opacity-100', 'pointer-events-auto');
    }

    function updateUI() {
        // Token update
        if (state.showToken && state.activeUserIdx !== null) {
            const user = state.users[state.activeUserIdx];
            
            dom.tokenUser.innerHTML = `<div>${user.username}</div><div class="text-[10px] text-slate-500">${user.sid}</div>`;
            
            dom.tokenGroups.innerHTML = user.groups.map(g => 
                `<div><span class="text-white">${g.name}</span><br><span class="text-[10px] text-slate-500">${g.sid}</span></div>`
            ).join('');
            
            dom.tokenContainer.classList.add('visible');
        } else {
            dom.tokenContainer.classList.remove('visible');
        }
        
        // DACL Update
        dom.daclList.innerHTML = '';
        state.files[0].dacl.forEach(ace => {
            const typeIcon = ace.type === 'Allow' ? '<i class="fas fa-check"></i> Allow' : '<i class="fas fa-ban"></i> Deny';
            const typeClass = ace.type === 'Allow' ? 'ace-allow' : 'ace-deny';
            
            dom.daclList.innerHTML += `
                <div class="ace-row">
                    <div class="font-bold ${typeClass}">${typeIcon}</div>
                    <div>
                        <div class="text-white font-bold">${ace.principal}</div>
                        <div class="text-[9px] text-slate-500">${ace.sid}</div>
                    </div>
                    <div class="text-slate-300 font-bold">${ace.mask}</div>
                </div>
            `;
        });
    }

    init();
})();
