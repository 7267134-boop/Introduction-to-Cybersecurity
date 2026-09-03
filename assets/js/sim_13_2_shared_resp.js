/**
 * Simulation 13.2: Shared Responsibility Model (Interactive Scenarios)
 * A scenario-based game to test the user's understanding of who is responsible 
 * for what in different cloud service models (IaaS, PaaS, SaaS).
 * Features Vanilla JS components, Web Audio API, and detailed scenario logic.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-13-2');
    if (!container) return;

    // --- State Management ---
    const state = {
        currentScenario: 0,
        score: 0,
        audioContext: null,
        selectedModel: null, // IaaS, PaaS, SaaS
        selectedResponsible: null, // customer, provider
        selectedLayer: null // physical, network, os, app, data, identity
    };

    // --- Audio System ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.warn("Audio Context not supported");
            }
        }
    }

    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'correct') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime + 0.1);
            osc.frequency.setValueAtTime(1000, state.audioContext.currentTime + 0.2);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.4);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.4);
        } else if (type === 'wrong') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, state.audioContext.currentTime + 0.3);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        }
    }

    // --- Scenarios Data ---
    const scenarios = [
        {
            title: "תקרית #1: פריצה למערכת ה-CRM",
            context: "הארגון שלכם משתמש במערכת Salesforce (שהיא SaaS) לניהול לקוחות. עובד שעזב את החברה כועס, ומשום שהחשבון שלו לא נחסם - הוא נכנס למערכת ומוריד את כל רשימת הלקוחות.",
            correctModel: "SaaS",
            correctResponsible: "customer",
            correctLayer: "identity",
            explanation: "נכון! אמנם Salesforce היא מערכת SaaS והספק מנהל את השרתים והאפליקציה, אך הארגון (אתם) תמיד אחראי באופן בלעדי על ניהול ההרשאות, הזהויות (Identity), והגישה של העובדים שלכם."
        },
        {
            title: "תקרית #2: חולשת אבטחה בשרת אינטרנט",
            context: "הארגון שלכם שכר שרת וירטואלי (IaaS) באמזון. התקנתם עליו מערכת הפעלה Linux ושרת אינטרנט Apache. האקר ניצל חולשה ידועה ב-Apache שלא עדכנתם, ופרץ לשרת.",
            correctModel: "IaaS",
            correctResponsible: "customer",
            correctLayer: "os",
            explanation: "מצוין! במודל IaaS אמזון אחראית רק על הברזלים והווירטואליזציה. מרמת מערכת ההפעלה (OS) ומעלה - כולל התקנת עדכוני אבטחה לתוכנות - האחריות היא לגמרי שלכם."
        },
        {
            title: "תקרית #3: שריפה בחוות השרתים",
            context: "הארגון פיתח אפליקציה שמבוססת על פלטפורמת פיתוח מנוהלת (PaaS) של מיקרוסופט Azure. פתאום מתרחשת שריפה בחוות השרתים של Azure והשירות קורס.",
            correctModel: "PaaS",
            correctResponsible: "provider",
            correctLayer: "physical",
            explanation: "נכון מאוד! ללא קשר למודל השירות (IaaS/PaaS/SaaS), הספק הוא זה שתמיד אחראי על האבטחה הפיזית, החשמל, והקירור של חוות השרתים שלו."
        },
        {
            title: "תקרית #4: דליפת נתונים ממאגר מידע",
            context: "הקמתם מאגר נתונים מנוהל בענן (PaaS). מפתח בארגון שלכם שכח להגדיר סיסמה למאגר הנתונים. בוטים שסורקים את האינטרנט מצאו את המאגר והעתיקו את כל כרטיסי האשראי.",
            correctModel: "PaaS",
            correctResponsible: "customer",
            correctLayer: "data",
            explanation: "בדיוק! אפילו שהספק מנהל את פלטפורמת מאגר הנתונים, הנתונים עצמם (Data) והגדרות הגישה אליהם הם באחריות הבלעדית של הצרכן (אתם)."
        }
    ];

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.background = '#f8fafc';
    container.style.color = '#334155';

    // Top Panel: Header & Score
    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.style.padding = '15px 20px';
    header.style.background = '#1e293b';
    header.style.color = '#fff';
    header.style.borderTopLeftRadius = '8px';
    header.style.borderTopRightRadius = '8px';

    const titleEl = document.createElement('h3');
    titleEl.innerText = 'מנתח תקריות ענן (Incident Analyzer)';
    titleEl.style.margin = '0';
    titleEl.style.fontSize = '18px';

    const scoreBadge = document.createElement('div');
    scoreBadge.innerText = `ניקוד: ${state.score} / ${scenarios.length}`;
    scoreBadge.style.background = '#3b82f6';
    scoreBadge.style.padding = '5px 12px';
    scoreBadge.style.borderRadius = '20px';
    scoreBadge.style.fontWeight = 'bold';
    scoreBadge.style.fontSize = '14px';

    header.appendChild(titleEl);
    header.appendChild(scoreBadge);
    container.appendChild(header);

    // Main Content Layout
    const mainWrap = document.createElement('div');
    mainWrap.className = 'flex flex-col lg:flex-row flex-1';
    
    // Left: The Scenario Display
    const scenarioPanel = document.createElement('div');
    scenarioPanel.style.flex = '1';
    scenarioPanel.style.padding = '20px';
    scenarioPanel.style.borderLeft = '2px solid #e2e8f0';
    scenarioPanel.style.display = 'flex';
    scenarioPanel.style.flexDirection = 'column';
    scenarioPanel.style.gap = '20px';

    const scenarioCard = document.createElement('div');
    scenarioCard.style.background = '#fff';
    scenarioCard.style.padding = '20px';
    scenarioCard.style.borderRadius = '10px';
    scenarioCard.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
    scenarioCard.style.borderTop = '4px solid #ef4444';

    const sTitle = document.createElement('h4');
    sTitle.style.margin = '0 0 10px 0';
    sTitle.style.color = '#b91c1c';
    sTitle.style.display = 'flex';
    sTitle.style.alignItems = 'center';
    sTitle.style.gap = '10px';
    sTitle.style.fontSize = '18px';

    const sText = document.createElement('p');
    sText.style.fontSize = '15px';
    sText.style.lineHeight = '1.6';
    sText.style.margin = '0';

    scenarioCard.appendChild(sTitle);
    scenarioCard.appendChild(sText);
    scenarioPanel.appendChild(scenarioCard);

    // Terminal for feedback
    const termWrap = document.createElement('div');
    termWrap.style.flex = '1';
    termWrap.style.background = '#0f172a';
    termWrap.style.borderRadius = '8px';
    termWrap.style.padding = '15px';
    termWrap.style.color = '#38bdf8';
    termWrap.style.fontFamily = 'monospace';
    termWrap.style.fontSize = '14px';
    termWrap.style.overflowY = 'auto';
    termWrap.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.5)';
    termWrap.style.lineHeight = '1.5';
    
    scenarioPanel.appendChild(termWrap);

    // Right: The Investigation Controls
    const controlsPanel = document.createElement('div');
    controlsPanel.style.flex = '1.2';
    controlsPanel.style.padding = '20px';
    controlsPanel.style.display = 'flex';
    controlsPanel.style.flexDirection = 'column';
    controlsPanel.style.gap = '20px';

    // Helper function to create radio groups
    function createRadioGroup(title, options, key) {
        const wrap = document.createElement('div');
        wrap.style.background = '#fff';
        wrap.style.padding = '15px';
        wrap.style.borderRadius = '8px';
        wrap.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
        wrap.style.border = '1px solid #e2e8f0';

        const h = document.createElement('h5');
        h.innerText = title;
        h.style.margin = '0 0 10px 0';
        h.style.fontSize = '16px';
        h.style.color = '#1e293b';
        wrap.appendChild(h);

        const grid = document.createElement('div');
        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(120px, 1fr))';
        grid.style.gap = '10px';

        const buttons = [];

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.innerText = opt.label;
            btn.style.padding = '8px';
            btn.style.borderRadius = '6px';
            btn.style.border = '2px solid #cbd5e1';
            btn.style.background = '#f8fafc';
            btn.style.cursor = 'pointer';
            btn.style.transition = 'all 0.2s';
            btn.style.fontWeight = 'bold';
            btn.style.color = '#475569';

            btn.onclick = () => {
                initAudio();
                playSound('click');
                state[key] = opt.value;
                buttons.forEach(b => {
                    b.style.borderColor = '#cbd5e1';
                    b.style.background = '#f8fafc';
                    b.style.color = '#475569';
                });
                btn.style.borderColor = '#3b82f6';
                btn.style.background = '#eff6ff';
                btn.style.color = '#1d4ed8';
                checkReady();
            };

            buttons.push(btn);
            grid.appendChild(btn);
        });

        wrap.appendChild(grid);
        return { wrap, buttons };
    }

    const modelGroup = createRadioGroup('1. באיזה מודל שירות מדובר?', [
        { label: 'IaaS (תשתית)', value: 'IaaS' },
        { label: 'PaaS (פלטפורמה)', value: 'PaaS' },
        { label: 'SaaS (תוכנה)', value: 'SaaS' }
    ], 'selectedModel');

    const layerGroup = createRadioGroup('2. היכן מצויה הפרצה (באיזו שכבה)?', [
        { label: 'הגדרות זהויות (Identity)', value: 'identity' },
        { label: 'אבטחת מידע (Data)', value: 'data' },
        { label: 'רמת האפליקציה (App)', value: 'app' },
        { label: 'מערכת הפעלה (OS)', value: 'os' },
        { label: 'אבטחה פיזית (Physical)', value: 'physical' }
    ], 'selectedLayer');

    const respGroup = createRadioGroup('3. על מי מוטלת האחריות למחדל?', [
        { label: 'הארגון (הלקוח)', value: 'customer' },
        { label: 'ספק הענן', value: 'provider' }
    ], 'selectedResponsible');

    controlsPanel.appendChild(modelGroup.wrap);
    controlsPanel.appendChild(layerGroup.wrap);
    controlsPanel.appendChild(respGroup.wrap);

    const submitBtn = document.createElement('button');
    submitBtn.innerText = 'הגש דוח חקירה';
    submitBtn.style.padding = '12px';
    submitBtn.style.background = '#10b981';
    submitBtn.style.color = '#fff';
    submitBtn.style.border = 'none';
    submitBtn.style.borderRadius = '8px';
    submitBtn.style.fontSize = '16px';
    submitBtn.style.fontWeight = 'bold';
    submitBtn.style.cursor = 'not-allowed';
    submitBtn.style.opacity = '0.5';
    submitBtn.style.transition = 'all 0.3s';
    controlsPanel.appendChild(submitBtn);

    mainWrap.appendChild(scenarioPanel);
    mainWrap.appendChild(controlsPanel);
    container.appendChild(mainWrap);

    // --- Logic ---
    function printTerm(msg, type = 'info') {
        const line = document.createElement('div');
        line.style.marginBottom = '8px';
        if (type === 'error') {
            line.style.color = '#ef4444';
            line.innerText = `[שגיאה] ${msg}`;
        } else if (type === 'success') {
            line.style.color = '#22c55e';
            line.innerText = `[מצוין] ${msg}`;
        } else {
            line.style.color = '#38bdf8';
            line.innerText = `> ${msg}`;
        }
        termWrap.appendChild(line);
        termWrap.scrollTop = termWrap.scrollHeight;
    }

    function checkReady() {
        if (state.selectedModel && state.selectedLayer && state.selectedResponsible) {
            submitBtn.style.cursor = 'pointer';
            submitBtn.style.opacity = '1';
            submitBtn.disabled = false;
        }
    }

    function resetSelections() {
        state.selectedModel = null;
        state.selectedLayer = null;
        state.selectedResponsible = null;
        
        [modelGroup, layerGroup, respGroup].forEach(g => {
            g.buttons.forEach(b => {
                b.style.borderColor = '#cbd5e1';
                b.style.background = '#f8fafc';
                b.style.color = '#475569';
            });
        });

        submitBtn.style.cursor = 'not-allowed';
        submitBtn.style.opacity = '0.5';
        submitBtn.disabled = true;
    }

    function loadScenario(index) {
        if (index >= scenarios.length) {
            // Game Over
            sTitle.innerHTML = '🎯 סיום הסימולציה!';
            sText.innerHTML = `השלמתם את חקירת התקריות.<br><br><strong>ציון סופי: ${state.score} / ${scenarios.length}</strong><br><br>הבנתם היטב את מודל האחריות המשותפת. זכרו: בענן, אתם אף פעם לא מעבירים את האחריות המלאה על המידע שלכם לידי הספק.`;
            controlsPanel.style.opacity = '0.3';
            controlsPanel.style.pointerEvents = 'none';
            termWrap.innerHTML = '';
            printTerm('הסימולציה הושלמה בהצלחה.', 'success');
            return;
        }

        const sc = scenarios[index];
        sTitle.innerHTML = `<span>🚨</span> ${sc.title}`;
        sText.innerText = sc.context;
        termWrap.innerHTML = '';
        printTerm('ממתין לניתוח התקרית...', 'info');
        resetSelections();
    }

    submitBtn.onclick = () => {
        if (submitBtn.disabled) return;
        
        const sc = scenarios[state.currentScenario];
        let isCorrect = true;
        termWrap.innerHTML = '';

        if (state.selectedModel !== sc.correctModel) {
            printTerm(`זיהוי מודל שגוי. בחרתם ${state.selectedModel} אך זהו מודל ${sc.correctModel}.`, 'error');
            isCorrect = false;
        } else {
            printTerm(`מודל שירות: ${sc.correctModel} (זוהה נכון).`, 'success');
        }

        if (state.selectedLayer !== sc.correctLayer) {
            printTerm(`זיהוי השכבה הפגועה שגוי.`, 'error');
            isCorrect = false;
        } else {
            printTerm(`שכבת פגיעות: זוהתה נכון.`, 'success');
        }

        if (state.selectedResponsible !== sc.correctResponsible) {
            const respName = sc.correctResponsible === 'customer' ? 'הארגון' : 'הספק';
            printTerm(`טעות באחריות. האחריות במקרה זה מוטלת על ${respName}.`, 'error');
            isCorrect = false;
        } else {
            printTerm(`הטלת אחריות: זוהתה כראוי.`, 'success');
        }

        if (isCorrect) {
            playSound('correct');
            state.score++;
            scoreBadge.innerText = `ניקוד: ${state.score} / ${scenarios.length}`;
            printTerm(`\nסיכום: ${sc.explanation}`, 'info');
            
            submitBtn.innerText = 'המשך לתקרית הבאה';
            submitBtn.style.background = '#3b82f6';
            submitBtn.onclick = () => {
                submitBtn.innerText = 'הגש דוח חקירה';
                submitBtn.style.background = '#10b981';
                state.currentScenario++;
                loadScenario(state.currentScenario);
                submitBtn.onclick = arguments.callee; // restore original handler implicitly by replacing it
                // Actually need to re-bind the main logic
                setupSubmit();
            };
        } else {
            playSound('wrong');
            printTerm('\nהדוח נדחה. אנא תקנו את הסעיפים השגויים והגישו שוב.', 'error');
        }
    };

    function setupSubmit() {
        submitBtn.onclick = () => {
            if (submitBtn.disabled) return;
            const sc = scenarios[state.currentScenario];
            let isCorrect = true;
            termWrap.innerHTML = '';
    
            if (state.selectedModel !== sc.correctModel) {
                printTerm(`זיהוי מודל שגוי. בחרתם ${state.selectedModel} אך זהו מודל ${sc.correctModel}.`, 'error');
                isCorrect = false;
            } else {
                printTerm(`מודל שירות: ${sc.correctModel} (זוהה נכון).`, 'success');
            }
    
            if (state.selectedLayer !== sc.correctLayer) {
                printTerm(`זיהוי השכבה הפגועה שגוי.`, 'error');
                isCorrect = false;
            } else {
                printTerm(`שכבת פגיעות: זוהתה נכון.`, 'success');
            }
    
            if (state.selectedResponsible !== sc.correctResponsible) {
                const respName = sc.correctResponsible === 'customer' ? 'הארגון' : 'הספק';
                printTerm(`טעות באחריות. האחריות במקרה זה מוטלת על ${respName}.`, 'error');
                isCorrect = false;
            } else {
                printTerm(`הטלת אחריות: זוהתה כראוי.`, 'success');
            }
    
            if (isCorrect) {
                playSound('correct');
                state.score++;
                scoreBadge.innerText = `ניקוד: ${state.score} / ${scenarios.length}`;
                printTerm(`\nסיכום: ${sc.explanation}`, 'info');
                
                submitBtn.innerText = 'המשך לתקרית הבאה';
                submitBtn.style.background = '#3b82f6';
                submitBtn.onclick = () => {
                    submitBtn.innerText = 'הגש דוח חקירה';
                    submitBtn.style.background = '#10b981';
                    state.currentScenario++;
                    loadScenario(state.currentScenario);
                    setupSubmit(); // Re-bind
                };
            } else {
                playSound('wrong');
                printTerm('\nהדוח נדחה. אנא תקנו את הסעיפים השגויים והגישו שוב.', 'error');
            }
        };
    }
    
    setupSubmit();
    
    // Start Game
    loadScenario(0);
});
