// -----------------------------------------------------------------------------
// סימולציה 11.5: מתקפות XSS, קנוניקליזציה ופלט מאובטח (Common Origin Assumption)
// נושא: הדגמה ויזואלית של הזרקת קוד (XSS) לעומת סינון וקידוד ישויות (HTML Encoding)
// -----------------------------------------------------------------------------

class Sim11_5 {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        // State variables
        this.state = {
            isRunning: false,
            securityMode: 'naive', // naive, secure
            maliciousPayload: `<script>stealCookies();</script>`,
            cleanPayload: `תגובה לגיטימית ורגילה`,
            databaseContent: '',
            cookiesStolen: false,
            logs: []
        };
        
        // Colors
        this.colors = {
            primary: '#8b5cf6', // violet-500
            success: '#10b981', // emerald-500
            danger: '#ef4444',  // red-500
            dark: '#0f172a',    // slate-900
            browser: '#ffffff'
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
                        <svg class="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        התנסות מעשית: מלכודת הפלט (XSS)
                    </h3>
                    
                    <div class="bg-purple-900/20 border border-purple-500/30 rounded-xl p-6 text-slate-300 text-lg leading-relaxed shadow-inner">
                        <p class="mb-4">
                            <strong class="text-purple-300 text-xl block mb-2">מהות הסימולציה:</strong>
                            מתקפת תסריט חוצה-אתרים (XSS) מנצלת את <strong>הנחת המקור המשותף</strong>. הדפדפן שלכם סומך על הקוד שהוא מקבל מהשרת. אם תוקף מצליח לשמור קוד זדוני (כמו סקריפט לגניבת עוגיות) בתוך מסד הנתונים של האתר (למשל, כתגובה בפורום), השרת עלול למשוך את הקוד הזה ולהציג אותו <em>כמות שהוא</em> (RAW) למשתמשים אחרים.
                        </p>
                        <p class="mb-4">
                            מכיוון שהדפדפן לא יודע להבדיל בין קוד לגיטימי שהמתכנת כתב לבין הקוד הזדוני שהתוקף שתל, הוא פשוט מריץ אותו. הפתרון? <strong>HTML Encoding (סינון וקידוד ישויות)</strong>. התהליך ממיר תווים מסוכנים כמו <code>&lt;</code> לייצוג הטקסטואלי הבטוח שלהם <code>&amp;lt;</code>.
                        </p>
                        
                        <div class="bg-black/40 border-r-4 border-purple-500 p-4 rounded-l-lg mt-4">
                            <strong class="text-purple-300 font-bold mb-2 block">איך משתמשים?</strong>
                            <ul class="list-disc list-inside space-y-1 text-sm text-purple-100">
                                <li>בחרו האם לשלוח תגובה תמימה או מטען זדוני (Payload).</li>
                                <li>ב-<strong>מצב נאיבי</strong>, תראו איך הפלט מוזרק ישירות לדפדפן ופורץ אותו.</li>
                                <li>ב-<strong>מצב מאובטח (Encoding)</strong>, תראו איך סינון הפלט מנטרל את הפקודה ומציג אותה כטקסט פשוט ובלתי מזיק.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <!-- Simulation Main UI -->
                <div class="relative z-10 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left Column: Hacker & Server -->
                    <div class="w-full lg:w-1/2 flex flex-col gap-6">
                        
                        <!-- Hacker Input Area -->
                        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-orange-500"></div>
                            <h4 class="text-orange-400 font-bold text-lg mb-4 flex items-center gap-2">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                                שלב 1: הזנת קלט (תוקף / משתמש)
                            </h4>
                            
                            <div class="mb-4">
                                <label class="text-slate-400 text-xs block mb-2 font-mono">Payload Selection:</label>
                                <div class="flex gap-2">
                                    <button id="sim11-5-btn-clean" class="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-2 rounded text-sm font-bold transition-colors">תגובה תמימה</button>
                                    <button id="sim11-5-btn-malicious" class="flex-1 bg-orange-900/50 hover:bg-orange-600 border border-orange-500/50 text-orange-200 py-2 rounded text-sm font-bold transition-colors">קוד זדוני (XSS)</button>
                                </div>
                            </div>
                            
                            <div class="bg-black/60 p-3 rounded-lg border border-slate-700 mb-4 h-16 font-mono text-sm text-left flex items-center" dir="ltr">
                                <span class="text-green-400 mr-2">></span> 
                                <span id="sim11-5-input-display" class="text-slate-300">תגובה לגיטימית ורגילה</span>
                            </div>
                            
                            <button id="sim11-5-btn-send" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg flex items-center justify-center gap-2">
                                שלח לשרת 
                                <svg class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                            </button>
                        </div>

                        <!-- Server & Database Area -->
                        <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg relative overflow-hidden flex-1">
                            <div class="absolute top-0 right-0 w-2 h-full bg-blue-500"></div>
                            <h4 class="text-blue-400 font-bold text-lg mb-4 flex items-center gap-2">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                                שלב 2: עיבוד שרת ומסד נתונים
                            </h4>
                            
                            <div class="mb-4">
                                <label class="text-slate-400 text-xs block mb-2 font-mono">Output Security Policy:</label>
                                <div class="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
                                    <button id="sim11-5-mode-naive" class="flex-1 py-2 rounded-md text-sm font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50">פלט גולמי (Raw)</button>
                                    <button id="sim11-5-mode-secure" class="flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white border border-transparent">סינון ובקרת HTML</button>
                                </div>
                            </div>
                            
                            <div class="bg-black/60 p-4 rounded-lg border border-slate-700 h-28 font-mono text-xs text-left overflow-hidden flex flex-col justify-center" dir="ltr">
                                <div class="text-slate-500 mb-1">// Database Record #402</div>
                                <div id="sim11-5-db-content" class="text-yellow-300 opacity-50 break-all transition-opacity">Empty</div>
                            </div>
                            
                            <div id="sim11-5-server-status" class="mt-4 text-center text-sm font-bold text-slate-400 bg-slate-900 py-2 rounded">ממתין לבקשות...</div>
                        </div>
                        
                    </div>
                    
                    <!-- Right Column: Victim Browser -->
                    <div class="w-full lg:w-1/2">
                        <div class="bg-slate-300 rounded-xl shadow-2xl relative overflow-hidden h-full flex flex-col border border-slate-400">
                            
                            <!-- Browser Chrome -->
                            <div class="bg-slate-200 border-b border-slate-300 p-3 flex items-center gap-3">
                                <div class="flex gap-1.5">
                                    <div class="w-3 h-3 rounded-full bg-red-400"></div>
                                    <div class="w-3 h-3 rounded-full bg-yellow-400"></div>
                                    <div class="w-3 h-3 rounded-full bg-green-400"></div>
                                </div>
                                <div class="bg-white rounded-md flex-1 text-center text-xs py-1 text-slate-500 font-mono shadow-sm flex items-center justify-center gap-2">
                                    <svg class="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"></path></svg>
                                    https://secure-forum.com/post/402
                                </div>
                            </div>
                            
                            <!-- Browser Viewport -->
                            <div id="sim11-5-browser-viewport" class="bg-white flex-1 p-6 relative transition-all duration-300">
                                <h1 class="text-2xl font-bold text-slate-800 mb-2 border-b pb-2">דיון אבטחה מרכזי</h1>
                                <p class="text-slate-600 mb-6">ברוכים הבאים לפורום! הנה התגובות האחרונות:</p>
                                
                                <!-- User Comment -->
                                <div class="bg-slate-50 border border-slate-200 rounded p-4 mb-4">
                                    <div class="font-bold text-blue-800 mb-1 text-sm">משתמש_אנונימי כתב:</div>
                                    
                                    <!-- THIS IS WHERE THE OUTPUT GOES -->
                                    <div id="sim11-5-comment-box" class="text-slate-800 break-words min-h-[3rem] p-2 bg-white border border-dashed border-slate-300 rounded font-mono text-sm transition-all" dir="ltr">
                                        ...
                                    </div>
                                </div>
                                
                                <!-- Cookie Display (to show if stolen) -->
                                <div class="absolute bottom-4 left-4 right-4 p-3 bg-slate-100 rounded-lg border border-slate-200 shadow-inner flex justify-between items-center" dir="ltr">
                                    <div class="flex items-center gap-2">
                                        <svg class="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20"><path d="M19.168 11.083C19.689 12.392 20 13.824 20 15.333c0 2.577-2.09 4.667-4.667 4.667h-1.425C13.204 19.333 12.518 19 11.75 19h-3.5c-.768 0-1.454.333-2.158 1H4.667C2.09 20 0 17.91 0 15.333c0-1.509.311-2.941.832-4.25.132-.332.417-.583.774-.683 2.193-.615 4.073-1.895 5.372-3.666a.833.833 0 011.026-.29c.671.306 1.399.5 2.163.541.488.026.963.09 1.417.185a.833.833 0 01.62.66c.203.955.674 1.835 1.349 2.553.518.55 1.156 1.002 1.874 1.32.327.145.71.1.999-.126z"></path></svg>
                                        <span class="text-xs font-bold text-slate-500">SESSION COOKIE:</span>
                                    </div>
                                    <span id="sim11-5-cookie-val" class="font-mono text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">auth_token=8f92a4b1</span>
                                </div>
                                
                                <!-- Alert Overlay (Hidden by default) -->
                                <div id="sim11-5-alert-overlay" class="absolute inset-0 bg-red-900/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300">
                                    <div class="bg-black border-2 border-red-500 p-6 rounded-xl shadow-[0_0_50px_red] max-w-[80%] text-center transform scale-90 transition-transform duration-300" id="sim11-5-alert-box">
                                        <svg class="w-16 h-16 text-red-500 mx-auto mb-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                        <h2 class="text-white text-2xl font-bold mb-2">XSS Attack Successful!</h2>
                                        <p class="text-red-400 font-mono text-sm break-words">document.cookie has been accessed and exfiltrated to attacker server.</p>
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
        `;
    }

    bindEvents() {
        const btnClean = document.getElementById('sim11-5-btn-clean');
        const btnMalicious = document.getElementById('sim11-5-btn-malicious');
        const inputDisplay = document.getElementById('sim11-5-input-display');
        
        let currentPayload = this.state.cleanPayload;
        
        btnClean.addEventListener('click', () => {
            if (this.state.isRunning) return;
            currentPayload = this.state.cleanPayload;
            
            btnClean.className = 'flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 py-2 rounded text-sm font-bold transition-colors border border-slate-500';
            btnMalicious.className = 'flex-1 bg-slate-800 hover:bg-slate-700 text-slate-500 py-2 rounded text-sm font-bold transition-colors border border-transparent';
            
            inputDisplay.innerText = currentPayload;
            inputDisplay.className = 'text-emerald-400';
        });
        
        btnMalicious.addEventListener('click', () => {
            if (this.state.isRunning) return;
            currentPayload = this.state.maliciousPayload;
            
            btnMalicious.className = 'flex-1 bg-orange-900/50 hover:bg-orange-600 border border-orange-500/50 text-orange-200 py-2 rounded text-sm font-bold transition-colors';
            btnClean.className = 'flex-1 bg-slate-800 hover:bg-slate-700 text-slate-500 py-2 rounded text-sm font-bold transition-colors border border-transparent';
            
            inputDisplay.innerText = currentPayload;
            inputDisplay.className = 'text-orange-400 animate-pulse';
        });

        // Security Modes
        const modeNaive = document.getElementById('sim11-5-mode-naive');
        const modeSecure = document.getElementById('sim11-5-mode-secure');
        
        modeNaive.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.securityMode = 'naive';
            
            modeNaive.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all bg-red-500/20 text-red-300 border border-red-500/50';
            modeSecure.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            this.resetBrowser();
        });
        
        modeSecure.addEventListener('click', () => {
            if (this.state.isRunning) return;
            this.state.securityMode = 'secure';
            
            modeSecure.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
            modeNaive.className = 'flex-1 py-2 rounded-md text-sm font-bold transition-all text-slate-400 hover:text-white border border-transparent';
            this.resetBrowser();
        });

        // Send logic
        document.getElementById('sim11-5-btn-send').addEventListener('click', () => {
            if (!this.state.isRunning) this.executeFlow(currentPayload);
        });
    }

    resetBrowser() {
        document.getElementById('sim11-5-comment-box').innerText = '...';
        document.getElementById('sim11-5-comment-box').innerHTML = '...'; // Reset both ways
        
        const overlay = document.getElementById('sim11-5-alert-overlay');
        overlay.style.opacity = '0';
        overlay.classList.add('pointer-events-none');
        
        const alertBox = document.getElementById('sim11-5-alert-box');
        alertBox.style.transform = 'scale(0.9)';
        
        const cookie = document.getElementById('sim11-5-cookie-val');
        cookie.innerText = 'auth_token=8f92a4b1';
        cookie.className = 'font-mono text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded transition-colors';
        
        document.getElementById('sim11-5-db-content').style.opacity = '0.5';
        document.getElementById('sim11-5-db-content').className = 'text-slate-600 opacity-50 break-all transition-opacity';
        document.getElementById('sim11-5-db-content').innerText = 'Empty';
        
        document.getElementById('sim11-5-server-status').innerText = 'ממתין לבקשות...';
        document.getElementById('sim11-5-server-status').className = 'mt-4 text-center text-sm font-bold text-slate-400 bg-slate-900 py-2 rounded transition-colors';
    }

    encodeHTML(str) {
        return str.replace(/[\u00A0-\u9999<>\&]/g, function(i) {
            return '&#'+i.charCodeAt(0)+';';
        });
    }

    async executeFlow(payload) {
        this.state.isRunning = true;
        this.resetBrowser();
        
        const srvStatus = document.getElementById('sim11-5-server-status');
        const dbContent = document.getElementById('sim11-5-db-content');
        const commentBox = document.getElementById('sim11-5-comment-box');
        
        // 1. Data goes to server
        srvStatus.innerText = 'מקבל נתונים שומר במסד...';
        srvStatus.className = 'mt-4 text-center text-sm font-bold text-blue-300 bg-blue-900/30 border border-blue-500/50 py-2 rounded transition-colors';
        
        await this.sleep(800);
        
        // 2. Data in DB
        dbContent.innerText = payload;
        dbContent.className = payload.includes('<script>') ? 'text-orange-400 font-bold opacity-100 break-all transition-opacity' : 'text-emerald-400 opacity-100 break-all transition-opacity';
        
        await this.sleep(1000);
        
        // 3. Server renders response to Victim Browser
        srvStatus.innerText = 'מייצר דף HTML ללקוח הבא...';
        
        await this.sleep(800);
        
        // Output logic based on security mode
        if (this.state.securityMode === 'naive') {
            srvStatus.innerText = 'מצב נאיבי: משרשר מידע ישירות כ-HTML';
            srvStatus.className = 'mt-4 text-center text-sm font-bold text-red-300 bg-red-900/30 border border-red-500/50 py-2 rounded transition-colors';
            
            // DANGEROUS RENDER: directly setting innerHTML simulates the XSS
            commentBox.className = 'text-slate-800 break-words min-h-[3rem] p-2 bg-red-50 border-2 border-red-400 rounded font-mono text-sm transition-all shadow-[0_0_15px_rgba(248,113,113,0.5)]';
            commentBox.innerText = payload; // Visually show the code
            
            if (payload.includes('<script>')) {
                // Trigger XSS effects visually (Safe simulation, not actual eval)
                await this.sleep(600);
                
                const overlay = document.getElementById('sim11-5-alert-overlay');
                const alertBox = document.getElementById('sim11-5-alert-box');
                const cookie = document.getElementById('sim11-5-cookie-val');
                
                overlay.style.opacity = '1';
                overlay.classList.remove('pointer-events-none');
                
                await this.sleep(100);
                alertBox.style.transform = 'scale(1)';
                
                cookie.innerText = 'STOLEN_BY_ATTACKER';
                cookie.className = 'font-mono text-xs font-bold text-white bg-red-600 px-2 py-1 rounded animate-pulse';
            }
            
        } else {
            srvStatus.innerText = 'מצב בטוח: מבצע קידוד ישויות (HTML Entity Encoding)';
            srvStatus.className = 'mt-4 text-center text-sm font-bold text-emerald-300 bg-emerald-900/30 border border-emerald-500/50 py-2 rounded transition-colors';
            
            // SECURE RENDER: setting textContent or encoding the HTML safely
            commentBox.className = 'text-slate-800 break-words min-h-[3rem] p-2 bg-emerald-50 border-2 border-emerald-400 rounded font-mono text-sm transition-all';
            
            // We show the encoded string to the user so they understand the magic
            const encoded = payload.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            
            if (payload.includes('<script>')) {
                commentBox.innerHTML = `<span class="text-emerald-700 bg-emerald-100 font-bold px-1 rounded">${encoded}</span>`;
                await this.sleep(600);
                srvStatus.innerText = 'הדפדפן מציג כטקסט. מתקפה נחסמה!';
            } else {
                commentBox.innerText = payload;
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
    document.addEventListener('DOMContentLoaded', () => new Sim11_5('sim-11-5-container'));
} else {
    new Sim11_5('sim-11-5-container');
}
