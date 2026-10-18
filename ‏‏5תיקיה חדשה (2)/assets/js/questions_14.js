/**
 * questions_14.js
 * מודול השאלות והתרגול לפרק 14: ניהול אבטחת מידע והערכת סיכונים
 */

const chapter14Questions = {
    '14.1': [
        {
            text: "מהו ההבדל המרכזי בין תקן ISO 27001 לתקן ISO 27000?",
            options: [
                "ISO 27001 מגדיר את הדרישות להקמת מערכת ניהול אבטחה, בעוד ISO 27000 משמש כמילון מונחים.",
                "ISO 27000 מפרט את הבקרות הטכניות, בעוד ISO 27001 מתמקד ברגולציה.",
                "אין הבדל משמעותי, שניהם מילוני מונחים בגרסאות שונות.",
                "ISO 27000 מיועד לארגונים אמריקאיים ו-ISO 27001 לארגונים אירופאיים."
            ],
            correctAnswer: 0,
            explanation: "תקן ISO 27001 הוא התקן המעשי המפרט את ה<strong>דרישות</strong> (Requirements) להקמה, ניהול ותחזוקה של ISMS שעליהן הארגון נבחן, בעוד ISO 27000 מהווה את ה<strong>בסיס המילוני</strong> ומושגי היסוד של כל הסדרה."
        },
        {
            text: "במודל ה-PDCA (מעגל דמינג), באיזה שלב מבוצעת סקר הנהלה (Management Review)?",
            options: [
                "Plan (תכנון) - לפני שמתחילים להטמיע בקרות.",
                "Do (ביצוע) - במהלך ההטמעה של הבקרות בשטח.",
                "Check (בדיקה) - במסגרת הערכת הביצועים ווידוא אפקטיביות.",
                "Act (פעולה לשיפור) - לאחר שהבקרות קרסו."
            ],
            correctAnswer: 2,
            explanation: "שלב ה-<strong>Check (בדיקה)</strong> נועד למדוד ולהעריך האם המערכת פועלת כנדרש. במסגרתו מבצעים מבדקים פנימיים (Internal Audits), ניטור מדדים, ו<strong>סקר הנהלה</strong> כדי לבדוק שההנהלה מעורבת ומאשרת את מצב האבטחה."
        },
        {
            text: "מה מטרתו של מסמך NIST SP 800-53?",
            options: [
                "הדרכה על איך להעריך סיכונים בארגון.",
                "קטלוג מקיף של בקרות אבטחה ופרטיות למערכות מידע.",
                "הנחיות לתכנות מאובטח בשפת C++.",
                "תקן בינלאומי לניהול סיכוני סייבר שמחליף את ה-ISO."
            ],
            correctAnswer: 1,
            explanation: "NIST SP 800-53 מהווה <strong>קטלוג ענק של בקרות אבטחה</strong> (Security Controls) המחולק למשפחות (כמו בקרת גישה, תגובה לאירועים וכו'), והוא נחשב לאחד המקורות המפורטים ביותר לבחירת בקרות הגנה לארגונים."
        }
    ],
    '14.2': [
        {
            text: "איזה מהמסמכים הבאים מחייב ביותר (Mandatory) ומנוסח ברמה הכללית ביותר?",
            options: [
                "נוהל (Procedure)",
                "תקן (Standard)",
                "קו מנחה (Guideline)",
                "מדיניות (Policy)"
            ],
            correctAnswer: 3,
            explanation: "<strong>מדיניות (Policy)</strong> היא הצהרת הכוונות העליונה ביותר של ההנהלה. היא מחייבת את כלל הארגון, אך היא מנוסחת בצורה כללית ('יש לאבטח את המידע') ולא טכנית. כל שאר המסמכים נגזרים ממנה."
        },
        {
            text: "החברה החליטה כי כל סיסמה חייבת לכלול לפחות 12 תווים. היכן הכי סביר שהחוק הזה ייכתב?",
            options: [
                "במדיניות אבטחת המידע העליונה (IS Policy).",
                "בתקן (Standard) או בהנחיות פרקטיות.",
                "בקו מנחה (Guideline).",
                "בהסכם סודיות (NDA)."
            ],
            correctAnswer: 1,
            explanation: "כלל טכני מדיד, כמו 'אורך סיסמה 12 תווים', נכתב ב<strong>תקן (Standard)</strong> ארגוני שאוכף את המדיניות הכללית ('יש להגן על המערכת באמצעות סיסמאות חזקות')."
        },
        {
            text: "מהי מטרתו של מסמך ה-AUP (Acceptable Use Policy)?",
            options: [
                "להנחות את אנשי ה-IT כיצד להגדיר חומת אש.",
                "לקבוע את העונשים הפליליים בגין פריצה למערכת.",
                "להגדיר לעובדי הארגון מה מותר ומה אסור לעשות עם משאבי החברה.",
                "לסכם את ממצאי מבדקי החדירה האחרונים."
            ],
            correctAnswer: 2,
            explanation: "מדיניות שימוש נאות (<strong>AUP</strong>) נועדה לתאם ציפיות מול ה<strong>עובדים ומשתמשי הקצה</strong>. היא מסבירה להם שמחשב החברה נועד לעבודה ולא להורדת סרטים פיראטיים או חומרים פוגעניים."
        }
    ],
    '14.3': [
        {
            text: "מהי החולשה המרכזית בגישה הבלתי פורמלית (Informal Approach) להערכת סיכונים?",
            options: [
                "היא דורשת ידע מתמטי מתקדם והמון משאבים.",
                "היא מבוססת על תחושות בטן (Guesstimation) של מומחים ולא על מתודולוגיה סדורה.",
                "היא מיישמת את אותן בקרות אבטחה באופן עיוור ללא קשר לסיכון.",
                "היא אינה מאפשרת תקשורת עם ההנהלה הבכירה."
            ],
            correctAnswer: 1,
            explanation: "בגישה ה<strong>בלתי פורמלית</strong> מסתמכים על הידע והאינטואיציה של מומחים ספציפיים. החסרונות הם חוסר עקביות, הטיה אישית (Subjective Bias), וקושי לנמק החלטות אם המומחה עוזב את הארגון."
        },
        {
            text: "החלטתם ליישם את סדרת 'הבקרות הבסיסיות' של ספק תשתיות הענן מבלי לנתח את הסיכונים הייחודיים שלכם. באיזו גישה השתמשתם?",
            options: [
                "Baseline Approach (גישת הבסיס/קו התחלה)",
                "Formal Approach (גישה פורמלית)",
                "Combined Approach (גישה משולבת)",
                "Quantitative Approach (גישה כמותית)"
            ],
            correctAnswer: 0,
            explanation: "<strong>Baseline Approach</strong> היא גישה שבה פשוט מאמצים סט סטנדרטי של בקרות (Best Practices או תקן) באופן גורף לכל המערכות כדי לחסוך זמן ניתוח. זה מהיר, אבל לא מותאם אישית ויכול לגרום לבזבוז כסף או חוסר הגנה."
        },
        {
            text: "מדוע גישה משולבת (Combined Approach) נחשבת ליעילה ביותר לארגונים גדולים?",
            options: [
                "כי היא מבטלת לחלוטין את הצורך בהערכת סיכונים פורמלית.",
                "כי היא מיישמת Baseline למערכות הרגילות, ומקדישה את המשאבים לניתוח Formal רק למערכות הקריטיות.",
                "כי היא הגישה היחידה שמאושרת על ידי תקן ISO 27001.",
                "כי היא מבוססת רק על עלות כספית ולא על סיכונים תפעוליים."
            ],
            correctAnswer: 1,
            explanation: "הגישה ה<strong>משולבת</strong> מציעה את העלות-תועלת (ROI) הטובה ביותר. במקום לבזבז המון כסף על ניתוח מעמיק של מערכות שוליות (עבורן נשתמש ב-Baseline), מרכזים את הכוח והמשאבים לניתוח מדוקדק של המערכות הרגישות ביותר בארגון."
        }
    ],
    '14.4': [
        {
            text: "מה ההבדל בין איום (Threat) לפגיעות (Vulnerability)?",
            options: [
                "איום הוא גורם העלול לגרום נזק, ופגיעות היא החולשה המאפשרת לאיום להתממש.",
                "פגיעות היא גורם חיצוני (כמו האקר), ואיום הוא כשל בקוד.",
                "אין הבדל, שניהם מונחים נרדפים בניהול סיכונים.",
                "איום נמדד באחוזים, פגיעות נמדדת בכסף."
            ],
            correctAnswer: 0,
            explanation: "<strong>Threat (איום)</strong> הוא כל פוטנציאל לנזק (למשל: תוכנת כופר, הצפה, פורץ). <strong>Vulnerability (פגיעות)</strong> היא חולשה פנימית במערכת או בנהלים (למשל: מערכת הפעלה לא מעודכנת, שרת ללא גיבוי) שהאיום יכול לנצל."
        },
        {
            text: "במטריצת סיכונים (Risk Matrix), כיצד מחושבת 'רמת הסיכון' (Risk Level) בדרך כלל?",
            options: [
                "רמת הסיכון = איום + פגיעות.",
                "רמת הסיכון = סבירות (Likelihood) × השפעה (Impact).",
                "רמת הסיכון = עלות הנכס ÷ תקציב האבטחה.",
                "רמת הסיכון = השפעה (Impact) בלבד."
            ],
            correctAnswer: 1,
            explanation: "מטריצת הסיכונים משלבת שני צירים עיקריים: <strong>סבירות (Likelihood)</strong> - מה הסיכוי שהאירוע יקרה, ו<strong>השפעה (Impact)</strong> - מה יהיה גודל הנזק אם הוא יקרה. המכפלה שלהם קובעת את הציון (צבע המטריצה: אדום, צהוב, ירוק)."
        },
        {
            text: "מהו 'סיכון שאריתי' (Residual Risk)?",
            options: [
                "הסיכון של התוקף להיחשף ולשבת בכלא.",
                "סך כל הסיכונים שלא זיהינו בתהליך הערכת הסיכונים.",
                "הסיכון שנותר *לאחר* שהטמענו בקרות אבטחה שמטרתן להקטין את הסיכון המקורי.",
                "סיכון שניתן להעביר לחברת הביטוח במלואו."
            ],
            correctAnswer: 2,
            explanation: "לעולם לא ניתן להגיע לאפס סיכון. <strong>Residual Risk (סיכון שאריתי)</strong> הוא שארית הסיכון שעדיין קיימת במערכת גם לאחר שיישמנו את כל הבקרות וטיפלנו בסיכון (Risk Mitigation). על ההנהלה לאשר לקבל (Accept) את הסיכון השאריתי הזה."
        }
    ]
};

// --- Modal State ---
let currentQuestions = [];
let currentQuestionIndex = 0;
let userSelectedAnswers = {};
let currentSectionId = '';

// --- Initialization ---
window.initQuestionsForSection = function(section) {
    if (!chapter14Questions[section]) {
        console.error("No questions found for section:", section);
        return;
    }
    
    currentSectionId = section;
    currentQuestions = chapter14Questions[section];
    
    // Attempt to load from localStorage
    const savedState = localStorage.getItem(`chap14_${section}_state`);
    if (savedState) {
        try {
            const parsed = JSON.parse(savedState);
            userSelectedAnswers = parsed.answers || {};
            currentQuestionIndex = parsed.currentIndex || 0;
        } catch (e) {
            userSelectedAnswers = {};
            currentQuestionIndex = 0;
        }
    } else {
        userSelectedAnswers = {};
        currentQuestionIndex = 0;
    }
    
    document.getElementById('total-q-num').innerText = currentQuestions.length;
    renderQuestion();
};

window.resetQuestionsState = function() {
    // Optionally save state upon closing
    if (currentSectionId) {
        localStorage.setItem(`chap14_${currentSectionId}_state`, JSON.stringify({
            answers: userSelectedAnswers,
            currentIndex: currentQuestionIndex
        }));
    }
};

function renderQuestion() {
    const q = currentQuestions[currentQuestionIndex];
    if (!q) return;

    // Update UI elements
    document.getElementById('current-q-num').innerText = currentQuestionIndex + 1;
    document.getElementById('question-text').innerHTML = q.text;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = ''; // clear

    const isAnswered = userSelectedAnswers.hasOwnProperty(currentQuestionIndex);
    const selectedIndex = isAnswered ? userSelectedAnswers[currentQuestionIndex] : -1;

    q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="font-bold ml-2">${String.fromCharCode(1488 + idx)}.</span> ${optText}`; // Aleph, Bet...
        
        if (isAnswered) {
            btn.disabled = true;
            if (idx === q.correctAnswer) {
                btn.classList.add('correct');
            } else if (idx === selectedIndex) {
                btn.classList.add('wrong');
            }
        } else {
            btn.onclick = () => window.selectOption(idx);
        }
        
        optionsContainer.appendChild(btn);
    });

    // Explanation Box
    const explanationBox = document.getElementById('explanation-box');
    if (isAnswered) {
        explanationBox.style.display = 'block';
        const isCorrect = selectedIndex === q.correctAnswer;
        explanationBox.className = `explanation-box ${isCorrect ? 'correct-exp' : 'wrong-exp'}`;
        
        let icon = isCorrect ? '<i class="fa-solid fa-check-circle ml-2"></i>' : '<i class="fa-solid fa-xmark-circle ml-2"></i>';
        let titleText = isCorrect ? 'תשובה נכונה!' : 'תשובה שגויה.';
        
        explanationBox.innerHTML = `
            <div class="font-bold mb-1">${icon} ${titleText}</div>
            <div>${q.explanation}</div>
        `;
    } else {
        explanationBox.style.display = 'none';
        explanationBox.innerHTML = '';
    }

    // Navigation Buttons
    const prevBtn = document.getElementById('prev-q-btn');
    const nextBtn = document.getElementById('next-q-btn');
    
    prevBtn.disabled = (currentQuestionIndex === 0);
    
    if (currentQuestionIndex === currentQuestions.length - 1) {
        nextBtn.innerText = 'סיים תרגול';
        nextBtn.classList.replace('bg-blue-600', 'bg-emerald-600');
        nextBtn.classList.replace('hover:bg-blue-700', 'hover:bg-emerald-700');
    } else {
        nextBtn.innerText = 'שאלה הבאה';
        nextBtn.classList.replace('bg-emerald-600', 'bg-blue-600');
        nextBtn.classList.replace('hover:bg-emerald-700', 'hover:bg-blue-700');
    }
}

window.selectOption = function(optionIndex) {
    userSelectedAnswers[currentQuestionIndex] = optionIndex;
    
    // Save state immediately
    localStorage.setItem(`chap14_${currentSectionId}_state`, JSON.stringify({
        answers: userSelectedAnswers,
        currentIndex: currentQuestionIndex
    }));
    
    renderQuestion();
};

window.nextQuestion = function() {
    if (currentQuestionIndex < currentQuestions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        // Finished
        window.closePracticeModal();
    }
};

window.prevQuestion = function() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
};
