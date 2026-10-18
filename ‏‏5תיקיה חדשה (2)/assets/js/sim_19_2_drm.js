/**
 * Chapter 19, Simulation 2: DRM (Digital Rights Management) Chain Lab
 * This simulation demonstrates the flow of DRM from Rights Holder to Service Provider 
 * to Consumer, and how cryptographic keys and licenses are used to enforce it.
 * 
 * Includes:
 * 1. Auto Run (הרצה אוטומטית)
 * 2. User Run / Interactive (הפעלה ידנית)
 * 3. Reset (איפוס)
 * 
 * Built strictly according to the academic simulation designer guidelines.
 */

class DRMLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.state = {
            mode: 'idle',
            isAnimating: false,
            step: 0,
            contentEncrypted: false,
            licenseIssued: false,
            consumerHasKey: false,
            rules: {
                canPlay: true,
                canCopy: false,
                expiresIn: '48h'
            }
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.dir = 'rtl';
        this.container.className = 'w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col min-h-[700px] relative font-sans';

        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4';
        header.innerHTML = `
            <div>
                <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 mb-2">
                    מעבדת שרשרת ה-DRM
                </h2>
                <p class="text-slate-400 text-sm max-w-3xl">
                    כיצד מערכת ניהול זכויות דיגיטליות (DRM) עובדת מאחורי הקלעים? 
                    הסרט מוצפן תמיד, והצרכן לא מוריד את הקובץ אלא מוריד "רישיון דיגיטלי" (License) שמכיל את מפתח הפענוח והרשאות השימוש.
                </p>
            </div>
        `;
        this.container.appendChild(header);

        // Main Workspace
        this.workspace = document.createElement('div');
        this.workspace.className = 'flex-1 p-6 flex flex-col gap-8 relative bg-slate-900 overflow-hidden';
        
        // Pipeline UI
        this.pipelineArea = document.createElement('div');
        this.pipelineArea.className = 'w-full flex flex-col lg:flex-row justify-between items-center gap-4 min-h-[300px] mt-4 relative';
        
        // Node 1: Rights Holder
        this.node1 = this.createNode('בעל הזכויות', 'אולפן הסרטים (Rights Holder)', 'fa-film text-blue-400', 'bg-blue-950/40 border-blue-800', 'node1');
        
        // Arrow 1
        this.arrow1 = this.createArrow();

        // Node 2: Service Provider
        this.node2 = this.createNode('ספק השירות', 'שרת הרישיונות (DRM Provider)', 'fa-server text-purple-400', 'bg-purple-950/40 border-purple-800', 'node2');
        
        // Arrow 2
        this.arrow2 = this.createArrow();

        // Node 3: Consumer Player
        this.node3 = this.createNode('הצרכן', 'נגן המדיה (Consumer Device)', 'fa-laptop text-emerald-400', 'bg-emerald-950/40 border-emerald-800', 'node3');

        this.pipelineArea.appendChild(this.node1);
        this.pipelineArea.appendChild(this.arrow1);
        this.pipelineArea.appendChild(this.node2);
        this.pipelineArea.appendChild(this.arrow2);
        this.pipelineArea.appendChild(this.node3);

        this.workspace.appendChild(this.pipelineArea);

        // Action Panel
        this.actionPanel = document.createElement('div');
        this.actionPanel.className = 'w-full bg-slate-800 border-2 border-slate-700 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-lg transition-all duration-300';
        this.workspace.appendChild(this.actionPanel);

        this.container.appendChild(this.workspace);

        // Control Panel
        const controlPanel = document.createElement('div');
        controlPanel.className = 'bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap justify-center gap-4 z-20 relative';

        const btnClass = "px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm";
        
        this.btnInteractive = document.createElement('button');
        this.btnInteractive.className = `${btnClass} bg-blue-600 hover:bg-blue-500 text-white border-b-4 border-blue-800 hover:border-blue-700 active:border-b-0 active:translate-y-1`;
        this.btnInteractive.innerHTML = '<i class="fas fa-hand-pointer"></i> הפעלה ידנית (שלב אחר שלב)';
        this.btnInteractive.onclick = () => this.startInteractiveMode();
        
        this.btnAuto = document.createElement('button');
        this.btnAuto.className = `${btnClass} bg-teal-600 hover:bg-teal-500 text-white border-b-4 border-teal-800 hover:border-teal-700 active:border-b-0 active:translate-y-1`;
        this.btnAuto.innerHTML = '<i class="fas fa-play"></i> הרצה אוטומטית (זרימת התהליך)';
        this.btnAuto.onclick = () => this.startAutoMode();

        this.btnReset = document.createElement('button');
        this.btnReset.className = `${btnClass} bg-slate-700 hover:bg-slate-600 text-white border-b-4 border-slate-900 hover:border-slate-800 active:border-b-0 active:translate-y-1`;
        this.btnReset.innerHTML = '<i class="fas fa-undo"></i> איפוס מערכת';
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(this.btnInteractive);
        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnReset);

        this.container.appendChild(controlPanel);
        
        this.renderIdleState();
    }

    createNode(title, subtitle, icon, bgClass, id) {
        const div = document.createElement('div');
        div.className = `w-full lg:w-1/3 h-56 ${bgClass} border-2 rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-500 relative overflow-hidden shadow-lg`;
        div.id = id;
        
        div.innerHTML = `
            <div class="absolute inset-0 bg-gradient-to-b from-transparent to-black/30 pointer-events-none"></div>
            <i class="fas ${icon} text-5xl mb-4 z-10 drop-shadow-lg"></i>
            <h3 class="text-white font-bold text-xl z-10 text-center">${title}</h3>
            <p class="text-slate-400 text-xs mt-1 z-10 text-center font-bold tracking-wider">${subtitle}</p>
            <div class="mt-4 w-full h-12 flex justify-center items-center z-10" id="${id}-content"></div>
        `;
        return div;
    }

    createArrow() {
        const div = document.createElement('div');
        div.className = 'hidden lg:flex w-16 justify-center items-center text-slate-600 transition-colors duration-300';
        div.innerHTML = '<i class="fas fa-chevron-left text-4xl"></i>'; // RTL Arrow
        return div;
    }

    renderIdleState() {
        this.actionPanel.innerHTML = `
            <i class="fas fa-project-diagram text-4xl text-slate-500 mb-3"></i>
            <h4 class="text-white font-bold text-xl">מערכת ה-DRM במצב המתנה</h4>
            <p class="text-slate-400 mt-2 text-center">בחרו ב'הפעלה ידנית' או 'הרצה אוטומטית' כדי לראות כיצד סרט מוגן מועבר לצרכן וכיצד מונעים ממנו להעתיק אותו.</p>
        `;
        this.actionPanel.className = 'w-full bg-slate-800 border-2 border-slate-700 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-lg transition-all duration-300 opacity-80';

        // Clear node contents
        document.getElementById('node1-content').innerHTML = '';
        document.getElementById('node2-content').innerHTML = '';
        document.getElementById('node3-content').innerHTML = '';

        // Reset arrows
        this.arrow1.className = 'hidden lg:flex w-16 justify-center items-center text-slate-600 transition-colors duration-300';
        this.arrow2.className = 'hidden lg:flex w-16 justify-center items-center text-slate-600 transition-colors duration-300';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async step1EncryptAndDefine() {
        this.state.step = 1;
        this.actionPanel.className = 'w-full bg-blue-900/40 border-2 border-blue-500 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all duration-300';
        
        this.actionPanel.innerHTML = `
            <div class="flex items-start gap-4">
                <i class="fas fa-file-video text-4xl text-blue-400"></i>
                <div>
                    <h4 class="text-white font-bold text-xl mb-1">שלב 1: האולפן מגדיר חוקים ומצפין את הסרט</h4>
                    <p class="text-blue-200">אולפן הסרטים (Rights Holder) מחליט מה מותר לעשות עם הסרט.</p>
                    <div class="mt-3 flex gap-2">
                        <span class="bg-black/50 text-emerald-400 font-mono text-sm px-2 py-1 rounded">צפייה: מותר</span>
                        <span class="bg-black/50 text-rose-400 font-mono text-sm px-2 py-1 rounded">העתקה: אסור</span>
                        <span class="bg-black/50 text-amber-400 font-mono text-sm px-2 py-1 rounded">תוקף: 48 שעות</span>
                    </div>
                </div>
            </div>
            ${this.state.mode === 'interactive' ? '<button id="btn-next-step" class="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500">המשך לשלב הבא</button>' : ''}
        `;

        document.getElementById('node1-content').innerHTML = `
            <div class="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg animate-bounce">
                <i class="fas fa-lock"></i> תוכן מוצפן (CEK) + חוקים
            </div>
        `;
        this.node1.classList.add('border-blue-400', 'bg-blue-900/60');

        if (this.state.mode === 'interactive') {
            document.getElementById('btn-next-step').onclick = () => this.step2SendToProvider();
        } else {
            await this.sleep(4000);
            if (!this.state.isAnimating) throw "cancelled";
            this.step2SendToProvider();
        }
    }

    async step2SendToProvider() {
        this.state.step = 2;
        this.actionPanel.className = 'w-full bg-purple-900/40 border-2 border-purple-500 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all duration-300';
        
        this.node1.classList.remove('border-blue-400', 'bg-blue-900/60');
        this.arrow1.classList.remove('text-slate-600');
        this.arrow1.classList.add('text-purple-400', 'animate-pulse');

        document.getElementById('node1-content').innerHTML = '';

        this.actionPanel.innerHTML = `
            <div class="flex items-start gap-4">
                <i class="fas fa-server text-4xl text-purple-400"></i>
                <div>
                    <h4 class="text-white font-bold text-xl mb-1">שלב 2: ספק השירות מאחסן ומייצר רישיון</h4>
                    <p class="text-purple-200">הסרט המוצפן והחוקים מועברים לשרת ה-DRM של ספק השירות (למשל, נטפליקס או אפל). השרת מכין "רישיון" (License) המכיל את מפתח הפענוח (Content Key).</p>
                </div>
            </div>
            ${this.state.mode === 'interactive' ? '<button id="btn-next-step" class="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-500">המשך לשלב הבא</button>' : ''}
        `;

        document.getElementById('node2-content').innerHTML = `
            <div class="bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full flex flex-col items-center shadow-lg">
                <span><i class="fas fa-key"></i> מפתח פענוח +</span>
                <span class="text-[10px]">היתר שימוש (License)</span>
            </div>
        `;
        this.node2.classList.add('border-purple-400', 'bg-purple-900/60');

        if (this.state.mode === 'interactive') {
            document.getElementById('btn-next-step').onclick = () => this.step3ConsumerRequest();
        } else {
            await this.sleep(4000);
            if (!this.state.isAnimating) throw "cancelled";
            this.step3ConsumerRequest();
        }
    }

    async step3ConsumerRequest() {
        this.state.step = 3;
        this.actionPanel.className = 'w-full bg-emerald-900/40 border-2 border-emerald-500 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all duration-300';
        
        this.node2.classList.remove('border-purple-400', 'bg-purple-900/60');
        this.arrow1.classList.remove('animate-pulse', 'text-purple-400');
        this.arrow1.classList.add('text-slate-600');
        
        this.arrow2.classList.remove('text-slate-600');
        this.arrow2.classList.add('text-emerald-400', 'animate-pulse');

        document.getElementById('node2-content').innerHTML = '';

        this.actionPanel.innerHTML = `
            <div class="flex items-start gap-4">
                <i class="fas fa-laptop text-4xl text-emerald-400"></i>
                <div>
                    <h4 class="text-white font-bold text-xl mb-1">שלב 3: הצרכן לוחץ "Play"</h4>
                    <p class="text-emerald-200">הצרכן מוריד את קובץ הסרט <strong>המוצפן</strong> למחשב. תוכנת הנגן (Player) שלו חייבת כעת לבקש אישור מהשרת כדי לנגן אותו.</p>
                </div>
            </div>
            ${this.state.mode === 'interactive' ? '<button id="btn-next-step" class="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-500">המשך לניסיון פענוח</button>' : ''}
        `;

        document.getElementById('node3-content').innerHTML = `
            <div class="bg-slate-700 text-slate-300 border border-slate-500 text-xs font-bold px-3 py-1 rounded flex items-center gap-2">
                <i class="fas fa-file-video text-rose-400"></i> קובץ מוצפן ונעול!
            </div>
        `;
        this.node3.classList.add('border-emerald-400', 'bg-emerald-900/60');

        if (this.state.mode === 'interactive') {
            document.getElementById('btn-next-step').onclick = () => this.step4DRMEnforcement();
        } else {
            await this.sleep(4000);
            if (!this.state.isAnimating) throw "cancelled";
            this.step4DRMEnforcement();
        }
    }

    async step4DRMEnforcement() {
        this.state.step = 4;
        this.arrow2.classList.remove('animate-pulse', 'text-emerald-400');
        this.arrow2.classList.add('text-slate-600');

        this.actionPanel.innerHTML = `
            <div class="flex items-start gap-4">
                <i class="fas fa-shield-alt text-4xl text-emerald-400"></i>
                <div>
                    <h4 class="text-white font-bold text-xl mb-1">שלב 4: מודול ה-DRM בודק ואוכף רישיון</h4>
                    <p class="text-emerald-200">הנגן מקבל את הרישיון, מפענח את הסרט על המסך <strong>אבל</strong> מונע תוכנות הקלטת מסך או צריבה, לפי החוקים של אולפן הסרטים משלב 1.</p>
                </div>
            </div>
            ${this.state.mode === 'interactive' ? `
                <div class="mt-4 flex gap-4">
                    <button id="btn-try-play" class="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-500"><i class="fas fa-play"></i> נסה לנגן</button>
                    <button id="btn-try-copy" class="px-6 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-500"><i class="fas fa-copy"></i> נסה להעתיק קובץ</button>
                </div>
            ` : ''}
        `;

        if (this.state.mode === 'interactive') {
            document.getElementById('btn-try-play').onclick = () => {
                document.getElementById('node3-content').innerHTML = `
                    <div class="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-2 shadow-lg">
                        <i class="fas fa-play-circle"></i> מתנגן בהצלחה (יש רישיון)
                    </div>
                `;
            };
            document.getElementById('btn-try-copy').onclick = () => {
                document.getElementById('node3-content').innerHTML = `
                    <div class="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-2 shadow-lg animate-shake">
                        <i class="fas fa-ban"></i> שגיאה: פעולה אסורה ע"י DRM
                    </div>
                `;
                // Add shake css dynamically if needed, or rely on tailwind
                const el = document.getElementById('node3-content').firstElementChild;
                el.style.transform = 'translateX(5px)';
                setTimeout(()=> el.style.transform = 'translateX(-5px)', 50);
                setTimeout(()=> el.style.transform = 'translateX(5px)', 100);
                setTimeout(()=> el.style.transform = 'translateX(0)', 150);
            };
        } else {
            await this.sleep(3000);
            if (!this.state.isAnimating) throw "cancelled";
            
            // Auto demonstrate
            document.getElementById('node3-content').innerHTML = `
                <div class="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-2 shadow-lg">
                    <i class="fas fa-play-circle"></i> מתנגן בהצלחה
                </div>
            `;
            await this.sleep(2000);
            if (!this.state.isAnimating) throw "cancelled";

            this.actionPanel.innerHTML = `
                <div class="flex items-start gap-4">
                    <i class="fas fa-exclamation-triangle text-4xl text-rose-400"></i>
                    <div>
                        <h4 class="text-white font-bold text-xl mb-1">ניסיון העתקה (הקלטת מסך) נדחה!</h4>
                        <p class="text-rose-200">חוק ה-DRM מונע זאת ברמת כרטיס המסך/מערכת ההפעלה. ניסיון לפרוץ את המנגנון הזה (Anti-Circumvention) מהווה עבירה על חוק ה-DMCA!</p>
                    </div>
                </div>
            `;
            this.actionPanel.className = 'w-full bg-rose-900/40 border-2 border-rose-500 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-[0_0_20px_rgba(244,63,94,0.2)] transition-all duration-300';
            
            document.getElementById('node3-content').innerHTML = `
                <div class="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-2 shadow-lg">
                    <i class="fas fa-ban"></i> נחסם ע"י ה-DRM!
                </div>
            `;
            this.node3.classList.replace('border-emerald-400', 'border-rose-500');
            
            await this.sleep(4000);
            if (!this.state.isAnimating) throw "cancelled";

            this.actionPanel.innerHTML = `
                <div class="text-center">
                    <i class="fas fa-check-circle text-4xl text-emerald-400 mb-3"></i>
                    <h4 class="text-white font-bold text-2xl mb-1">הדגמת DRM הושלמה</h4>
                    <p class="text-emerald-200">כך עובדות מערכות סטרימינג בעולם האמיתי.</p>
                </div>
            `;
            this.actionPanel.className = 'w-full bg-emerald-900/40 border-2 border-emerald-500 p-6 rounded-2xl flex flex-col items-center justify-center min-h-[150px] shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all duration-300';
        }
    }

    startInteractiveMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'interactive';
        this.step1EncryptAndDefine();
    }

    async startAutoMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'auto';
        this.state.isAnimating = true;

        this.btnInteractive.disabled = true;
        this.btnAuto.disabled = true;

        try {
            await this.step1EncryptAndDefine();
        } catch(e) {
            if (e !== "cancelled") console.error(e);
        } finally {
            this.state.isAnimating = false;
            this.btnInteractive.disabled = false;
            this.btnAuto.disabled = false;
        }
    }

    resetSimulationState() {
        this.state.mode = 'idle';
        this.state.isAnimating = false;
        this.state.step = 0;
        
        this.node1.className = 'w-full lg:w-1/3 h-56 bg-blue-950/40 border-blue-800 border-2 rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-500 relative overflow-hidden shadow-lg';
        this.node2.className = 'w-full lg:w-1/3 h-56 bg-purple-950/40 border-purple-800 border-2 rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-500 relative overflow-hidden shadow-lg';
        this.node3.className = 'w-full lg:w-1/3 h-56 bg-emerald-950/40 border-emerald-800 border-2 rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-500 relative overflow-hidden shadow-lg';
    }

    resetSimulation() {
        this.resetSimulationState();
        this.renderIdleState();
        this.btnInteractive.disabled = false;
        this.btnAuto.disabled = false;
    }
}

// Global initialization function
window.initChap19SimDRM = function() {
    new DRMLab('sim-container-drm');
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap19SimDRM);
} else {
    window.initChap19SimDRM();
}
