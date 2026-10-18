(function() {
    // ---------------------------------------------------------
    // RC4 Simulation (Pedagogical N=8 Version)
    // ---------------------------------------------------------
    const N = 8;
    
    // State variables
    let S = [];
    let K = [1, 5, 2]; // Example key
    let T = [];
    let state_i = 0;
    let state_j = 0;
    
    let phase = 'INIT'; // INIT, KSA, PRGA, DONE
    let stepCount = 0;
    let ksa_i = 0;
    let prga_i = 0;
    let prga_j = 0;
    let keystream = [];
    let targetBytes = 4; // Generate 4 bytes of keystream
    
    let autoPlayInterval = null;
    let isPlaying = false;
    
    // DOM Elements
    let container;
    let arraySContainer;
    let arrayKContainer;
    let logContainer;
    let keystreamContainer;
    let btnNext, btnPlay, btnReset;
    let statusText;
    
    function init() {
        container = document.getElementById('sim-container-rc4');
        if (!container) return;
        
        container.innerHTML = '';
        container.className = 'w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col font-sans text-slate-200';
        container.style.minHeight = '650px';
        
        buildUI();
        resetSim();
    }
    
    function buildUI() {
        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-10 shadow-md';
        
        const title = document.createElement('h3');
        title.className = 'text-xl font-bold text-indigo-400 m-0 flex items-center gap-2';
        title.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg> מעבדת RC4 (גרסה מוקטנת N=8)';
        header.appendChild(title);
        
        const controls = document.createElement('div');
        controls.className = 'flex gap-3';
        
        btnReset = createButton('איפוס', 'bg-slate-700 hover:bg-slate-600', resetSim);
        btnNext = createButton('צעד הבא', 'bg-indigo-600 hover:bg-indigo-500', nextStep);
        btnPlay = createButton('נגן אוטומטי', 'bg-emerald-600 hover:bg-emerald-500', togglePlay);
        
        controls.appendChild(btnReset);
        controls.appendChild(btnNext);
        controls.appendChild(btnPlay);
        header.appendChild(controls);
        container.appendChild(header);
        
        // Main Content Area
        const main = document.createElement('div');
        main.className = 'flex-1 flex flex-col p-6 gap-6 overflow-y-auto';
        
        // Status Bar
        const statusBar = document.createElement('div');
        statusBar.className = 'bg-slate-800 rounded-xl p-4 flex justify-between items-center shadow-inner border border-slate-700';
        statusText = document.createElement('div');
        statusText.className = 'text-lg font-bold text-amber-400';
        statusBar.appendChild(statusText);
        
        const phaseIndicator = document.createElement('div');
        phaseIndicator.id = 'rc4-phase-indicator';
        phaseIndicator.className = 'text-sm font-mono bg-slate-900 px-3 py-1 rounded text-slate-400';
        statusBar.appendChild(phaseIndicator);
        
        main.appendChild(statusBar);
        
        // Arrays Layout
        const arraysRow = document.createElement('div');
        arraysRow.className = 'flex flex-col lg:flex-row gap-8 items-center justify-center';
        
        // Key K
        const keySection = document.createElement('div');
        keySection.className = 'flex flex-col items-center';
        const keyTitle = document.createElement('div');
        keyTitle.className = 'text-slate-400 font-bold mb-2 uppercase tracking-widest text-sm';
        keyTitle.innerText = 'מפתח סודי (K)';
        keySection.appendChild(keyTitle);
        arrayKContainer = document.createElement('div');
        arrayKContainer.className = 'flex gap-2 p-3 bg-slate-800 rounded-xl border border-slate-700 shadow-lg';
        keySection.appendChild(arrayKContainer);
        arraysRow.appendChild(keySection);
        
        // State S
        const stateSection = document.createElement('div');
        stateSection.className = 'flex flex-col items-center';
        const stateTitle = document.createElement('div');
        stateTitle.className = 'text-slate-400 font-bold mb-2 uppercase tracking-widest text-sm';
        stateTitle.innerText = 'וקטור מצב (S)';
        stateSection.appendChild(stateTitle);
        arraySContainer = document.createElement('div');
        arraySContainer.className = 'flex gap-2 p-4 bg-slate-800 rounded-xl border border-slate-700 shadow-lg relative min-w-[300px] justify-center';
        stateSection.appendChild(arraySContainer);
        arraysRow.appendChild(stateSection);
        
        main.appendChild(arraysRow);
        
        // Pointers Display
        const ptrRow = document.createElement('div');
        ptrRow.className = 'flex justify-center gap-8 font-mono text-xl';
        ptrRow.innerHTML = `
            <div class="flex flex-col items-center"><span class="text-indigo-400 font-bold">i</span><span id="rc4-val-i" class="bg-indigo-900/50 w-10 h-10 flex items-center justify-center rounded border border-indigo-700 mt-1">-</span></div>
            <div class="flex flex-col items-center"><span class="text-rose-400 font-bold">j</span><span id="rc4-val-j" class="bg-rose-900/50 w-10 h-10 flex items-center justify-center rounded border border-rose-700 mt-1">-</span></div>
            <div class="flex flex-col items-center"><span class="text-emerald-400 font-bold">t</span><span id="rc4-val-t" class="bg-emerald-900/50 w-10 h-10 flex items-center justify-center rounded border border-emerald-700 mt-1">-</span></div>
            <div class="flex flex-col items-center"><span class="text-amber-400 font-bold">K[i]</span><span id="rc4-val-k" class="bg-amber-900/50 w-10 h-10 flex items-center justify-center rounded border border-amber-700 mt-1">-</span></div>
        `;
        main.appendChild(ptrRow);
        
        // Output Row
        const outputRow = document.createElement('div');
        outputRow.className = 'flex flex-col lg:flex-row gap-6 mt-4 h-48';
        
        // Keystream output
        const ksSection = document.createElement('div');
        ksSection.className = 'flex-1 bg-slate-800 rounded-xl border border-slate-700 p-4 flex flex-col shadow-inner';
        const ksTitle = document.createElement('div');
        ksTitle.className = 'text-slate-400 font-bold mb-3 uppercase tracking-widest text-sm border-b border-slate-700 pb-2';
        ksTitle.innerText = 'זרם מפתח (Keystream)';
        ksSection.appendChild(ksTitle);
        keystreamContainer = document.createElement('div');
        keystreamContainer.className = 'flex gap-3 flex-wrap items-center';
        ksSection.appendChild(keystreamContainer);
        outputRow.appendChild(ksSection);
        
        // Logs
        const logSection = document.createElement('div');
        logSection.className = 'flex-1 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col font-mono text-sm overflow-hidden shadow-inner';
        const logTitle = document.createElement('div');
        logTitle.className = 'text-slate-500 font-bold mb-2 uppercase tracking-widest text-xs border-b border-slate-800 pb-2';
        logTitle.innerText = 'חישובים (Logs)';
        logSection.appendChild(logTitle);
        logContainer = document.createElement('div');
        logContainer.className = 'flex-1 overflow-y-auto space-y-1 pr-2 custom-scrollbar';
        logSection.appendChild(logContainer);
        outputRow.appendChild(logSection);
        
        main.appendChild(outputRow);
        container.appendChild(main);
        
        // Inject custom scrollbar style for logs
        const style = document.createElement('style');
        style.textContent = `
            .custom-scrollbar::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
            .rc4-cell { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
            .rc4-cell.swapping { transform: scale(1.1) translateY(-10px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.5); z-index: 10; }
        `;
        container.appendChild(style);
    }
    
    function createButton(text, classes, onClick) {
        const btn = document.createElement('button');
        btn.className = `px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 ${classes}`;
        btn.innerText = text;
        btn.addEventListener('click', onClick);
        return btn;
    }
    
    function resetSim() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
        isPlaying = false;
        btnPlay.innerText = 'נגן אוטומטי';
        btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-500';
        
        S = [];
        for (let i = 0; i < N; i++) S.push(i);
        
        phase = 'INIT';
        stepCount = 0;
        ksa_i = 0;
        state_j = 0;
        prga_i = 0;
        prga_j = 0;
        keystream = [];
        
        updateUI();
        log('המערכת אופסה. מוכן להתחלה.');
        setStatus('מוכן. לחץ על צעד הבא כדי להתחיל את האתחול (KSA).');
        document.getElementById('rc4-phase-indicator').innerText = 'Phase: INITIALIZATION';
        btnNext.disabled = false;
        btnNext.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    function renderArrays() {
        // Render Key
        arrayKContainer.innerHTML = '';
        K.forEach((val, idx) => {
            const cell = document.createElement('div');
            cell.className = 'w-10 h-10 flex items-center justify-center bg-slate-700 text-white font-bold rounded border border-slate-600';
            cell.innerText = val;
            arrayKContainer.appendChild(cell);
        });
        
        // Render State S
        arraySContainer.innerHTML = '';
        S.forEach((val, idx) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'flex flex-col items-center gap-1';
            
            // Index label
            const idxLabel = document.createElement('div');
            idxLabel.className = 'text-xs text-slate-500 font-mono';
            idxLabel.innerText = idx;
            wrapper.appendChild(idxLabel);
            
            // Value cell
            const cell = document.createElement('div');
            cell.id = `s-cell-${idx}`;
            cell.className = 'rc4-cell w-10 h-12 flex flex-col items-center justify-center bg-slate-900 text-white font-bold rounded border-2 border-slate-600 relative overflow-hidden';
            
            // Hue based on value for visual tracking
            const hue = (val * (360 / N));
            cell.style.backgroundColor = `hsl(${hue}, 30%, 20%)`;
            cell.style.borderColor = `hsl(${hue}, 50%, 40%)`;
            
            cell.innerText = val;
            
            // Pointers indicator
            const ptrContainer = document.createElement('div');
            ptrContainer.className = 'absolute bottom-0 w-full h-1 flex';
            
            let isI = false, isJ = false;
            
            if (phase === 'KSA' && idx === ksa_i && stepCount % 2 !== 0) isI = true;
            if (phase === 'KSA' && idx === state_j && stepCount % 2 !== 0 && stepCount > 0) isJ = true;
            
            if (phase === 'PRGA') {
                if (idx === prga_i) isI = true;
                if (idx === prga_j) isJ = true;
            }
            
            if (isI) {
                const pI = document.createElement('div');
                pI.className = 'flex-1 bg-indigo-500';
                ptrContainer.appendChild(pI);
                cell.classList.add('ring-2', 'ring-indigo-500', 'ring-offset-2', 'ring-offset-slate-800');
            }
            if (isJ) {
                const pJ = document.createElement('div');
                pJ.className = 'flex-1 bg-rose-500';
                ptrContainer.appendChild(pJ);
                cell.classList.add('ring-2', 'ring-rose-500', 'ring-offset-2', 'ring-offset-slate-800');
            }
            
            cell.appendChild(ptrContainer);
            wrapper.appendChild(cell);
            arraySContainer.appendChild(wrapper);
        });
        
        // Render Keystream
        keystreamContainer.innerHTML = '';
        keystream.forEach((val) => {
            const cell = document.createElement('div');
            cell.className = 'w-12 h-12 flex items-center justify-center bg-emerald-900 text-emerald-300 font-bold font-mono rounded-full border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse';
            cell.innerText = val;
            keystreamContainer.appendChild(cell);
        });
        
        for(let i=keystream.length; i<targetBytes; i++) {
            const empty = document.createElement('div');
            empty.className = 'w-12 h-12 flex items-center justify-center bg-slate-800 text-slate-600 border border-dashed border-slate-600 rounded-full font-mono text-xs';
            empty.innerText = '?';
            keystreamContainer.appendChild(empty);
        }
    }
    
    function updatePointers() {
        const vi = document.getElementById('rc4-val-i');
        const vj = document.getElementById('rc4-val-j');
        const vt = document.getElementById('rc4-val-t');
        const vk = document.getElementById('rc4-val-k');
        
        if (phase === 'INIT') {
            vi.innerText = '-'; vj.innerText = '-'; vt.innerText = '-'; vk.innerText = '-';
        } else if (phase === 'KSA') {
            vi.innerText = stepCount % 2 === 0 ? '-' : ksa_i;
            vj.innerText = stepCount % 2 === 0 ? '-' : state_j;
            vt.innerText = '-';
            vk.innerText = K[ksa_i % K.length];
        } else if (phase === 'PRGA') {
            vi.innerText = prga_i;
            vj.innerText = prga_j;
            vt.innerText = (stepCount % 3 === 2) ? ((S[prga_i] + S[prga_j]) % N) : '-';
            vk.innerText = '-';
        }
    }
    
    function updateUI() {
        renderArrays();
        updatePointers();
    }
    
    function log(msg, color = 'text-slate-300') {
        const el = document.createElement('div');
        el.className = color;
        el.innerText = `> ${msg}`;
        logContainer.appendChild(el);
        logContainer.scrollTop = logContainer.scrollHeight;
    }
    
    function setStatus(msg) {
        statusText.innerText = msg;
    }
    
    async function nextStep() {
        if (phase === 'INIT') {
            phase = 'KSA';
            stepCount = 1;
            ksa_i = 0;
            state_j = 0;
            document.getElementById('rc4-phase-indicator').innerText = 'Phase: KSA (Key Scheduling)';
            log('מתחיל KSA: ערבוב המערך לפי המפתח.', 'text-indigo-400');
            
            // KSA step 1
            const ki = K[ksa_i % K.length];
            state_j = (state_j + S[ksa_i] + ki) % N;
            setStatus(`KSA סבב ${ksa_i}: חישוב j חדש`);
            log(`i=${ksa_i}, j = (${0} + S[${ksa_i}] + K[${ksa_i%K.length}]) mod ${N} = ${state_j}`);
            updateUI();
            return;
        }
        
        if (phase === 'KSA') {
            if (stepCount % 2 !== 0) {
                // Perform Swap
                setStatus(`KSA סבב ${ksa_i}: החלפה (Swap) בין S[${ksa_i}] ל-S[${state_j}]`);
                log(`Swap(S[${ksa_i}], S[${state_j}]) -> Swap(${S[ksa_i]}, ${S[state_j]})`, 'text-rose-300');
                
                await animateSwap(ksa_i, state_j);
                let temp = S[ksa_i];
                S[ksa_i] = S[state_j];
                S[state_j] = temp;
                
                stepCount++;
                updateUI();
            } else {
                // Next i
                ksa_i++;
                if (ksa_i >= N) {
                    phase = 'PRGA';
                    stepCount = 0;
                    prga_i = 0;
                    prga_j = 0;
                    document.getElementById('rc4-phase-indicator').innerText = 'Phase: PRGA (Stream Generation)';
                    setStatus('KSA הסתיים. עוברים ל-PRGA לייצור זרם מפתח.');
                    log('--- KSA הושלם. המערך מעורבב! ---', 'text-emerald-400');
                    updateUI();
                    return;
                }
                
                const ki = K[ksa_i % K.length];
                state_j = (state_j + S[ksa_i] + ki) % N;
                setStatus(`KSA סבב ${ksa_i}: חישוב j חדש`);
                log(`i=${ksa_i}, j = (${state_j} + S[${ksa_i}] + K[${ksa_i%K.length}]) mod ${N} = ${state_j}`);
                stepCount++;
                updateUI();
            }
            return;
        }
        
        if (phase === 'PRGA') {
            if (keystream.length >= targetBytes) {
                phase = 'DONE';
                setStatus('הסימולציה הסתיימה בהצלחה!');
                log('ייצור הזרם הסתיים.', 'text-emerald-400');
                if (autoPlayInterval) togglePlay();
                btnNext.disabled = true;
                btnNext.classList.add('opacity-50', 'cursor-not-allowed');
                return;
            }
            
            const subStep = stepCount % 3;
            
            if (subStep === 0) {
                // Update i, j
                prga_i = (prga_i + 1) % N;
                prga_j = (prga_j + S[prga_i]) % N;
                setStatus(`PRGA: קידום i ל-${prga_i} וחישוב j ל-${prga_j}`);
                log(`i = ${prga_i}, j = (${prga_j} + S[${prga_i}]) mod ${N} = ${prga_j}`);
                updateUI();
                stepCount++;
            } 
            else if (subStep === 1) {
                // Swap
                setStatus(`PRGA: החלפה בין S[${prga_i}] ל-S[${prga_j}]`);
                log(`Swap(S[${prga_i}], S[${prga_j}]) -> Swap(${S[prga_i]}, ${S[prga_j]})`, 'text-rose-300');
                await animateSwap(prga_i, prga_j);
                let temp = S[prga_i];
                S[prga_i] = S[prga_j];
                S[prga_j] = temp;
                updateUI();
                stepCount++;
            }
            else if (subStep === 2) {
                // Extract
                const t = (S[prga_i] + S[prga_j]) % N;
                const k = S[t];
                setStatus(`PRGA: שליפת בית הזרם - S[${t}] = ${k}`);
                log(`t = (${S[prga_i]} + ${S[prga_j]}) mod ${N} = ${t}`);
                log(`Keystream Byte = S[${t}] = ${k}`, 'text-amber-300 font-bold');
                
                // Highlight t element temporarily
                const cellT = document.getElementById(`s-cell-${t}`);
                if (cellT) {
                    cellT.classList.add('ring-4', 'ring-amber-400');
                    setTimeout(() => {
                        cellT.classList.remove('ring-4', 'ring-amber-400');
                    }, 800);
                }
                
                keystream.push(k);
                updateUI();
                stepCount++;
            }
        }
    }
    
    function animateSwap(idx1, idx2) {
        return new Promise(resolve => {
            if (idx1 === idx2) {
                resolve();
                return;
            }
            
            const cell1 = document.getElementById(`s-cell-${idx1}`);
            const cell2 = document.getElementById(`s-cell-${idx2}`);
            
            if (!cell1 || !cell2) {
                resolve();
                return;
            }
            
            const rect1 = cell1.getBoundingClientRect();
            const rect2 = cell2.getBoundingClientRect();
            
            const deltaX = rect2.left - rect1.left;
            
            cell1.classList.add('swapping');
            cell2.classList.add('swapping');
            
            cell1.style.transform = `translateX(${deltaX}px) scale(1.1) translateY(-10px)`;
            cell2.style.transform = `translateX(${-deltaX}px) scale(1.1) translateY(-10px)`;
            
            setTimeout(() => {
                cell1.classList.remove('swapping');
                cell2.classList.remove('swapping');
                cell1.style.transform = '';
                cell2.style.transform = '';
                resolve();
            }, 600); // Wait for animation
        });
    }
    
    function togglePlay() {
        if (phase === 'DONE') return;
        
        isPlaying = !isPlaying;
        if (isPlaying) {
            btnPlay.innerText = 'השהה';
            btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-rose-600 hover:bg-rose-500';
            btnNext.disabled = true;
            btnNext.classList.add('opacity-50', 'cursor-not-allowed');
            
            autoPlayInterval = setInterval(async () => {
                if (!isPlaying) return;
                await nextStep();
            }, 1200);
            
            // Do one step immediately
            nextStep();
        } else {
            btnPlay.innerText = 'נגן אוטומטי';
            btnPlay.className = 'px-4 py-2 rounded font-bold text-white transition-all shadow-md active:scale-95 bg-emerald-600 hover:bg-emerald-500';
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
            btnNext.disabled = false;
            btnNext.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    }
    
    // Ensure styles are loaded
    if (!document.getElementById('rc4-sim-styles')) {
        const style = document.createElement('style');
        style.id = 'rc4-sim-styles';
        style.innerHTML = `
            /* Inherits Tailwind from parent */
            .rc4-cell { transition: transform 0.4s ease-in-out, box-shadow 0.4s; }
            .swapping { z-index: 50; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
        `;
        document.head.appendChild(style);
    }
    
    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
