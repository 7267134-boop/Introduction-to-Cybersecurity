(function() {
    // ---------------------------------------------------------
    // Chapter 20 Summary & Review Simulation (Flashcards & Quiz)
    // ---------------------------------------------------------

    let container;
    let mode = 'terms'; // 'terms' or 'questions'
    
    // Data
    const termsData = [
        { term: 'AES', eng: 'Advanced Encryption Standard', heb: 'תקן הצפנה מתקדם, מחליפו של ה-DES.' },
        { term: 'DES', eng: 'Data Encryption Standard', heb: 'תקן ישן. משתמש בבלוקים של 64 ביט ומפתח של 56 ביט.' },
        { term: '3DES', eng: 'Triple DES', heb: 'הרצה משולשת של DES (הצפנה-פענוח-הצפנה) להגדלת האבטחה ותאימות לאחור.' },
        { term: 'Block Cipher', eng: 'צופן בלוקים', heb: 'מעבד נתונים בגושים קבועים (למשל 64 או 128 ביט).' },
        { term: 'Stream Cipher', eng: 'צופן זרם', heb: 'מעבד נתונים ביט אחר ביט (או בית) באופן רציף, כמו RC4.' },
        { term: 'ECB', eng: 'Electronic Codebook', heb: 'מצב הפעלה פשוט אך מסוכן. בלוקים זהים מופקים לאותו פלט.' },
        { term: 'CBC', eng: 'Cipher Block Chaining', heb: 'מצב בו כל בלוק משורשר (XOR) לבלוק הקודם. מחייב ביצוע טורי.' },
        { term: 'CTR', eng: 'Counter Mode', heb: 'מצב המשתמש במונה והופך צופן בלוקים לצופן זרם. מאפשר עיבוד מקבילי.' },
        { term: 'KDC', eng: 'Key Distribution Center', heb: 'שרת מרכזי האחראי לחלוקת מפתחות סודיים באופן מאובטח.' },
        { term: 'Master Key', eng: 'מפתח מאסטר', heb: 'מפתח קבוע המשמש רק כדי להעביר בבטחה מפתחות שיחה.' },
        { term: 'Session Key', eng: 'מפתח שיחה', heb: 'מפתח חד-פעמי שנוצר עבור שיחה בודדת ומושמד אחריה.' },
        { term: 'End-to-End', eng: 'הצפנת קצה-לקצה', heb: 'המידע מוצפן אצל השולח ומפוענח רק אצל המקבל הסופי.' }
    ];
    
    const questionsData = [
        { q: 'מהם 3 הממדים לפיהם מסווגים מערכות קריפטוגרפיות?', a: '1. סוג הפעולות (החלפה/תמורה).<br>2. מספר המפתחות (סימטרי/אסימטרי).<br>3. אופן עיבוד הקלט (בלוקים/זרם).' },
        { q: 'מהו ההבדל העיקרי בין צופן בלוקים לצופן זרם?', a: 'צופן בלוקים מעבד גושים בגודל קבוע ומפיק פלט באותו גודל. צופן זרם מעבד את המידע באופן רציף (ביט או בית בכל פעם) תוך שימוש בזרם מפתח שנוצר בזמן אמת.' },
        { q: 'מדוע ב-CTR (מצב מונה) אין צורך בפונקציית פענוח?', a: 'מכיוון שפונקציית ההצפנה פועלת רק על ה"מונה" כדי לייצר זרם מפתח, ואז מבוצע XOR עם המידע. כיוון ש-XOR הופך את עצמו, כדי לפענח פשוט מייצרים שוב את אותו זרם מפתח ועושים XOR שוב!' },
        { q: 'מדוע השלב האמצעי באלגוריתם 3DES הוא דווקא "פענוח" ולא "הצפנה"?', a: 'כדי לאפשר תאימות לאחור למערכות DES ישנות. אם משתמשים באותו מפתח לכל השלבים, ההצפנה הראשונה והפענוח השני מבטלים זה את זה, ונשארים עם פעולת DES בודדת.' },
        { q: 'מהם היתרונות הבולטים של מצב CTR?', a: 'יעילות גבוהה (ניתן לבצע במקביל), אפשרות לחישוב מקדים של זרם המפתח, גישה אקראית לכל בלוק בקובץ ללא תלות בקודמים, ופשטות בקוד (נדרש רק אלגוריתם ההצפנה).' },
        { q: 'מה ההבדל בין "מפתח שיחה" ל"מפתח מאסטר" בניהול KDC?', a: 'מפתח שיחה הוא זמני וחד-פעמי (מגן על המידע עצמו). מפתח מאסטר הוא קבוע וארוך-טווח בין המחשב ל-KDC (משמש רק כדי להצפין את מפתח השיחה בזמן השליחה).' }
    ];
    
    // UI Elements
    let contentArea;
    let btnTerms, btnQuestions;
    
    function init() {
        container = document.getElementById('sim-container-summary');
        if (!container) return;
        
        container.innerHTML = '';
        container.className = 'w-full bg-slate-50 rounded-2xl overflow-hidden shadow-xl relative flex flex-col font-sans text-slate-800 border-2 border-slate-200';
        container.style.minHeight = '600px';
        container.dir = 'rtl';
        
        buildUI();
        setMode('terms');
    }
    
    function buildUI() {
        // Header
        const header = document.createElement('div');
        header.className = 'bg-white p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center z-10 shadow-sm gap-4';
        
        const title = document.createElement('h3');
        title.className = 'text-2xl font-black text-indigo-600 m-0 flex items-center gap-2';
        title.innerHTML = '🎯 מרכז החזרה - פרק 20';
        header.appendChild(title);
        
        const modeSelect = document.createElement('div');
        modeSelect.className = 'flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner';
        
        btnTerms = document.createElement('button');
        btnTerms.className = 'px-6 py-2 rounded-lg font-bold text-sm transition-all';
        btnTerms.innerText = 'מונחים והגדרות';
        btnTerms.onclick = () => setMode('terms');
        
        btnQuestions = document.createElement('button');
        btnQuestions.className = 'px-6 py-2 rounded-lg font-bold text-sm transition-all';
        btnQuestions.innerText = 'שאלות חזרה (מבחן)';
        btnQuestions.onclick = () => setMode('questions');
        
        modeSelect.appendChild(btnTerms);
        modeSelect.appendChild(btnQuestions);
        header.appendChild(modeSelect);
        container.appendChild(header);
        
        // Main Area
        contentArea = document.createElement('div');
        contentArea.className = 'flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50 relative';
        container.appendChild(contentArea);
        
        // Inject styles
        const style = document.createElement('style');
        style.textContent = `
            .perspective-1000 { perspective: 1000px; }
            .transform-style-3d { transform-style: preserve-3d; transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
            .backface-hidden { backface-visibility: hidden; }
            .rotate-y-180 { transform: rotateY(180deg); }
            .rotate-y-n180 { transform: rotateY(-180deg); } /* For RTL flip fix */
            
            .flip-card { cursor: pointer; }
            .flip-card.flipped .flip-card-inner { transform: rotateY(180deg); }
            
            /* Custom Scrollbar */
            .custom-scroll::-webkit-scrollbar { width: 8px; }
            .custom-scroll::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
            .custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
            .custom-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            
            .flashcard-shadow { box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); }
        `;
        container.appendChild(style);
        contentArea.classList.add('custom-scroll');
    }
    
    function setMode(newMode) {
        mode = newMode;
        
        btnTerms.className = 'px-6 py-2 rounded-lg font-bold text-sm transition-all ' + (mode === 'terms' ? 'bg-white text-indigo-600 shadow-md border border-slate-200' : 'text-slate-500 hover:text-slate-700');
        btnQuestions.className = 'px-6 py-2 rounded-lg font-bold text-sm transition-all ' + (mode === 'questions' ? 'bg-white text-indigo-600 shadow-md border border-slate-200' : 'text-slate-500 hover:text-slate-700');
        
        renderContent();
    }
    
    function renderContent() {
        contentArea.innerHTML = '';
        
        if (mode === 'terms') {
            const grid = document.createElement('div');
            grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6';
            
            termsData.forEach((item, index) => {
                grid.appendChild(createFlashcard(item.term, item.eng, item.heb, index));
            });
            
            contentArea.appendChild(grid);
            
            const hint = document.createElement('div');
            hint.className = 'text-center text-slate-500 mt-8 font-semibold animate-pulse';
            hint.innerText = '💡 לחצו על הכרטיסייה כדי להפוך אותה ולראות את ההגדרה בעברית';
            contentArea.appendChild(hint);
            
        } else {
            const list = document.createElement('div');
            list.className = 'flex flex-col gap-6 max-w-4xl mx-auto';
            
            questionsData.forEach((item, index) => {
                list.appendChild(createQuestionCard(item.q, item.a, index));
            });
            
            contentArea.appendChild(list);
            
            const hint = document.createElement('div');
            hint.className = 'text-center text-slate-500 mt-8 font-semibold animate-pulse';
            hint.innerText = '💡 לחצו על השאלה כדי לחשוף את התשובה המלאה';
            contentArea.appendChild(hint);
        }
    }
    
    function createFlashcard(term, eng, heb, index) {
        const card = document.createElement('div');
        card.className = 'flip-card perspective-1000 h-48 w-full';
        
        const inner = document.createElement('div');
        inner.className = 'flip-card-inner relative w-full h-full transform-style-3d flashcard-shadow rounded-2xl';
        
        // Front (English/Term)
        const front = document.createElement('div');
        front.className = 'absolute w-full h-full backface-hidden bg-white border-2 border-indigo-100 rounded-2xl flex flex-col items-center justify-center p-4 text-center z-20';
        front.innerHTML = `
            <div class="text-3xl font-black text-indigo-700 font-mono mb-2" dir="ltr">${term}</div>
            <div class="text-sm font-semibold text-slate-500" dir="ltr">${eng}</div>
            <div class="absolute bottom-3 right-3 text-indigo-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </div>
        `;
        
        // Back (Hebrew)
        const back = document.createElement('div');
        back.className = 'absolute w-full h-full backface-hidden bg-indigo-600 border-2 border-indigo-700 rounded-2xl flex flex-col items-center justify-center p-5 text-center rotate-y-180 z-10';
        back.innerHTML = `
            <div class="text-lg font-bold text-white leading-tight">${heb}</div>
            <div class="absolute top-3 left-3 text-indigo-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </div>
        `;
        
        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);
        
        // Staggered entrance animation
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 50 * index);
        
        card.onclick = () => {
            card.classList.toggle('flipped');
        };
        
        return card;
    }
    
    function createQuestionCard(q, a, index) {
        const container = document.createElement('div');
        container.className = 'bg-white border-2 border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden';
        
        const qDiv = document.createElement('div');
        qDiv.className = 'p-5 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors';
        
        const qText = document.createElement('div');
        qText.className = 'text-lg font-bold text-slate-800 pr-2 border-r-4 border-indigo-500 flex-1';
        qText.innerText = q;
        
        const icon = document.createElement('div');
        icon.className = 'w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center transition-transform transform';
        icon.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>';
        
        qDiv.appendChild(qText);
        qDiv.appendChild(icon);
        
        const aDiv = document.createElement('div');
        aDiv.className = 'px-6 pb-6 pt-2 text-slate-700 bg-slate-50 border-t border-slate-100 hidden leading-relaxed';
        aDiv.innerHTML = `<strong class="text-indigo-600 block mb-2">תשובה:</strong> ${a}`;
        
        container.appendChild(qDiv);
        container.appendChild(aDiv);
        
        // Entrance animation
        container.style.opacity = '0';
        container.style.transform = 'translateX(-20px)';
        setTimeout(() => {
            container.style.transition = 'all 0.4s ease';
            container.style.opacity = '1';
            container.style.transform = 'translateX(0)';
        }, 100 * index);
        
        let isOpen = false;
        container.onclick = () => {
            isOpen = !isOpen;
            if (isOpen) {
                aDiv.classList.remove('hidden');
                icon.classList.add('rotate-180', 'bg-indigo-600', 'text-white');
                container.classList.add('border-indigo-300', 'shadow-lg');
            } else {
                aDiv.classList.add('hidden');
                icon.classList.remove('rotate-180', 'bg-indigo-600', 'text-white');
                container.classList.remove('border-indigo-300', 'shadow-lg');
            }
        };
        
        return container;
    }
    
    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
