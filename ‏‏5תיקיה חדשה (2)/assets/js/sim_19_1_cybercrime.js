/**
 * Chapter 19, Simulation 1: Cybercrime Classification Lab
 * This simulation trains the user to classify cybercrimes according to the 
 * Budapest Convention on Cybercrime.
 * 
 * Includes:
 * 1. Auto Run (הרצה אוטומטית)
 * 2. User Run / Interactive (הפעלה ידנית)
 * 3. Reset (איפוס)
 * 
 * Built strictly according to the academic simulation designer guidelines.
 */

class CybercrimeLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Scenarios
        this.scenarios = [
            {
                id: 'case_1',
                title: 'אירוע 101: השחתת אתר ממשלתי',
                desc: 'קבוצת האקרים פרצה לשרת האינטרנט של משרד הפנים, מחקה את דף הבית והעלתה במקומו מסר פוליטי (Defacement).',
                category: 'target',
                convention: 'Article 4 (Data Interference) & Article 2 (Illegal Access)',
                explanation: 'המחשב כאן הוא המטרה עצמה (Target). הפושעים רצו לפגוע בשלמות המידע (Integrity) ובזמינות שלו על ידי השחתת הנתונים שעל השרת.',
                icon: 'fa-server text-blue-500'
            },
            {
                id: 'case_2',
                title: 'אירוע 102: רשת פדופיליה ברשת האפלה',
                desc: 'המשטרה פשטה על שרת פיזי המאחסן ומפיץ חומרי תועבה (פורנוגרפיית ילדים) למשתמשים אנונימיים ב-Tor.',
                category: 'storage',
                convention: 'Article 9 (Child Pornography offenses)',
                explanation: 'המחשב כאן שימש ככספת וכאמצעי אחסון (Storage). הפשע הוא בעצם החזקת והפצת התוכן הבלתי חוקי.',
                icon: 'fa-hdd text-purple-500'
            },
            {
                id: 'case_3',
                title: 'אירוע 103: הונאת פישינג (העוקץ הניגרי)',
                desc: 'נוכל שלח 2 מיליון הודעות אימייל לאזרחים ותיקים בהן הוא מתחזה לעורך דין, במטרה לסחוט מהם כספים בהעברות בנקאיות.',
                category: 'comms',
                convention: 'Article 8 (Computer-related Fraud)',
                explanation: 'המחשב כאן הוא רק כלי התקשורת (Communications tool). פשע ההונאה היה קיים גם לפני 100 שנה (בדואר רגיל), המחשב פשוט משמש להפצה המונית ואנונימית.',
                icon: 'fa-envelope-open-text text-green-500'
            },
            {
                id: 'case_4',
                title: 'אירוע 104: מתקפת כופרה על בית חולים',
                desc: 'תוכנה זדונית הוחדרה לרשת בית החולים והצפינה את כל התיקים הרפואיים. התוקף דורש 50 ביטקוין לשחרורם.',
                category: 'target',
                convention: 'Article 4 (Data Interference) & Article 5 (System Interference)',
                explanation: 'המחשב הוא המטרה. התוקף פגע במכוון בזמינות (Availability) של הנתונים כדי לסחוט את הארגון.',
                icon: 'fa-user-secret text-red-500'
            },
            {
                id: 'case_5',
                title: 'אירוע 105: מכירת תוכנות פריצה',
                desc: 'סטודנט פיתח תוכנה מיוחדת שמנחשת סיסמאות RDP והחל למכור אותה באינטרנט להאקרים אחרים.',
                category: 'comms',
                convention: 'Article 6 (Misuse of devices) & Article 11 (Attempt and aiding)',
                explanation: 'פיתוח והפצת כלי פריצה נחשבים לסיוע לדבר עבירה. המחשב משמש כפלטפורמת הפצה לפשע (כלי תקשורת ומסחר).',
                icon: 'fa-code text-amber-500'
            }
        ];

        // State
        this.state = {
            currentScenarioIndex: 0,
            score: 0,
            mode: 'idle', // idle, auto, interactive
            isAnimating: false,
            processedCases: []
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.dir = 'rtl';
        this.container.className = 'w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col min-h-[650px] relative font-sans';

        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4';
        header.innerHTML = `
            <div>
                <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 mb-2">
                    מעבדת סיווג פשעי סייבר
                </h2>
                <p class="text-slate-400 text-sm max-w-2xl">
                    כדי להגיש כתב אישום נכון, יש לסווג את הפשע. בסימולציה זו תקבלו "תיקי חקירה" 
                    ותצטרכו לסווג אותם לאחת משלוש הקטגוריות: המחשב כמטרה (Target), כאמצעי אחסון (Storage), או ככלי תקשורת (Comms).
                </p>
            </div>
            <div class="bg-slate-800 rounded-xl px-6 py-3 border border-slate-700 text-center shadow-inner min-w-[120px]">
                <div class="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">ציון פענוח</div>
                <div class="text-3xl font-black text-emerald-400" id="cc-score">0</div>
            </div>
        `;
        this.container.appendChild(header);

        // Main Workspace
        this.workspace = document.createElement('div');
        this.workspace.className = 'flex-1 p-6 flex flex-col gap-6 relative bg-slate-900 overflow-hidden';
        
        // Case Display Area
        this.caseArea = document.createElement('div');
        this.caseArea.className = 'w-full max-w-3xl mx-auto bg-slate-800 border-2 border-slate-600 p-6 rounded-2xl shadow-lg relative transition-all duration-300 min-h-[160px] flex flex-col justify-center';
        this.caseArea.id = 'cc-case-area';
        this.workspace.appendChild(this.caseArea);

        // Categories (Bins)
        this.binsArea = document.createElement('div');
        this.binsArea.className = 'flex-1 grid grid-cols-1 md:grid-cols-3 gap-6';
        
        const categories = [
            { id: 'target', title: 'המחשב כמטרה', desc: 'פגיעה ב-CIA (זמינות, סודיות, שלמות)', icon: 'fa-bullseye text-rose-500', bg: 'bg-rose-950/40 border-rose-900 hover:border-rose-600' },
            { id: 'storage', title: 'המחשב כאחסון', desc: 'החזקת והפצת חומרים בלתי חוקיים', icon: 'fa-database text-purple-500', bg: 'bg-purple-950/40 border-purple-900 hover:border-purple-600' },
            { id: 'comms', title: 'המחשב ככלי תקשורת', desc: 'הונאה, סחיטה, התחזות ופישינג', icon: 'fa-network-wired text-sky-500', bg: 'bg-sky-950/40 border-sky-900 hover:border-sky-600' }
        ];

        this.bins = {};

        categories.forEach(cat => {
            const bin = document.createElement('button');
            bin.className = `flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed ${cat.bg} transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed h-full min-h-[200px] relative overflow-hidden`;
            bin.id = `bin-${cat.id}`;
            bin.disabled = true;
            
            bin.innerHTML = `
                <div class="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/50 pointer-events-none"></div>
                <i class="fas ${cat.icon} text-5xl mb-4 group-hover:scale-110 transition-transform z-10"></i>
                <h3 class="text-white font-bold text-xl mb-2 z-10">${cat.title}</h3>
                <p class="text-slate-400 text-sm text-center z-10">${cat.desc}</p>
                <div class="absolute top-2 right-2 text-xs font-mono bg-black/50 text-slate-300 px-2 rounded-full hidden" id="count-${cat.id}">0 תיקים</div>
            `;
            
            bin.onclick = () => this.handleClassification(cat.id);
            this.bins[cat.id] = bin;
            this.binsArea.appendChild(bin);
        });

        this.workspace.appendChild(this.binsArea);

        // Feedback / Result Area
        this.feedbackArea = document.createElement('div');
        this.feedbackArea.className = 'w-full min-h-[100px] mt-4 flex items-center justify-center';
        this.workspace.appendChild(this.feedbackArea);

        this.container.appendChild(this.workspace);

        // Control Panel
        const controlPanel = document.createElement('div');
        controlPanel.className = 'bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap justify-center gap-4 z-20 relative';

        const btnClass = "px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm";
        
        this.btnInteractive = document.createElement('button');
        this.btnInteractive.className = `${btnClass} bg-blue-600 hover:bg-blue-500 text-white border-b-4 border-blue-800 hover:border-blue-700 active:border-b-0 active:translate-y-1`;
        this.btnInteractive.innerHTML = '<i class="fas fa-hand-pointer"></i> הפעלה ידנית (סווג תיקים)';
        this.btnInteractive.onclick = () => this.startInteractiveMode();
        
        this.btnAuto = document.createElement('button');
        this.btnAuto.className = `${btnClass} bg-indigo-600 hover:bg-indigo-500 text-white border-b-4 border-indigo-800 hover:border-indigo-700 active:border-b-0 active:translate-y-1`;
        this.btnAuto.innerHTML = '<i class="fas fa-play"></i> הרצה אוטומטית (הדגמת חוקר)';
        this.btnAuto.onclick = () => this.startAutoMode();

        this.btnReset = document.createElement('button');
        this.btnReset.className = `${btnClass} bg-slate-700 hover:bg-slate-600 text-white border-b-4 border-slate-900 hover:border-slate-800 active:border-b-0 active:translate-y-1`;
        this.btnReset.innerHTML = '<i class="fas fa-undo"></i> איפוס מעבדה';
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(this.btnInteractive);
        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnReset);

        this.container.appendChild(controlPanel);

        this.renderIdleState();
    }

    renderIdleState() {
        this.caseArea.innerHTML = `
            <div class="text-center text-slate-400">
                <i class="fas fa-folder-open text-4xl mb-3"></i>
                <h3 class="text-xl font-bold text-slate-300">המעבדה ממתינה לתיקים</h3>
                <p class="mt-2">בחרו במצב פעולה מטה כדי להתחיל בניתוב אירועי סייבר.</p>
            </div>
        `;
        this.caseArea.className = 'w-full max-w-3xl mx-auto bg-slate-800 border-2 border-slate-600 p-6 rounded-2xl shadow-lg relative transition-all duration-300 min-h-[160px] flex flex-col justify-center opacity-80';
        this.feedbackArea.innerHTML = '';
        document.getElementById('cc-score').innerText = '0';
        
        Object.values(this.bins).forEach(bin => {
            bin.disabled = true;
            bin.classList.replace('border-solid', 'border-dashed');
            bin.classList.remove('bg-opacity-100', 'shadow-[0_0_20px_rgba(255,255,255,0.2)]');
        });
    }

    loadScenario(index) {
        if (index >= this.scenarios.length) {
            this.showCompletion();
            return;
        }

        const sc = this.scenarios[index];
        this.caseArea.style.opacity = 0;
        this.caseArea.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            this.caseArea.innerHTML = `
                <div class="absolute -top-4 right-6 bg-yellow-500 text-yellow-950 font-black px-4 py-1 rounded shadow text-sm">
                    תיק חקירה ${index + 1}/${this.scenarios.length}
                </div>
                <div class="flex items-start gap-4">
                    <div class="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0 border border-slate-700 shadow-inner">
                        <i class="fas ${sc.icon} text-2xl"></i>
                    </div>
                    <div>
                        <h3 class="text-2xl font-bold text-white mb-2">${sc.title}</h3>
                        <p class="text-slate-300 text-lg leading-relaxed">${sc.desc}</p>
                    </div>
                </div>
            `;
            this.caseArea.className = 'w-full max-w-3xl mx-auto bg-slate-800 border-2 border-blue-500 p-6 rounded-2xl shadow-[0_0_25px_rgba(59,130,246,0.3)] relative transition-all duration-500 min-h-[160px] flex flex-col justify-center';
            this.caseArea.style.opacity = 1;
            this.caseArea.style.transform = 'translateY(0)';
            
            if (this.state.mode === 'interactive') {
                this.feedbackArea.innerHTML = '<p class="text-slate-400 animate-pulse">לחץ על הקטגוריה המתאימה למטה...</p>';
            }
        }, 300);
    }

    async handleClassification(selectedCategory) {
        if (this.state.isAnimating || this.state.mode !== 'interactive') return;
        this.state.isAnimating = true;

        Object.values(this.bins).forEach(b => b.disabled = true);

        const currentSc = this.scenarios[this.state.currentScenarioIndex];
        const isCorrect = selectedCategory === currentSc.category;

        const bin = this.bins[selectedCategory];
        
        if (isCorrect) {
            this.state.score += 100;
            document.getElementById('cc-score').innerText = this.state.score;
            
            bin.classList.add('bg-emerald-900/60', 'border-emerald-500', 'border-solid');
            bin.classList.remove('border-dashed');
            
            this.feedbackArea.innerHTML = `
                <div class="bg-emerald-900/40 border border-emerald-500 p-4 rounded-xl text-emerald-100 flex gap-4 items-start w-full max-w-4xl shadow-lg animate-fade-in-up">
                    <i class="fas fa-check-circle text-4xl text-emerald-400"></i>
                    <div>
                        <h4 class="font-bold text-xl mb-1">סיווג נכון!</h4>
                        <p class="text-sm mb-2"><strong class="text-emerald-300">אמנת בודפשט:</strong> ${currentSc.convention}</p>
                        <p>${currentSc.explanation}</p>
                    </div>
                </div>
            `;
            
            // Add a stamp effect to the case
            const stamp = document.createElement('div');
            stamp.className = 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-emerald-500 opacity-20 pointer-events-none rotate-12 z-0 font-black text-6xl tracking-widest uppercase border-8 border-emerald-500 p-4 rounded-xl';
            stamp.innerText = 'CLASSIFIED';
            this.caseArea.appendChild(stamp);

        } else {
            this.state.score -= 20;
            document.getElementById('cc-score').innerText = this.state.score;
            
            bin.classList.add('bg-rose-900/60', 'border-rose-500');
            
            // Shake effect
            bin.style.transform = 'translateX(10px)';
            setTimeout(() => bin.style.transform = 'translateX(-10px)', 100);
            setTimeout(() => bin.style.transform = 'translateX(10px)', 200);
            setTimeout(() => bin.style.transform = 'translateX(0)', 300);

            this.feedbackArea.innerHTML = `
                <div class="bg-rose-900/40 border border-rose-500 p-4 rounded-xl text-rose-100 flex gap-4 items-center w-full max-w-4xl shadow-lg animate-fade-in-up">
                    <i class="fas fa-times-circle text-4xl text-rose-400"></i>
                    <div>
                        <h4 class="font-bold text-xl mb-1">טעות בסיווג</h4>
                        <p>זה לא הסיווג הנכון לאירוע זה. נסה שוב.</p>
                    </div>
                </div>
            `;

            await this.sleep(1500);
            bin.classList.remove('bg-rose-900/60', 'border-rose-500');
            this.state.isAnimating = false;
            Object.values(this.bins).forEach(b => b.disabled = false);
            this.feedbackArea.innerHTML = '<p class="text-slate-400 animate-pulse">נסה שוב לחץ על הקטגוריה המתאימה למטה...</p>';
            return; // Don't advance
        }

        await this.sleep(4000);
        
        // Advance to next
        bin.classList.remove('bg-emerald-900/60', 'border-emerald-500', 'border-solid');
        bin.classList.add('border-dashed');
        
        this.state.currentScenarioIndex++;
        this.state.isAnimating = false;
        
        if(this.state.currentScenarioIndex < this.scenarios.length) {
            Object.values(this.bins).forEach(b => b.disabled = false);
        }
        
        this.loadScenario(this.state.currentScenarioIndex);
    }

    startInteractiveMode() {
        if (this.state.isAnimating) return;
        this.resetState();
        this.state.mode = 'interactive';
        Object.values(this.bins).forEach(b => {
            b.disabled = false;
            b.classList.add('cursor-pointer');
        });
        this.loadScenario(0);
    }

    async startAutoMode() {
        if (this.state.isAnimating) return;
        this.resetState();
        this.state.mode = 'auto';
        this.state.isAnimating = true;

        this.btnInteractive.disabled = true;
        this.btnAuto.disabled = true;

        Object.values(this.bins).forEach(b => b.disabled = true);

        try {
            for (let i = 0; i < this.scenarios.length; i++) {
                this.state.currentScenarioIndex = i;
                this.loadScenario(i);
                
                await this.sleep(3000); // Read the case
                if (!this.state.isAnimating) throw "cancelled";

                const currentSc = this.scenarios[i];
                const targetBin = this.bins[currentSc.category];
                
                // Highlight the correct bin
                targetBin.classList.add('bg-blue-900/50', 'border-blue-500', 'scale-105', 'border-solid');
                targetBin.classList.remove('border-dashed');
                
                this.feedbackArea.innerHTML = `
                    <div class="bg-blue-900/40 border border-blue-500 p-4 rounded-xl text-blue-100 flex gap-4 items-start w-full max-w-4xl shadow-lg">
                        <i class="fas fa-robot text-4xl text-blue-400"></i>
                        <div>
                            <h4 class="font-bold text-xl mb-1">החוקר מסווג אוטומטית...</h4>
                            <p class="text-sm mb-2"><strong class="text-blue-300">אמנת בודפשט:</strong> ${currentSc.convention}</p>
                            <p>${currentSc.explanation}</p>
                        </div>
                    </div>
                `;

                this.state.score += 100;
                document.getElementById('cc-score').innerText = this.state.score;

                await this.sleep(4500); // Read explanation
                if (!this.state.isAnimating) throw "cancelled";
                
                targetBin.classList.remove('bg-blue-900/50', 'border-blue-500', 'scale-105', 'border-solid');
                targetBin.classList.add('border-dashed');
            }
            this.showCompletion();
        } catch (e) {
            if (e !== "cancelled") console.error(e);
        } finally {
            this.state.isAnimating = false;
            this.btnInteractive.disabled = false;
            this.btnAuto.disabled = false;
        }
    }

    showCompletion() {
        this.caseArea.innerHTML = `
            <div class="text-center text-emerald-400">
                <i class="fas fa-clipboard-check text-6xl mb-4"></i>
                <h3 class="text-3xl font-black text-white mb-2">עבודה מצוינת!</h3>
                <p class="text-emerald-200 text-lg">כל תיקי החקירה סווגו בהצלחה. ציון סופי: ${this.state.score}</p>
            </div>
        `;
        this.caseArea.className = 'w-full max-w-3xl mx-auto bg-slate-800 border-2 border-emerald-500 p-8 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] relative transition-all duration-500 flex flex-col justify-center items-center';
        this.feedbackArea.innerHTML = '';
        Object.values(this.bins).forEach(b => b.disabled = true);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    resetState() {
        this.state.currentScenarioIndex = 0;
        this.state.score = 0;
        this.state.isAnimating = false;
        this.state.mode = 'idle';
        document.getElementById('cc-score').innerText = '0';
    }

    resetSimulation() {
        this.resetState();
        this.renderIdleState();
        this.btnInteractive.disabled = false;
        this.btnAuto.disabled = false;
    }
}

// Global initialization function
window.initChap19SimCybercrime = function() {
    new CybercrimeLab('sim-container-cybercrime');
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap19SimCybercrime);
} else {
    window.initChap19SimCybercrime();
}
