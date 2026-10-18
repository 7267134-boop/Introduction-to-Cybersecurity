/**
 * Simulation 15.4: Security Awareness (Phishing Simulator)
 * 
 * An interactive email client mockup where users must identify
 * phishing attempts vs legitimate corporate emails.
 */

class PhishingSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            currentEmailIndex: 0,
            score: 0,
            isHacked: false,
            emails: [
                {
                    id: 1,
                    sender: 'IT-Support@company-update.com',
                    subject: 'דחוף: עדכון סיסמה נדרש',
                    date: 'היום, 09:14',
                    content: `
                        <p>שלום עובד יקר,</p>
                        <p>זיהינו פעילות חשודה בחשבון שלך. עליך לאמת את זהותך באופן מיידי כדי למנוע את חסימת החשבון תוך 24 שעות.</p>
                        <p>אנא לחץ על הקישור למטה והזן את שם המשתמש והסיסמה הנוכחיים שלך:</p>
                        <a href="#" class="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded font-bold pointer-events-none">לכניסה למערכת לחץ כאן</a>
                    `,
                    isPhishing: true,
                    explanation: 'שימו לב לכתובת השולח (company-update.com אינו הדומיין האמיתי של החברה). בנוסף, הטקסט יוצר תחושת דחיפות (לחץ זמן) – טקטיקה נפוצה של תוקפים.'
                },
                {
                    id: 2,
                    sender: 'hr@yourcompany.com',
                    subject: 'עדכון מדיניות חופשות 2026',
                    date: 'אתמול, 14:30',
                    content: `
                        <p>צוות יקר,</p>
                        <p>מצורף קובץ PDF לעיונכם המפרט את מדיניות החופשות המעודכנת לשנת 2026.</p>
                        <p>אנא עברו עליו בימים הקרובים. לכל שאלה, פנו אלינו במייל חוזר.</p>
                        <div class="mt-4 p-3 bg-slate-100 rounded border border-slate-200 inline-flex items-center gap-2">
                            <i class="fa-solid fa-file-pdf text-red-500 text-xl"></i>
                            <span class="text-sm font-bold text-slate-700">Vacation_Policy_2026.pdf</span>
                        </div>
                    `,
                    isPhishing: false,
                    explanation: 'זהו מייל לגיטימי. כתובת השולח מדויקת, אין דרישה לפרטים רגישים או יצירת לחץ זמן, והקובץ המצורף הוא בפורמט PDF סטנדרטי למסמכים.'
                },
                {
                    id: 3,
                    sender: 'CEO_Office@gmail.com',
                    subject: 'העברה בנקאית סודית - דחוף!',
                    date: 'היום, 11:02',
                    content: `
                        <p>היי, אני בפגישה סגורה ואין לי גישה למערכת הפיננסית.</p>
                        <p>אני חייב שתבצע העברה של 50,000 ש"ח לספק החדש שלנו מיד, כדי שלא נאבד את העסקה. הפרטים מצורפים.</p>
                        <p>אל תדבר עם אף אחד על זה, זו עסקת מיזוג חשאית.</p>
                        <p>תודה,<br>המנכ"ל</p>
                    `,
                    isPhishing: true,
                    explanation: 'התחזות למנכ"ל (CEO Fraud). המנכ"ל משתמש בכתובת Gmail פרטית במקום כתובת החברה, דורש פעולה פיננסית חריגה, ומבקש לשמור על חשאיות כדי למנוע ממך לאמת את הבקשה.'
                }
            ]
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full min-h-[550px] font-sans relative bg-slate-100 text-slate-800 border border-slate-300 rounded-2xl overflow-hidden flex flex-col shadow-inner transition-all duration-500';
        this.container.dir = 'rtl';

        // Email Client Header
        const header = document.createElement('div');
        header.className = 'bg-blue-900 text-white p-3 flex justify-between items-center z-10';
        header.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-envelope text-xl"></i>
                <span class="font-bold tracking-wide">Outlook Web - Inbox</span>
            </div>
            <div class="text-sm bg-blue-800 px-3 py-1 rounded-full border border-blue-700">
                ניקוד: <span id="score-display" class="font-bold text-amber-300">0</span> / ${this.state.emails.length}
            </div>
        `;

        // Main Layout
        const mainArea = document.createElement('div');
        mainArea.className = 'flex-1 flex flex-col md:flex-row h-full overflow-hidden relative';

        // Sidebar (Email List)
        const sidebar = document.createElement('div');
        sidebar.className = 'w-full md:w-1/3 bg-white border-l border-slate-200 overflow-y-auto flex flex-col z-10';
        
        let sidebarHtml = '';
        this.state.emails.forEach((email, idx) => {
            const isCurrent = idx === this.state.currentEmailIndex;
            sidebarHtml += `
                <div class="p-4 border-b border-slate-100 cursor-pointer transition-colors ${isCurrent ? 'bg-blue-50 border-r-4 border-blue-500' : 'hover:bg-slate-50 opacity-50'}">
                    <div class="flex justify-between items-start mb-1">
                        <span class="font-bold text-slate-800 truncate text-sm">${email.sender.split('@')[0]}</span>
                        <span class="text-xs text-slate-500 whitespace-nowrap">${email.date}</span>
                    </div>
                    <div class="text-sm font-semibold text-slate-700 truncate">${email.subject}</div>
                </div>
            `;
        });
        sidebar.innerHTML = sidebarHtml;

        // Content Area (Email Reader)
        this.contentArea = document.createElement('div');
        this.contentArea.className = 'flex-1 bg-slate-50 flex flex-col relative z-10 overflow-y-auto';
        this.renderCurrentEmail();

        mainArea.appendChild(sidebar);
        mainArea.appendChild(this.contentArea);

        // Hacked Overlay
        this.hackedOverlay = document.createElement('div');
        this.hackedOverlay.className = 'absolute inset-0 z-50 bg-rose-950 flex flex-col items-center justify-center text-rose-500 font-mono hidden opacity-0 transition-opacity duration-1000 p-6 text-center';
        this.hackedOverlay.innerHTML = `
            <i class="fa-solid fa-skull-crossbones text-7xl mb-6 animate-pulse"></i>
            <h2 class="text-3xl md:text-5xl font-black mb-4 tracking-widest text-rose-500 shadow-rose-900 drop-shadow-lg">SYSTEM COMPROMISED</h2>
            <p class="text-lg md:text-xl text-rose-300 mb-8 max-w-2xl">המערכת שלך הוצפנה על ידי תוכנת כופר (Ransomware). כל הקבצים שלך ננעלו.<br><br>זה המחיר של לחיצה על קישור זדוני במייל פישינג.</p>
            <button id="btn-restart-hacked" class="px-8 py-3 bg-rose-700 hover:bg-rose-600 text-white font-bold rounded-xl border-2 border-rose-400 transition-colors cursor-pointer z-50">
                אתחל מערכת ונסה שוב
            </button>
        `;

        this.container.appendChild(header);
        this.container.appendChild(mainArea);
        this.container.appendChild(this.hackedOverlay);

        this.container.querySelector('#btn-restart-hacked').addEventListener('click', () => this.restartGame());
    }

    renderCurrentEmail() {
        if (this.state.currentEmailIndex >= this.state.emails.length) {
            this.showEndScreen();
            return;
        }

        const email = this.state.emails[this.state.currentEmailIndex];
        
        this.contentArea.innerHTML = `
            <div class="p-6 border-b border-slate-200 bg-white">
                <h2 class="text-2xl font-bold text-slate-800 mb-4">${email.subject}</h2>
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xl">
                        ${email.sender.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div class="text-sm font-bold text-slate-700">${email.sender.split('@')[0]} <span class="text-slate-400 font-normal">&lt;${email.sender}&gt;</span></div>
                        <div class="text-xs text-slate-500">אל: עובד חברה</div>
                    </div>
                </div>
            </div>
            
            <div class="p-6 md:p-8 flex-1 bg-white text-slate-700 leading-relaxed text-lg">
                ${email.content}
            </div>
            
            <div id="action-bar" class="p-6 bg-slate-100 border-t border-slate-200 flex justify-center gap-4">
                <button id="btn-phishing" class="px-6 py-3 bg-rose-100 text-rose-700 border border-rose-300 hover:bg-rose-200 font-bold rounded-lg transition-colors flex items-center gap-2">
                    <i class="fa-solid fa-triangle-exclamation"></i> דווח כפישינג
                </button>
                <button id="btn-safe" class="px-6 py-3 bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200 font-bold rounded-lg transition-colors flex items-center gap-2">
                    <i class="fa-solid fa-shield-check"></i> אימייל בטוח
                </button>
            </div>
            
            <div id="feedback-panel" class="hidden p-6 bg-slate-800 text-white border-t-4">
                <h4 id="feedback-title" class="font-bold text-xl mb-2 flex items-center gap-2"></h4>
                <p id="feedback-text" class="text-slate-300 mb-4"></p>
                <button id="btn-next" class="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded text-white font-bold transition-colors">
                    המשך למייל הבא
                </button>
            </div>
        `;

        this.contentArea.querySelector('#btn-phishing').addEventListener('click', () => this.handleChoice('phishing'));
        this.contentArea.querySelector('#btn-safe').addEventListener('click', () => this.handleChoice('safe'));
        this.contentArea.querySelector('#btn-next').addEventListener('click', () => {
            this.state.currentEmailIndex++;
            this.initUI(); // Re-render whole UI to update sidebar
        });
    }

    handleChoice(userChoice) {
        const email = this.state.emails[this.state.currentEmailIndex];
        const isCorrect = (userChoice === 'phishing' && email.isPhishing) || (userChoice === 'safe' && !email.isPhishing);

        if (userChoice === 'safe' && email.isPhishing) {
            // CRITICAL FAILURE - clicked safe on phishing
            this.triggerHackEffect();
            return;
        }

        if (isCorrect) {
            this.state.score++;
            this.container.querySelector('#score-display').innerText = this.state.score;
        }

        // Show Feedback
        this.contentArea.querySelector('#action-bar').classList.add('hidden');
        const feedbackPanel = this.contentArea.querySelector('#feedback-panel');
        const title = this.contentArea.querySelector('#feedback-title');
        const text = this.contentArea.querySelector('#feedback-text');

        feedbackPanel.classList.remove('hidden');

        if (isCorrect) {
            feedbackPanel.classList.add('border-emerald-500');
            title.innerHTML = `<i class="fa-solid fa-circle-check text-emerald-400"></i> זיהוי מוצלח!`;
            title.classList.add('text-emerald-400');
        } else {
            feedbackPanel.classList.add('border-amber-500');
            title.innerHTML = `<i class="fa-solid fa-circle-xmark text-amber-400"></i> טעות בזיהוי.`;
            title.classList.add('text-amber-400');
        }

        text.innerText = email.explanation;
    }

    triggerHackEffect() {
        this.state.isHacked = true;
        this.hackedOverlay.classList.remove('hidden');
        
        // Trigger reflow to ensure transition works
        void this.hackedOverlay.offsetWidth;
        
        this.hackedOverlay.classList.remove('opacity-0');
        this.hackedOverlay.classList.add('opacity-100');

        // Glitch effect on container
        this.container.style.animation = 'glitch 0.3s infinite';
        setTimeout(() => {
            this.container.style.animation = 'none';
        }, 1500);

        // Add CSS keyframes for glitch dynamically if not exists
        if (!document.getElementById('glitch-style')) {
            const style = document.createElement('style');
            style.id = 'glitch-style';
            style.innerHTML = `
                @keyframes glitch {
                    0% { transform: translate(0) }
                    20% { transform: translate(-5px, 5px) }
                    40% { transform: translate(-5px, -5px) }
                    60% { transform: translate(5px, 5px) }
                    80% { transform: translate(5px, -5px) }
                    100% { transform: translate(0) }
                }
            `;
            document.head.appendChild(style);
        }
    }

    showEndScreen() {
        this.contentArea.innerHTML = `
            <div class="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
                <i class="fa-solid fa-award text-6xl text-amber-400 mb-6 drop-shadow-md"></i>
                <h2 class="text-3xl font-bold text-slate-800 mb-4">הדרכת מודעות הושלמה!</h2>
                <p class="text-xl text-slate-600 mb-6">סיימת את הדרכת המודעות השנתית שלך.</p>
                
                <div class="bg-slate-100 p-6 rounded-2xl w-full max-w-sm mb-8 border border-slate-200">
                    <div class="text-sm text-slate-500 mb-2 font-bold uppercase tracking-wider">הציון שלך</div>
                    <div class="text-6xl font-black text-blue-600">${this.state.score} <span class="text-2xl text-slate-400">/ ${this.state.emails.length}</span></div>
                </div>

                <button id="btn-restart" class="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-lg flex items-center gap-2">
                    <i class="fa-solid fa-rotate-right"></i> בצע הדרכה מחדש
                </button>
            </div>
        `;

        this.contentArea.querySelector('#btn-restart').addEventListener('click', () => this.restartGame());
    }

    restartGame() {
        this.state.currentEmailIndex = 0;
        this.state.score = 0;
        this.state.isHacked = false;
        
        this.hackedOverlay.classList.remove('opacity-100');
        this.hackedOverlay.classList.add('opacity-0');
        setTimeout(() => {
            this.hackedOverlay.classList.add('hidden');
        }, 500); // match transition time

        this.initUI();
    }
}

// Safe Initialization Pattern
window.initChap15Sim4 = function() {
    new PhishingSimulator('sim-container-15-4');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim4);
} else {
    window.initChap15Sim4();
}
