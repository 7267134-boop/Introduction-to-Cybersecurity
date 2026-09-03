/**
 * Deep Simulation: ARP Protocol & ARP Spoofing
 * Module: sim_4_4_arp.js
 */

const ARPSimConfig = {
    containerId: 'deep-sim-arp-container',
    version: '1.0.0'
};

const INLINE_STYLES_ARP = `
    .arp-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .arp-node { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 120px; z-index: 10; position: relative; }
    .arp-icon { width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; border: 3px solid; background: #1e293b; box-shadow: 0 0 15px rgba(0,0,0,0.5); }
    
    .arp-switch { border-color: #f59e0b; color: #f59e0b; border-radius: 10px; }
    .arp-pc { border-color: #3b82f6; color: #3b82f6; }
    .arp-hacker { border-color: #ef4444; color: #ef4444; }

    .arp-table { width: 100%; border-collapse: collapse; font-family: monospace; font-size: 0.7rem; direction: ltr; margin-top: 5px; }
    .arp-table th { background: #0f172a; color: #94a3b8; border: 1px solid #334155; padding: 2px; }
    .arp-table td { border: 1px solid #334155; padding: 2px; text-align: center; background: #1e293b; color: #38bdf8; transition: all 0.5s; }
    .arp-table td.poisoned { color: #ef4444; font-weight: bold; background: rgba(239,68,68,0.2); }

    .arp-msg { position: absolute; background: #334155; border: 1px solid #475569; padding: 0.5rem; border-radius: 0.5rem; font-family: monospace; font-size: 0.75rem; text-align: left; direction: ltr; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); opacity: 0; transition: all 1s ease-in-out; z-index: 20; color: #e2e8f0; min-width: 150px; }
    .arp-msg.broadcast { border-color: #f59e0b; box-shadow: 0 0 10px #f59e0b; }
    .arp-msg.unicast { border-color: #10b981; box-shadow: 0 0 10px #10b981; }
    .arp-msg.poison { border-color: #ef4444; box-shadow: 0 0 15px #ef4444; }
    
    .arp-log { font-family: monospace; font-size: 0.8rem; height: 150px; overflow-y: auto; background: #020617; border: 1px solid #334155; padding: 1rem; border-radius: 0.5rem; }
`;

class DeepARPSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            step: 0,
            mode: 'normal' // normal, spoof
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_ARP;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="arp-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-broadcast-tower text-blue-500"></i> פרוטוקול ARP ומתקפת הרעלה (ARP Spoofing)</h2>
                <p class="text-slate-400 mb-6 text-sm">פרוטוקול Address Resolution Protocol נועד לתרגם כתובת IP לכתובת MAC בתוך ה-LAN. הבעיה: הוא חסר אימות (Stateless) ולכן ניתן לזיוף בקלות.</p>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                    
                    <!-- Network Diagram -->
                    <div class="lg:col-span-2 relative bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden p-8 flex flex-col justify-between" id="arp-arena">
                        
                        <div class="flex justify-center z-10 mb-8">
                            <div class="arp-node" id="node-switch">
                                <div class="arp-icon arp-switch"><i class="fas fa-random"></i></div>
                                <span class="font-bold text-yellow-500 mt-2 text-xs">Switch (L2)</span>
                            </div>
                        </div>

                        <div class="flex justify-between mt-12 z-10 px-8">
                            
                            <!-- Alice -->
                            <div class="arp-node" id="node-alice">
                                <div class="arp-icon arp-pc"><i class="fas fa-user"></i></div>
                                <span class="font-bold text-blue-400 mt-2 text-xs">Alice (10.0.0.1)</span>
                                <span class="text-[10px] text-slate-400">MAC: AA:AA</span>
                                <div class="w-full mt-2">
                                    <div class="text-[10px] text-center font-bold mb-1">Alice's ARP Cache</div>
                                    <table class="arp-table">
                                        <tr><th>IP</th><th>MAC</th></tr>
                                        <tr><td>10.0.0.2</td><td id="alice-arp-2">?</td></tr>
                                    </table>
                                </div>
                            </div>
                            
                            <!-- Bob / Router -->
                            <div class="arp-node" id="node-bob">
                                <div class="arp-icon arp-pc"><i class="fas fa-network-wired text-emerald-400"></i></div>
                                <span class="font-bold text-emerald-400 mt-2 text-xs">Router (10.0.0.2)</span>
                                <span class="text-[10px] text-slate-400">MAC: BB:BB</span>
                            </div>

                            <!-- Eve (Hacker) -->
                            <div class="arp-node opacity-30 grayscale transition-all" id="node-eve">
                                <div class="arp-icon arp-hacker"><i class="fas fa-user-ninja"></i></div>
                                <span class="font-bold text-red-500 mt-2 text-xs">Eve (10.0.0.99)</span>
                                <span class="text-[10px] text-slate-400">MAC: EE:EE</span>
                            </div>

                        </div>

                        <!-- Lines -->
                        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-30" id="arp-lines">
                            <line x1="20%" y1="75%" x2="50%" y2="25%" stroke="#475569" stroke-width="2" />
                            <line x1="50%" y1="75%" x2="50%" y2="25%" stroke="#475569" stroke-width="2" />
                            <line x1="80%" y1="75%" x2="50%" y2="25%" stroke="#475569" stroke-width="2" />
                        </svg>

                        <!-- Dynamic Message Container -->
                        <div id="arp-msg-container" class="absolute inset-0 pointer-events-none"></div>

                    </div>

                    <!-- Controls & Log -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col gap-4">
                        
                        <div class="flex gap-2 mb-2">
                            <button class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded shadow" id="btn-arp-normal">
                                תהליך תקין
                            </button>
                            <button class="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-bold py-2 rounded shadow" id="btn-arp-spoof">
                                מתקפת הרעלה
                            </button>
                        </div>

                        <button class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg" id="btn-arp-next">
                            <i class="fas fa-forward"></i> שלב הבא
                        </button>

                        <div class="arp-log mt-2" id="arp-log">
                            <div class="text-slate-500">אליס רוצה לשלוח מידע לנתב (10.0.0.2), אך אינה יודעת מה כתובת ה-MAC שלו.</div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-arp-normal').addEventListener('click', (e) => {
            this.state.mode = 'normal';
            this.resetSim();
            e.currentTarget.className = 'flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded shadow';
            document.getElementById('btn-arp-spoof').className = 'flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-bold py-2 rounded shadow';
            document.getElementById('node-eve').classList.add('opacity-30', 'grayscale');
            this.log('מצב: תקין. אליס שואלת למי שייך 10.0.0.2.', 'info');
        });

        document.getElementById('btn-arp-spoof').addEventListener('click', (e) => {
            this.state.mode = 'spoof';
            this.resetSim();
            e.currentTarget.className = 'flex-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-2 rounded shadow';
            document.getElementById('btn-arp-normal').className = 'flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-bold py-2 rounded shadow';
            document.getElementById('node-eve').classList.remove('opacity-30', 'grayscale');
            this.log('מצב: ARP Spoofing. איב מאזינה לרשת ומוכנה לשקר!', 'err');
        });

        document.getElementById('btn-arp-next').addEventListener('click', () => {
            if(this.state.mode === 'normal') {
                this.executeNormalStep();
            } else {
                this.executeSpoofStep();
            }
        });
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400', warn: 'text-amber-400', sys: 'text-slate-400' };
        const el = document.getElementById('arp-log');
        el.innerHTML += `<div class="${colors[type]}">${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    resetSim() {
        this.state.step = 0;
        document.getElementById('arp-msg-container').innerHTML = '';
        document.getElementById('arp-log').innerHTML = '';
        document.getElementById('btn-arp-next').disabled = false;
        document.getElementById('btn-arp-next').innerHTML = '<i class="fas fa-forward"></i> שלב 1';
        
        const tbl = document.getElementById('alice-arp-2');
        tbl.innerText = '?';
        tbl.className = '';
    }

    createMsg(text, classes, startCoords, endCoords) {
        const container = document.getElementById('arp-msg-container');
        const msg = document.createElement('div');
        msg.className = `arp-msg ${classes}`;
        msg.innerHTML = text;
        msg.style.left = startCoords.x + 'px';
        msg.style.top = startCoords.y + 'px';
        container.appendChild(msg);

        setTimeout(() => {
            msg.style.opacity = '1';
            msg.style.left = endCoords.x + 'px';
            msg.style.top = endCoords.y + 'px';
        }, 100);

        setTimeout(() => {
            msg.style.opacity = '0';
            setTimeout(() => { if(msg.parentNode) msg.remove(); }, 1000);
        }, 3000);
    }

    executeNormalStep() {
        this.state.step++;
        const btn = document.getElementById('btn-arp-next');
        
        // Coords approx
        const alice = {x: 100, y: 350};
        const bob = {x: 350, y: 350};
        const eve = {x: 600, y: 350};
        const sw = {x: 350, y: 150};

        switch(this.state.step) {
            case 1:
                this.createMsg('ARP Request (Broadcast):<br>Who has 10.0.0.2?<br>Tell 10.0.0.1', 'broadcast', alice, sw);
                this.log('שלב 1: אליס שולחת "צעקה" (Broadcast, DMAC=FF:FF:FF:FF:FF:FF) לכל מי שמחובר למתג: "למי יש את ה-IP 10.0.0.2?"', 'info');
                
                setTimeout(() => {
                    this.createMsg('ARP Request', 'broadcast', sw, bob);
                    this.createMsg('ARP Request', 'broadcast', sw, eve);
                }, 2000);

                btn.innerHTML = '<i class="fas fa-forward"></i> שלב 2';
                break;
            case 2:
                this.createMsg('ARP Reply (Unicast):<br>10.0.0.2 is at BB:BB', 'unicast', bob, sw);
                this.log('שלב 2: הנתב (10.0.0.2) מזהה שזו הכתובת שלו. הוא עונה ישירות לאליס (Unicast) עם כתובת ה-MAC שלו (BB:BB).', 'success');
                
                setTimeout(() => {
                    this.createMsg('ARP Reply', 'unicast', sw, alice);
                }, 2000);

                btn.innerHTML = '<i class="fas fa-forward"></i> שלב 3';
                break;
            case 3:
                const tbl = document.getElementById('alice-arp-2');
                tbl.innerText = 'BB:BB';
                tbl.style.color = '#10b981';
                this.log('שלב 3: אליס שומרת את התוצאה ב-ARP Cache שלה. מעכשיו היא יכולה לשלוח נתונים לנתב.', 'success');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-check"></i> הסתיים';
                break;
        }
    }

    executeSpoofStep() {
        this.state.step++;
        const btn = document.getElementById('btn-arp-next');
        
        const alice = {x: 100, y: 350};
        const eve = {x: 600, y: 350};
        const sw = {x: 350, y: 150};

        switch(this.state.step) {
            case 1:
                this.log('הקדמה: איב לא מחכה שאליס תשאל! ב-ARP מותר לשלוח תשובות גם אם לא שאלו אותך (Gratuitous ARP).', 'sys');
                this.createMsg('ARP Reply (Fake):<br>10.0.0.2 is at EE:EE', 'poison', eve, sw);
                this.log('שלב 1 (הרעלה): איב שולחת לאליס תשובת ARP מזויפת שאומרת: "היי אליס, ה-IP של הנתב שייך ל-MAC שלי (EE:EE)".', 'err');
                
                setTimeout(() => {
                    this.createMsg('ARP Reply (Fake)', 'poison', sw, alice);
                }, 2000);

                btn.innerHTML = '<i class="fas fa-forward"></i> שלב 2';
                break;
            case 2:
                const tbl = document.getElementById('alice-arp-2');
                tbl.innerText = 'EE:EE';
                tbl.className = 'poisoned';
                this.log('שלב 2: בגלל ש-ARP הוא Stateless (לא בודק היסטוריה), אליס מעדכנת את הטבלה שלה באופן עיוור. היא חושבת שאיב היא הנתב!', 'err');
                this.log('תוצאה: כל התעבורה שאליס תרצה לשלוח לאינטרנט, תגיע קודם לאיב (Man-in-the-Middle).', 'err');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-skull"></i> הורעל';
                break;
        }
    }
}

window.DeepARPSimulator = DeepARPSimulator;
