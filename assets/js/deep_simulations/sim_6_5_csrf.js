/**
 * Deep Simulation: Cross-Site Request Forgery (CSRF)
 * Module: sim_6_5_csrf.js
 */

const CSRFSimConfig = {
    containerId: 'deep-sim-csrf-container',
    version: '1.0.0'
};

const INLINE_STYLES_CSRF = `
    .csrf-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .csrf-container { display: flex; gap: 2rem; flex: 1; margin-top: 1rem; position: relative; }
    
    .csrf-browser { flex: 1; background: #1e293b; border: 1px solid #334155; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 10; }
    .csrf-b-hdr { background: #0f172a; padding: 10px; border-bottom: 1px solid #334155; display: flex; gap: 8px; align-items: center; }
    .csrf-b-url { background: #1e293b; border: 1px solid #475569; padding: 4px 10px; border-radius: 4px; font-family: monospace; font-size: 0.8rem; flex: 1; color: #94a3b8; direction: ltr; text-align: left; transition: all 0.3s; }
    .csrf-b-url.evil { border-color: #ef4444; color: #ef4444; }
    
    .csrf-b-body { padding: 1.5rem; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f8fafc; color: #0f172a; transition: background 0.3s; position: relative; }
    .csrf-b-body.evil-bg { background: #fee2e2; }

    .csrf-bank-ui { width: 100%; max-width: 300px; }
    .csrf-balance { font-size: 2rem; font-weight: bold; color: #10b981; text-align: center; margin-bottom: 20px; }
    .csrf-evil-ui { width: 100%; max-width: 300px; text-align: center; display: none; }

    .csrf-server-zone { flex: 1; display: flex; flex-direction: column; gap: 1rem; }
    
    .csrf-server { background: #1e293b; border: 2px solid #3b82f6; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; flex: 1; position: relative; }
    .csrf-server-title { font-weight: bold; color: #3b82f6; margin-bottom: 10px; border-bottom: 1px solid #334155; padding-bottom: 5px; }
    
    .csrf-hacker { background: #1e293b; border: 2px solid #ef4444; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; flex: 1; position: relative; }
    .csrf-hacker-title { font-weight: bold; color: #ef4444; margin-bottom: 10px; border-bottom: 1px solid #334155; padding-bottom: 5px; }

    .cookie-jar { position: absolute; top: 10px; right: 10px; background: rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; color: #f59e0b; padding: 5px 10px; border-radius: 15px; font-size: 0.7rem; font-family: monospace; display: flex; align-items: center; gap: 5px; font-weight: bold; }
    .cookie-jar.auth { background: rgba(16, 185, 129, 0.2); border-color: #10b981; color: #10b981; }

    .csrf-pkt { position: absolute; background: #e2e8f0; border: 2px solid #3b82f6; padding: 4px; border-radius: 4px; font-family: monospace; font-size: 0.65rem; color: #0f172a; z-index: 20; direction: ltr; text-align: left; opacity: 0; transition: all 1.5s linear; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); font-weight: bold; }
    .pkt-evil { border-color: #ef4444; background: #fee2e2; color: #ef4444; }

    .csrf-log-box { font-family: monospace; font-size: 0.75rem; background: #020617; padding: 5px; border-radius: 4px; overflow-y: auto; height: 100px; color: #38bdf8; direction: ltr; text-align: left; }
`;

class DeepCSRFSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            balance: 5000,
            hackerBalance: 0,
            isAuthenticated: false,
            isAnimating: false
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.updateUI();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_CSRF;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="csrf-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col relative">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-ticket-alt text-orange-500"></i> Cross-Site Request Forgery (CSRF)</h2>
                <p class="text-slate-400 text-sm">התוקף מנצל את העובדה שהדפדפן מצרף עוגיות הזדהות (Cookies) <b>באופן אוטומטי</b> לכל בקשה לאתר, גם אם הבקשה יצאה מאתר אחר לגמרי!</p>

                <div class="csrf-container" id="csrf-arena">
                    
                    <!-- Victim Browser -->
                    <div class="csrf-browser" id="node-browser">
                        <div class="csrf-b-hdr">
                            <div class="flex gap-1">
                                <div class="w-3 h-3 rounded-full bg-red-500"></div>
                                <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
                                <div class="w-3 h-3 rounded-full bg-green-500"></div>
                            </div>
                            <div class="csrf-b-url" id="b-url">http://mybank.com</div>
                            <div class="cookie-jar" id="b-cookie"><i class="fas fa-cookie-bite"></i> <span>No Session</span></div>
                        </div>
                        <div class="csrf-b-body" id="b-body">
                            
                            <!-- Bank UI -->
                            <div class="csrf-bank-ui" id="ui-bank">
                                <h3 class="text-xl font-bold mb-4 border-b border-slate-300 pb-2 text-center"><i class="fas fa-university text-blue-600"></i> MyBank Portal</h3>
                                <div id="bank-login-ui">
                                    <button class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded" id="btn-login">Login to MyBank</button>
                                </div>
                                <div id="bank-acc-ui" class="hidden">
                                    <div class="text-sm text-center text-slate-500">Current Balance</div>
                                    <div class="csrf-balance">$<span id="txt-bal">5000</span></div>
                                    <p class="text-xs text-center text-slate-500 mt-4">You are securely logged in. Cookie saved.</p>
                                </div>
                            </div>

                            <!-- Evil UI -->
                            <div class="csrf-evil-ui" id="ui-evil">
                                <h3 class="text-xl font-bold mb-4 text-red-600"><i class="fas fa-gift"></i> You Won a Free iPhone!</h3>
                                <img src="https://via.placeholder.com/150x150/fee2e2/ef4444?text=iPhone" class="mx-auto rounded-xl mb-4 border border-red-200">
                                <button class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow-lg animate-pulse" id="btn-claim">Click Here to Claim!</button>
                                <p class="text-[10px] text-slate-400 mt-2">By clicking, an invisible request is sent to mybank.com</p>
                            </div>

                        </div>
                    </div>

                    <!-- Servers -->
                    <div class="csrf-server-zone">
                        
                        <div class="csrf-server" id="node-bank">
                            <div class="csrf-server-title"><i class="fas fa-university"></i> mybank.com Server</div>
                            <div class="csrf-log-box" id="bank-log">Waiting for requests...</div>
                        </div>

                        <div class="csrf-hacker" id="node-hacker">
                            <div class="csrf-hacker-title"><i class="fas fa-user-ninja"></i> evil.com Server</div>
                            <div class="text-sm text-emerald-400 font-bold text-center mt-2">Hacker Account Balance:</div>
                            <div class="text-2xl font-bold text-emerald-500 text-center mb-2">$<span id="txt-hacker-bal">0</span></div>
                            <button class="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded" id="btn-send-link">Send Phishing Link to Victim</button>
                        </div>

                    </div>

                    <div id="csrf-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-login').addEventListener('click', () => {
            this.state.isAuthenticated = true;
            this.updateUI();
            this.logBank('POST /login -> Success. Set-Cookie: session=xyz123');
        });

        document.getElementById('btn-send-link').addEventListener('click', () => {
            if(!this.state.isAuthenticated) {
                alert("For the attack to work, the victim MUST be logged into the bank first!");
                return;
            }
            this.switchToEvilSite();
        });

        document.getElementById('btn-claim').addEventListener('click', () => {
            this.executeCSRFAttack();
        });
    }

    updateUI() {
        if(this.state.isAuthenticated) {
            document.getElementById('bank-login-ui').classList.add('hidden');
            document.getElementById('bank-acc-ui').classList.remove('hidden');
            const cj = document.getElementById('b-cookie');
            cj.className = 'cookie-jar auth';
            cj.innerHTML = '<i class="fas fa-cookie"></i> <span>session=xyz123</span>';
        }
        
        document.getElementById('txt-bal').innerText = this.state.balance;
        document.getElementById('txt-hacker-bal').innerText = this.state.hackerBalance;
    }

    switchToEvilSite() {
        document.getElementById('b-url').innerText = 'http://evil.com/win-iphone';
        document.getElementById('b-url').classList.add('evil');
        document.getElementById('b-body').classList.add('evil-bg');
        
        document.getElementById('ui-bank').style.display = 'none';
        document.getElementById('ui-evil').style.display = 'block';
    }

    logBank(msg) {
        const el = document.getElementById('bank-log');
        el.innerHTML += `<div>${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    async executeCSRFAttack() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        const btn = document.getElementById('btn-claim');
        btn.innerText = "Processing...";
        btn.disabled = true;

        const cont = document.getElementById('csrf-msg-container');
        const arena = document.getElementById('csrf-arena');
        
        const aRect = arena.getBoundingClientRect();
        const bRect = document.getElementById('node-browser').getBoundingClientRect();
        const bankRect = document.getElementById('node-bank').getBoundingClientRect();
        
        const start = {
            x: (bRect.right - aRect.left) - 50,
            y: (bRect.top - aRect.top) + bRect.height/2
        };
        const end = {
            x: (bankRect.left - aRect.left) + 20,
            y: (bankRect.top - aRect.top) + bankRect.height/2
        };

        // The malicious payload is executed by the browser
        const pkt = document.createElement('div');
        pkt.className = 'csrf-pkt pkt-evil';
        pkt.innerHTML = `
            <div>POST /transfer</div>
            <div>To: Hacker</div>
            <div>Amount: $1000</div>
            <div class="text-emerald-600 mt-1"><i class="fas fa-cookie"></i> + session=xyz123</div>
        `;
        
        pkt.style.left = start.x + 'px';
        pkt.style.top = start.y + 'px';
        cont.appendChild(pkt);
        
        setTimeout(() => pkt.style.opacity = '1', 50);
        setTimeout(() => { pkt.style.left = end.x + 'px'; pkt.style.top = end.y + 'px'; }, 100);
        
        await sleep(1500);
        
        pkt.style.opacity = '0';
        
        this.logBank('<span class="text-red-400">Received POST /transfer</span>');
        this.logBank('<span class="text-emerald-400">Valid Session Cookie Attached!</span>');
        this.logBank('Action: Transferring $1000 to Hacker');
        
        this.state.balance -= 1000;
        this.state.hackerBalance += 1000;
        this.updateUI();

        await sleep(1000);
        btn.innerText = "Error: Invalid Request"; // Fake error from evil site
        btn.classList.remove('animate-pulse');
        
        setTimeout(() => {
            cont.innerHTML = '';
            this.state.isAnimating = false;
        }, 1000);
    }
}

window.DeepCSRFSimulator = DeepCSRFSimulator;
