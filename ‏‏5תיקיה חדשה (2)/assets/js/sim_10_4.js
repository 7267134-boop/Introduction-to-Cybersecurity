(function() {
    const container = document.getElementById('sim-container-10-4');
    if (!container) return;

    const questions = [
        {
            q: "מהי מתקפת 'גלישת באפר' (Buffer Overflow) בבסיסה?",
            options: [
                "תנאי שבו המעבד מתחמם ומאתחל את עצמו בגלל חישובים ארוכים.",
                "הזנת קלט הגדול מהקיבולת שהוקצתה לו, דבר המוביל לדריסת מידע באזורי זיכרון סמוכים.",
                "הצפנה של המחסנית באמצעות מפתח פרטי כדי למנוע גישה מתוכניות אחרות.",
                "שגיאה ברשת שבה מנות מידע הולכות לאיבוד בגלל עומס בראוטר."
            ],
            correct: 1,
            hint: "היזכרו בפירוש המילה Overflow (לעלות על גדותיו). מה קורה כששופכים יותר מדי מים לכוס?"
        },
        {
            q: "מהם שלושת אזורי המטרה העיקריים של מתקפות גלישה במרחב הכתובות?",
            options: [
                "CPU, RAM, Hard Drive",
                "Kernel Space, User Space, I/O Space",
                "Stack, Heap, Global/Static Data Area",
                "Text Segment, Boot Sector, Registry"
            ],
            correct: 2,
            hint: "אנו מחפשים אזורים שבהם התהליך שומר נתונים באופן זמני או קבוע במהלך ריצתו בזיכרון."
        },
        {
            q: "מדוע שפות תכנות מודרניות כגון Java או Python אינן פגיעות למתקפות גלישת באפר קלאסיות?",
            options: [
                "כי הן אינן עובדות עם זיכרון RAM כלל.",
                "משום שהקוד שלהן מוצפן לפני הריצה.",
                "משום שמערכת ההפעלה חוסמת את הריצה שלהן באזור המחסנית.",
                "בגלל שיש להן מנוע המבצע 'בדיקת גבולות' (Bounds Checking) אוטומטית לפני כל גישה לזיכרון."
            ],
            correct: 3,
            hint: "שפות אלו לא סומכות על המתכנת שלא לחרוג מגבולות המערך, אלא מוודאות זאת בעצמן."
        },
        {
            q: "מהי מתקפת ריסוק מחסנית (Stack Smashing)?",
            options: [
                "ניצול גלישה בחוצץ מקומי כדי לטפס ולדרוס את כתובת החזרה (EIP), ולהכווינה לקוד זדוני.",
                "העמסת המחסנית בהמוני נתונים עד שמערכת ההפעלה קורסת (Denial of Service).",
                "שבירת ההצפנה של קנרית המחסנית על ידי התקפת כוח גס (Brute Force).",
                "מחיקת כל הנתונים השמורים במחסנית כך שהתוכנית תאבד את משתניה."
            ],
            correct: 0,
            hint: "מטרת התוקף היא לשנות את 'נתיב הריצה' של התוכנית אל קוד שהוא שתל (Shellcode)."
        },
        {
            q: "מה מכילה מסגרת מחסנית (Stack Frame)?",
            options: [
                "את קוד התוכנית עצמו (Machine Code) שמוכן להרצה.",
                "נתונים על הרשת וחיבורי TCP פעילים.",
                "פרמטרים לפונקציה, כתובת חזרה (EIP), מצביע הבסיס הישן ומשתנים מקומיים.",
                "רק את קוד המעטפת (Shellcode) של התוקף."
            ],
            correct: 2,
            hint: "זוהי 'חבילת המידע' שכל קריאת פונקציה מניחה במחסנית כדי לדעת איך לעבוד ואיך לחזור."
        },
        {
            q: "מה מאפיין מתקפת 'Off-by-One'?",
            options: [
                "התוקף מוחק בית אחד בלבד מהזיכרון במקום להוסיף.",
                "ניצול שגיאת תכנות קלה המאפשרת גלישה של בית בודד אחד מעבר לחוצץ, המספיק כדי להשחית את ה-EBP.",
                "המתקפה מתרחשת שנייה אחת בדיוק לפני שהתוכנית מסתיימת.",
                "היא פוגעת רק בביט הראשון של כתובת ה-EIP."
            ],
            correct: 1,
            hint: "שמה מרמז על פער של פריט אחד (למשל שימוש ב-<= במקום ב-< בלולאה)."
        }
    ];

    let currentQ = 0;
    let score = 0;
    let selectedOption = null;

    function renderQuiz() {
        if (currentQ >= questions.length) {
            // End of Quiz
            container.innerHTML = `
                <div class="text-center bg-white p-8 rounded-xl border border-slate-200 shadow-lg">
                    <h3 class="text-3xl font-bold text-slate-800 mb-4">סיימנו!</h3>
                    <div class="text-5xl font-extrabold text-blue-600 mb-4">${score} / ${questions.length}</div>
                    <p class="text-slate-600 mb-6 text-lg">
                        ${score === questions.length ? 'מושלם! אתם שולטים בחומר לחלוטין.' : 'כל הכבוד! מומלץ לחזור על הסעיפים שבהם טעיתם.'}
                    </p>
                    <button id="sim104-btn-restart" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105 shadow-md">
                        התחל מחדש
                    </button>
                </div>
            `;
            document.getElementById('sim104-btn-restart').addEventListener('click', () => {
                currentQ = 0;
                score = 0;
                renderQuiz();
            });
            return;
        }

        const qData = questions[currentQ];
        selectedOption = null;

        let optionsHTML = '';
        qData.options.forEach((opt, idx) => {
            optionsHTML += `
                <button class="sim104-option text-right w-full p-4 rounded-lg border-2 border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:border-blue-300 transition-all font-medium flex items-center gap-3" data-idx="${idx}">
                    <span class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold shrink-0">${idx+1}</span>
                    <span>${opt}</span>
                </button>
            `;
        });

        container.innerHTML = `
            <div class="flex items-center justify-between mb-6">
                <span class="text-sm font-bold text-slate-400">שאלה ${currentQ + 1} מתוך ${questions.length}</span>
                <span class="text-sm font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">ניקוד: ${score}</span>
            </div>
            
            <h3 class="text-xl font-bold text-slate-800 mb-6">${qData.q}</h3>
            
            <div class="space-y-3 mb-6" id="sim104-options-container">
                ${optionsHTML}
            </div>

            <div id="sim104-feedback" class="hidden rounded-lg p-4 mb-6 text-sm font-medium"></div>

            <div class="flex justify-between items-center mt-8 pt-4 border-t border-slate-200">
                <button id="sim104-btn-hint" class="text-slate-500 hover:text-amber-500 transition-colors flex items-center gap-1 text-sm font-bold">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                    רמז
                </button>
                <button id="sim104-btn-submit" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg opacity-50 cursor-not-allowed transition-all" disabled>
                    בדוק תשובה
                </button>
                <button id="sim104-btn-next" class="hidden bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-6 rounded-lg transition-all flex items-center gap-2">
                    הבא
                    <svg class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
                </button>
            </div>
        `;

        // Events
        const optButtons = container.querySelectorAll('.sim104-option');
        const btnSubmit = document.getElementById('sim104-btn-submit');
        const btnNext = document.getElementById('sim104-btn-next');
        const btnHint = document.getElementById('sim104-btn-hint');
        const feedback = document.getElementById('sim104-feedback');

        optButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if(btnSubmit.classList.contains('hidden')) return; // Already submitted

                optButtons.forEach(b => {
                    b.classList.remove('border-blue-500', 'bg-blue-50', 'ring-2', 'ring-blue-200');
                    b.querySelector('span:first-child').classList.remove('bg-blue-500', 'text-white');
                });
                
                btn.classList.add('border-blue-500', 'bg-blue-50', 'ring-2', 'ring-blue-200');
                btn.querySelector('span:first-child').classList.add('bg-blue-500', 'text-white');
                
                selectedOption = parseInt(btn.getAttribute('data-idx'));
                btnSubmit.disabled = false;
                btnSubmit.classList.remove('opacity-50', 'cursor-not-allowed');
            });
        });

        btnSubmit.addEventListener('click', () => {
            if (selectedOption === null) return;
            
            btnSubmit.classList.add('hidden');
            btnHint.classList.add('hidden');
            btnNext.classList.remove('hidden');

            const isCorrect = (selectedOption === qData.correct);
            if (isCorrect) score++;

            // Reveal correct answer
            optButtons.forEach((btn, idx) => {
                btn.classList.remove('hover:bg-blue-50', 'hover:border-blue-300', 'cursor-pointer');
                
                if (idx === qData.correct) {
                    btn.classList.add('border-green-500', 'bg-green-50');
                    btn.querySelector('span:first-child').classList.add('bg-green-500', 'text-white');
                    btn.querySelector('span:first-child').classList.remove('bg-slate-100', 'text-slate-500');
                } else if (idx === selectedOption && !isCorrect) {
                    btn.classList.add('border-red-500', 'bg-red-50');
                    btn.querySelector('span:first-child').classList.add('bg-red-500', 'text-white');
                    btn.querySelector('span:first-child').classList.remove('bg-blue-500');
                } else {
                    btn.classList.add('opacity-50');
                }
            });

            feedback.classList.remove('hidden');
            if (isCorrect) {
                feedback.classList.add('bg-green-100', 'text-green-800', 'border', 'border-green-200');
                feedback.innerHTML = `<span class="font-bold text-lg mr-1">✓</span> תשובה נכונה!`;
            } else {
                feedback.classList.add('bg-red-100', 'text-red-800', 'border', 'border-red-200');
                feedback.innerHTML = `<span class="font-bold text-lg mr-1">✗</span> טעות. התשובה הנכונה הודגשה בירוק.`;
            }
        });

        btnNext.addEventListener('click', () => {
            currentQ++;
            renderQuiz();
        });

        btnHint.addEventListener('click', () => {
            feedback.classList.remove('hidden');
            feedback.className = 'rounded-lg p-4 mb-6 text-sm font-medium bg-amber-50 text-amber-800 border border-amber-200';
            feedback.innerHTML = `<strong>💡 רמז: </strong> ${qData.hint}`;
            btnHint.disabled = true;
            btnHint.classList.add('opacity-50');
        });
    }

    // Start
    renderQuiz();
})();
