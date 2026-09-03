/**
 * Deep Simulation: Clear Web vs Deep Web vs Dark Web
 * Module: sim_8_1_privacy.js
 */

const PrivacySimConfig = {
    containerId: 'deep-sim-privacy-container',
    version: '1.0.0'
};

const INLINE_STYLES_PRIVACY = `
    .priv-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .priv-iceberg-container { position: relative; height: 500px; width: 100%; border-radius: 1rem; overflow: hidden; border: 1px solid #334155; }
    
    .priv-sky { position: absolute; top: 0; left: 0; right: 0; height: 150px; background: linear-gradient(to bottom, #38bdf8, #bae6fd); z-index: 1; }
    .priv-water-surface { position: absolute; top: 150px; left: 0; right: 0; height: 5px; background: rgba(255,255,255,0.8); z-index: 2; box-shadow: 0 0 10px white; }
    .priv-water { position: absolute; top: 150px; bottom: 0; left: 0; right: 0; background: linear-gradient(to bottom, #0284c7, #0f172a); z-index: 1; }

    .priv-iceberg { position: absolute; left: 50%; transform: translateX(-50%); width: 0; height: 0; z-index: 3; }
    
    .priv-ice-top { top: 30px; border-left: 150px solid transparent; border-right: 150px solid transparent; border-bottom: 120px solid white; filter: drop-shadow(0 -5px 5px rgba(255,255,255,0.5)); cursor: pointer; transition: all 0.3s; }
    .priv-ice-top:hover { transform: translateX(-50%) scale(1.05); }

    .priv-ice-mid { top: 150px; border-left: 200px solid transparent; border-right: 200px solid transparent; border-top: 250px solid rgba(255,255,255,0.8); cursor: pointer; transition: all 0.3s; }
    .priv-ice-mid:hover { transform: translateX(-50%) scale(1.05); }

    .priv-ice-bot { top: 400px; border-left: 100px solid transparent; border-right: 100px solid transparent; border-top: 100px solid rgba(255,255,255,0.4); cursor: pointer; transition: all 0.3s; }
    .priv-ice-bot:hover { transform: translateX(-50%) scale(1.05); }

    .priv-label { position: absolute; z-index: 10; font-weight: bold; background: rgba(15, 23, 42, 0.8); padding: 5px 15px; border-radius: 8px; border: 1px solid #475569; backdrop-filter: blur(4px); pointer-events: none; }
    
    .l-clear { top: 70px; left: 50%; transform: translateX(-50%); color: #0ea5e9; border-color: #0ea5e9; }
    .l-deep { top: 220px; left: 50%; transform: translateX(-50%); color: #3b82f6; border-color: #3b82f6; }
    .l-dark { top: 430px; left: 50%; transform: translateX(-50%); color: #ef4444; border-color: #ef4444; }

    .priv-info-panel { position: absolute; right: 20px; top: 20px; width: 300px; background: rgba(15, 23, 42, 0.9); border: 1px solid #475569; border-radius: 8px; padding: 15px; z-index: 20; backdrop-filter: blur(10px); transform: translateX(350px); opacity: 0; transition: all 0.4s ease-out; }
    .priv-info-panel.show { transform: translateX(0); opacity: 1; }
    
    .priv-spider { position: absolute; top: 60px; left: 10%; font-size: 2rem; color: #1e293b; z-index: 5; animation: spiderWalk 10s linear infinite; }
    @keyframes spiderWalk { 0% { left: -50px; } 100% { left: 100%; } }
`;

class DeepPrivacySimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_PRIVACY;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="priv-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-icicles text-cyan-500"></i> מבנה הרשת: Clear, Deep, Dark</h2>
                <p class="text-slate-400 mb-6 text-sm">האינטרנט בנוי כקרחון. מה שאנו רואים במנועי החיפוש הוא רק הקצה. הרוב המוחלט של המידע חסוי או דורש כלים מיוחדים לגישה.</p>

                <div class="priv-iceberg-container">
                    
                    <div class="priv-sky"></div>
                    <div class="priv-water-surface"></div>
                    <div class="priv-water"></div>

                    <div class="priv-spider"><i class="fas fa-spider"></i></div>

                    <!-- Iceberg Parts (Clickable) -->
                    <div class="priv-iceberg priv-ice-top" id="zone-clear"></div>
                    <div class="priv-label l-clear">Clear Web (4%)</div>

                    <div class="priv-iceberg priv-ice-mid" id="zone-deep"></div>
                    <div class="priv-label l-deep">Deep Web (90%)</div>

                    <div class="priv-iceberg priv-ice-bot" id="zone-dark"></div>
                    <div class="priv-label l-dark">Dark Web (6%)</div>

                    <!-- Info Panel -->
                    <div class="priv-info-panel" id="priv-panel">
                        <div class="flex justify-between items-center mb-4 border-b border-slate-600 pb-2">
                            <h3 class="font-bold text-lg" id="p-title">Title</h3>
                            <button id="btn-close-panel" class="text-slate-400 hover:text-white"><i class="fas fa-times"></i></button>
                        </div>
                        <p class="text-sm text-slate-300 mb-4" id="p-desc">Description</p>
                        
                        <div class="bg-slate-900 p-3 rounded border border-slate-700 text-xs">
                            <span class="text-slate-500 font-bold block mb-1">דוגמאות:</span>
                            <div id="p-examples" class="text-emerald-400">Examples here</div>
                        </div>
                        
                        <div class="bg-slate-900 p-3 rounded border border-slate-700 text-xs mt-2">
                            <span class="text-slate-500 font-bold block mb-1">איך ניגשים?</span>
                            <div id="p-access" class="text-amber-400">Access method</div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        const panel = document.getElementById('priv-panel');

        document.getElementById('zone-clear').addEventListener('click', () => {
            this.showInfo(
                '<i class="fas fa-sun text-cyan-400"></i> רשת גלויה (Clear Web)',
                'החלק הגלוי של האינטרנט. זהו כל התוכן שנסרק ומאונדקס (Indexed) על ידי מנועי חיפוש (עכבישי הרשת). זהו למעשה חלק זעיר מהמידע הכולל.',
                'ויקיפדיה, אתרי חדשות, בלוגים ציבוריים, סרטוני יוטיוב פומביים.',
                'דפדפן רגיל (Chrome, Edge) ומנוע חיפוש (Google, Bing).'
            );
        });

        document.getElementById('zone-deep').addEventListener('click', () => {
            this.showInfo(
                '<i class="fas fa-water text-blue-400"></i> רשת עמוקה (Deep Web)',
                'הרוב המוחלט של המידע באינטרנט. אלו דפים <b>שאינם מאונדקסים</b> על ידי מנועי החיפוש. לא בגלל שהם לא חוקיים, אלא כי הם דורשים הזדהות (שם משתמש/סיסמה) או שהם דינמיים ומוסתרים מאחורי טפסים.',
                'חשבון הבנק האישי שלך, תיבת הג'ימייל שלך, מאגרי נתונים אקדמיים, רשתות פנימיות של ארגונים.',
                'דפדפן רגיל, אך נדרשת <b>סיסמה או הרשאה מתאימה</b>.'
            );
        });

        document.getElementById('zone-dark').addEventListener('click', () => {
            this.showInfo(
                '<i class="fas fa-user-secret text-red-500"></i> רשת אפלה (Dark Web)',
                'חלק קטן מתוך ה-Deep Web, שבו מופעלות רשתות מוצפנות (Darknets) שמטרתן <b>להסתיר לחלוטין את זהות המשתמשים ואת מיקום השרתים (אנונימיות מלאה)</b>. משמש לפעילויות לגיטימיות (התחמקות מצנזורה) אך גם לסחר לא חוקי.',
                'אתרי מכירת סמים (Silk Road בעבר), פורומים של האקרים, שירותי הדלפת מידע (WikiLeaks).',
                'תוכנות מיוחדות שמבצעות ניתוב מוצפן, כגון <b>דפדפן Tor או רשת I2P</b> (כתובות בעלות סיומת .onion).'
            );
        });

        document.getElementById('btn-close-panel').addEventListener('click', () => {
            panel.classList.remove('show');
        });
    }

    showInfo(title, desc, examples, access) {
        const panel = document.getElementById('priv-panel');
        document.getElementById('p-title').innerHTML = title;
        document.getElementById('p-desc').innerHTML = desc;
        document.getElementById('p-examples').innerHTML = examples;
        document.getElementById('p-access').innerHTML = access;
        panel.classList.add('show');
    }
}

window.DeepPrivacySimulator = DeepPrivacySimulator;
