/**
 * Deep Simulation: IDS vs IPS (Intrusion Detection/Prevention)
 * Module: sim_5_3_ids_ips.js
 */

const IDSSimConfig = {
    containerId: 'deep-sim-ids-container',
    version: '1.0.0'
};

const INLINE_STYLES_IDS = `
    .ids-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .ids-net { display: flex; align-items: center; justify-content: space-between; position: relative; padding: 2rem 4rem; background: rgba(15,23,42,0.8); border: 1px solid #334155; border-radius: 1rem; margin-top: 2rem; }
    
    .ids-node { display: flex; flex-direction: column; align-items: center; z-index: 10; position: relative; }
    .ids-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; border: 3px solid; background: #1e293b; box-shadow: 0 0 10px rgba(0,0,0,0.5); }
    
    .i-hacker { border-color: #ef4444; color: #ef4444; }
    .i-server { border-color: #3b82f6; color: #3b82f6; }
    .i-switch { border-color: #f59e0b; color: #f59e0b; border-radius: 8px; }
    
    /* Device placed ON the wire (Inline) */
    .ids-ips-box { width: 80px; height: 80px; background: #1e293b; border: 3px solid #8b5cf6; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 15; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); transition: all 0.5s; box-shadow: 0 0 15px rgba(139,92,246,0.5); }
    .ids-ips-box i { font-size: 2rem; color: #8b5cf6; }
    .ids-ips-box .lbl { font-size: 0.7rem; font-weight: bold; color: white; margin-top: 5px; }

    /* Device placed OFF the wire (Promiscuous/Mirror) */
    .ids-box { width: 80px; height: 80px; background: #1e293b; border: 3px solid #eab308; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 15; position: absolute; left: 50%; top: 120%; transform: translate(-50%, 0); transition: all 0.5s; box-shadow: 0 0 15px rgba(234,179,8,0.5); }
    .ids-box i { font-size: 2rem; color: #eab308; }
    .ids-box .lbl { font-size: 0.7rem; font-weight: bold; color: white; margin-top: 5px; }

    .wire-main { position: absolute; top: 50%; left: 10%; right: 10%; height: 4px; background: #475569; z-index: 5; transform: translateY(-50%); }
    .wire-tap { position: absolute; top: 50%; left: 50%; width: 4px; height: 70%; background: #475569; z-index: 5; }

    .attack-pkt { position: absolute; width: 30px; height: 30px; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1rem; z-index: 20; opacity: 0; transition: all 1.5s linear; box-shadow: 0 0 15px #ef4444; }
    
    .alert-box { position: absolute; top: 10px; right: 10px; background: rgba(239, 68, 68, 0.9); border: 1px solid #f87171; color: white; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 0.8rem; z-index: 30; opacity: 0; transform: translateY(-20px); transition: all 0.3s; pointer-events: none; }
    .alert-box.show { opacity: 1; transform: translateY(0); }
`;

class DeepIDSSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            mode: 'ids', // ids, ips
            isAnimating: false
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.updateMode();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_IDS;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="ids-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-eye text-indigo-400"></i> מערכות זיהוי ומניעת חדירות (IDS / IPS)</h2>
                <p class="text-slate-400 mb-6 text-sm">חומת אש לא מבינה "מה" יש בתוך החבילה. IDS/IPS הן מערכות שסורקות את תוכן החבילות עצמן (DPI) כדי לזהות חתימות של נוזקות או התנהגות אנומלית.</p>

                <div class="flex gap-4 mb-2">
                    <button class="ids-tab-btn flex-1 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 rounded-lg shadow-lg" data-type="ids">1. מצב זיהוי (IDS - Promiscuous)</button>
                    <button class="ids-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="ips">2. מצב מניעה (IPS - Inline)</button>
                </div>

                <div class="ids-net">
                    
                    <div class="wire-main"></div>
                    <div class="wire-tap" id="wire-tap"></div>

                    <div class="ids-node">
                        <div class="ids-icon i-hacker"><i class="fas fa-user-secret"></i></div>
                        <span class="text-xs font-bold text-red-400 mt-2">האקר (אינטרנט)</span>
                    </div>

                    <!-- IPS (Inline) -->
                    <div class="ids-ips-box hidden" id="dev-ips">
                        <i class="fas fa-shield-virus"></i>
                        <span class="lbl">IPS</span>
                    </div>

                    <!-- IDS (Out of band / Mirror) -->
                    <div class="ids-box" id="dev-ids">
                        <i class="fas fa-search"></i>
                        <span class="lbl">IDS</span>
                    </div>

                    <div class="ids-node">
                        <div class="ids-icon i-server"><i class="fas fa-server"></i></div>
                        <span class="text-xs font-bold text-blue-400 mt-2">שרת מאגר נתונים</span>
                    </div>
                    
                    <!-- Alert UI -->
                    <div class="alert-box flex flex-col" id="alert-ui">
                        <div class="font-bold text-lg mb-1"><i class="fas fa-exclamation-triangle"></i> Security Alert!</div>
                        <div>Signature Match: SQL Injection</div>
                        <div>Action: <span id="alert-action"></span></div>
                    </div>
                    
                    <div id="ids-msg-container"></div>
                </div>

                <div class="mt-auto pt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="col-span-1">
                        <button class="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl shadow-lg" id="btn-attack">
                            <i class="fas fa-bug"></i> שגר מתקפת SQL Injection
                        </button>
                    </div>
                    
                    <div class="col-span-2 bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300 shadow-inner" id="ids-info">
                        <!-- Injected -->
                    </div>
                </div>

            </div>
        `;
    }

    bindEvents() {
        document.querySelectorAll('.ids-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(this.state.isAnimating) return;
                
                document.querySelectorAll('.ids-tab-btn').forEach(b => {
                    b.classList.remove('bg-yellow-600', 'bg-purple-600', 'text-white', 'shadow-lg');
                    b.classList.add('bg-slate-700', 'text-slate-300');
                });
                
                const type = e.currentTarget.dataset.type;
                this.state.mode = type;
                
                if(type === 'ids') {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-yellow-600', 'text-white', 'shadow-lg');
                } else {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-purple-600', 'text-white', 'shadow-lg');
                }
                
                this.updateMode();
            });
        });

        document.getElementById('btn-attack').addEventListener('click', () => {
            this.runAttack();
        });
    }

    updateMode() {
        const ids = document.getElementById('dev-ids');
        const ips = document.getElementById('dev-ips');
        const tap = document.getElementById('wire-tap');
        const info = document.getElementById('ids-info');
        
        if (this.state.mode === 'ids') {
            ids.classList.remove('hidden');
            ips.classList.add('hidden');
            tap.classList.remove('hidden');
            
            info.innerHTML = `
                <h4 class="font-bold text-yellow-400 mb-2">מערכת IDS (Intrusion Detection System)</h4>
                <p>מחוברת לצד הרשת דרך SPAN Port או TAP (נקרא Promiscuous Mode). היא מקבלת <b>העתק</b> של התעבורה. לכן היא אינה מאטה את הרשת.</p>
                <div class="mt-2 text-rose-400 text-xs"><b>חיסרון קריטי:</b> היא רק "מתריעה". עד שההתראה מגיעה למנהל הרשת, המתקפה כבר פגעה בשרת!</div>
            `;
        } else {
            ids.classList.add('hidden');
            ips.classList.remove('hidden');
            tap.classList.add('hidden');
            
            info.innerHTML = `
                <h4 class="font-bold text-purple-400 mb-2">מערכת IPS (Intrusion Prevention System)</h4>
                <p>יושבת <b>בתוך קו התקשורת (Inline)</b>. כל חבילה חייבת לעבור דרכה פיזית.</p>
                <div class="mt-2 text-emerald-400 text-xs"><b>יתרון קריטי:</b> אם היא מזהה מתקפה, היא <b>משמידה</b> את החבילה במקום, והשרת ניצל! (חיסרון: היא עלולה להאט את הרשת או לחסום משתמשים לגיטימיים בטעות - False Positive).</div>
            `;
        }
    }

    async runAttack() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('ids-msg-container');
        cont.innerHTML = '';
        
        const alertUi = document.getElementById('alert-ui');
        alertUi.classList.remove('show');
        
        // Hacker is left (10%), Server is right (90%)
        const pkt = document.createElement('div');
        pkt.className = 'attack-pkt';
        pkt.innerHTML = '<i class="fas fa-spider"></i>';
        pkt.style.top = 'calc(50% - 15px)';
        pkt.style.left = '15%';
        cont.appendChild(pkt);
        
        // Appear
        setTimeout(() => pkt.style.opacity = '1', 50);
        
        // Move to center
        setTimeout(() => pkt.style.left = '48%', 100);
        await sleep(1500);

        // Center processing
        if (this.state.mode === 'ids') {
            // IDS gets a copy, but main packet continues!
            const copy = document.createElement('div');
            copy.className = 'attack-pkt';
            copy.innerHTML = '<i class="fas fa-spider"></i>';
            copy.style.top = 'calc(50% - 15px)';
            copy.style.left = '48%';
            copy.style.opacity = '1';
            cont.appendChild(copy);
            
            // Move copy down to IDS
            setTimeout(() => copy.style.top = '120%', 50);
            
            // Move real packet to server
            setTimeout(() => pkt.style.left = '82%', 100);
            
            await sleep(1000);
            
            // Server compromised!
            document.querySelector('.i-server').classList.add('bg-red-900', 'border-red-500');
            
            // IDS triggers alert
            document.getElementById('alert-action').innerText = 'LOGGED & ALERTED (Too late...)';
            alertUi.classList.add('show');
            
            await sleep(2000);
            document.querySelector('.i-server').classList.remove('bg-red-900', 'border-red-500');

        } else {
            // IPS blocks it inline
            document.getElementById('dev-ips').style.boxShadow = '0 0 30px #ef4444';
            document.getElementById('dev-ips').style.borderColor = '#ef4444';
            
            document.getElementById('alert-action').innerText = 'DROPPED CONNECTION';
            alertUi.classList.add('show');
            
            pkt.style.transform = 'scale(0)';
            
            await sleep(2000);
            document.getElementById('dev-ips').style.boxShadow = '';
            document.getElementById('dev-ips').style.borderColor = '';
        }

        alertUi.classList.remove('show');
        cont.innerHTML = '';
        this.state.isAnimating = false;
    }
}

window.DeepIDSSimulator = DeepIDSSimulator;
