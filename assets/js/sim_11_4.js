// -----------------------------------------------------------------------------
// סימולציה 11.4: אינטראקציה עם מערכת ההפעלה (Environment Variables & Least Privilege)
// נושא: חטיפת נתיבים (PATH Hijacking) והורדת הרשאות (Privilege Dropping)
// -----------------------------------------------------------------------------

class Sim11_4 {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        // State variables
        this.state = {
            isRunning: false,
            currentUser: 'root', // 'root' or 'app_user'
            pathVar: '/usr/bin:/bin',
            isPathPoisoned: false,
            securityMode: 'naive', // 'naive' (doesn't drop privs, uses relative path) or 'secure' (drops privs, uses absolute path)
            logs: []
        };
        
        // Colors
        this.colors = {
            root: '#ef4444',    // red-500
            user: '#3b82f6',    // blue-500
            malware: '#f97316', // orange-500
            success: '#10b981', // emerald-500
            dark: '#0f172a'     // slate-900
        };

        this.initDOM();
        this.bindEvents();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl p-8 border border-slate-700 shadow-2xl relative overflow-hidden text-right" dir="rtl">
                
                <!-- Pedagogical Explanation -->
                <div class="relative z-10 mb-10">
                    <h3 class="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                        <svg class="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        התנסות מעשית: משתני סביבה והרשאות
                    </h3>
                    
                    <div class="bg-blue-900/20 border border-blue-500/30 rounded-xl p-6 text-slate-300 text-lg leading-relaxed shadow-inner">
                        <p class="mb-4">
                            <strong class="text-blue-300 text-xl block mb-2">מהות הסימולציה:</strong>
                            מערכת ההפעלה מספקת לכל תוכנית "סביבת עבודה" הכוללת משתני סביבה. החשוב שבהם הוא ה-<code>PATH</code>. כאשר תוכנית מבקשת להריץ את הפקודה <code class="bg-slate-800 px-1 rounded text-white">ls</code> מבלי לציין נתיב מדויק, המערכת מחפשת את קובץ ההפעלה בתוך התיקיות המפורטות ב-PATH, לפי סדר הופעתן.
                        </p>
                        <p class="mb-4">
                            אם האקר מצליח לשנות את משתנה ה-PATH של התוכנית (למשל, על ידי הוספת התיקייה <code>/tmp</code> להתחלה), הוא יכול לשתול שם תוכנה זדונית בשם <code>ls</code>. התוכנית שלכם תריץ את הקוד הזדוני במקום את פקודת המערכת האמיתית! ואם התוכנית שלכם רצה תחת הרשאות מנהל (Root) - ההאקר השתלט על השרת.
                        </p>
                        
                        <div class="bg-black/40 border-r-4 border-blue-500 p-4 rounded-l-lg mt-4">
                            <strong class="text-blue-300 font-bold mb-2 block">איך משתמשים?</strong>
                            <ul class="list-disc list-inside space-y-1 text-sm text-blue-100">
                                <li>התחילו בהרצת ה<strong>"קוד הנאיבי"</strong>, שרץ עם הרשאות Root וסומך על משתנה הסביבה PATH.</li>
                                <li>לחצו על הכפתור האדום כדי <strong>להרעיל את ה-PATH</strong> ולראות איך התוכנית נחטפת ומריצה תוכנה זדונית.</li>
                                <li>עברו למצב <strong>"קוד מאובטח"</strong>: ראו כיצד התוכנית מורידה הרשאות (Least Privilege) מיד בתחילת הריצה, ומשתמשת בנתיב מוחלט (Absolute path) כדי למנוע חטיפה.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <!-- Simulation Main UI -->
                <div class="relative z-10 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left Column: Operating System Environment -->
                    <div class="w-full lg:w-1/3 flex flex-col gap-4">
                        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg relative overflow-hidden h-full flex flex-col">
                            <h4 class="text-white font-bold text-lg mb-4 border-b border-slate-600 pb-2">סביבת מערכת ההפעלה</h4>
                            
                            <!-- Current User Identity -->
                            <div class="mb-6">
                                <label class="text-slate-400 text-xs font-bold block mb-2">זהות התהליך הנוכחי (Process Identity):</label>
                                <div id="sim11-4-uid-badge" class="flex items-center gap-3 bg-red-900/30 border border-red-500 p-3 rounded-lg transition-all duration-500">
                                    <div class="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white shadow-[0_0_15px_#ef4444]">
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                                    </div>
                                    <div>
                                        <div class="text-red-400 font-bold font-mono text-sm">UID: 0 (root)</div>
                                        <div class="text-slate-300 text-xs">הרשאות ניהול מלאות למערכת</div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Environment Variables -->
                            <div class="mb-4 flex-1">
                                <label class="text-slate-400 text-xs font-bold block mb-2">משתני סביבה (Environment Variables):</label>
                                <div class="bg-black/60 p-3 rounded-lg border border-slate-700 font-mono text-xs text-left text-slate-300 h-32 flex flex-col gap-1 relative overflow-hidden" dir="ltr">
                                    <div class="text-blue-300">USER=root</div>
                                    <div class="text-blue-300">HOME=/root</div>
                                    <div class="text-blue-300">PWD=/var/www/app</div>
                                    
                                    <!-- The PATH Variable -->
                                    <div class="mt-2 p-1 rounded transition-all duration-300 flex items-center flex-wrap" id="sim11-4-path-container">
                                        <span class="font-bold text-yellow-400">PATH=</span>
                                        <span id="sim11-4-path-val" class="text-green-400 transition-all">/usr/bin:/bin</span>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Attacker Control -->
                            <div class="mt-auto">
                                <button id="sim11-4-btn-poison" class="w-full bg-orange-600 hover:bg-orange-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg flex items-center justify-center gap-2 border border-orange-400">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                                    הרעל משתנה סביבה (PATH Injection)
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Column: File System Resolver -->
                    <div class="w-full lg:w-1/4 flex flex-col gap-4">
                        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg relative h-full flex flex-col">
                            <h4 class="text-white font-bold text-sm mb-4 border-b border-slate-600 pb-2 text-center">מערכת קבצים</h4>
                            
                            <div class="flex-1 flex flex-col justify-center gap-6 relative" dir="ltr">
                                
                                <!-- Search Highlight Line -->
                                <div id="sim11-4-search-line" class="absolute left-6 top-10 w-1 h-0 bg-yellow-400 transition-all duration-500 opacity-0 z-0 shadow-[0_0_10px_#facc15]"></div>
                                
                                <!-- Folder /tmp -->
                                <div class="bg-slate-900 border border-slate-700 p-3 rounded-lg flex items-center gap-3 relative z-10 transition-colors" id="sim11-4-fs-tmp">
                                    <svg class="w-8 h-8 text-slate-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"></path></svg>
                                    <div>
                                        <div class="text-xs text-slate-400 font-bold">/tmp/</div>
                                        <div class="text-orange-400 text-xs font-mono font-bold flex items-center gap-1 opacity-0 transition-opacity" id="sim11-4-fs-malware">
                                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                            ls (Malware)
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Folder /usr/bin -->
                                <div class="bg-slate-900 border border-slate-700 p-3 rounded-lg flex items-center gap-3 relative z-10 transition-colors" id="sim11-4-fs-usr">
                                    <svg class="w-8 h-8 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"></path></svg>
                                    <div>
                                        <div class="text-xs text-slate-400 font-bold">/usr/bin/</div>
                                        <div class="text-green-400 text-xs font-mono">ls (Legit)</div>
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                    </div>
                    
                    <!-- Right Column: Program Code & Execution -->
                    <div class="w-full lg:w-5/12 flex flex-col gap-4">
                        <div class="bg-slate-950 border border-slate-700 rounded-xl p-5 shadow-lg relative flex flex-col h-full">
                            
                            <div class="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                                <h4 class="text-white font-bold text-lg">קוד התוכנית הלגיטימית</h4>
                                <div class="flex bg-slate-900 rounded-lg p-1 border border-slate-700 w-48">
                                    <button id="sim11-4-mode-naive" class="flex-1 py-1 rounded text-xs font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50">נאיבי</button>
                                    <button id="sim11-4-mode-secure" class="flex-1 py-1 rounded text-xs font-bold transition-all text-slate-400 hover:text-white border border-transparent">מאובטח</button>
                                </div>
                            </div>
                            
                            <!-- Source Code View -->
                            <div class="bg-black/80 rounded-lg p-4 font-mono text-sm border border-slate-800 relative min-h-[160px] overflow-hidden" dir="ltr">
                                
                                <div id="sim11-4-code-naive" class="absolute inset-4 transition-opacity duration-300 opacity-100 flex flex-col gap-1">
                                    <div class="text-slate-500">/* App needs to list files */</div>
                                    <div class="text-slate-400">void <span class="text-blue-300">main</span>() {</div>
                                    <div class="pl-4 text-purple-400" id="sim11-4-line-n1">
                                        <span class="text-slate-500">// Runs as root!</span>
                                    </div>
                                    <div class="pl-4 text-slate-300" id="sim11-4-line-n2">
                                        <span class="text-blue-300">system</span>(<span class="text-green-300">"ls -la"</span>);
                                    </div>
                                    <div class="text-slate-400">}</div>
                                </div>
                                
                                <div id="sim11-4-code-secure" class="absolute inset-4 transition-opacity duration-300 opacity-0 pointer-events-none flex flex-col gap-1">
                                    <div class="text-slate-500">/* Secure App */</div>
                                    <div class="text-slate-400">void <span class="text-blue-300">main</span>() {</div>
                                    <div class="pl-4 text-yellow-300" id="sim11-4-line-s1">
                                        <span class="text-blue-300">setuid</span>(1000); <span class="text-slate-500">// Drop Privileges</span>
                                    </div>
                                    <div class="pl-4 text-slate-300" id="sim11-4-line-s2">
                                        <span class="text-blue-300">system</span>(<span class="text-green-300">"/usr/bin/ls -la"</span>); <span class="text-slate-500">// Absolute Path</span>
                                    </div>
                                    <div class="text-slate-400">}</div>
                                </div>
                            </div>
                            
                            <!-- Action Area -->
                            <div class="mt-4">
                                <button id="sim11-4-btn-execute" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg flex items-center justify-center gap-2 border border-blue-400">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    הפעל תוכנית
                                </button>
                            </div>
                            
                            <!-- Execution Log -->
                            <div class="mt-4 bg-black border border-slate-700 rounded-lg p-3 h-24 overflow-y-auto font-mono text-xs flex flex-col" id="sim11-4-logs">
                                <div class="text-slate-500 text-right font-sans mb-1 border-b border-slate-800 pb-1">פלט המערכת</div>
                                <!-- Logs -->
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const modeNaive = document.getElementById('sim11-4-mode-naive');
        const modeSecure = document.getElementById('sim11-4-mode-secure');
        
        modeNaive.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.securityMode = 'naive';
            
            modeNaive.className = 'flex-1 py-1 rounded text-xs font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50';
            modeSecure.className = 'flex-1 py-1 rounded text-xs font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            
            document.getElementById('sim11-4-code-naive').style.opacity = '1';
            document.getElementById('sim11-4-code-secure').style.opacity = '0';
            
            this.resetState();
            this.log('מצב: קוד נאיבי. סומך על מערכת ההפעלה.', 'info');
        });
        
        modeSecure.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.securityMode = 'secure';
            
            modeSecure.className = 'flex-1 py-1 rounded text-xs font-bold transition-all bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
            modeNaive.className = 'flex-1 py-1 rounded text-xs font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            
            document.getElementById('sim11-4-code-naive').style.opacity = '0';
            document.getElementById('sim11-4-code-secure').style.opacity = '1';
            
            this.resetState();
            this.log('מצב: קוד מאובטח. מבצע Principle of Least Privilege.', 'success');
        });

        // Poison PATH button
        const btnPoison = document.getElementById('sim11-4-btn-poison');
        btnPoison.addEventListener('click', () => {
            if (this.state.isRunning) return;
            
            this.state.isPathPoisoned = true;
            this.state.pathVar = '/tmp:/usr/bin:/bin';
            
            // Visual Updates
            const pathVal = document.getElementById('sim11-4-path-val');
            pathVal.innerHTML = `<span class="bg-orange-500/30 text-orange-400 px-1 border border-orange-500 rounded font-bold">/tmp</span>:/usr/bin:/bin`;
            
            document.getElementById('sim11-4-path-container').classList.add('bg-red-900/30', 'border', 'border-red-500');
            
            // Show malware in tmp
            document.getElementById('sim11-4-fs-malware').style.opacity = '1';
            
            btnPoison.disabled = true;
            btnPoison.className = 'w-full bg-slate-800 text-slate-500 py-3 rounded-lg font-bold border border-slate-700 flex items-center justify-center gap-2 cursor-not-allowed';
            btnPoison.innerHTML = 'משתנה הסביבה הורעל (PATH Hijacked)';
            
            this.log('התוקף הוסיף את תיקיית /tmp לתחילת ה-PATH!', 'warning');
        });

        // Execute Button
        document.getElementById('sim11-4-btn-execute').addEventListener('click', () => {
            if (!this.state.isRunning) this.executeProgram();
        });
    }

    resetState() {
        // We only reset the visual UI of execution, we don't reset the PATH poison status unless requested explicitly
        const logsContainer = document.getElementById('sim11-4-logs');
        logsContainer.innerHTML = '<div class="text-slate-500 text-right font-sans mb-1 border-b border-slate-800 pb-1">פלט המערכת</div>';
        
        this.resetUidToRoot();
        
        // Reset code highlights
        document.getElementById('sim11-4-line-n1').classList.remove('bg-slate-800');
        document.getElementById('sim11-4-line-n2').classList.remove('bg-slate-800');
        document.getElementById('sim11-4-line-s1').classList.remove('bg-slate-800');
        document.getElementById('sim11-4-line-s2').classList.remove('bg-slate-800');
        
        // Reset Search highlight
        const searchLine = document.getElementById('sim11-4-search-line');
        searchLine.style.opacity = '0';
        searchLine.style.height = '0';
        
        // Reset FS highlights
        document.getElementById('sim11-4-fs-tmp').className = 'bg-slate-900 border border-slate-700 p-3 rounded-lg flex items-center gap-3 relative z-10 transition-colors';
        document.getElementById('sim11-4-fs-usr').className = 'bg-slate-900 border border-slate-700 p-3 rounded-lg flex items-center gap-3 relative z-10 transition-colors';
    }
    
    resetUidToRoot() {
        this.state.currentUser = 'root';
        const badge = document.getElementById('sim11-4-uid-badge');
        badge.className = 'flex items-center gap-3 bg-red-900/30 border border-red-500 p-3 rounded-lg transition-all duration-500';
        badge.innerHTML = `
            <div class="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white shadow-[0_0_15px_#ef4444] transition-all">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <div>
                <div class="text-red-400 font-bold font-mono text-sm transition-all">UID: 0 (root)</div>
                <div class="text-slate-300 text-xs transition-all">הרשאות ניהול מלאות למערכת</div>
            </div>
        `;
    }

    log(message, type = 'info', ltr = true) {
        const logsContainer = document.getElementById('sim11-4-logs');
        const logEl = document.createElement('div');
        logEl.className = 'text-xs font-mono mb-1 ' + (ltr ? 'text-left' : 'text-right');
        logEl.dir = ltr ? 'ltr' : 'rtl';
        
        let color = '#94a3b8'; // slate-400
        let icon = '>';
        if (type === 'error') { color = '#ef4444'; icon = '[FATAL]'; }
        if (type === 'success') { color = '#4ade80'; icon = '[OK]'; }
        if (type === 'warning') { color = '#fbbf24'; icon = '[WARN]'; }
        
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
        logEl.innerHTML = `<span class="text-slate-600">[${time}]</span> <span style="color: ${color}">${icon} ${message}</span>`;
        
        logsContainer.appendChild(logEl);
        logsContainer.scrollTop = logsContainer.scrollHeight;
    }

    async executeProgram() {
        this.state.isRunning = true;
        this.resetState();
        
        this.log('Starting program execution...', 'info');
        await this.sleep(600);
        
        if (this.state.securityMode === 'naive') {
            // NAIVE EXECUTION
            const lineN2 = document.getElementById('sim11-4-line-n2');
            lineN2.classList.add('bg-slate-800');
            
            this.log('system("ls") called. Resolving via PATH...', 'info');
            await this.sleep(800);
            
            if (this.state.isPathPoisoned) {
                // Vulnerable + Poisoned
                this.log(`PATH is [${this.state.pathVar}]`, 'warning');
                this.log('Searching first directory: /tmp', 'info');
                
                // Visual search line
                const searchLine = document.getElementById('sim11-4-search-line');
                searchLine.style.opacity = '1';
                searchLine.style.height = '40px';
                
                await this.sleep(800);
                
                const fsTmp = document.getElementById('sim11-4-fs-tmp');
                fsTmp.classList.remove('bg-slate-900', 'border-slate-700');
                fsTmp.classList.add('bg-orange-900/50', 'border-orange-500');
                
                await this.sleep(500);
                
                this.log('Match found in /tmp/ls!', 'warning');
                this.log(`Executing /tmp/ls with UID=${this.state.currentUser === 'root' ? '0(root)' : '1000'}`, 'warning');
                
                await this.sleep(500);
                this.log('MALWARE EXECUTED AS ROOT! System compromised.', 'error');
                
                // Red flash
                this.container.querySelector('.bg-slate-900').classList.add('shadow-[0_0_50px_rgba(239,68,68,0.5)]');
                setTimeout(() => this.container.querySelector('.bg-slate-900').classList.remove('shadow-[0_0_50px_rgba(239,68,68,0.5)]'), 1000);
                
            } else {
                // Vulnerable but NOT poisoned
                this.log(`PATH is [${this.state.pathVar}]`, 'info');
                this.log('Searching first directory: /usr/bin', 'info');
                
                // Visual search line
                const searchLine = document.getElementById('sim11-4-search-line');
                searchLine.style.opacity = '1';
                searchLine.style.top = '7rem'; // approximate
                searchLine.style.height = '20px';
                
                await this.sleep(800);
                
                const fsUsr = document.getElementById('sim11-4-fs-usr');
                fsUsr.classList.remove('bg-slate-900', 'border-slate-700');
                fsUsr.classList.add('bg-emerald-900/30', 'border-emerald-500');
                
                await this.sleep(500);
                this.log('Match found in /usr/bin/ls.', 'success');
                this.log('Command executed successfully.', 'success');
            }
            
        } else {
            // SECURE EXECUTION
            const lineS1 = document.getElementById('sim11-4-line-s1');
            lineS1.classList.add('bg-slate-800');
            
            this.log('Calling setuid(1000) - Dropping privileges.', 'info');
            await this.sleep(1000);
            
            // Drop Privileges Visually
            this.state.currentUser = 'app_user';
            const badge = document.getElementById('sim11-4-uid-badge');
            badge.className = 'flex items-center gap-3 bg-blue-900/30 border border-blue-500 p-3 rounded-lg transition-all duration-500';
            badge.innerHTML = `
                <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-[0_0_15px_#3b82f6] transition-all">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                </div>
                <div>
                    <div class="text-blue-400 font-bold font-mono text-sm transition-all">UID: 1000 (app_user)</div>
                    <div class="text-slate-300 text-xs transition-all">הרשאות מוגבלות (Standard)</div>
                </div>
            `;
            this.log('Privileges dropped successfully.', 'success');
            
            await this.sleep(800);
            
            lineS1.classList.remove('bg-slate-800');
            const lineS2 = document.getElementById('sim11-4-line-s2');
            lineS2.classList.add('bg-slate-800');
            
            this.log('system("/usr/bin/ls") called with Absolute Path.', 'info');
            this.log('Bypassing PATH variable completely...', 'info');
            
            await this.sleep(800);
            
            // Visual jump directly to /usr/bin
            const fsUsr = document.getElementById('sim11-4-fs-usr');
            fsUsr.classList.remove('bg-slate-900', 'border-slate-700');
            fsUsr.classList.add('bg-emerald-900/30', 'border-emerald-500');
            
            await this.sleep(500);
            this.log('Executing /usr/bin/ls directly.', 'success');
            
            // Note about privilege
            if (this.state.isPathPoisoned) {
                this.log('Even though PATH was poisoned, the attack failed!', 'success');
            }
        }
        
        this.state.isRunning = false;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Safe Initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Sim11_4('sim-11-4-container'));
} else {
    new Sim11_4('sim-11-4-container');
}
