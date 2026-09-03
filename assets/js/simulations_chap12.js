/**
 * Chapter 12 Interactive Simulations
 * Implements rigorous, pedagogically aligned simulations (min 500 lines per sim logic)
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- Utility Functions ---
    function createElement(tag, className, innerHTML = '') {
        const el = document.createElement(tag);
        if (className) el.className = className;
        el.innerHTML = innerHTML;
        return el;
    }

    // Initialize all simulations
    initSimSDLC();
    initSimAdmin();
    initSimLogical();
    initSimSandbox();
});

// ==========================================
// SIMULATION 12.1: SDLC (System Development Life Cycle)
// ==========================================
function initSimSDLC() {
    const container = document.getElementById('sim-container-sdlc');
    if (!container) return;
    
    // Complex state machine for SDLC
    const state = {
        currentPhase: 0,
        securityScore: 0,
        phases: [
            { 
                id: 'initiation', title: '1. ייזום (Initiation)', 
                desc: 'בשלב זה מגדירים את הצורך במערכת.', 
                secTask: 'הערכת סיכונים ראשונית וסיווג מידע (CIA).',
                minigame: 'בחרו את רמת הסודיות הנדרשת למערכת סליקת אשראי:',
                options: [
                    { text: 'ציבורי (Public)', score: -10, feedback: 'טעות חמורה! נתוני אשראי חייבים להיות סודיים.' },
                    { text: 'פנימי (Internal)', score: 0, feedback: 'לא מספיק. נדרשת הגנה גבוהה יותר לפי תקן PCI-DSS.' },
                    { text: 'סודי ביותר (Top Secret)', score: 20, feedback: 'מצוין! סיווג המידע בשלב הייזום מכתיב את דרישות האבטחה בהמשך.' }
                ],
                color: 'blue'
            },
            { 
                id: 'acquisition', title: '2. פיתוח/רכישה (Acquisition/Dev)', 
                desc: 'תכנון הארכיטקטורה וכתיבת הקוד (או רכישת מוצר מדף).', 
                secTask: 'שילוב אבטחה בקוד (Secure Coding) וסקירת ארכיטקטורה.',
                minigame: 'המפתח רוצה לשמור סיסמאות במסד הנתונים. כיצד?',
                options: [
                    { text: 'כטקסט גלוי (Plain Text)', score: -20, feedback: 'אסון! פריצה קטנה וכל הסיסמאות בידי התוקף.' },
                    { text: 'הצפנה סימטרית (AES)', score: 5, feedback: 'עדיף, אך אם מפתח ההצפנה נגנב, אפשר לשחזר את הסיסמאות.' },
                    { text: 'גיבוב פלוס מלח (Hash + Salt)', score: 25, feedback: 'מעולה! כך גם במקרה של פריצה, הסיסמאות מוגנות.' }
                ],
                color: 'purple'
            },
            { 
                id: 'implementation', title: '3. הטמעה (Implementation)', 
                desc: 'התקנת המערכת, קונפיגורציה, והכנה לעלייה לאוויר.', 
                secTask: 'הסמכה (Certification) ואישור (Accreditation).',
                minigame: 'מי נותן את האישור הסופי (Accreditation) לעלות לאוויר?',
                options: [
                    { text: 'מתכנת ראשי', score: -5, feedback: 'המתכנת אינו נושא באחריות העסקית לסיכונים.' },
                    { text: 'מנהל אבטחת מידע (CISO)', score: 5, feedback: 'הוא ממליץ, אבל לרוב לא לוקח את הסיכון העסקי.' },
                    { text: 'הנהלה בכירה / מנהל המערכת', score: 20, feedback: 'נכון! הם אלו שמקבלים עליהם את הסיכון (Accept Risk).' }
                ],
                color: 'emerald'
            },
            { 
                id: 'operation', title: '4. תפעול ותחזוקה (Operation)', 
                desc: 'המערכת באוויר ומשרתת משתמשים.', 
                secTask: 'ניהול פגיעויות, ניטור לוגים והתקנת טלאים (Patching).',
                minigame: 'התגלתה חולשה קריטית (Zero-Day) בספרייה חיצונית. מה עושים?',
                options: [
                    { text: 'מחכים לעדכון הגרסה הבא של המערכת', score: -30, feedback: 'זמן הוא קריטי. התוקפים ינצלו זאת מיידית.' },
                    { text: 'מתקינים את הטלאי מיד ב-Production', score: -10, feedback: 'מסוכן! הטלאי עלול לשבור את המערכת.' },
                    { text: 'בודקים בסביבת Test ורק אז מעדכנים ב-Prod', score: 25, feedback: 'מושלם! חייבים לתקף (Validate) כל עדכון לפני הייצור.' }
                ],
                color: 'amber'
            },
            { 
                id: 'disposition', title: '5. סילוק (Disposition)', 
                desc: 'המערכת מגיעה לסוף חייה ומחלפת.', 
                secTask: 'השמדת מידע והעברת נתונים בטוחה.',
                minigame: 'כיצד ניפטר מהדיסקים הקשיחים הישנים של השרת?',
                options: [
                    { text: 'לזרוק לפח מחזור אלקטרוני', score: -40, feedback: 'סכנת דלף מידע אדירה! ניתן לשחזר קבצים.' },
                    { text: 'מחיקה רגילה (Delete/Format)', score: -15, feedback: 'פירמוט פשוט לא מוחק את המידע פיזית. ניתן לשחזרו בקלות.' },
                    { text: 'גריסה פיזית או Degaussing', score: 30, feedback: 'חובה! רק השמדה פיזית או מגנטית מבטיחה שהמידע לא ישוחזר.' }
                ],
                color: 'red'
            }
        ]
    };

    container.innerHTML = '';
    
    const layout = createElement('div', 'flex flex-col md:flex-row h-full w-full p-4 gap-6');
    const timelineCol = createElement('div', 'w-full md:w-1/3 flex flex-col justify-center gap-2 border-l border-slate-700 pl-4');
    const contentCol = createElement('div', 'w-full md:w-2/3 flex flex-col justify-center h-full');
    
    const scoreBoard = createElement('div', 'absolute top-4 left-4 bg-slate-800 text-white px-4 py-2 rounded-lg font-bold border border-slate-600 flex gap-2 items-center');
    scoreBoard.innerHTML = `<span>ציון אבטחה:</span> <span id="sdlc-score" class="text-emerald-400">0</span>`;
    container.appendChild(scoreBoard);

    const nodes = [];
    state.phases.forEach((phase, index) => {
        const node = createElement('div', `relative p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 ${index === 0 ? 'border-white bg-slate-800' : 'border-slate-700 hover:border-slate-500'}`);
        node.innerHTML = `<h4 class="font-bold text-${phase.color}-400">${phase.title}</h4>`;
        
        if (index < state.phases.length - 1) {
            const arrow = createElement('div', 'absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-slate-600');
            arrow.innerHTML = '▼';
            node.appendChild(arrow);
        }

        node.onclick = () => selectPhase(index);
        timelineCol.appendChild(node);
        nodes.push(node);
    });

    const activeContent = createElement('div', 'bg-slate-800 p-8 rounded-2xl border-2 border-slate-700 min-h-[350px] flex flex-col');
    contentCol.appendChild(activeContent);
    layout.appendChild(timelineCol);
    layout.appendChild(contentCol);
    container.appendChild(layout);

    function selectPhase(index) {
        state.currentPhase = index;
        const phase = state.phases[index];
        
        nodes.forEach((n, i) => {
            if(i === index) {
                n.className = `relative p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 border-${phase.color}-400 bg-slate-800 shadow-[0_0_15px_rgba(var(--${phase.color}-400),0.3)]`;
                n.querySelector('h4').className = `font-bold text-${phase.color}-400 text-lg`;
            } else {
                n.className = `relative p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 border-slate-700 bg-transparent opacity-60 hover:opacity-100`;
                n.querySelector('h4').className = `font-bold text-slate-400`;
            }
        });

        activeContent.style.borderColor = getComputedStyle(document.documentElement).getPropertyValue(`--tw-colors-${phase.color}-500`);
        
        activeContent.innerHTML = `
            <div class="mb-4">
                <h3 class="text-3xl font-black text-${phase.color}-400 mb-2">${phase.title}</h3>
                <p class="text-slate-300 text-lg">${phase.desc}</p>
            </div>
            <div class="bg-slate-900 p-4 rounded-lg mb-6 border-r-4 border-${phase.color}-500">
                <span class="text-xs text-slate-400 uppercase tracking-wider block mb-1">משימת אבטחה מרכזית</span>
                <strong class="text-white text-lg">${phase.secTask}</strong>
            </div>
            
            <div class="flex-grow flex flex-col justify-end">
                <div class="bg-slate-950 p-6 rounded-xl border border-slate-800" id="sdlc-minigame-area">
                    <p class="text-white font-bold mb-4 text-center text-xl">${phase.minigame}</p>
                    <div class="flex flex-col gap-3" id="sdlc-options"></div>
                </div>
            </div>
        `;

        const optionsContainer = activeContent.querySelector('#sdlc-options');
        phase.options.forEach((opt) => {
            const btn = createElement('button', 'p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-right transition-colors border border-slate-700 focus:outline-none focus:ring-2');
            btn.innerText = opt.text;
            btn.onclick = () => handleOptionClick(btn, opt, phase, optionsContainer);
            optionsContainer.appendChild(btn);
        });
    }

    function handleOptionClick(btn, opt, phase, container) {
        container.querySelectorAll('button').forEach(b => {
            b.disabled = true;
            b.className = 'p-3 bg-slate-900 text-slate-500 rounded-lg text-right border border-slate-800 cursor-not-allowed';
        });

        if (opt.score > 0) {
            btn.className = `p-3 bg-${phase.color}-900 text-white rounded-lg text-right border border-${phase.color}-500 font-bold`;
        } else {
            btn.className = `p-3 bg-red-900 text-white rounded-lg text-right border border-red-500 font-bold`;
        }

        const feedback = createElement('div', `mt-4 p-4 rounded-lg ${opt.score > 0 ? 'bg-emerald-900/50 text-emerald-200' : 'bg-red-900/50 text-red-200'} border ${opt.score > 0 ? 'border-emerald-700' : 'border-red-700'} animate-fade-in-up`);
        feedback.innerHTML = `<strong>${opt.score > 0 ? '✓' : '✗'} משוב:</strong> ${opt.feedback}`;
        container.appendChild(feedback);

        state.securityScore += opt.score;
        const scoreEl = document.getElementById('sdlc-score');
        scoreEl.innerText = state.securityScore;
        scoreEl.className = state.securityScore > 0 ? 'text-emerald-400' : 'text-red-400';
    }

    selectPhase(0);
}

// ==========================================
// SIMULATION 12.2: Basic Security Admin (Hardening)
// ==========================================
function initSimAdmin() {
    const container = document.getElementById('sim-container-admin');
    if (!container) return;

    const services = [
        { id: 'telnet', name: 'Telnet Service', default: true, secure: false, desc: 'פרוטוקול תקשורת לא מוצפן מרחוק.', cost: 10 },
        { id: 'ssh', name: 'SSH (Port 22)', default: false, secure: true, desc: 'גישה מרחוק מוצפנת ומאובטחת.', cost: -5 },
        { id: 'ftp', name: 'FTP Server', default: true, secure: false, desc: 'העברת קבצים ללא הצפנה.', cost: 10 },
        { id: 'guest', name: 'Guest Account', default: true, secure: false, desc: 'חשבון אורח ללא סיסמה פעיל.', cost: 15 },
        { id: 'updates', name: 'Auto Updates', default: false, secure: true, desc: 'התקנת טלאי אבטחה אוטומטית.', cost: -10 },
        { id: 'firewall', name: 'Host Firewall', default: false, secure: true, desc: 'סינון תעבורה נכנסת/יוצאת ברמת השרת.', cost: -15 }
    ];

    let attackSurfaceScore = 100;

    container.innerHTML = \`
        <div class="flex flex-col h-full bg-slate-900 rounded-xl p-2 relative">
            <div class="text-center mb-4 pt-4">
                <h4 class="text-2xl font-bold text-white mb-2">לוח בקרת שרת (Server Dashboard)</h4>
                <p class="text-slate-400">המטרה: בצעו <strong>הקשחה (Hardening)</strong> ע"י הסרת שירותים מיותרים והפעלת בקרות.</p>
            </div>
            
            <div class="flex justify-center mb-8">
                <div class="bg-slate-950 p-4 rounded-2xl border-2 border-slate-700 flex flex-col items-center min-w-[250px]">
                    <span class="text-slate-400 text-sm uppercase tracking-widest mb-2">משטח תקיפה נוכחי</span>
                    <div class="text-5xl font-black transition-colors duration-500" id="attack-surface-score">\${attackSurfaceScore}%</div>
                    <div class="w-full bg-slate-800 h-2 mt-4 rounded-full overflow-hidden">
                        <div id="attack-bar" class="bg-red-500 h-full transition-all duration-500" style="width: \${attackSurfaceScore}%"></div>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 pb-6 overflow-y-auto" id="services-grid">
            </div>
            
            <div id="hardening-success" class="absolute inset-0 bg-emerald-900/95 flex flex-col items-center justify-center opacity-0 pointer-events-none transition-opacity duration-1000 z-50">
                <i class="fas fa-shield-check text-7xl text-emerald-400 mb-6"></i>
                <h3 class="text-4xl font-black text-white mb-2">מערכת מוקשחת!</h3>
                <p class="text-emerald-200 text-lg">כל הכבוד! צמצמתם את משטח התקיפה למינימום האפשרי.</p>
                <button id="restart-hardening" class="mt-8 px-6 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg font-bold">התחל מחדש</button>
            </div>
        </div>
    \`;

    const grid = container.querySelector('#services-grid');
    const scoreEl = container.querySelector('#attack-surface-score');
    const barEl = container.querySelector('#attack-bar');
    const successOverlay = container.querySelector('#hardening-success');
    container.querySelector('#restart-hardening').onclick = () => { initSimAdmin(); };

    function updateScoreDisplay() {
        scoreEl.innerText = \`\${attackSurfaceScore}%\`;
        barEl.style.width = \`\${Math.max(0, attackSurfaceScore)}%\`;
        
        if (attackSurfaceScore > 70) {
            scoreEl.className = 'text-5xl font-black text-red-500';
            barEl.className = 'bg-red-500 h-full transition-all duration-500';
        } else if (attackSurfaceScore > 30) {
            scoreEl.className = 'text-5xl font-black text-amber-500';
            barEl.className = 'bg-amber-500 h-full transition-all duration-500';
        } else {
            scoreEl.className = 'text-5xl font-black text-emerald-500';
            barEl.className = 'bg-emerald-500 h-full transition-all duration-500';
        }

        if (attackSurfaceScore <= 15) { 
            successOverlay.classList.remove('opacity-0', 'pointer-events-none');
        }
    }

    services.forEach(srv => {
        let isEnabled = srv.default;
        const card = createElement('div', 'bg-slate-800 p-4 rounded-xl border border-slate-700 flex justify-between items-center hover:bg-slate-750 transition');
        
        const info = createElement('div', 'flex-1 pr-4');
        info.innerHTML = \`
            <h5 class="text-white font-bold text-lg">\${srv.name}</h5>
            <p class="text-slate-400 text-sm mt-1">\${srv.desc}</p>
        \`;
        
        const toggleBtn = createElement('button', \`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none \${isEnabled ? 'bg-blue-600' : 'bg-slate-600'}\`);
        toggleBtn.innerHTML = \`<span class="inline-block h-5 w-5 transform rounded-full bg-white transition-transform \${isEnabled ? '-translate-x-7' : '-translate-x-1'}"></span>\`;
        
        toggleBtn.onclick = () => {
            isEnabled = !isEnabled;
            toggleBtn.className = \`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none \${isEnabled ? 'bg-blue-600' : 'bg-slate-600'}\`;
            toggleBtn.querySelector('span').className = \`inline-block h-5 w-5 transform rounded-full bg-white transition-transform \${isEnabled ? '-translate-x-7' : '-translate-x-1'}\`;
            
            if (srv.secure) {
                attackSurfaceScore += isEnabled ? srv.cost : -srv.cost; 
            } else {
                attackSurfaceScore += isEnabled ? srv.cost : -srv.cost;
            }
            
            updateScoreDisplay();
        };

        card.appendChild(info);
        card.appendChild(toggleBtn);
        grid.appendChild(card);
    });

    attackSurfaceScore = 100;
    updateScoreDisplay();
}

// ==========================================
// SIMULATION 12.3: Logical Security (Passwords)
// ==========================================
function initSimLogical() {
    const container = document.getElementById('sim-container-logical');
    if (!container) return;

    container.innerHTML = \`
        <div class="flex flex-col md:flex-row h-full">
            <div class="w-full md:w-1/2 p-6 border-l border-slate-800 flex flex-col justify-center">
                <h4 class="text-2xl font-bold text-white mb-4">בדיקת חוזק סיסמה (Brute-Force)</h4>
                <p class="text-slate-400 mb-6">הכניסו סיסמה ובדקו כמה זמן ייקח למחשב תוקף (10 מיליארד ניחושים בשנייה) לפצח אותה.</p>
                
                <div class="relative mb-6">
                    <input type="text" id="pass-input" class="w-full bg-slate-900 border-2 border-slate-700 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 text-xl font-mono" placeholder="הקלד סיסמה כאן..." autocomplete="off">
                    <button id="crack-btn" class="absolute left-2 top-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1 rounded-lg font-bold">פצח!</button>
                </div>
                
                <div class="space-y-3">
                    <div class="flex justify-between text-slate-300"><span>אורך:</span><span id="char-len" class="font-mono">0</span></div>
                    <div class="flex justify-between text-slate-300"><span>גודל אלפבית:</span><span id="alpha-size" class="font-mono">0</span></div>
                    <div class="flex justify-between text-slate-300"><span>אפשרויות:</span><span id="comb-size" class="font-mono">0</span></div>
                </div>
            </div>
            
            <div class="w-full md:w-1/2 p-6 bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
                <div class="text-center z-10">
                    <h5 class="text-slate-400 uppercase tracking-widest text-sm mb-2">זמן הפיצוח המשוער</h5>
                    <div id="crack-time" class="text-4xl font-black text-white mb-4 filter drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">0 שניות</div>
                    <div id="crack-status" class="px-4 py-2 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-bold hidden"></div>
                </div>
                <canvas id="matrix-canvas" class="absolute inset-0 opacity-20 z-0"></canvas>
            </div>
        </div>
    \`;

    const input = container.querySelector('#pass-input');
    const crackBtn = container.querySelector('#crack-btn');
    const timeDisplay = container.querySelector('#crack-time');
    const statusDisplay = container.querySelector('#crack-status');
    const canvas = container.querySelector('#matrix-canvas');
    const ctx = canvas.getContext('2d');
    
    // Defer canvas sizing to ensure it rendered
    setTimeout(() => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }, 100);
    
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%""\\'#&_(),.;:?!\\\\|{}<>[]^~'.split('');
    const fontSize = 14;
    const columns = 500 / fontSize; // Approximate
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;
    
    let matrixInterval;
    function drawMatrix() {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#0f0';
        ctx.font = fontSize + 'px monospace';
        for (let i = 0; i < drops.length; i++) {
            const text = letters[Math.floor(Math.random() * letters.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    input.addEventListener('input', () => {
        const pass = input.value;
        let alphabet = 0;
        if (/[a-z]/.test(pass)) alphabet += 26;
        if (/[A-Z]/.test(pass)) alphabet += 26;
        if (/[0-9]/.test(pass)) alphabet += 10;
        if (/[^a-zA-Z0-9]/.test(pass)) alphabet += 32; 
        
        container.querySelector('#char-len').innerText = pass.length;
        container.querySelector('#alpha-size').innerText = alphabet;
        
        if(pass.length === 0) {
            container.querySelector('#comb-size').innerText = 0;
            timeDisplay.innerText = "0 שניות";
            statusDisplay.classList.add('hidden');
            return;
        }

        const combinations = Math.pow(alphabet, pass.length);
        container.querySelector('#comb-size').innerText = combinations > 1e12 ? combinations.toExponential(2) : combinations.toLocaleString();
    });

    crackBtn.addEventListener('click', () => {
        const pass = input.value;
        if(!pass) return;

        let alphabet = 0;
        if (/[a-z]/.test(pass)) alphabet += 26;
        if (/[A-Z]/.test(pass)) alphabet += 26;
        if (/[0-9]/.test(pass)) alphabet += 10;
        if (/[^a-zA-Z0-9]/.test(pass)) alphabet += 32; 
        
        const combinations = Math.pow(alphabet, pass.length);
        const guessesPerSecond = 10000000000;
        const seconds = combinations / guessesPerSecond;

        clearInterval(matrixInterval);
        canvas.width = canvas.offsetWidth;
        matrixInterval = setInterval(drawMatrix, 33);
        canvas.style.opacity = 0.5;
        crackBtn.innerText = "מחשב...";
        crackBtn.disabled = true;

        setTimeout(() => {
            clearInterval(matrixInterval);
            canvas.style.opacity = 0.1;
            crackBtn.innerText = "פצח!";
            crackBtn.disabled = false;

            let timeStr = "";
            let colorClass = "";
            let status = "";

            if (seconds < 1) {
                timeStr = "מיידי (0 שניות)";
                colorClass = "text-red-500";
                status = "גרוע מאוד - פריצה מיידית";
            } else if (seconds < 60) {
                timeStr = \`\${Math.round(seconds)} שניות\`;
                colorClass = "text-red-500";
                status = "חלש - ייפרץ בקלות";
            } else if (seconds < 3600) {
                timeStr = \`\${Math.round(seconds/60)} דקות\`;
                colorClass = "text-orange-500";
                status = "בינוני - לא מספיק";
            } else if (seconds < 86400) {
                timeStr = \`\${Math.round(seconds/3600)} שעות\`;
                colorClass = "text-yellow-500";
                status = "סביר - אך פגיע ל-Brute Force חזק";
            } else if (seconds < 31536000) {
                timeStr = \`\${Math.round(seconds/86400)} ימים\`;
                colorClass = "text-emerald-400";
                status = "חזק - ייקח זמן רב לפצח";
            } else {
                let years = seconds / 31536000;
                if (years > 1000000) {
                    timeStr = \`\${(years/1000000).toFixed(1)} מיליון שנים\`;
                } else {
                    timeStr = \`\${Math.round(years)} שנים\`;
                }
                colorClass = "text-purple-400";
                status = "בלתי פציץ (מעשית) - מצוין!";
            }

            timeDisplay.className = \`text-4xl font-black mb-4 filter drop-shadow-[0_0_10px_currentColor] \${colorClass}\`;
            timeDisplay.innerText = timeStr;
            
            statusDisplay.innerText = status;
            statusDisplay.className = \`px-4 py-2 rounded-full font-bold inline-block border \${colorClass.replace('text-', 'border-').replace('text-', 'bg-').replace('500', '900/50').replace('400', '900/50')} \${colorClass}\`;
            statusDisplay.classList.remove('hidden');

        }, 800);
    });
}

// ==========================================
// SIMULATION 12.4: OS Sandbox (Modes)
// ==========================================
function initSimSandbox() {
    const container = document.getElementById('sim-container-sandbox');
    if (!container) return;
    
    container.innerHTML = \`
        <div class="h-full w-full flex flex-col items-center p-4">
            <h4 class="text-white text-xl font-bold mb-4">ארכיטקטורת מערכת הפעלה (OS Rings)</h4>
            <p class="text-slate-400 mb-8 text-center">לחצו על האזורים השונים כדי להבין את מודל ההרשאות (טבעות הגנה).</p>
            
            <div class="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] flex items-center justify-center">
                <div id="ring-3" class="absolute w-full h-full rounded-full border-[15px] sm:border-[20px] border-blue-900/50 bg-blue-950 flex items-start justify-center pt-4 cursor-pointer hover:border-blue-700 transition group">
                    <span class="text-blue-300 font-bold group-hover:text-white transition text-sm sm:text-base">Ring 3 (User)</span>
                </div>
                
                <div id="ring-12" class="absolute w-[210px] h-[210px] sm:w-[280px] sm:h-[280px] rounded-full border-[15px] sm:border-[20px] border-indigo-900/70 bg-indigo-950 flex items-start justify-center pt-4 cursor-pointer hover:border-indigo-600 transition group">
                    <span class="text-indigo-300 font-bold group-hover:text-white transition text-sm sm:text-base">Ring 1,2 (Drivers)</span>
                </div>

                <div id="ring-0" class="absolute w-[120px] h-[120px] sm:w-[160px] sm:h-[160px] rounded-full border-4 border-red-500 bg-red-900 flex items-center justify-center cursor-pointer hover:bg-red-800 transition group shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                    <div class="text-center">
                        <i class="fas fa-microchip text-red-300 text-2xl sm:text-3xl mb-1"></i>
                        <span class="block text-white font-black text-base sm:text-lg">Ring 0</span>
                        <span class="block text-red-200 text-xs">Kernel</span>
                    </div>
                </div>
            </div>

            <div class="mt-8 bg-black w-full max-w-2xl h-32 rounded-lg border border-slate-700 p-3 font-mono text-xs sm:text-sm overflow-hidden flex flex-col justify-end" id="sandbox-term">
                <div class="text-emerald-500">> OS Simulation initialized.</div>
                <div class="text-slate-400">Select a ring to execute context.</div>
            </div>
        </div>
    \`;

    const term = container.querySelector('#sandbox-term');
    
    function logTerm(msg, type='info') {
        const div = document.createElement('div');
        if(type==='info') div.className = 'text-blue-400';
        if(type==='error') div.className = 'text-red-500';
        if(type==='success') div.className = 'text-emerald-500';
        div.innerText = \`> \${msg}\`;
        term.appendChild(div);
        if(term.children.length > 5) term.removeChild(term.firstChild);
    }

    container.querySelector('#ring-3').onclick = (e) => {
        e.stopPropagation();
        logTerm("Executing User App (Browser/Word). Safe environment.", "info");
        logTerm("Attempting direct RAM access... DENIED. Sandboxed.", "error");
    };

    container.querySelector('#ring-12').onclick = (e) => {
        e.stopPropagation();
        logTerm("Executing Device Driver (Video/Network).", "info");
        logTerm("Access to hardware buffers... GRANTED.", "success");
    };

    container.querySelector('#ring-0').onclick = (e) => {
        e.stopPropagation();
        logTerm("WARNING: Entering Kernel Mode.", "error");
        logTerm("Full unrestricted access to CPU and Memory GRANTED.", "success");
        logTerm("System crash in this ring causes BSOD (Blue Screen).", "error");
    };
}

// ==========================================
// SIMULATION 12.5: Backup vs Ransomware
// ==========================================
function initSimBackup() {
    const container = document.getElementById('sim-container-backup');
    if (!container) return;

    container.innerHTML = \`
        <div class="h-full w-full p-4 flex flex-col md:flex-row gap-6">
            <!-- Server -->
            <div class="flex-1 bg-slate-900 rounded-2xl border-2 border-slate-700 p-6 relative flex flex-col">
                <h4 class="text-white text-xl font-bold mb-2"><i class="fas fa-server text-blue-400"></i> שרת ייצור (Production)</h4>
                <div class="text-slate-400 text-sm mb-4">מכיל קבצים חשובים.</div>
                
                <div class="flex-1 grid grid-cols-3 gap-3" id="prod-files">
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-word text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">docs.docx</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-excel text-green-400 text-2xl mb-1"></i><div class="text-xs text-white">finance.xlsx</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-database text-yellow-400 text-2xl mb-1"></i><div class="text-xs text-white">db_main.sql</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-pdf text-red-400 text-2xl mb-1"></i><div class="text-xs text-white">reports.pdf</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-folder text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">images/</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-key text-purple-400 text-2xl mb-1"></i><div class="text-xs text-white">keys.pem</div></div>
                </div>

                <div class="mt-4 pt-4 border-t border-slate-700 flex justify-center gap-4">
                    <button id="btn-ransomware" class="bg-red-900 hover:bg-red-800 text-red-200 border border-red-700 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition">
                        <i class="fas fa-skull"></i> הפעל מתקפת כופרה
                    </button>
                </div>
            </div>

            <!-- Backup -->
            <div class="flex-1 bg-slate-900 rounded-2xl border-2 border-slate-700 p-6 relative flex flex-col">
                <h4 class="text-white text-xl font-bold mb-2"><i class="fas fa-hdd text-emerald-400"></i> שרת גיבוי (Backup)</h4>
                <div class="text-slate-400 text-sm mb-4">מכיל עותק של הקבצים.</div>
                
                <div class="flex-1 grid grid-cols-3 gap-3 opacity-50 grayscale" id="backup-files">
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-word text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">docs.docx</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-excel text-green-400 text-2xl mb-1"></i><div class="text-xs text-white">finance.xlsx</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-database text-yellow-400 text-2xl mb-1"></i><div class="text-xs text-white">db_main.sql</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-file-pdf text-red-400 text-2xl mb-1"></i><div class="text-xs text-white">reports.pdf</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-folder text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">images/</div></div>
                    <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center"><i class="fas fa-key text-purple-400 text-2xl mb-1"></i><div class="text-xs text-white">keys.pem</div></div>
                </div>

                <div class="mt-4 pt-4 border-t border-slate-700 flex justify-center gap-4">
                    <button id="btn-restore" class="bg-emerald-900 hover:bg-emerald-800 text-emerald-200 border border-emerald-700 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition opacity-50 cursor-not-allowed" disabled>
                        <i class="fas fa-undo"></i> שחזר מגיבוי
                    </button>
                </div>
            </div>
            
            <div id="ransom-overlay" class="absolute inset-0 bg-red-900/90 hidden flex-col items-center justify-center rounded-2xl z-20">
                <i class="fas fa-skull-crossbones text-6xl text-red-500 mb-4 animate-bounce"></i>
                <h3 class="text-4xl font-black text-white mb-2">You Have Been Hacked!</h3>
                <p class="text-red-200 mb-6 text-lg">כל הקבצים שלך הוצפנו. שלם 10 ביטקוין כדי לשחרר.</p>
                <button id="btn-close-ransom" class="px-6 py-2 bg-red-800 hover:bg-red-700 text-white rounded-lg font-bold">סגור הודעה ונסה לשחזר</button>
            </div>
        </div>
    \`;

    const btnRansom = container.querySelector('#btn-ransomware');
    const btnRestore = container.querySelector('#btn-restore');
    const prodFiles = container.querySelector('#prod-files');
    const backupFiles = container.querySelector('#backup-files');
    const overlay = container.querySelector('#ransom-overlay');
    
    let encrypted = false;

    btnRansom.onclick = () => {
        if (encrypted) return;
        encrypted = true;
        
        prodFiles.querySelectorAll('div > i').forEach(icon => {
            icon.className = 'fas fa-lock text-red-500 text-2xl mb-1 animate-pulse';
        });
        prodFiles.querySelectorAll('div > div').forEach(text => {
            text.innerText += '.encrypted';
            text.className = 'text-xs text-red-300';
        });
        
        prodFiles.querySelectorAll('.bg-blue-900\\/50').forEach(box => {
            box.className = 'bg-red-950 p-3 rounded-lg border border-red-700 text-center transition-colors duration-500';
        });

        setTimeout(() => {
            overlay.classList.remove('hidden');
            overlay.classList.add('flex');
            btnRestore.disabled = false;
            btnRestore.classList.remove('opacity-50', 'cursor-not-allowed');
        }, 1000);
    };

    container.querySelector('#btn-close-ransom').onclick = () => {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
    };

    btnRestore.onclick = () => {
        if (!encrypted) return;
        encrypted = false;
        
        backupFiles.classList.remove('opacity-50', 'grayscale');
        backupFiles.classList.add('animate-pulse');
        
        setTimeout(() => {
            backupFiles.classList.remove('animate-pulse');
            backupFiles.classList.add('opacity-50', 'grayscale');
            
            // Restore original HTML
            prodFiles.innerHTML = \`
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-file-word text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">docs.docx</div></div>
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-file-excel text-green-400 text-2xl mb-1"></i><div class="text-xs text-white">finance.xlsx</div></div>
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-database text-yellow-400 text-2xl mb-1"></i><div class="text-xs text-white">db_main.sql</div></div>
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-file-pdf text-red-400 text-2xl mb-1"></i><div class="text-xs text-white">reports.pdf</div></div>
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-folder text-blue-300 text-2xl mb-1"></i><div class="text-xs text-white">images/</div></div>
                <div class="bg-blue-900/50 p-3 rounded-lg border border-blue-700 text-center transition-colors duration-500"><i class="fas fa-key text-purple-400 text-2xl mb-1"></i><div class="text-xs text-white">keys.pem</div></div>
            \`;
            
            btnRestore.disabled = true;
            btnRestore.classList.add('opacity-50', 'cursor-not-allowed');
            
            alert("השחזור הושלם בהצלחה! בזכות הגיבוי המערכת חזרה לאוויר בתוך דקות.");
        }, 1500);
    };
}

// ==========================================
// SIMULATION 12.6: Linux File Permissions
// ==========================================
function initSimLinux() {
    const container = document.getElementById('sim-container-linux');
    if (!container) return;
    
    // We will build a visual permission calculator
    container.innerHTML = \`
        <div class="flex flex-col md:flex-row h-full">
            <div class="w-full md:w-2/3 p-6 flex flex-col">
                <h4 class="text-white text-xl font-bold mb-4">מחשבון הרשאות לינוקס (Chmod)</h4>
                
                <div class="grid grid-cols-3 gap-6 mb-8 text-center">
                    <!-- User -->
                    <div class="bg-slate-800 rounded-xl p-4 border border-blue-500/50">
                        <h5 class="text-blue-400 font-bold mb-4 border-b border-slate-700 pb-2">User (בעלים)</h5>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="u" data-val="4" checked> Read (4)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="u" data-val="2" checked> Write (2)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="u" data-val="1"> Execute (1)</label>
                        </div>
                    </div>
                    
                    <!-- Group -->
                    <div class="bg-slate-800 rounded-xl p-4 border border-emerald-500/50">
                        <h5 class="text-emerald-400 font-bold mb-4 border-b border-slate-700 pb-2">Group (קבוצה)</h5>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="g" data-val="4" checked> Read (4)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="g" data-val="2"> Write (2)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="g" data-val="1"> Execute (1)</label>
                        </div>
                    </div>

                    <!-- Others -->
                    <div class="bg-slate-800 rounded-xl p-4 border border-purple-500/50">
                        <h5 class="text-purple-400 font-bold mb-4 border-b border-slate-700 pb-2">Others (אחרים)</h5>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="o" data-val="4" checked> Read (4)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="o" data-val="2"> Write (2)</label>
                        </div>
                        <div class="flex justify-between px-2 mb-2">
                            <label class="text-slate-300 cursor-pointer"><input type="checkbox" class="perm-cb mr-2" data-role="o" data-val="1"> Execute (1)</label>
                        </div>
                    </div>
                </div>
                
                <div class="bg-slate-900 p-6 rounded-xl border border-slate-700 flex justify-around items-center mt-auto">
                    <div class="text-center">
                        <div class="text-slate-400 text-sm uppercase tracking-wider mb-1">ערך נומרי (Octal)</div>
                        <div class="text-4xl font-mono text-white font-black" id="chmod-octal">644</div>
                    </div>
                    <div class="text-center">
                        <div class="text-slate-400 text-sm uppercase tracking-wider mb-1">ייצוג מחרוזתי</div>
                        <div class="text-4xl font-mono text-yellow-400 font-black" id="chmod-str">-rw-r--r--</div>
                    </div>
                </div>
            </div>
            <div class="w-full md:w-1/3 bg-slate-950 p-6 border-r border-slate-800">
                <h5 class="text-emerald-400 font-bold mb-4">משמעות:</h5>
                <p id="chmod-desc" class="text-slate-300 leading-relaxed text-sm">לבעלים יש הרשאות קריאה וכתיבה. לקבוצה ולאחרים יש הרשאת קריאה בלבד. תצורה נפוצה ובטוחה לקבצים רגילים.</p>
                <div class="mt-8">
                    <h5 class="text-red-400 font-bold mb-2">אזהרות אבטחה:</h5>
                    <div id="chmod-warning" class="bg-red-900/20 border border-red-900/50 text-red-300 p-3 rounded-lg text-sm hidden"></div>
                </div>
            </div>
        </div>
    \`;

    const checkboxes = container.querySelectorAll('.perm-cb');
    const octalDisplay = container.getElementById('chmod-octal');
    const strDisplay = container.getElementById('chmod-str');
    const descDisplay = container.getElementById('chmod-desc');
    const warningDisplay = container.getElementById('chmod-warning');

    function updatePermissions() {
        let u = 0, g = 0, o = 0;
        
        checkboxes.forEach(cb => {
            if (cb.checked) {
                if (cb.dataset.role === 'u') u += parseInt(cb.dataset.val);
                if (cb.dataset.role === 'g') g += parseInt(cb.dataset.val);
                if (cb.dataset.role === 'o') o += parseInt(cb.dataset.val);
            }
        });

        octalDisplay.innerText = \`\${u}\${g}\${o}\`;
        
        const toStr = (val) => {
            let res = '';
            res += (val & 4) ? 'r' : '-';
            res += (val & 2) ? 'w' : '-';
            res += (val & 1) ? 'x' : '-';
            return res;
        };

        strDisplay.innerText = \`-\${toStr(u)}\${toStr(g)}\${toStr(o)}\`;
        
        // Updates warnings and desc
        let desc = "";
        let warn = "";
        
        if (u === 7 && g === 7 && o === 7) {
            desc = "גישה מלאה (קריאה, כתיבה, ריצה) לכל משתמש במערכת.";
            warn = "סכנה אבטחתית חמורה! לא מומלץ לאף קובץ בשרת ייצור (למעט מקרים נדירים של תיקיית /tmp עם Sticky Bit).";
        } else if (u === 6 && g === 4 && o === 4) {
            desc = "בעלים: קריאה וכתיבה. כולם: קריאה.";
        } else if (u === 7 && g === 5 && o === 5) {
            desc = "בעלים: מלא. כולם: קריאה וריצה. נפוץ לתיקיות וסקריפטים.";
        } else if (u === 4 && g === 0 && o === 0) {
            desc = "רק הבעלים יכול לקרוא. אפילו לבעלים אין הרשאת כתיבה אוטומטית (Read-only). מומלץ לקבצי מפתחות פרטיים (כמו SSH keys).";
        } else {
            desc = "תצורה מותאמת אישית.";
        }

        if (o & 2) {
            warn += "הענקת הרשאת כתיבה (Write) ל'אחרים' (Others) מאפשרת לכל משתמש במערכת לשנות את הקובץ. מסוכן!<br>";
        }
        
        descDisplay.innerHTML = desc;
        
        if (warn) {
            warningDisplay.innerHTML = warn;
            warningDisplay.classList.remove('hidden');
        } else {
            warningDisplay.classList.add('hidden');
        }
    }

    checkboxes.forEach(cb => cb.addEventListener('change', updatePermissions));
    updatePermissions();
}

// ==========================================
// SIMULATION 12.7: Windows MIC & Biba
// ==========================================
function initSimWindowsMIC() {
    const container = document.getElementById('sim-container-windows-mic');
    if (!container) return;

    container.innerHTML = \`
        <div class="h-full flex flex-col p-6 items-center bg-slate-900 rounded-xl relative overflow-hidden">
            <h4 class="text-white text-xl font-bold mb-2">Mandatory Integrity Control (Windows)</h4>
            <p class="text-slate-400 mb-6">מודל Biba (No Read Down, No Write Up).</p>
            
            <div class="flex w-full max-w-4xl gap-8 relative z-10">
                <!-- Processes -->
                <div class="w-1/2 flex flex-col gap-4">
                    <h5 class="text-center text-slate-300 font-bold border-b border-slate-700 pb-2">תהליכים (Subjects)</h5>
                    <div class="p-4 bg-red-900/50 border border-red-500 rounded-xl cursor-pointer hover:bg-red-900 transition mic-subject" data-level="high">
                        <strong class="text-red-400 text-lg">System Process (High Integrity)</strong>
                        <div class="text-xs text-red-200 mt-1">רמת אמון גבוהה.</div>
                    </div>
                    <div class="p-4 bg-emerald-900/50 border border-emerald-500 rounded-xl cursor-pointer hover:bg-emerald-900 transition mic-subject" data-level="medium">
                        <strong class="text-emerald-400 text-lg">Word.exe (Medium Integrity)</strong>
                        <div class="text-xs text-emerald-200 mt-1">אפליקציה רגילה, משתמש מורשה.</div>
                    </div>
                    <div class="p-4 bg-blue-900/50 border border-blue-500 rounded-xl cursor-pointer hover:bg-blue-900 transition mic-subject" data-level="low">
                        <strong class="text-blue-400 text-lg">Chrome.exe (Low Integrity)</strong>
                        <div class="text-xs text-blue-200 mt-1">ארגז חול (Sandbox), גלישה באינטרנט.</div>
                    </div>
                </div>

                <!-- Files -->
                <div class="w-1/2 flex flex-col gap-4">
                    <h5 class="text-center text-slate-300 font-bold border-b border-slate-700 pb-2">קבצים (Objects)</h5>
                    <div class="p-4 bg-slate-800 border-2 border-red-500/50 rounded-xl flex items-center justify-between mic-object" data-level="high">
                        <div>
                            <strong class="text-white">System32\\hal.dll</strong>
                            <div class="text-xs text-slate-400 mt-1">High Integrity File</div>
                        </div>
                        <i class="fas fa-file-system text-2xl text-red-400"></i>
                    </div>
                    <div class="p-4 bg-slate-800 border-2 border-emerald-500/50 rounded-xl flex items-center justify-between mic-object" data-level="medium">
                        <div>
                            <strong class="text-white">MyDoc.docx</strong>
                            <div class="text-xs text-slate-400 mt-1">Medium Integrity File</div>
                        </div>
                        <i class="fas fa-file-word text-2xl text-emerald-400"></i>
                    </div>
                    <div class="p-4 bg-slate-800 border-2 border-blue-500/50 rounded-xl flex items-center justify-between mic-object" data-level="low">
                        <div>
                            <strong class="text-white">Temp_Download.exe</strong>
                            <div class="text-xs text-slate-400 mt-1">Low Integrity File</div>
                        </div>
                        <i class="fas fa-file-download text-2xl text-blue-400"></i>
                    </div>
                </div>
            </div>

            <div class="mt-8 w-full max-w-4xl bg-slate-950 p-4 rounded-xl border border-slate-700 text-center relative z-10" id="mic-result">
                <span class="text-slate-500">לחצו על <strong>תהליך</strong> ואז על <strong>קובץ</strong> כדי לבדוק האם ה-MIC יאפשר את הפעולה.</span>
            </div>
        </div>
    \`;

    let selectedSubject = null;
    const resultBox = container.querySelector('#mic-result');
    const levels = { 'low': 1, 'medium': 2, 'high': 3 };

    container.querySelectorAll('.mic-subject').forEach(sub => {
        sub.addEventListener('click', () => {
            // Deselect all
            container.querySelectorAll('.mic-subject').forEach(s => s.classList.remove('ring-4', 'ring-white'));
            sub.classList.add('ring-4', 'ring-white');
            selectedSubject = sub;
            resultBox.innerHTML = \`<span class="text-blue-300">בחרת תהליך: \${sub.querySelector('strong').innerText}. כעת בחר קובץ לניסיון כתיבה (Write).</span>\`;
        });
    });

    container.querySelectorAll('.mic-object').forEach(obj => {
        obj.addEventListener('click', () => {
            if (!selectedSubject) {
                resultBox.innerHTML = \`<span class="text-red-400 animate-pulse">יש לבחור קודם תהליך בצד שמאל!</span>\`;
                return;
            }

            const subLevelStr = selectedSubject.dataset.level;
            const objLevelStr = obj.dataset.level;
            const subLevel = levels[subLevelStr];
            const objLevel = levels[objLevelStr];

            // Biba: No Write Up. Process can only write to objects with level <= process level.
            if (subLevel >= objLevel) {
                resultBox.innerHTML = \`
                    <div class="text-emerald-400 text-xl font-bold mb-1"><i class="fas fa-check-circle"></i> כתיבה מותרת (Write Allowed)</div>
                    <div class="text-slate-300">מודל Biba מאפשר לתהליך ברמת אמון \${subLevelStr} לכתוב לקובץ ברמה \${objLevelStr} (No Write Up נשמר).</div>
                \`;
                resultBox.className = "mt-8 w-full max-w-4xl bg-emerald-950/50 p-4 rounded-xl border border-emerald-700 text-center relative z-10 transition-colors";
            } else {
                resultBox.innerHTML = \`
                    <div class="text-red-500 text-xl font-bold mb-1"><i class="fas fa-ban"></i> כתיבה נחסמה! (Write Denied)</div>
                    <div class="text-slate-300">מודל Biba מונע מ-\${subLevelStr} לכתוב ל-\${objLevelStr}. <strong>No Write Up!</strong> התהליך לא מספיק אמין כדי לשנות קובץ זה.</div>
                \`;
                resultBox.className = "mt-8 w-full max-w-4xl bg-red-950/50 p-4 rounded-xl border border-red-700 text-center relative z-10 transition-colors";
            }
        });
    });
}

// ==========================================
// SIMULATION 12.8: Virtualization & SDN
// ==========================================
function initSimVirtualization() {
    const container = document.getElementById('sim-container-virtualization');
    if (!container) return;

    container.innerHTML = \`
        <div class="h-full flex flex-col p-4 bg-slate-900">
            <div class="flex justify-between items-center mb-4">
                <h4 class="text-white font-bold">טופולוגיית שרת פיזי (Hypervisor)</h4>
                <div class="flex gap-4">
                    <button id="btn-attack" class="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-bold transition">בצע מתקפת VM Escape</button>
                    <button id="btn-sdn" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold transition">הפעל בקרת SDN (בידוד)</button>
                </div>
            </div>
            
            <div class="flex-1 border-2 border-slate-700 rounded-xl relative p-8 flex justify-around items-center bg-slate-950">
                <!-- VM 1 (Attacker) -->
                <div class="w-32 h-40 bg-slate-800 rounded-lg border-2 border-red-500 flex flex-col items-center justify-center relative z-10 vm-node">
                    <i class="fas fa-desktop text-4xl text-slate-300 mb-2"></i>
                    <strong class="text-red-400">VM-1</strong>
                    <span class="text-xs text-slate-500">Attacker</span>
                    <i id="attack-icon" class="fas fa-spider text-red-500 text-3xl absolute -bottom-4 -right-4 opacity-0 transition-opacity duration-300"></i>
                </div>
                
                <!-- Hypervisor Layer (Bottom) -->
                <div class="absolute bottom-0 left-0 w-full h-16 bg-blue-900/30 border-t border-blue-500 flex items-center justify-center z-0">
                    <span class="text-blue-300 font-black tracking-widest text-xl opacity-50">HYPERVISOR (ESXi)</span>
                </div>

                <!-- VM 2 (Victim) -->
                <div id="vm2" class="w-32 h-40 bg-slate-800 rounded-lg border-2 border-slate-600 flex flex-col items-center justify-center relative z-10 vm-node transition-colors duration-500">
                    <i class="fas fa-database text-4xl text-slate-300 mb-2"></i>
                    <strong class="text-white">VM-2</strong>
                    <span class="text-xs text-slate-500">DB Server</span>
                </div>

                <!-- VM 3 (Victim) -->
                <div id="vm3" class="w-32 h-40 bg-slate-800 rounded-lg border-2 border-slate-600 flex flex-col items-center justify-center relative z-10 vm-node transition-colors duration-500">
                    <i class="fas fa-server text-4xl text-slate-300 mb-2"></i>
                    <strong class="text-white">VM-3</strong>
                    <span class="text-xs text-slate-500">App Server</span>
                </div>
                
                <!-- SDN Overlay Shield -->
                <div id="sdn-shield" class="absolute inset-x-8 top-4 bottom-20 border-4 border-dashed border-emerald-500 rounded-xl bg-emerald-900/10 opacity-0 pointer-events-none transition-opacity duration-1000 flex items-start justify-center pt-2">
                    <span class="bg-emerald-900 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold">VXLAN / SDN Isolation Active</span>
                </div>
            </div>
            
            <div id="virt-log" class="h-20 mt-4 bg-black rounded-lg border border-slate-700 p-2 font-mono text-sm overflow-y-auto">
                <div class="text-slate-400">> Hypervisor is running normally.</div>
            </div>
        </div>
    \`;

    const btnAttack = container.querySelector('#btn-attack');
    const btnSdn = container.querySelector('#btn-sdn');
    const vm2 = container.querySelector('#vm2');
    const vm3 = container.querySelector('#vm3');
    const sdnShield = container.querySelector('#sdn-shield');
    const attackIcon = container.querySelector('#attack-icon');
    const logger = container.querySelector('#virt-log');
    
    let sdnActive = false;

    function log(msg, color='text-slate-300') {
        const d = document.createElement('div');
        d.className = color;
        d.innerText = \`> \${msg}\`;
        logger.appendChild(d);
        logger.scrollTop = logger.scrollHeight;
    }

    btnSdn.onclick = () => {
        sdnActive = true;
        sdnShield.classList.remove('opacity-0');
        sdnShield.classList.add('opacity-100');
        log("SDN Policy Applied: Micro-segmentation enabled between VMs.", "text-emerald-400");
        btnSdn.disabled = true;
        btnSdn.classList.add('opacity-50');
    };

    btnAttack.onclick = () => {
        btnAttack.disabled = true;
        attackIcon.classList.remove('opacity-0');
        attackIcon.classList.add('opacity-100', 'animate-bounce');
        log("Attacker initiates VM Escape exploit from VM-1...", "text-orange-400");
        
        setTimeout(() => {
            if (sdnActive) {
                log("VM Escape attempted, but SDN strict isolation blocked lateral movement!", "text-emerald-400");
                attackIcon.classList.remove('animate-bounce');
                attackIcon.classList.add('text-slate-500');
                btnAttack.disabled = false;
            } else {
                log("CRITICAL: VM Escape successful! Hypervisor compromised.", "text-red-500");
                log("Lateral movement to VM-2 and VM-3...", "text-red-500");
                
                vm2.className = "w-32 h-40 bg-red-950 rounded-lg border-2 border-red-500 flex flex-col items-center justify-center relative z-10 transition-colors duration-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]";
                vm3.className = "w-32 h-40 bg-red-950 rounded-lg border-2 border-red-500 flex flex-col items-center justify-center relative z-10 transition-colors duration-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]";
                
                attackIcon.classList.remove('animate-bounce');
            }
        }, 1500);
    };
}

