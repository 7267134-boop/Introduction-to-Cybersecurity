/**
 * Deep Simulation: Web Tracking & Browser Fingerprinting
 * Module: sim_8_3_tracking.js
 */

const TrackingSimConfig = {
    containerId: 'deep-sim-tracking-container',
    version: '1.0.0'
};

const INLINE_STYLES_TRACKING = `
    .track-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .track-row { display: flex; gap: 2rem; flex: 1; margin-top: 1rem; }
    
    .track-browser { flex: 1; background: #1e293b; border: 1px solid #334155; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    .track-b-hdr { background: #0f172a; padding: 10px; border-bottom: 1px solid #334155; display: flex; gap: 8px; align-items: center; }
    .track-b-url { background: #1e293b; border: 1px solid #475569; padding: 4px 10px; border-radius: 4px; font-family: monospace; font-size: 0.8rem; flex: 1; color: #94a3b8; direction: ltr; text-align: left; }
    
    .track-b-body { padding: 1rem; flex: 1; background: #fff; color: #0f172a; position: relative; }
    
    .track-ad-network { flex: 1; background: #020617; border: 2px solid #ef4444; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; box-shadow: 0 0 20px rgba(239,68,68,0.2); }
    .track-db { margin-top: 10px; background: #1e293b; border: 1px solid #475569; border-radius: 4px; padding: 10px; flex: 1; overflow-y: auto; font-family: monospace; font-size: 0.75rem; color: #38bdf8; direction: ltr; text-align: left; }

    .t-cookie { display: inline-block; background: #f59e0b; color: #000; padding: 2px 6px; border-radius: 10px; font-size: 0.7rem; font-weight: bold; margin: 2px; }
    
    .fingerprint-scan { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(59, 130, 246, 0.2); border-bottom: 4px solid #3b82f6; z-index: 10; pointer-events: none; transform: translateY(-100%); transition: transform 2s linear; }
    .fingerprint-scan.active { transform: translateY(100%); }

    .track-log { font-size: 0.8rem; background: #0f172a; border: 1px solid #334155; padding: 10px; border-radius: 8px; font-weight: bold; }
    .track-data-line { display: flex; justify-content: space-between; border-bottom: 1px dashed #334155; margin-bottom: 4px; padding-bottom: 2px; }
    
    .track-site-btn { display: block; width: 100%; text-align: right; padding: 10px; background: #e2e8f0; border: 1px solid #cbd5e1; border-radius: 4px; margin-bottom: 10px; cursor: pointer; color: #0f172a; font-weight: bold; }
    .track-site-btn:hover { background: #f8fafc; }
`;

class DeepTrackingSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            profile: {
                id: 'USER_' + Math.floor(Math.random()*10000),
                interests: [],
                fpHash: ''
            }
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.generateFingerprint();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_TRACKING;
        document.head.appendChild(style);
    }

    generateFingerprint() {
        // Mock real fingerprinting data based on current browser
        const fp = {
            ua: navigator.userAgent,
            lang: navigator.language,
            screen: \`\${window.screen.width}x\${window.screen.height}\`,
            tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            cores: navigator.hardwareConcurrency || 'unknown',
            platform: navigator.platform
        };
        
        // Simple mock hash
        const str = Object.values(fp).join('|');
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        this.state.fpHash = Math.abs(hash).toString(16).toUpperCase();
        this.state.fpData = fp;
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="track-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-fingerprint text-blue-500"></i> מעקב רשת (Tracking) ו-Browser Fingerprinting</h2>
                <p class="text-slate-400 mb-6 text-sm">איך חברות פרסום עוקבות אחריך גם כשאתה מוחק Cookies? בעזרת טביעת אצבע דיגיטלית של הדפדפן שלך (Hardware/Software configs) ומעקב חוצה-אתרים (Cross-Site Tracking).</p>

                <div class="track-row">
                    
                    <!-- Victim Browser -->
                    <div class="track-browser" id="track-browser">
                        <div class="track-b-hdr">
                            <div class="flex gap-1">
                                <div class="w-3 h-3 rounded-full bg-red-500"></div>
                                <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
                                <div class="w-3 h-3 rounded-full bg-green-500"></div>
                            </div>
                            <div class="track-b-url" id="b-url">http://about:blank</div>
                        </div>
                        <div class="track-b-body" id="b-body">
                            <div class="fingerprint-scan" id="fp-scan"></div>
                            
                            <h3 class="font-bold text-lg mb-4 text-slate-800">בחר לאן לגלוש:</h3>
                            <button class="track-site-btn" data-url="http://news-site.com" data-topic="Politics, News"><i class="far fa-newspaper text-blue-600"></i> חדשות היום (news-site.com)</button>
                            <button class="track-site-btn" data-url="http://sports-gear.com" data-topic="Sports, Shoes"><i class="fas fa-running text-orange-500"></i> חנות ספורט (sports-gear.com)</button>
                            <button class="track-site-btn" data-url="http://health-forum.com" data-topic="Health, Diet"><i class="fas fa-heartbeat text-red-500"></i> פורום רפואה (health-forum.com)</button>
                            
                            <div class="mt-4 p-2 bg-slate-100 border border-slate-300 text-xs text-slate-500 rounded" id="site-content">
                                <!-- Content -->
                            </div>
                            
                            <button class="mt-4 bg-slate-800 text-white px-3 py-1 text-xs rounded hover:bg-slate-700" id="btn-clear-cookies">
                                <i class="fas fa-trash"></i> מחק Cookies (Clear Browsing Data)
                            </button>
                        </div>
                    </div>

                    <!-- Tracker / Ad Network -->
                    <div class="track-ad-network">
                        <h3 class="text-xl font-bold text-red-500 mb-2"><i class="fas fa-eye"></i> AdTracker Inc.</h3>
                        <p class="text-xs text-slate-400">יושב כ-Third-Party Script בכל האתרים שבחרת לגלוש אליהם.</p>
                        
                        <div class="track-db" id="ad-db">
                            <div class="text-slate-500">Waiting for user data...</div>
                        </div>
                    </div>

                </div>

                <div class="mt-4 track-log" id="track-log">
                    גלוש לאתרים וראה כיצד רשת הפרסום בונה פרופיל עליך.
                </div>
            </div>
        `;
    }

    bindEvents() {
        document.querySelectorAll('.track-site-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.visitSite(e.currentTarget));
        });

        document.getElementById('btn-clear-cookies').addEventListener('click', () => {
            this.state.profile.id = 'CLEARED';
            this.log('המשתמש מחק עוגיות (Cookies). לכאורה, המעקב התאפס.', 'success');
        });
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400', warn: 'text-amber-400' };
        document.getElementById('track-log').innerHTML = `<span class="${colors[type]}">${msg}</span>`;
    }

    async visitSite(btn) {
        const url = btn.dataset.url;
        const topic = btn.dataset.topic;
        
        document.getElementById('b-url').innerText = url;
        document.getElementById('site-content').innerText = `Browsing articles about: ${topic}...`;
        
        // Scan animation
        const scan = document.getElementById('fp-scan');
        scan.classList.remove('active');
        void scan.offsetWidth; // trigger reflow
        scan.classList.add('active');

        this.log(`אתה גולש ב-${url}. ברקע, סקריפט של AdTracker קורא את נתוני הדפדפן שלך...`, 'warn');

        await new Promise(r => setTimeout(r, 2000));
        
        // Did we clear cookies?
        let usedMethod = '3rd-Party Cookie';
        if (this.state.profile.id === 'CLEARED') {
            usedMethod = 'Browser Fingerprint';
            this.state.profile.id = 'USER_FP_' + this.state.fpHash.substring(0,6);
            this.log(`AdTracker זיהה שאין Cookie, אך הצליב את נתוני החומרה/תוכנה שלך (Fingerprint = ${this.state.fpHash}) והבין שזה שוב אתה! שחזר פרופיל.`, 'err');
        } else {
            this.log(`AdTracker מזהה אותך לפי ה-Cookie (${this.state.profile.id}) ומוסיף את תחומי העניין שלך לפרופיל.`, 'err');
        }

        if(!this.state.profile.interests.includes(topic)) {
            this.state.profile.interests.push(topic);
        }

        this.updateAdDB(usedMethod, url);
    }

    updateAdDB(method, url) {
        const db = document.getElementById('ad-db');
        
        let html = `
            <div class="mb-2 border-b border-slate-700 pb-2">
                <span class="text-white font-bold">LATEST PING:</span> ${url}<br>
                <span class="text-white font-bold">ID METHOD:</span> <span class="text-amber-400">${method}</span>
            </div>
            
            <div class="text-emerald-400 font-bold mb-1">=== SHADOW PROFILE ===</div>
            <div class="track-data-line"><span>User ID:</span> <span>${this.state.profile.id}</span></div>
            <div class="track-data-line"><span>Fingerprint:</span> <span>${this.state.fpHash}</span></div>
            <div class="track-data-line"><span>OS/Platform:</span> <span>${this.state.fpData.platform}</span></div>
            <div class="track-data-line"><span>Language:</span> <span>${this.state.fpData.lang}</span></div>
            <div class="track-data-line"><span>Screen Res:</span> <span>${this.state.fpData.screen}</span></div>
            
            <div class="mt-2 text-red-400 font-bold">INFERRED INTERESTS:</div>
            <div class="flex flex-wrap gap-1 mt-1">
        `;
        
        this.state.profile.interests.forEach(i => {
            html += `<span class="bg-red-900/50 text-red-300 px-1 rounded">${i}</span>`;
        });
        
        html += `</div>`;
        db.innerHTML = html;
    }
}

window.DeepTrackingSimulator = DeepTrackingSimulator;
