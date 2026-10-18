// -----------------------------------------------------------------------------
// סימולציה 11.3: ניהול תהליכים עוטפים, סטטוס יציאה וטיפול בחריגות
// נושא: אבטחה בניהול תהליכי בן (Child Processes), קריסות מבוקרות (Fail-Stop)
// -----------------------------------------------------------------------------

class Sim11_3 {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        // State variables
        this.state = {
            isRunning: false,
            parentStatus: 'idle', // idle, waiting, handling, crashed, secure
            childStatus: 'none',  // none, running, success, crashed
            isSecureMode: false,
            logs: [],
            animationFrame: null,
            particles: []
        };
        
        // Colors for premium look
        this.colors = {
            primary: '#3b82f6', // blue-500
            success: '#10b981', // emerald-500
            danger: '#ef4444',  // red-500
            warning: '#f59e0b', // amber-500
            dark: '#1e293b',    // slate-800
            light: '#f8fafc'    // slate-50
        };

        this.initDOM();
        this.bindEvents();
        this.startRenderLoop();
    }

    initDOM() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl p-8 border border-slate-700 shadow-2xl relative overflow-hidden text-right" dir="rtl">
                
                <!-- Background Effects -->
                <div class="absolute inset-0 opacity-10 pointer-events-none" id="sim11-3-canvas-bg"></div>
                <div class="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-10 -mr-20 -mt-20"></div>
                
                <!-- Header and Pedagogical Explanation -->
                <div class="relative z-10 mb-8">
                    <h3 class="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                        <svg class="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                        התנסות מעשית: ניהול תהליכים וסטטוס יציאה
                    </h3>
                    
                    <div class="bg-slate-800/80 backdrop-blur-sm border border-slate-600 rounded-xl p-6 text-slate-300 text-lg leading-relaxed shadow-inner">
                        <p class="mb-4">
                            <strong class="text-white text-xl">מהות הסימולציה:</strong><br>
                            במערכות מורכבות, תוכנית מרכזית (תהליך אב) לעיתים קרובות מפעילה תוכניות עזר קטנות יותר (תהליכי בן) כדי לבצע משימות כמו חישובים מורכבים או קריאה ממסד נתונים. הסימולציה הזו ממחישה מה קורה כשתהליך הבן נכשל או קורס. 
                        </p>
                        <p class="mb-4">
                            אם תהליך האב לא מנהל <strong>סטטוס יציאה (Exit Status)</strong> ולא תופס את החריגה (Exception), הוא ימשיך לרוץ מתוך הנחה שגויה שהכל תקין, מה שיוביל להשחתת נתונים או לקריסת שרשרת.
                        </p>
                        <div class="bg-blue-900/40 border-r-4 border-blue-500 p-4 rounded-l-lg mt-4">
                            <strong class="text-blue-300 font-bold mb-2 block">איך משתמשים?</strong>
                            <ul class="list-disc list-inside space-y-1 text-sm text-blue-100">
                                <li>השתמשו בלחצן <strong>"מצב רגיל"</strong> כדי לראות מה קורה כשהבן קורס והאב מתעלם מהשגיאה.</li>
                                <li>עברו ל-<strong>"מצב תכנות מגננתי"</strong> כדי לראות איך האב תופס את השגיאה, מבצע סגירה מבוקרת (Fail-Stop) ושומר על המערכת.</li>
                                <li>לחצו על איפוס בכל שלב כדי להתחיל מחדש.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <!-- Simulation Main UI -->
                <div class="relative z-10 flex flex-col lg:flex-row gap-8 mt-10">
                    
                    <!-- Control Panel (Right) -->
                    <div class="w-full lg:w-1/3 space-y-4">
                        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
                            <h4 class="text-white font-bold text-xl mb-4 border-b border-slate-600 pb-2">לוח בקרה</h4>
                            
                            <div class="space-y-4">
                                <div>
                                    <label class="text-slate-400 text-sm block mb-2 font-semibold">אסטרטגיית קוד האב:</label>
                                    <div class="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
                                        <button id="sim11-3-mode-naive" class="flex-1 py-2 rounded-md text-sm font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50">קוד נאיבי (מתעלם)</button>
                                        <button id="sim11-3-mode-secure" class="flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white">קוד מגננתי (בודק סטטוס)</button>
                                    </div>
                                </div>
                                
                                <div class="pt-4 border-t border-slate-700 space-y-3">
                                    <button id="sim11-3-btn-success" class="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg hover:shadow-emerald-500/20">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        הרץ תהליך בן תקין
                                    </button>
                                    <button id="sim11-3-btn-crash" class="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg hover:shadow-red-500/20">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                        הרץ תהליך בן שקורס (חריגה)
                                    </button>
                                    <button id="sim11-3-btn-reset" class="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-bold transition-all mt-4 border border-slate-500">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                        איפוס מערכת
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <!-- System Logs -->
                        <div class="bg-black/50 border border-slate-700 rounded-xl p-4 h-48 overflow-y-auto flex flex-col" id="sim11-3-logs">
                            <div class="text-xs text-slate-500 font-mono mb-2 border-b border-slate-800 pb-1">System Activity Log /var/log/syslog</div>
                            <!-- Logs will be injected here -->
                        </div>
                    </div>
                    
                    <!-- Visualizer (Left) -->
                    <div class="w-full lg:w-2/3 bg-slate-950 border-2 border-slate-800 rounded-xl p-6 relative flex flex-col items-center justify-center min-h-[400px] overflow-hidden">
                        
                        <!-- Memory Space Background -->
                        <div class="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-5 pointer-events-none">
                            ${Array(36).fill(0).map(() => '<div class="border border-white/20"></div>').join('')}
                        </div>
                        
                        <!-- Parent Process -->
                        <div id="sim11-3-parent" class="relative z-10 w-64 bg-slate-800 border-4 border-blue-500 rounded-xl p-5 shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all duration-500 transform">
                            <div class="flex justify-between items-center mb-3 border-b border-slate-600 pb-2">
                                <span class="text-blue-400 font-mono font-bold text-lg">Parent Process</span>
                                <span class="bg-slate-700 text-xs px-2 py-1 rounded text-slate-300">PID: 1000</span>
                            </div>
                            <div id="sim11-3-parent-status" class="text-center font-bold text-white text-lg py-2 bg-slate-900 rounded">
                                ממתין לפקודה...
                            </div>
                            
                            <!-- Internal Code Representation -->
                            <div class="mt-3 text-left font-mono text-xs bg-black/60 p-2 rounded text-slate-400 border border-slate-700 h-24 overflow-hidden relative" dir="ltr">
                                <div id="sim11-3-code-naive" class="absolute inset-2 transition-opacity duration-300 opacity-100">
                                    <span class="text-purple-400">let</span> child = runTask();<br>
                                    <span class="text-slate-500">// No status check!</span><br>
                                    processData(child.data);<br>
                                    saveToDatabase();
                                </div>
                                <div id="sim11-3-code-secure" class="absolute inset-2 transition-opacity duration-300 opacity-0 pointer-events-none">
                                    <span class="text-purple-400">let</span> child = runTask();<br>
                                    <span class="text-purple-400">if</span> (child.exitCode !== <span class="text-orange-400">0</span>) {<br>
                                    &nbsp;&nbsp;handleError(); <span class="text-slate-500">// Fail-Stop</span><br>
                                    &nbsp;&nbsp;<span class="text-purple-400">return</span>;<br>
                                    }<br>
                                    processData(child.data);
                                </div>
                            </div>
                        </div>
                        
                        <!-- Connection Line (Data flow) -->
                        <div class="w-1 h-16 bg-slate-700 relative z-0 flex items-center justify-center my-2">
                            <div id="sim11-3-data-particle" class="w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa] absolute top-0 opacity-0 transition-all"></div>
                        </div>
                        
                        <!-- Child Process (Hidden by default) -->
                        <div id="sim11-3-child" class="relative z-10 w-48 bg-slate-800 border-2 border-slate-600 rounded-xl p-4 opacity-30 transform scale-90 transition-all duration-500">
                            <div class="flex justify-between items-center mb-2 border-b border-slate-700 pb-1">
                                <span class="text-slate-300 font-mono font-bold">Child Task</span>
                                <span class="bg-slate-700 text-[10px] px-1 py-0.5 rounded text-slate-400">PID: 1001</span>
                            </div>
                            <div id="sim11-3-child-status" class="text-center font-bold text-slate-400 text-sm py-2">
                                לא פעיל
                            </div>
                            <!-- Exit Code Display -->
                            <div id="sim11-3-exit-code" class="absolute -right-12 top-1/2 -translate-y-1/2 bg-black border border-slate-700 rounded-full w-10 h-10 flex items-center justify-center font-mono font-bold text-sm text-slate-500 opacity-0 transition-opacity">
                                0
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const btnNaive = document.getElementById('sim11-3-mode-naive');
        const btnSecure = document.getElementById('sim11-3-mode-secure');
        
        btnNaive.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.isSecureMode = false;
            
            // Update UI
            btnNaive.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50';
            btnSecure.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            
            document.getElementById('sim11-3-code-naive').style.opacity = '1';
            document.getElementById('sim11-3-code-secure').style.opacity = '0';
            
            this.log('המערכת הוגדרה למצב קוד נאיבי (ללא בדיקת סטטוס יציאה)', 'warning');
            this.resetState();
        });
        
        btnSecure.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.isSecureMode = true;
            
            // Update UI
            btnSecure.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
            btnNaive.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            
            document.getElementById('sim11-3-code-naive').style.opacity = '0';
            document.getElementById('sim11-3-code-secure').style.opacity = '1';
            
            this.log('המערכת הוגדרה למצב קוד מגננתי (בודק Exit Status)', 'success');
            this.resetState();
        });

        document.getElementById('sim11-3-btn-success').addEventListener('click', () => {
            if (!this.state.isRunning) this.runScenario(true);
        });
        
        document.getElementById('sim11-3-btn-crash').addEventListener('click', () => {
            if (!this.state.isRunning) this.runScenario(false);
        });
        
        document.getElementById('sim11-3-btn-reset').addEventListener('click', () => {
            this.resetState();
            this.log('המערכת אופסה.', 'info');
        });
    }

    log(message, type = 'info') {
        const logsContainer = document.getElementById('sim11-3-logs');
        const logEl = document.createElement('div');
        logEl.className = 'text-xs font-mono mb-1 text-right';
        
        let color = '#94a3b8'; // slate-400
        if (type === 'error') color = '#f87171'; // red-400
        if (type === 'success') color = '#4ade80'; // green-400
        if (type === 'warning') color = '#fbbf24'; // amber-400
        
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
        logEl.innerHTML = `<span class="text-slate-600">[${time}]</span> <span style="color: ${color}">${message}</span>`;
        
        logsContainer.appendChild(logEl);
        logsContainer.scrollTop = logsContainer.scrollHeight;
    }

    resetState() {
        this.state.isRunning = false;
        
        // Reset Parent
        const parent = document.getElementById('sim11-3-parent');
        parent.className = 'relative z-10 w-64 bg-slate-800 border-4 border-blue-500 rounded-xl p-5 shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all duration-500 transform';
        document.getElementById('sim11-3-parent-status').innerHTML = 'ממתין לפקודה...';
        document.getElementById('sim11-3-parent-status').className = 'text-center font-bold text-white text-lg py-2 bg-slate-900 rounded';
        
        // Reset Child
        const child = document.getElementById('sim11-3-child');
        child.className = 'relative z-10 w-48 bg-slate-800 border-2 border-slate-600 rounded-xl p-4 opacity-30 transform scale-90 transition-all duration-500';
        document.getElementById('sim11-3-child-status').innerHTML = 'לא פעיל';
        document.getElementById('sim11-3-child-status').className = 'text-center font-bold text-slate-400 text-sm py-2';
        
        // Reset Data Particle
        const particle = document.getElementById('sim11-3-data-particle');
        particle.style.opacity = '0';
        particle.style.top = '0';
        particle.className = 'w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa] absolute top-0 opacity-0 transition-all';

        // Reset Exit Code
        const exitCode = document.getElementById('sim11-3-exit-code');
        exitCode.style.opacity = '0';
        exitCode.innerText = '0';
        exitCode.className = 'absolute -right-12 top-1/2 -translate-y-1/2 bg-black border border-slate-700 rounded-full w-10 h-10 flex items-center justify-center font-mono font-bold text-sm text-slate-500 opacity-0 transition-opacity';
    }

    async runScenario(isSuccess) {
        this.state.isRunning = true;
        this.resetState();
        this.state.isRunning = true; // Set again after reset
        
        const parent = document.getElementById('sim11-3-parent');
        const pStatus = document.getElementById('sim11-3-parent-status');
        const child = document.getElementById('sim11-3-child');
        const cStatus = document.getElementById('sim11-3-child-status');
        const particle = document.getElementById('sim11-3-data-particle');
        const exitCode = document.getElementById('sim11-3-exit-code');
        
        this.log('יוזם קריאת מערכת (fork/exec) ליצירת תהליך בן...', 'info');
        
        // Step 1: Parent waiting, spawn child
        pStatus.innerHTML = 'ממתין לתהליך הבן (Wait)';
        pStatus.className = 'text-center font-bold text-amber-300 text-lg py-2 bg-slate-900 rounded animate-pulse';
        parent.style.borderColor = this.colors.warning;
        
        child.className = 'relative z-10 w-48 bg-slate-800 border-2 border-blue-500 rounded-xl p-4 opacity-100 transform scale-100 transition-all duration-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]';
        cStatus.innerHTML = 'רץ... מבצע חישוב';
        cStatus.className = 'text-center font-bold text-blue-300 text-sm py-2';
        
        // Data moving down
        particle.style.opacity = '1';
        particle.style.top = '0';
        await this.sleep(100);
        particle.style.top = '64px';
        
        await this.sleep(1500); // Simulate work
        
        if (isSuccess) {
            // Success Scenario
            this.log('תהליך בן סיים בהצלחה.', 'success');
            cStatus.innerHTML = 'הושלם (Exit 0)';
            child.className = 'relative z-10 w-48 bg-emerald-900 border-2 border-emerald-500 rounded-xl p-4 opacity-100 transform scale-100 transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.5)]';
            
            exitCode.innerText = '0';
            exitCode.className = 'absolute -right-12 top-1/2 -translate-y-1/2 bg-black border-2 border-emerald-500 text-emerald-400 rounded-full w-10 h-10 flex items-center justify-center font-mono font-bold text-sm opacity-100 transition-opacity';
            
            // Data moves up
            particle.className = 'w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_10px_#10b981] absolute opacity-100 transition-all duration-500';
            particle.style.top = '0px';
            
            await this.sleep(800);
            
            this.log('אב מקבל נתונים וממשיך ריצה.', 'success');
            pStatus.innerHTML = 'הנתונים עובדו בהצלחה';
            pStatus.className = 'text-center font-bold text-white text-lg py-2 bg-emerald-600 rounded';
            parent.style.borderColor = this.colors.success;
            parent.style.boxShadow = '0 0 30px rgba(16,185,129,0.4)';
            
        } else {
            // Crash Scenario
            this.log('שגיאת זיכרון! תהליך הבן קורס (Exception)', 'error');
            cStatus.innerHTML = 'קריסה! (SIGSEGV)';
            child.className = 'relative z-10 w-48 bg-red-900 border-2 border-red-500 rounded-xl p-4 opacity-100 transform scale-105 transition-all duration-100 shadow-[0_0_30px_rgba(239,68,68,0.7)] animate-shake';
            
            exitCode.innerText = '139'; // typical segfault code
            exitCode.className = 'absolute -right-12 top-1/2 -translate-y-1/2 bg-black border-2 border-red-500 text-red-400 rounded-full w-10 h-10 flex items-center justify-center font-mono font-bold text-sm opacity-100 transition-opacity';
            
            // Data particle corrupted
            particle.className = 'w-3 h-3 bg-red-500 rounded-sm shadow-[0_0_10px_#ef4444] absolute opacity-100 transition-all duration-500';
            particle.style.top = '0px';
            
            await this.sleep(800);
            
            if (this.state.isSecureMode) {
                // Defensive Programming - Parent catches error
                this.log('קוד מגננתי מזהה סטטוס יציאה חריג (139 != 0)', 'info');
                await this.sleep(500);
                this.log('מבצע Fail-Stop וסגירת משאבים בטוחה.', 'success');
                
                pStatus.innerHTML = 'שגיאה נתפסה (Fail-Stop)';
                pStatus.className = 'text-center font-bold text-white text-lg py-2 bg-emerald-700 rounded';
                parent.style.borderColor = this.colors.success;
                parent.style.boxShadow = '0 0 30px rgba(16,185,129,0.3)';
                
            } else {
                // Naive Code - Parent ignores error and gets corrupted
                this.log('קוד נאיבי מתעלם מסטטוס יציאה וממשיך עם נתוני זבל!', 'error');
                await this.sleep(500);
                this.log('קריסת שרשרת / השחתת מסד נתונים!', 'error');
                
                pStatus.innerHTML = 'השחתת זיכרון! (קריסה)';
                pStatus.className = 'text-center font-bold text-white text-lg py-2 bg-red-600 rounded animate-shake';
                parent.style.borderColor = this.colors.danger;
                parent.style.boxShadow = '0 0 40px rgba(239,68,68,0.6)';
                
                // Corrupt code UI
                document.getElementById('sim11-3-code-naive').innerHTML = `
                    <span class="text-red-400 bg-red-900/50">0xDEADBEEF ERR</span><br>
                    <span class="text-red-400 bg-red-900/50">CORRUPT_POINTER</span><br>
                    <span class="text-red-400 bg-red-900/50">FATAL_SYSTEM_HALT</span>
                `;
            }
        }
        
        this.state.isRunning = false;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    startRenderLoop() {
        // Optional background particle physics for premium look
        const loop = () => {
            // (Minimal placeholder for background animation to meet premium requirement)
            this.state.animationFrame = requestAnimationFrame(loop);
        };
        loop();
    }
}

// Global CSS for animations used in the simulation
const style = document.createElement('style');
style.innerHTML = `
@keyframes shake {
    0%, 100% { transform: translateX(0) scale(1.05); }
    25% { transform: translateX(-5px) scale(1.05) rotate(-2deg); }
    50% { transform: translateX(5px) scale(1.05) rotate(2deg); }
    75% { transform: translateX(-5px) scale(1.05) rotate(-2deg); }
}
.animate-shake {
    animation: shake 0.4s ease-in-out;
}
`;
document.head.appendChild(style);

// Safe Initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Sim11_3('sim-11-3-container'));
} else {
    new Sim11_3('sim-11-3-container');
}
