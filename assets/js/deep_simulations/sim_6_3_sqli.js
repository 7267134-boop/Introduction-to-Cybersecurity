(function() {
    const container = document.getElementById('deep-sim-sqli-container');
    if (!container) return;

    let state = {
        db: [
            { id: 1, username: 'admin', role: 'Administrator', secret: 'CTF{hacked_the_planet}' },
            { id: 2, username: 'alice', role: 'User', secret: 'alice_secret_123' },
            { id: 3, username: 'bob', role: 'User', secret: 'bob_is_great' }
        ],
        query: "",
        isLoading: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateQueryString();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Form Elements */
                    .form-input { width: 100%; background: #0f172a; border: 1px solid #475569; border-radius: 6px; padding: 10px; color: white; font-family: monospace; outline: none; transition: border-color 0.3s; }
                    .form-input:focus { border-color: #10b981; box-shadow: 0 0 0 2px rgba(16,185,129,0.3); }
                    
                    /* SQL Syntax Highlighting */
                    .sql-query { font-family: monospace; font-size: 16px; background: #000; padding: 20px; border-radius: 8px; border: 1px solid #334155; line-height: 1.5; word-wrap: break-word; }
                    .sql-kw { color: #c678dd; font-weight: bold; }
                    .sql-table { color: #61afef; }
                    .sql-col { color: #e06c75; }
                    .sql-str { color: #98c379; }
                    .sql-op { color: #56b6c2; }
                    .sql-comment { color: #7f848e; font-style: italic; }
                    
                    /* Dynamic Input Highlight */
                    .user-input-highlight { background: rgba(225, 29, 72, 0.2); border-bottom: 2px solid #ef4444; padding: 0 2px; }
                    
                    /* DB Table */
                    .db-table { width: 100%; border-collapse: collapse; font-size: 12px; }
                    .db-table th { background: #1e293b; padding: 8px; text-align: left; border-bottom: 1px solid #475569; color: #94a3b8; }
                    .db-table td { padding: 8px; border-bottom: 1px solid #334155; }
                    
                    /* Exploit Overlay */
                    .hacked-bg { animation: pulseRed 2s infinite; }
                    @keyframes pulseRed { 0% { box-shadow: inset 0 0 0 rgba(225,29,72,0); } 50% { box-shadow: inset 0 0 50px rgba(225,29,72,0.3); } 100% { box-shadow: inset 0 0 0 rgba(225,29,72,0); } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0 relative z-10">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-database text-yellow-500"></i> הזרקת קוד (SQL Injection)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">עקיפת מנגנון הזדהות על ידי עיוות שאילתת ה-SQL בשרת.</p>
                    </div>
                </div>

                <div class="flex-1 flex flex-col gap-6 relative z-10" id="sqli-main-wrapper">
                    
                    <div class="flex flex-col lg:flex-row gap-6">
                        <!-- Left: Login Form -->
                        <div class="lg:w-1/3 glass-panel p-6 rounded-xl flex flex-col border border-slate-600">
                            <h4 class="font-bold text-white mb-6 text-xl text-center"><i class="fas fa-lock text-slate-400 mr-2"></i> Admin Login</h4>
                            
                            <div class="mb-4">
                                <label class="text-xs text-slate-400 block mb-1">Username:</label>
                                <input type="text" id="sqli-user" class="form-input" placeholder="Enter username..." autocomplete="off">
                            </div>
                            
                            <div class="mb-6">
                                <label class="text-xs text-slate-400 block mb-1">Password:</label>
                                <input type="password" id="sqli-pass" class="form-input" placeholder="Enter password..." autocomplete="off">
                            </div>
                            
                            <button id="sqli-btn-login" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded font-bold transition-colors shadow-lg">Login</button>
                            
                            <div class="mt-8">
                                <div class="text-xs text-slate-500 mb-2 border-b border-slate-700 pb-1">הזרקות לדוגמה (נסה אותן):</div>
                                <div class="flex flex-col gap-2">
                                    <button class="text-left px-3 py-2 bg-slate-800 border border-slate-600 rounded text-xs text-rose-300 hover:bg-slate-700 font-mono transition-colors" onclick="document.getElementById('sqli-user').value='\\' OR \\'1\\'=\\'1\\' -- '; document.getElementById('sqli-pass').value=''; document.getElementById('sqli-user').dispatchEvent(new Event('input'));">' OR '1'='1' -- </button>
                                    <button class="text-left px-3 py-2 bg-slate-800 border border-slate-600 rounded text-xs text-rose-300 hover:bg-slate-700 font-mono transition-colors" onclick="document.getElementById('sqli-user').value='admin\\' -- '; document.getElementById('sqli-pass').value=''; document.getElementById('sqli-user').dispatchEvent(new Event('input'));">admin' -- </button>
                                </div>
                            </div>
                        </div>

                        <!-- Right: Backend SQL & DB -->
                        <div class="lg:w-2/3 flex flex-col gap-4">
                            
                            <!-- SQL Query -->
                            <div class="glass-panel p-4 rounded-xl border border-rose-900/50">
                                <h4 class="font-bold text-rose-400 mb-2 flex justify-between items-center">
                                    <span><i class="fas fa-code mr-2"></i> השאילתה המורצת בשרת (Backend)</span>
                                </h4>
                                <div class="text-xs text-slate-400 mb-2">שימו לב כיצד הקלט שלכם מוצב ישירות לתוך השאילתה, ללא סינון (Sanitization).</div>
                                
                                <div class="sql-query" id="sqli-query-display">
                                    <!-- Injected dynamically -->
                                </div>
                                <div id="sqli-syntax-error" class="text-rose-500 text-sm mt-2 font-bold hidden">
                                    <i class="fas fa-exclamation-triangle"></i> שגיאת תחביר SQL! (למשל גרש פתוח ללא סגירה)
                                </div>
                            </div>
                            
                            <!-- DB Simulation -->
                            <div class="glass-panel p-4 rounded-xl flex-1 flex flex-col border border-slate-600">
                                <h4 class="font-bold text-slate-300 mb-2"><i class="fas fa-server text-emerald-400 mr-2"></i> מסד הנתונים - טבלת Users</h4>
                                <div class="overflow-x-auto border border-slate-700 rounded mt-2">
                                    <table class="db-table" id="sqli-db-table">
                                        <!-- Injected -->
                                    </table>
                                </div>
                                
                                <div id="sqli-feedback" class="mt-auto p-4 bg-slate-800 border border-slate-700 rounded-lg text-center font-bold min-h-[60px] flex items-center justify-center">
                                    ממתין להתחברות...
                                </div>
                            </div>
                            
                        </div>
                    </div>
                    
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.user = document.getElementById('sqli-user');
        dom.pass = document.getElementById('sqli-pass');
        dom.btnLogin = document.getElementById('sqli-btn-login');
        
        dom.queryDisplay = document.getElementById('sqli-query-display');
        dom.syntaxError = document.getElementById('sqli-syntax-error');
        dom.dbTable = document.getElementById('sqli-db-table');
        dom.feedback = document.getElementById('sqli-feedback');
        dom.wrapper = document.getElementById('sqli-main-wrapper');
    }

    function bindEvents() {
        dom.user.addEventListener('input', updateQueryString);
        dom.pass.addEventListener('input', updateQueryString);
        
        dom.user.addEventListener('keypress', (e) => { if (e.key === 'Enter') runQuery(); });
        dom.pass.addEventListener('keypress', (e) => { if (e.key === 'Enter') runQuery(); });
        
        dom.btnLogin.addEventListener('click', runQuery);
    }
    
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    function updateQueryString() {
        // Reset styles
        dom.wrapper.classList.remove('hacked-bg');
        dom.feedback.innerHTML = "ממתין להתחברות...";
        dom.feedback.className = "mt-auto p-4 bg-slate-800 border border-slate-700 rounded-lg text-center font-bold min-h-[60px] flex items-center justify-center";
        renderTable([]); // show all normally without highlight
        
        let uInput = dom.user.value;
        let pInput = dom.pass.value;
        
        // Very basic parsing for syntax errors (odd number of single quotes)
        let totalQuotes = (uInput.match(/'/g) || []).length + (pInput.match(/'/g) || []).length;
        // if there's a comment '--', the rest of the query is ignored, so quotes after might not matter.
        // We'll simplify: just check if before '--' there is an unclosed quote.
        let uBeforeComment = uInput.split('--')[0];
        let quotesBeforeComment = (uBeforeComment.match(/'/g) || []).length;
        
        if (uInput.includes('--')) {
             if (quotesBeforeComment % 2 !== 0) {
                 dom.syntaxError.classList.remove('hidden');
             } else {
                 dom.syntaxError.classList.add('hidden');
             }
        } else {
             if (totalQuotes % 2 !== 0) {
                 dom.syntaxError.classList.remove('hidden');
             } else {
                 dom.syntaxError.classList.add('hidden');
             }
        }
        
        // Highlight input
        let safeU = escapeHtml(uInput);
        let safeP = escapeHtml(pInput);
        
        // Create the stylized SQL string
        let html = `<span class="sql-kw">SELECT</span> * <span class="sql-kw">FROM</span> <span class="sql-table">users</span> <span class="sql-kw">WHERE</span> <span class="sql-col">username</span> <span class="sql-op">=</span> <span class="sql-str">'<span class="user-input-highlight">${safeU}</span>'</span>`;
        
        // If username has '--', the rest is commented out in SQL
        if (uInput.includes('--')) {
            // Find where the '--' starts in the HTML string
            // Actually, it's easier to just append the rest as comment
            html += ` <span class="sql-comment">AND password = '${safeP}'</span>`;
        } else {
            html += ` <span class="sql-kw">AND</span> <span class="sql-col">password</span> <span class="sql-op">=</span> <span class="sql-str">'<span class="user-input-highlight">${safeP}</span>'</span>`;
        }
        
        dom.queryDisplay.innerHTML = html;
    }
    
    function renderTable(matchedIds) {
        let html = `
            <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Role</th>
                <th>Secret Data</th>
            </tr>
        `;
        
        state.db.forEach(row => {
            let isMatched = matchedIds.includes(row.id);
            let rowClass = isMatched ? "bg-emerald-900/50 text-emerald-300 font-bold" : "text-slate-400";
            
            html += `
                <tr class="${rowClass}">
                    <td>${row.id}</td>
                    <td>${row.username}</td>
                    <td>${row.role}</td>
                    <td class="font-mono">${isMatched ? row.secret : '********'}</td>
                </tr>
            `;
        });
        
        dom.dbTable.innerHTML = html;
    }

    function runQuery() {
        if (state.isLoading) return;
        
        if (!dom.syntaxError.classList.contains('hidden')) {
            dom.feedback.innerHTML = `<span class="text-rose-500"><i class="fas fa-times-circle mr-2"></i> שגיאת Database. (Syntax Error)</span>`;
            dom.feedback.className = "mt-auto p-4 bg-rose-900/30 border border-rose-700 rounded-lg text-center font-bold min-h-[60px] flex items-center justify-center";
            return;
        }
        
        let uInput = dom.user.value;
        let pInput = dom.pass.value;
        
        // SIMULATE SQL EVALUATION
        // 1. Is there a comment?
        let hasComment = uInput.includes('--');
        let uActual = hasComment ? uInput.split('--')[0] : uInput;
        
        // 2. We need to evaluate the condition: username = '${uActual}'
        // Since we are not a real SQL engine, we will hardcode the common exploit patterns
        
        let matchedRows = [];
        let isExploited = false;
        
        // Pattern 1: ' OR '1'='1
        if (uActual.includes("' OR '1'='1") || uActual.includes("' OR 1=1") || uActual.includes('" OR "1"="1')) {
            matchedRows = state.db; // Returns all rows
            isExploited = true;
        }
        // Pattern 2: admin' -- 
        else if (uActual.trim() === "admin'") {
            if (hasComment) {
                matchedRows = [state.db[0]]; // Returns just admin
                isExploited = true;
            }
        }
        // Pattern 3: Normal valid login (if they somehow guess it, though we don't know the passwords)
        else if (uInput === 'admin' && pInput === 'admin_pass') {
             matchedRows = [state.db[0]];
        }
        else if (uInput === 'alice' && pInput === 'alice123') {
             matchedRows = [state.db[1]];
        }
        else {
             // Normal query simulation without complex eval
             // If no injection detected, just say 0 rows.
             matchedRows = [];
        }
        
        // Process results
        renderTable(matchedRows.map(r => r.id));
        
        if (matchedRows.length > 0) {
            // Login successful
            let loggedInUser = matchedRows[0]; // Typical app logs in as the first returned row
            
            if (isExploited) {
                dom.wrapper.classList.add('hacked-bg');
                dom.feedback.innerHTML = `<span class="text-emerald-400 text-xl font-bold"><i class="fas fa-unlock-alt mr-2"></i> SQL Injection הצליחה!</span><br><span class="text-sm font-normal text-slate-300 mt-2 block">השאילתה החזירה ${matchedRows.length} שורות. המערכת הכניסה אותך בתור המשתמש הראשון ברשימה: <strong class="text-white">${loggedInUser.username} (${loggedInUser.role})</strong></span>`;
                dom.feedback.className = "mt-auto p-4 bg-emerald-900 border border-emerald-500 rounded-lg text-center min-h-[60px] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]";
            } else {
                dom.feedback.innerHTML = `<span class="text-emerald-400 font-bold"><i class="fas fa-check-circle mr-2"></i> התחברות חוקית הצליחה כ-${loggedInUser.username}</span>`;
                dom.feedback.className = "mt-auto p-4 bg-emerald-900/30 border border-emerald-700 rounded-lg text-center min-h-[60px] flex flex-col items-center justify-center";
            }
            
        } else {
            // Login failed
            dom.feedback.innerHTML = `<span class="text-rose-400 font-bold"><i class="fas fa-ban mr-2"></i> התחברות נכשלה. שם משתמש או סיסמה שגויים.</span>`;
            dom.feedback.className = "mt-auto p-4 bg-rose-900/30 border border-rose-700 rounded-lg text-center min-h-[60px] flex flex-col items-center justify-center";
        }
    }

    init();
})();
