/**
 * CISO Asset Classification Challenge (FIPS 199 & CIA Triad)
 * Interactive game for Chapter 1: analyzes real-world scenarios and impact levels.
 */
document.addEventListener('DOMContentLoaded', function() {
    const gameContainer = document.getElementById('ciso-game-container');
    if (!gameContainer) return;

    const SCENARIOS = [
        {
            id: 1,
            title: "ציוני סטודנטים במוסד אקדמי (ארה\"ב)",
            icon: "🎓",
            badge: "סביבה אקדמית",
            description: "מאגר הציונים והרשומות הלימודיות של כלל הסטודנטים במוסד. נשמרים בו ציוני מבחנים, הערות משמעת ונתוני זכאות לתואר.",
            correctPillar: "C", // Confidentiality
            correctImpact: "High",
            pillarReason: "הנכס המרכזי העומד כאן במבחן הוא סודיות (Confidentiality) ופרטיות הסטודנטים.",
            impactReason: "רמה גבוהה (High)! בארה\"ב חשיפת ציונים מהווה הפרה ישירה של חוקים פדרליים קפדניים (כמו חוק FERPA). חשיפה עלולה לגרור תביעות ענק, קנסות כבדים, שלילת תקציבים ממשלתיים ואף אובדן הסמכה אקדמית של המוסד."
        },
        {
            id: 2,
            title: "ספריית הטלפונים של סגל המוסד",
            icon: "📞",
            badge: "שירות פנים-ארגוני",
            description: "רשימת מספרי הטלפון, שלוחות המשרד וכתובות הדוא\"ל של המרצים ואנשי הסגל האקדמי במוסד.",
            correctPillar: "C", // Confidentiality
            correctImpact: "Low",
            pillarReason: "ההיבט המדובר הוא סודיות (Confidentiality).",
            impactReason: "רמה נמוכה (Low)! המידע הזה מיועד ממילא להיות פומבי ונגיש לסטודנטים ולציבור כדי לאפשר יצירת קשר רציפה עם המרצים. חשיפתו אינה גורמת נזק מהותי לארגון."
        },
        {
            id: 3,
            title: "מאגר רגישויות לתרופות בבית חולים",
            icon: "🏥",
            badge: "מערכת קריטית לחיי אדם",
            description: "מאגר הנתונים הרפואי שממנו שואבים הרופאים והאחיות מידע על אלרגיות מסכנות חיים של מאושפזים לפני מתן תרופה.",
            correctPillar: "I", // Integrity
            correctImpact: "High",
            pillarReason: "ההיבט הקריטי ביותר כאן הוא שלמות (Integrity) – אמיתות, דיוק ואמינות הנתונים.",
            impactReason: "רמה גבוהה (High)! שינוי זדוני או שיבוש של רשומת אלרגיה עלול לגרום לצוות הרפואי להזריק לחולה תרופה קטלנית עבורו. הפגיעה הישירה היא בחיי אדם, לצד חשיפה לאחריות פלילית ורשלנות רפואית פושעת."
        },
        {
            id: 4,
            title: "סקר דעת קהל פתוח באתר חדשות",
            icon: "📊",
            badge: "מדיה ותוכן מקוון",
            description: "שאלון אינטרנטי אנונימי בעמוד הבית של אתר חדשות ששואל את הגולשים: 'מי לדעתך ייבחר לתפקיד?'.",
            correctPillar: "I", // Integrity
            correctImpact: "Low",
            pillarReason: "ההיבט הנבחן הוא שלמות (Integrity) – האם התוצאות משקפות את ההצבעות בפועל.",
            impactReason: "רמה נמוכה (Low)! לסקר מקוון כזה אין שום תוקף מדעי או סטטוטורי. אם האקר הפעיל בוטים והטה את התוצאות, הנזק מסתכם במבוכה קלה לעורך האתר ותו לא – אין פגיעה בנכסים פיננסיים או תפעוליים."
        },
        {
            id: 5,
            title: "שרת אימות מרכזי של הארגון (SSO / Auth Server)",
            icon: "🔑",
            badge: "תשתיות ליבה ארגוניות",
            description: "שרת ה-Active Directory / Single Sign-On המאמת את זהות כל העובדים ומאפשר להם גישה למחשבים, למיילים, ל-VPN ולמסדי הנתונים.",
            correctPillar: "A", // Availability
            correctImpact: "High",
            pillarReason: "הדרישה המרכזית כאן היא זמינות (Availability) – יכולת המערכת לספק שירותי כניסה בכל רגע נתון.",
            impactReason: "רמה גבוהה (High)! נפילת שרת האימות גורמת לשיתוק מוחלט ומיידי של כלל פעילות הארגון: אף עובד אינו יכול להתחבר לשום כלי עבודה, לקוחות אינם מקבלים שירות, והנזק הכלכלי מצטבר בכל דקה של השבתה."
        },
        {
            id: 6,
            title: "אפליקציית 'חיפוש עובד' פנימית באינטראנט",
            icon: "🔍",
            badge: "כלי עזר פנימי",
            description: "אפליקציה פנימית המאפשרת לעובדי משרד לחפש באיזה חדר יושב עמית מסוים בבניין.",
            correctPillar: "A", // Availability
            correctImpact: "Low",
            pillarReason: "ההיבט הנבחן הוא זמינות (Availability) – נגישות השירות בעת הצורך.",
            impactReason: "רמה נמוכה (Low)! אם האפליקציה אינה זמינה למשך יום שלם, מדובר באי-נוחות קלה בלבד. העובדים יכולים פשוט לשאול בקבוצת הצ'אט הארגונית, במייל או לגשת למרכזיית הבניין. התפקוד העסקי ממשיך כסדרו."
        }
    ];

    let currentIndex = 0;
    let selectedPillar = null;
    let selectedImpact = null;
    let score = 0;
    let answered = {};

    function renderGame() {
        const scenario = SCENARIOS[currentIndex];
        const isCurrentAnswered = answered[scenario.id] !== undefined;
        const currentAnswerState = answered[scenario.id];

        let html = `
        <div class="bg-gradient-to-br from-slate-950 via-emerald-950/70 to-slate-950 text-white rounded-3xl p-6 md:p-8 shadow-2xl border border-emerald-500/30 relative overflow-hidden">
            <!-- Background Glows -->
            <div class="absolute -top-24 -right-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none"></div>
            <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-600/20 rounded-full blur-3xl pointer-events-none"></div>

            <!-- Top Header & Stats -->
            <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/60 pb-5 mb-6">
                <div>
                    <div class="flex items-center gap-2 text-emerald-400 text-xs md:text-sm font-bold tracking-wider mb-1">
                        <span>🛡️ סימולטור מנהל אבטחת מידע</span>
                        <span>•</span>
                        <span>FIPS 199 & CIA TRIAD</span>
                    </div>
                    <h4 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-200 to-lime-200">
                        אתגר סיווג הנכסים המעשי
                    </h4>
                </div>
                <div class="flex items-center gap-3">
                    <div class="bg-slate-800/90 border border-slate-700 px-4 py-2 rounded-xl text-center">
                        <span class="text-xs text-slate-400 block">התקדמות</span>
                        <span class="font-mono font-bold text-amber-300 text-sm md:text-base">${currentIndex + 1} / ${SCENARIOS.length}</span>
                    </div>
                    <div class="bg-slate-800/90 border border-slate-700 px-4 py-2 rounded-xl text-center">
                        <span class="text-xs text-slate-400 block">ניקוד CISO</span>
                        <span class="font-mono font-bold text-emerald-400 text-sm md:text-base" id="ciso-score">${score} נק'</span>
                    </div>
                </div>
            </div>

            <!-- Scenario Card -->
            <div class="bg-slate-800/80 rounded-2xl p-5 md:p-6 border border-slate-700 shadow-inner mb-6 relative">
                <div class="flex items-start justify-between gap-3 mb-3">
                    <div class="flex items-center gap-3">
                        <span class="text-3xl md:text-4xl p-2 bg-emerald-900/50 rounded-xl border border-emerald-500/30">${scenario.icon}</span>
                        <div>
                            <span class="text-xs font-bold text-emerald-300 bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-500/30 inline-block mb-1">${scenario.badge}</span>
                            <h5 class="text-lg md:text-xl font-bold text-white">${scenario.title}</h5>
                        </div>
                    </div>
                </div>
                <p class="text-slate-300 text-sm md:text-base leading-relaxed mb-1">
                    ${scenario.description}
                </p>
            </div>

            <!-- Interaction Section (Disabled if answered) -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <!-- Question 1: CIA Pillar -->
                <div class="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/80">
                    <label class="block text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">1</span>
                        איזה קודקוד CIA נמצא כאן במוקד האיום?
                    </label>
                    <div class="grid grid-cols-3 gap-2.5">
                        <button type="button" data-pillar="C" class="pillar-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedPillar === 'C' ? 'bg-teal-600 border-teal-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">🔒</span>
                            <span>סודיות</span>
                            <span class="text-[10px] text-slate-400 font-normal">Confidentiality</span>
                        </button>
                        <button type="button" data-pillar="I" class="pillar-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedPillar === 'I' ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">🛡️</span>
                            <span>שלמות</span>
                            <span class="text-[10px] text-slate-400 font-normal">Integrity</span>
                        </button>
                        <button type="button" data-pillar="A" class="pillar-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedPillar === 'A' ? 'bg-amber-600 border-amber-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">⚡</span>
                            <span>זמינות</span>
                            <span class="text-[10px] text-slate-400 font-normal">Availability</span>
                        </button>
                    </div>
                </div>

                <!-- Question 2: FIPS 199 Impact -->
                <div class="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/80">
                    <label class="block text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">2</span>
                        מהי רמת ההשפעה (Impact) לפי תקן FIPS 199?
                    </label>
                    <div class="grid grid-cols-3 gap-2.5">
                        <button type="button" data-impact="Low" class="impact-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedImpact === 'Low' ? 'bg-green-600 border-green-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">🟢</span>
                            <span>נמוכה (Low)</span>
                            <span class="text-[10px] text-slate-400 font-normal">השפעה מוגבלת</span>
                        </button>
                        <button type="button" data-impact="Moderate" class="impact-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedImpact === 'Moderate' ? 'bg-yellow-600 border-yellow-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">🟡</span>
                            <span>בינונית (Mod)</span>
                            <span class="text-[10px] text-slate-400 font-normal">השפעה רצינית</span>
                        </button>
                        <button type="button" data-impact="High" class="impact-btn p-3 rounded-xl border font-bold text-xs md:text-sm text-center transition-all flex flex-col items-center gap-1
                            ${selectedImpact === 'High' ? 'bg-red-600 border-red-400 text-white shadow-lg' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                            ${isCurrentAnswered ? 'opacity-80 cursor-not-allowed' : ''}">
                            <span class="text-lg">🔴</span>
                            <span>גבוהה (High)</span>
                            <span class="text-[10px] text-slate-400 font-normal">השפעה חמורה/מוות</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Submit Action or Feedback -->
            ${!isCurrentAnswered ? `
                <div class="flex items-center justify-between gap-4">
                    <p class="text-xs text-slate-400">יש לבחור גם ציר CIA וגם רמת השפעה לפני אישור הסיווג.</p>
                    <button id="ciso-submit-btn" class="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md flex items-center gap-2 ${!(selectedPillar && selectedImpact) ? 'opacity-50 cursor-not-allowed' : ''}" ${!(selectedPillar && selectedImpact) ? 'disabled' : ''}>
                        <span>בדוק סיווג במערכת</span>
                        <span>◄</span>
                    </button>
                </div>
            ` : `
                <div class="p-5 rounded-2xl mb-6 border ${currentAnswerState.isFullCorrect ? 'bg-emerald-950/60 border-emerald-500/50' : 'bg-amber-950/60 border-amber-500/50'} animate-fade-in">
                    <div class="flex items-center justify-between gap-3 mb-3">
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">${currentAnswerState.isFullCorrect ? '🎯' : '💡'}</span>
                            <h6 class="font-black text-base md:text-lg ${currentAnswerState.isFullCorrect ? 'text-emerald-300' : 'text-amber-300'}">
                                ${currentAnswerState.isFullCorrect ? 'ניתוח מדויק! כל הכבוד, מנהל האבטחה!' : 'סיווג חלקי / שגוי – להלן הניתוח המקצועי המלא:'}
                            </h6>
                        </div>
                        <span class="text-xs px-2.5 py-1 rounded-full font-bold ${currentAnswerState.isFullCorrect ? 'bg-emerald-800/80 text-emerald-200' : 'bg-amber-800/80 text-amber-200'}">
                            ${currentAnswerState.isFullCorrect ? '+20 נקודות' : '+5 נקודות'}
                        </span>
                    </div>
                    <div class="text-xs md:text-sm text-slate-200 space-y-2 leading-relaxed">
                        <p><strong>צלע ה-CIA הנכונה:</strong> ${scenario.pillarReason}</p>
                        <p><strong>רמת ההשפעה הנכונה:</strong> ${scenario.impactReason}</p>
                    </div>
                </div>

                <!-- Navigation Controls -->
                <div class="flex items-center justify-between gap-4">
                    <button id="ciso-prev-btn" class="px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}" ${currentIndex === 0 ? 'disabled' : ''}>
                        ► למקרה הקודם
                    </button>
                    ${currentIndex < SCENARIOS.length - 1 ? `
                        <button id="ciso-next-btn" class="px-6 py-2.5 rounded-xl font-bold text-xs md:text-sm bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-md flex items-center gap-2">
                            <span>למקרה הבא</span>
                            <span>◄</span>
                        </button>
                    ` : `
                        <button id="ciso-restart-btn" class="px-6 py-2.5 rounded-xl font-bold text-xs md:text-sm bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-md flex items-center gap-2">
                            <span>🎉 סיימת את האתגר! שחק שוב</span>
                        </button>
                    `}
                </div>
            `}

            <!-- Scenarios Carousel Pips -->
            <div class="flex justify-center items-center gap-2 mt-6 pt-4 border-t border-slate-800">
                ${SCENARIOS.map((s, idx) => `
                    <button type="button" data-goto="${idx}" class="w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center
                        ${idx === currentIndex ? 'bg-indigo-600 text-white ring-2 ring-indigo-400' : (answered[s.id] ? (answered[s.id].isFullCorrect ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-600' : 'bg-amber-900/60 text-amber-300 border border-amber-600') : 'bg-slate-800 text-slate-400 hover:bg-slate-700')}">
                        ${idx + 1}
                    </button>
                `).join('')}
            </div>
        </div>
        `;

        gameContainer.innerHTML = html;
        bindEvents();
    }

    function bindEvents() {
        // Pillar Selection
        document.querySelectorAll('.pillar-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                if (answered[SCENARIOS[currentIndex].id] !== undefined) return;
                selectedPillar = this.dataset.pillar;
                renderGame();
            });
        });

        // Impact Selection
        document.querySelectorAll('.impact-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                if (answered[SCENARIOS[currentIndex].id] !== undefined) return;
                selectedImpact = this.dataset.impact;
                renderGame();
            });
        });

        // Submit Button
        const submitBtn = document.getElementById('ciso-submit-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', function() {
                if (!selectedPillar || !selectedImpact) return;
                const scenario = SCENARIOS[currentIndex];
                const isPillarCorrect = selectedPillar === scenario.correctPillar;
                const isImpactCorrect = selectedImpact === scenario.correctImpact;
                const isFullCorrect = isPillarCorrect && isImpactCorrect;

                if (isFullCorrect) {
                    score += 20;
                } else {
                    score += 5;
                }

                answered[scenario.id] = {
                    isFullCorrect: isFullCorrect,
                    selectedPillar: selectedPillar,
                    selectedImpact: selectedImpact
                };

                renderGame();
            });
        }

        // Next Button
        const nextBtn = document.getElementById('ciso-next-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', function() {
                if (currentIndex < SCENARIOS.length - 1) {
                    currentIndex++;
                    selectedPillar = null;
                    selectedImpact = null;
                    renderGame();
                }
            });
        }

        // Prev Button
        const prevBtn = document.getElementById('ciso-prev-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', function() {
                if (currentIndex > 0) {
                    currentIndex--;
                    selectedPillar = null;
                    selectedImpact = null;
                    renderGame();
                }
            });
        }

        // Restart Button
        const restartBtn = document.getElementById('ciso-restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', function() {
                currentIndex = 0;
                selectedPillar = null;
                selectedImpact = null;
                score = 0;
                answered = {};
                renderGame();
            });
        }

        // Carousel Pips
        document.querySelectorAll('[data-goto]').forEach(btn => {
            btn.addEventListener('click', function() {
                currentIndex = parseInt(this.dataset.goto, 10);
                selectedPillar = null;
                selectedImpact = null;
                renderGame();
            });
        });
    }

    renderGame();
});
