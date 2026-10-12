(function() {
    // ---------------------------------------------------------
    // Modes of Operation Simulation (ECB, CBC, CTR)
    // ---------------------------------------------------------

    let container;
    let mode = 'ECB'; // 'ECB', 'CBC', 'CTR'
    let step = 0; // 0 to maxSteps depending on mode
    let maxSteps = 0;
    
    // UI Elements
    let btnECB, btnCBC, btnCTR;
    let btnNext, btnReset;
    let displayArea;
    let logArea;
    let descriptionText;
    
    // Data
    const P = ["0000", "0000", "0000"]; // 3 Identical plaintext blocks
    const IV = "1A2B";
    const K = "KEY!";
    
    // "Encryption" function (deterministic mock)
    function E(input) {
        // Simple mock to generate distinct looking hex strings
        let hash = 0;
        for (let i = 0; i < input.length; i++) {
            hash = ((hash << 5) - hash) + input.charCodeAt(i);
            hash |= 0; 
        }
        hash = Math.abs(hash * 12345).toString(16).toUpperCase().padStart(4, '0').slice(0, 4);
        return hash;
    }
    
    function XOR(hex1, hex2) {
        let v1 = parseInt(hex1, 16) || 0;
        let v2 = parseInt(hex2, 16) || 0;
        return (v1 ^ v2).toString(16).toUpperCase().padStart(4, '0');
    }
    
    function init() {
        container = document.getElementById('sim-container-modes');
        if (!container) return;
        
        container.innerHTML = '';
        container.className = 'w-full bg-white border border-slate-200 text-slate-800 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col font-sans text-slate-700 font-medium';
        container.style.minHeight = '460px';
        
        buildUI();
        setMode('ECB');
    }
    
    function buildUI() {
        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-50 border border-slate-200 text-slate-800 px-4 py-2 border-b border-slate-800 flex justify-between items-center z-10 shadow-md flex-wrap gap-2';
        
        const title = document.createElement('h3');
        title.className = 'text-base font-bold text-amber-900 font-bold m-0 flex items-center gap-2';
        title.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg> מצבי הפעלה';
        header.appendChild(title);
        
        const modeSelect = document.createElement('div');
        modeSelect.className = 'flex bg-slate-100 text-slate-800 border border-slate-200 p-0.5 rounded-lg';
        
        btnECB = document.createElement('button');
        btnECB.className = 'px-3 py-1 rounded-md font-bold text-xs transition-all';
        btnECB.innerText = 'ECB';
        btnECB.onclick = () => setMode('ECB');
        
        btnCBC = document.createElement('button');
        btnCBC.className = 'px-3 py-1 rounded-md font-bold text-xs transition-all';
        btnCBC.innerText = 'CBC';
        btnCBC.onclick = () => setMode('CBC');
        
        btnCTR = document.createElement('button');
        btnCTR.className = 'px-3 py-1 rounded-md font-bold text-xs transition-all';
        btnCTR.innerText = 'CTR';
        btnCTR.onclick = () => setMode('CTR');
        
        modeSelect.appendChild(btnECB);
        modeSelect.appendChild(btnCBC);
        modeSelect.appendChild(btnCTR);
        header.appendChild(modeSelect);
        
        const controls = document.createElement('div');
        controls.className = 'flex gap-2';
        
        btnReset = document.createElement('button');
        btnReset.className = 'px-3 py-1.5 rounded font-bold text-slate-900 transition-all shadow-md active:scale-95 bg-slate-700 hover:bg-slate-600 text-xs';
        btnReset.innerText = 'איפוס';
        btnReset.onclick = resetSim;
        
        btnNext = document.createElement('button');
        btnNext.className = 'px-3 py-1.5 rounded font-bold text-slate-900 transition-all shadow-md active:scale-95 bg-indigo-600 hover:bg-indigo-500 text-xs';
        btnNext.innerText = 'המשך / צעד הבא';
        btnNext.onclick = nextStep;
        
        controls.appendChild(btnReset);
        controls.appendChild(btnNext);
        header.appendChild(controls);
        container.appendChild(header);
        
        // Description
        const descContainer = document.createElement('div');
        descContainer.className = 'bg-slate-100 text-slate-800 border border-slate-200 px-4 py-2 border-b border-slate-700 shadow-inner text-slate-700 font-medium text-xs';
        descriptionText = document.createElement('div');
        descContainer.appendChild(descriptionText);
        container.appendChild(descContainer);
        
        // Main Area
        const main = document.createElement('div');
        main.className = 'flex-1 flex flex-col p-3 gap-3 overflow-y-auto relative';
        
        displayArea = document.createElement('div');
        displayArea.className = 'flex-1 relative min-h-[220px] flex items-center justify-center gap-6';
        main.appendChild(displayArea);
        
        // Log Area
        logArea = document.createElement('div');
        logArea.className = 'h-20 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl border border-slate-800 p-2.5 font-mono text-xs overflow-y-auto custom-scrollbar shadow-inner flex flex-col gap-1';
        main.appendChild(logArea);
        
        container.appendChild(main);
        
        // Inject styles
        const style = document.createElement('style');
        style.textContent = `
            .modes-block { transition: all 0.4s ease; }
            .modes-active { box-shadow: 0 0 20px rgba(99,102,241,0.6); transform: scale(1.05); border-color: #818cf8 !important; }
            .modes-line { transition: opacity 0.4s ease; opacity: 0; }
            .modes-line.visible { opacity: 1; }
            .custom-scrollbar::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
            
            /* Flow animations */
            .flow-dash { stroke-dasharray: 5; animation: dash 1s linear infinite; }
            @keyframes dash { to { stroke-dashoffset: -10; } }
        `;
        container.appendChild(style);
    }
    
    function log(msg, color='text-slate-700 font-medium') {
        const line = document.createElement('div');
        line.className = color;
        line.innerText = '> ' + msg;
        logArea.appendChild(line);
        logArea.scrollTop = logArea.scrollHeight;
    }
    
    function setMode(newMode) {
        mode = newMode;
        
        btnECB.className = 'px-4 py-1 rounded-md font-bold text-sm transition-all ' + (mode === 'ECB' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-600 hover:text-white');
        btnCBC.className = 'px-4 py-1 rounded-md font-bold text-sm transition-all ' + (mode === 'CBC' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-600 hover:text-white');
        btnCTR.className = 'px-4 py-1 rounded-md font-bold text-sm transition-all ' + (mode === 'CTR' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-600 hover:text-white');
        
        if (mode === 'ECB') {
            descriptionText.innerHTML = '<strong>מצב ECB (ספר קוד):</strong> כל בלוק מוצפן באופן עצמאי. בלוקים זהים במקור ייצרו תמיד בלוקים מוצפנים זהים. סכנה של חשיפת תבניות!';
            maxSteps = 3;
        } else if (mode === 'CBC') {
            descriptionText.innerHTML = '<strong>מצב CBC (שירשור):</strong> כל בלוק מעורבב (XOR) עם הבלוק המוצפן הקודם לפני שהוא מוצפן. מסתיר תבניות במידע זהה!';
            maxSteps = 6;
        } else if (mode === 'CTR') {
            descriptionText.innerHTML = '<strong>מצב CTR (מונה):</strong> אנו מצפינים "מונה" שגדל, ועושים XOR בין התוצאה לטקסט המקור. הופך צופן בלוקים לצופן זרם וניתן לביצוע במקביל!';
            maxSteps = 6;
        }
        
        resetSim();
    }
    
    function resetSim() {
        step = 0;
        logArea.innerHTML = '';
        displayArea.innerHTML = '';
        btnNext.disabled = false;
        btnNext.className = 'px-4 py-2 rounded font-bold text-slate-900 transition-all shadow-md active:scale-95 bg-indigo-600 hover:bg-indigo-500';
        
        log(`עבר למצב ${mode}. מוכן לאתחול.`, 'text-amber-900 font-bold font-bold');
        
        renderInitialLayout();
    }
    
    function createBox(id, label, val, type) {
        const wrapper = document.createElement('div');
        wrapper.className = 'flex flex-col items-center gap-1 absolute transition-all duration-500 z-10';
        wrapper.id = id;
        
        const lbl = document.createElement('div');
        lbl.className = 'text-[10px] text-slate-600 font-bold uppercase tracking-wider';
        lbl.innerText = label;
        wrapper.appendChild(lbl);
        
        const box = document.createElement('div');
        box.id = id + '-box';
        
        let bg = 'bg-slate-100 text-slate-800 border border-slate-200';
        let border = 'border-slate-600';
        let textColors = 'text-white';
        
        if (type === 'plain') {
            bg = 'bg-teal-900/40'; border = 'border-teal-500'; textColors = 'text-teal-200';
        } else if (type === 'cipher') {
            bg = 'bg-slate-100 text-slate-800 border border-slate-200 border-dashed opacity-30'; border = 'border-slate-500'; textColors = 'text-slate-500'; // Default hidden state
        } else if (type === 'cipher-revealed') {
            bg = 'bg-purple-900/60'; border = 'border-purple-400'; textColors = 'text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)]';
        } else if (type === 'func') {
            bg = 'bg-amber-900/50'; border = 'border-amber-500'; textColors = 'text-amber-200';
            wrapper.classList.add('rounded-full');
            box.classList.add('rounded-full');
        } else if (type === 'xor') {
            bg = 'bg-slate-100 text-slate-800 border border-slate-200'; border = 'border-slate-400 rounded-full'; textColors = 'text-white';
            val = '⊕';
        } else if (type === 'iv' || type === 'ctr') {
            bg = 'bg-emerald-900/40'; border = 'border-emerald-500'; textColors = 'text-emerald-200';
        }
        
        box.className = `modes-block w-16 h-10 flex items-center justify-center font-mono font-bold text-sm border-2 rounded-lg ${bg} ${border} ${textColors}`;
        box.innerText = val;
        
        wrapper.appendChild(box);
        return wrapper;
    }
    
    function createArrow(id, x1, y1, x2, y2) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("id", id);
        svg.setAttribute("class", "absolute top-0 left-0 w-full h-full pointer-events-none modes-line z-0");
        svg.style.opacity = '0';
        
        // Calculate angle and distance for the line (rough estimation for visual layout)
        
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        // We will just draw lines directly if we assume a coordinate system, 
        // but easiest is to place SVGs absolutely covering the container and drawing lines between % coordinates.
        // Let's use absolute positioning for the boxes in % of parent width/height.
        
        const d = `M ${x1} ${y1} L ${x2} ${y2}`;
        path.setAttribute('d', d);
        path.setAttribute('stroke', '#64748b');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('fill', 'none');
        
        // Arrowhead definition
        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
        marker.setAttribute("id", "arrowhead");
        marker.setAttribute("markerWidth", "10");
        marker.setAttribute("markerHeight", "7");
        marker.setAttribute("refX", "9");
        marker.setAttribute("refY", "3.5");
        marker.setAttribute("orient", "auto");
        const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        polygon.setAttribute("points", "0 0, 10 3.5, 0 7");
        polygon.setAttribute("fill", "#64748b");
        marker.appendChild(polygon);
        defs.appendChild(marker);
        svg.appendChild(defs);
        
        path.setAttribute('marker-end', 'url(#arrowhead)');
        path.setAttribute('class', 'flow-dash');
        
        svg.appendChild(path);
        displayArea.appendChild(svg);
        return svg;
    }
    
    function renderInitialLayout() {
        displayArea.innerHTML = '';
        
        if (mode === 'ECB') {
            // Layout: 3 Columns
            for(let i=1; i<=3; i++) {
                const xPos = 15 + (i-1)*35; // 15%, 50%, 85%
                
                // Plaintext
                const pBox = createBox(`ecb-p${i}`, `Plaintext ${i}`, P[i-1], 'plain');
                pBox.style.left = `${xPos}%`; pBox.style.top = '10%';
                
                // Cipher Function
                const eBox = createBox(`ecb-e${i}`, `Encrypt (K)`, 'E', 'func');
                eBox.style.left = `${xPos}%`; eBox.style.top = '45%';
                
                // Ciphertext
                const cBox = createBox(`ecb-c${i}`, `Ciphertext ${i}`, '????', 'cipher');
                cBox.style.left = `${xPos}%`; cBox.style.top = '80%';
                
                displayArea.appendChild(pBox);
                displayArea.appendChild(eBox);
                displayArea.appendChild(cBox);
                
                // Arrows - Assuming 800x300 container approx, let's use percentage strings for svg
                // It's tricky to map % to SVG path exactly without resize observers.
                // Alternative: just use CSS lines or rely on user imagination. 
                // Let's use simple CSS absolute divs for lines to be safe and responsive.
                createCSSLine(`line-ecb-p-e-${i}`, xPos+5, 30, xPos+5, 45); // down from P to E
                createCSSLine(`line-ecb-e-c-${i}`, xPos+5, 65, xPos+5, 80); // down from E to C
            }
        } 
        else if (mode === 'CBC') {
            // Layout
            const ivBox = createBox('cbc-iv', 'IV', IV, 'iv');
            ivBox.style.left = '5%'; ivBox.style.top = '25%';
            displayArea.appendChild(ivBox);
            
            for(let i=1; i<=3; i++) {
                const xPos = 20 + (i-1)*28; 
                
                const pBox = createBox(`cbc-p${i}`, `Plaintext ${i}`, P[i-1], 'plain');
                pBox.style.left = `${xPos}%`; pBox.style.top = '5%';
                
                const xorBox = createBox(`cbc-xor${i}`, '', '', 'xor');
                xorBox.style.left = `${xPos}%`; xorBox.style.top = '30%';
                
                const eBox = createBox(`cbc-e${i}`, `Encrypt (K)`, 'E', 'func');
                eBox.style.left = `${xPos}%`; eBox.style.top = '55%';
                
                const cBox = createBox(`cbc-c${i}`, `Ciphertext ${i}`, '????', 'cipher');
                cBox.style.left = `${xPos}%`; cBox.style.top = '80%';
                
                displayArea.appendChild(pBox);
                displayArea.appendChild(xorBox);
                displayArea.appendChild(eBox);
                displayArea.appendChild(cBox);
                
                createCSSLine(`line-cbc-p-x-${i}`, xPos+5, 20, xPos+5, 30);
                createCSSLine(`line-cbc-x-e-${i}`, xPos+5, 40, xPos+5, 55);
                createCSSLine(`line-cbc-e-c-${i}`, xPos+5, 75, xPos+5, 80);
                
                if (i === 1) {
                    // IV to XOR1
                    createCSSLine(`line-cbc-iv-x1`, 12, 33, 20, 33, true);
                } else {
                    // C_{i-1} to XOR_{i}
                    // Requires a path: up from C_{i-1}, right, down to XOR
                    // Simplified: just a diagonal or straight lines
                    createCSSLine(`line-cbc-c-x-${i}`, xPos-23 + 5, 85, xPos-14, 85, true); // right from C prev
                    createCSSLine(`line-cbc-c-x-up-${i}`, xPos-14, 85, xPos-14, 33, false); // up
                    createCSSLine(`line-cbc-c-x-in-${i}`, xPos-14, 33, xPos, 33, true); // right to XOR
                }
            }
        }
        else if (mode === 'CTR') {
            for(let i=1; i<=3; i++) {
                const xPos = 15 + (i-1)*35; 
                
                const ctrBox = createBox(`ctr-ctr${i}`, `Counter`, "000" + i, 'ctr');
                ctrBox.style.left = `${xPos}%`; ctrBox.style.top = '5%';
                
                const eBox = createBox(`ctr-e${i}`, `Encrypt (K)`, 'E', 'func');
                eBox.style.left = `${xPos}%`; eBox.style.top = '30%';
                
                const xorBox = createBox(`ctr-xor${i}`, '', '', 'xor');
                xorBox.style.left = `${xPos}%`; xorBox.style.top = '55%';
                
                const pBox = createBox(`ctr-p${i}`, `Plaintext ${i}`, P[i-1], 'plain');
                pBox.style.left = `${xPos-10}%`; pBox.style.top = '55%'; // Plaintext comes from side
                
                const cBox = createBox(`ctr-c${i}`, `Ciphertext ${i}`, '????', 'cipher');
                cBox.style.left = `${xPos}%`; cBox.style.top = '80%';
                
                displayArea.appendChild(ctrBox);
                displayArea.appendChild(eBox);
                displayArea.appendChild(xorBox);
                displayArea.appendChild(pBox);
                displayArea.appendChild(cBox);
                
                createCSSLine(`line-ctr-c-e-${i}`, xPos+5, 20, xPos+5, 30);
                createCSSLine(`line-ctr-e-x-${i}`, xPos+5, 50, xPos+5, 55);
                createCSSLine(`line-ctr-p-x-${i}`, xPos-2, 58, xPos, 58, true);
                createCSSLine(`line-ctr-x-c-${i}`, xPos+5, 65, xPos+5, 80);
            }
        }
    }
    
    // Helper to draw simple lines using CSS
    function createCSSLine(id, x1_pct, y1_pct, x2_pct, y2_pct, isHorizontal=false) {
        const line = document.createElement('div');
        line.id = id;
        line.className = 'absolute bg-slate-600 modes-line z-0';
        
        if (isHorizontal) {
            const left = Math.min(x1_pct, x2_pct);
            const width = Math.abs(x2_pct - x1_pct);
            line.style.left = `${left}%`;
            line.style.top = `${y1_pct}%`;
            line.style.width = `${width}%`;
            line.style.height = '2px';
        } else {
            const top = Math.min(y1_pct, y2_pct);
            const height = Math.abs(y2_pct - y1_pct);
            line.style.left = `${x1_pct}%`;
            line.style.top = `${top}%`;
            line.style.width = '2px';
            line.style.height = `${height}%`;
        }
        
        displayArea.appendChild(line);
    }
    
    function showLine(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('visible');
    }
    
    function highlight(id) {
        const el = document.getElementById(id + '-box');
        if (el) {
            el.classList.add('modes-active');
            setTimeout(() => el.classList.remove('modes-active'), 800);
        }
    }
    
    function updateBox(id, val, type) {
        const el = document.getElementById(id + '-box');
        if (el) {
            el.innerText = val;
            el.className = `modes-block w-20 h-14 flex items-center justify-center font-mono font-bold text-lg border-2 rounded-lg bg-purple-900/60 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)]`;
        }
    }
    
    // Global state for CBC results
    let cbc_c1, cbc_c2, cbc_c3;
    
    function nextStep() {
        if (step >= maxSteps) return;
        step++;
        
        if (mode === 'ECB') {
            if (step === 1) {
                log('מעבד בלוק 1: מוצפן באופן עצמאי.', 'text-indigo-900 font-bold');
                showLine('line-ecb-p-e-1'); showLine('line-ecb-e-c-1');
                highlight('ecb-e1');
                const c1 = E(K + P[0]);
                setTimeout(() => updateBox('ecb-c1', c1, 'cipher-revealed'), 400);
                log(`E(K, ${P[0]}) = ${c1}`);
            } else if (step === 2) {
                log('מעבד בלוק 2: מוצפן באופן עצמאי.', 'text-indigo-900 font-bold');
                showLine('line-ecb-p-e-2'); showLine('line-ecb-e-c-2');
                highlight('ecb-e2');
                const c2 = E(K + P[1]);
                setTimeout(() => updateBox('ecb-c2', c2, 'cipher-revealed'), 400);
                log(`E(K, ${P[1]}) = ${c2}`);
            } else if (step === 3) {
                log('מעבד בלוק 3: מוצפן באופן עצמאי.', 'text-indigo-900 font-bold');
                showLine('line-ecb-p-e-3'); showLine('line-ecb-e-c-3');
                highlight('ecb-e3');
                const c3 = E(K + P[2]);
                setTimeout(() => updateBox('ecb-c3', c3, 'cipher-revealed'), 400);
                log(`E(K, ${P[2]}) = ${c3}`);
                log('שים לב! הבלוקים המקוריים היו זהים, ולכן הבלוקים המוצפנים זהים לחלוטין. סכנה!', 'text-rose-400 font-bold mt-2');
                btnNext.disabled = true;
                btnNext.className = 'px-4 py-2 rounded font-bold text-slate-900 transition-all shadow-md opacity-50 cursor-not-allowed bg-slate-600';
            }
        }
        else if (mode === 'CBC') {
            if (step === 1) {
                log('CBC שלב 1: מבצע XOR בין IV לבין בלוק מקור 1', 'text-indigo-900 font-bold');
                showLine('line-cbc-iv-x1'); showLine('line-cbc-p-x-1');
                highlight('cbc-xor1'); highlight('cbc-iv'); highlight('cbc-p1');
            } else if (step === 2) {
                log('CBC שלב 2: מצפין את תוצאת ה-XOR הראשון');
                showLine('line-cbc-x-e-1'); showLine('line-cbc-e-c-1');
                highlight('cbc-e1');
                const x1 = XOR(IV, P[0]);
                cbc_c1 = E(K + x1);
                setTimeout(() => updateBox('cbc-c1', cbc_c1, 'cipher-revealed'), 400);
                log(`E(K, ${IV} XOR ${P[0]}) = ${cbc_c1}`);
            } else if (step === 3) {
                log('CBC שלב 3: משרשר! מעביר את C1 כדי לבצע XOR עם בלוק מקור 2', 'text-indigo-900 font-bold');
                showLine('line-cbc-c-x-2'); showLine('line-cbc-c-x-up-2'); showLine('line-cbc-c-x-in-2'); showLine('line-cbc-p-x-2');
                highlight('cbc-c1'); highlight('cbc-xor2'); highlight('cbc-p2');
            } else if (step === 4) {
                log('CBC שלב 4: מצפין את תוצאת ה-XOR השני');
                showLine('line-cbc-x-e-2'); showLine('line-cbc-e-c-2');
                highlight('cbc-e2');
                const x2 = XOR(cbc_c1, P[1]);
                cbc_c2 = E(K + x2);
                setTimeout(() => updateBox('cbc-c2', cbc_c2, 'cipher-revealed'), 400);
                log(`E(K, C1 XOR ${P[1]}) = ${cbc_c2}`);
            } else if (step === 5) {
                log('CBC שלב 5: משרשר! מעביר את C2 ל-XOR עם בלוק 3', 'text-indigo-900 font-bold');
                showLine('line-cbc-c-x-3'); showLine('line-cbc-c-x-up-3'); showLine('line-cbc-c-x-in-3'); showLine('line-cbc-p-x-3');
                highlight('cbc-c2'); highlight('cbc-xor3'); highlight('cbc-p3');
            } else if (step === 6) {
                log('CBC שלב 6: מצפין את הבלוק השלישי');
                showLine('line-cbc-x-e-3'); showLine('line-cbc-e-c-3');
                highlight('cbc-e3');
                const x3 = XOR(cbc_c2, P[2]);
                cbc_c3 = E(K + x3);
                setTimeout(() => updateBox('cbc-c3', cbc_c3, 'cipher-revealed'), 400);
                log(`E(K, C2 XOR ${P[2]}) = ${cbc_c3}`);
                log('שים לב! למרות שהבלוקים המקוריים זהים, הטקסט המוצפן שונה לחלוטין בכל בלוק תודות לשירשור.', 'text-emerald-900 font-bold font-bold mt-2');
                btnNext.disabled = true;
                btnNext.className = 'px-4 py-2 rounded font-bold text-slate-900 transition-all shadow-md opacity-50 cursor-not-allowed bg-slate-600';
            }
        }
        else if (mode === 'CTR') {
            if (step === 1 || step === 3 || step === 5) {
                const idx = (step + 1) / 2;
                log(`CTR שלב ${step}: מצפין את מונה (Counter) ${idx}`, 'text-emerald-900 font-bold');
                showLine(`line-ctr-c-e-${idx}`); showLine(`line-ctr-e-x-${idx}`);
                highlight(`ctr-ctr${idx}`); highlight(`ctr-e${idx}`);
                const eCtr = E(K + "000" + idx);
                log(`E(K, Counter${idx}) = ${eCtr}`);
                // Save it for the next step silently
                document.getElementById(`ctr-e${idx}-box`).dataset.ectr = eCtr;
            } else if (step === 2 || step === 4 || step === 6) {
                const idx = step / 2;
                log(`CTR שלב ${step}: מבצע XOR בין תוצאת המוצפנת של המונה לבין בלוק המקור ${idx}`, 'text-indigo-900 font-bold');
                showLine(`line-ctr-p-x-${idx}`); showLine(`line-ctr-x-c-${idx}`);
                highlight(`ctr-p${idx}`); highlight(`ctr-xor${idx}`);
                
                const eCtr = document.getElementById(`ctr-e${idx}-box`).dataset.ectr;
                const c = XOR(eCtr, P[idx-1]);
                setTimeout(() => updateBox(`ctr-c${idx}`, c, 'cipher-revealed'), 400);
                log(`XOR(${eCtr}, ${P[idx-1]}) = ${c}`);
                
                if (step === 6) {
                    log('ב-CTR אין שירשור. כל מונה מייצר "זרם מפתח" שונה, ולכן הבלוקים המוצפנים שונים זה מזה. והכי חשוב - יכלנו לעשות את כל 3 הבלוקים במקביל!', 'text-emerald-900 font-bold font-bold mt-2');
                    btnNext.disabled = true;
                    btnNext.className = 'px-4 py-2 rounded font-bold text-slate-900 transition-all shadow-md opacity-50 cursor-not-allowed bg-slate-600';
                }
            }
        }
    }
    
    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
