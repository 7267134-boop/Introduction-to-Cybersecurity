(function() {
    const container = document.getElementById('sim-container-10-3');
    if (!container) return;

    // --- State ---
    const state = {
        inputHex: "41414141",
        heapMem: [],
        isRunning: false,
        cpuFuncPtr: 0x080489AA, // Normal function
        animStep: 0,
        shellcodeActive: false
    };

    const BASE_ADDR = 0x0804A000;
    const END_ADDR = BASE_ADDR + 12; // 8 bytes buffer + 4 bytes func ptr

    function initMemory() {
        state.heapMem = [];
        for (let addr = BASE_ADDR; addr < END_ADDR; addr++) {
            let type = 'unused';
            let label = '';
            let defaultVal = '00';

            if (addr >= 0x0804A000 && addr < 0x0804A008) {
                type = 'buffer';
                label = (addr === 0x0804A000) ? 'chunk.inp[0]' : '';
            } else if (addr >= 0x0804A008 && addr < 0x0804A00C) {
                type = 'pointer'; // 4 bytes function pointer
                label = (addr === 0x0804A008) ? 'chunk.process()' : '';
                // Pointer value = 0x080489AA (Little endian: AA 89 04 08)
                if(addr === 0x0804A008) defaultVal = 'AA';
                if(addr === 0x0804A009) defaultVal = '89';
                if(addr === 0x0804A00A) defaultVal = '04';
                if(addr === 0x0804A00B) defaultVal = '08';
            }

            state.heapMem.push({
                addr: addr,
                val: defaultVal,
                originalVal: defaultVal,
                type: type,
                label: label,
                written: false
            });
        }
    }
    initMemory();

    // --- UI Construction ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-2xl p-8 shadow-2xl text-slate-200 font-sans border border-slate-700 relative overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(245,158,11,0.15)]">
            
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>

            <div class="flex justify-between items-start mb-8">
                <div>
                    <h3 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400 mb-2 tracking-tight">Heap Smash V2 (Function Pointer Hijack)</h3>
                    <p class="text-slate-400 text-sm max-w-2xl">Visualizing memory allocation in the Heap (growing upwards). See how overflowing a struct's buffer directly corrupts a neighboring function pointer.</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <!-- Left Panel -->
                <div class="xl:col-span-7 space-y-6 flex flex-col">
                    
                    <div class="bg-slate-950 rounded-xl p-0 border border-slate-700 shadow-inner overflow-hidden relative group">
                        <div class="bg-slate-800/80 px-4 py-2 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
                            <span class="text-xs font-mono text-slate-400 flex items-center gap-2">
                                <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                                heap_vuln.c
                            </span>
                        </div>
                        <div class="p-5 font-mono text-sm leading-loose relative">
                            <div id="sim103-execution-pointer" class="absolute left-2 w-full h-8 bg-amber-500/10 border-l-2 border-amber-500 transition-all duration-300 -translate-y-1 opacity-0 z-0 pointer-events-none rounded-r-md"></div>
                            
                            <div class="relative z-10 space-y-1">
                                <div class="code-line text-slate-300" data-line="1"><span class="text-blue-400">struct</span> <span class="text-emerald-300">chunk</span> {</div>
                                <div class="code-line pl-6 text-slate-300" data-line="2">    <span class="text-blue-400">char</span> inp[<span class="text-orange-400">8</span>];</div>
                                <div class="code-line pl-6 text-slate-300" data-line="3">    <span class="text-blue-400">void</span> (*process)();</div>
                                <div class="code-line text-slate-300" data-line="4">};</div>
                                <div class="code-line text-slate-300 mt-2" data-line="5"><span class="text-yellow-200">gets</span>(c->inp); <span class="text-slate-500 italic">// Write to Heap</span></div>
                                <div class="code-line text-slate-300" data-line="6"><span class="text-yellow-200">c->process</span>(); <span class="text-slate-500 italic">// Call Function Pointer</span></div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-sm flex-1 flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-end mb-3">
                                <label class="block text-sm font-bold text-amber-300 tracking-wide uppercase">Attacker Payload</label>
                                <div class="flex gap-2">
                                    <button id="sim103-btn-safe" class="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white">Safe (8B)</button>
                                    <button id="sim103-btn-shell" class="px-3 py-1 bg-amber-900/60 border border-amber-500/50 hover:bg-amber-800 rounded text-xs text-amber-300 flex items-center gap-1">
                                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                        Hijack Pointer
                                    </button>
                                </div>
                            </div>
                            
                            <input type="text" id="sim103-input" class="w-full bg-slate-900/80 border-2 border-slate-600 rounded-xl px-4 py-3 text-lg text-amber-400 font-mono focus:outline-none focus:border-amber-500 transition-all shadow-inner" placeholder="Type hex bytes or chars..." autocomplete="off">
                            
                            <div class="mt-4 flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-700">
                                <span class="text-xs font-bold text-slate-400">Target Address (inp buffer):</span>
                                <span class="font-mono text-amber-500 tracking-widest font-bold">0x0804A000</span>
                            </div>
                        </div>

                        <div class="flex gap-4 mt-6 pt-6 border-t border-slate-700/50">
                            <button id="sim103-btn-run" class="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-3 px-6 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transform transition hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 text-lg">
                                Call c->process()
                            </button>
                            <button id="sim103-btn-reset" class="px-6 py-3 bg-slate-700/50 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors border border-slate-600">Reset</button>
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Stack Visualizer (5 cols) -->
                <div class="xl:col-span-5 bg-slate-950 rounded-xl p-1 border border-slate-800 relative flex flex-col shadow-inner">
                    <div class="bg-slate-900 rounded-t-lg p-3 border-b border-slate-800 flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <span>Heap Segment (.bss / dynamic)</span>
                    </div>
                    
                    <div class="flex-1 overflow-y-auto p-4 custom-scrollbar relative flex flex-col-reverse" id="sim103-heap-scroll">
                        <div class="flex font-mono text-sm gap-4">
                            <div class="flex flex-col gap-1 text-slate-500 text-right pr-4 border-r border-slate-800" id="sim103-mem-addrs"></div>
                            <div class="flex-1 flex flex-col gap-1 relative" id="sim103-mem-bytes">
                                <div id="sim103-cpu-pointer" class="absolute -left-14 text-orange-500 text-xs font-bold transition-all duration-500 z-20 flex items-center gap-1 opacity-0">
                                    CPU <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </div>
                            </div>
                            <div class="flex flex-col gap-1 text-slate-400 pl-4 border-l border-slate-800 w-16 text-center" id="sim103-mem-ascii"></div>
                        </div>
                    </div>
                    
                    <div class="bg-slate-900 rounded-b-lg p-3 border-t border-slate-800 text-xs text-slate-500 flex justify-between">
                        <span>Low Addresses ⬆️</span>
                        <span>High Addresses ⬇️</span>
                    </div>
                </div>
            </div>

            <!-- Global Alert Overlay -->
            <div id="sim103-alert-overlay" class="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 hidden flex-col items-center justify-center p-8 text-center transition-all duration-300 opacity-0">
                <div id="sim103-alert-icon" class="mb-6 scale-150"></div>
                <h2 id="sim103-alert-title" class="text-5xl font-black mb-4 tracking-tight drop-shadow-lg"></h2>
                <div class="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-xl shadow-2xl mb-8 transform hover:scale-105 transition-transform">
                    <p id="sim103-alert-desc" class="text-lg text-slate-300 leading-relaxed"></p>
                </div>
                <button id="sim103-alert-close" class="px-8 py-3 bg-white hover:bg-slate-200 text-slate-900 rounded-full font-bold transition-colors shadow-xl">Acknowledge</button>
            </div>
        </div>
    `;

    const inputEl = document.getElementById('sim103-input');
    const btnRun = document.getElementById('sim103-btn-run');
    const btnReset = document.getElementById('sim103-btn-reset');
    
    const memAddrsEl = document.getElementById('sim103-mem-addrs');
    const memBytesEl = document.getElementById('sim103-mem-bytes');
    const memAsciiEl = document.getElementById('sim103-mem-ascii');
    const cpuPointer = document.getElementById('sim103-cpu-pointer');
    const executionPointer = document.getElementById('sim103-execution-pointer');
    const alertOverlay = document.getElementById('sim103-alert-overlay');
    
    document.getElementById('sim103-btn-safe').addEventListener('click', () => { inputEl.value = 'SAFE_VAR'; updateStateFromInput(); state.shellcodeActive=false; });
    document.getElementById('sim103-btn-shell').addEventListener('click', () => { 
        // 8 bytes padding + Shellcode addr (0x0804A000 reversed = 00 A0 04 08)
        inputEl.value = 'AAAAAAAA\x00\xA0\x04\x08'; 
        updateStateFromInput(); 
        state.shellcodeActive = true;
    });

    // --- Core Logic ---
    function getAsciiChar(hexByte) {
        let code = parseInt(hexByte, 16);
        if (code >= 32 && code <= 126) return String.fromCharCode(code);
        return '.';
    }

    function renderMemory() {
        memAddrsEl.innerHTML = '';
        memBytesEl.innerHTML = '';
        memAsciiEl.innerHTML = '';

        state.heapMem.forEach((cell) => {
            let addrDiv = document.createElement('div');
            addrDiv.textContent = '0x' + cell.addr.toString(16).toUpperCase();
            memAddrsEl.appendChild(addrDiv);

            let byteDiv = document.createElement('div');
            byteDiv.className = `flex items-center gap-2 rounded px-2 relative group transition-colors duration-300`;
            byteDiv.id = `byte3-${cell.addr}`;
            
            let bgClass = 'bg-slate-800/30';
            let textClass = 'text-slate-400';
            let borderClass = 'border-transparent';

            if (cell.type === 'buffer') {
                bgClass = 'bg-amber-900/20'; borderClass = 'border-amber-500/30';
                if (cell.written) { bgClass = 'bg-amber-600/40'; textClass = 'text-white font-bold'; }
            } else if (cell.type === 'pointer') {
                bgClass = 'bg-orange-900/20'; borderClass = 'border-orange-500/30';
                if (cell.written) { bgClass = 'bg-red-900/60'; textClass = 'text-red-400 font-bold'; borderClass='border-red-500'; }
            }

            byteDiv.className += ` ${bgClass} border ${borderClass}`;
            byteDiv.innerHTML = `<span class="${textClass}">${cell.val}</span>`;
            
            if (cell.label) byteDiv.innerHTML += `<span class="absolute left-10 text-[10px] text-slate-500 opacity-50 uppercase tracking-widest">${cell.label}</span>`;
            memBytesEl.appendChild(byteDiv);

            let asciiDiv = document.createElement('div');
            asciiDiv.innerHTML = `<span class="${cell.written ? 'text-white font-bold' : ''}">${getAsciiChar(cell.val)}</span>`;
            memAsciiEl.appendChild(asciiDiv);
        });
    }

    function stringToBytes(str) {
        let bytes = [];
        for(let i=0; i<str.length; i++) {
            bytes.push(str.charCodeAt(i).toString(16).padStart(2, '0').toUpperCase());
        }
        return bytes;
    }

    function updateStateFromInput() {
        if (state.isRunning) return;
        let bytes = stringToBytes(inputEl.value);
        initMemory();
        let startIdx = 0;
        for (let i = 0; i < bytes.length; i++) {
            if (startIdx + i < state.heapMem.length) {
                state.heapMem[startIdx + i].val = bytes[i];
                state.heapMem[startIdx + i].written = true;
            }
        }
        renderMemory();
    }

    function highlightCodeLine(lineNum) {
        document.querySelectorAll('#sim-container-10-3 .code-line').forEach(l => l.classList.remove('bg-amber-900/30', 'font-bold'));
        if (lineNum > 0) {
            let el = document.querySelector(`#sim-container-10-3 .code-line[data-line="${lineNum}"]`);
            if (el) {
                el.classList.add('bg-amber-900/30', 'font-bold');
                executionPointer.style.opacity = '1';
                executionPointer.style.top = `${el.offsetTop}px`;
            }
        } else {
            executionPointer.style.opacity = '0';
        }
    }

    function animateExecution() {
        if(state.isRunning) return;
        state.isRunning = true;
        inputEl.disabled = true;
        btnRun.disabled = true;
        
        highlightCodeLine(5); 

        setTimeout(() => {
            highlightCodeLine(6); 
            cpuPointer.style.opacity = '1';
            let ptrStart = state.heapMem.findIndex(c => c.addr === 0x0804A008);
            let byteEl = document.getElementById(`byte3-0x0804A008`);
            if(byteEl) cpuPointer.style.top = `${byteEl.offsetTop}px`;

            let b0 = state.heapMem[ptrStart].val;
            let b1 = state.heapMem[ptrStart+1].val;
            let b2 = state.heapMem[ptrStart+2].val;
            let b3 = state.heapMem[ptrStart+3].val;
            let targetAddr = b3 + b2 + b1 + b0;

            setTimeout(() => {
                showResult(targetAddr);
            }, 800);

        }, 1200);
    }

    function showResult(addrHex) {
        alertOverlay.classList.remove('hidden');
        void alertOverlay.offsetWidth; 
        alertOverlay.classList.remove('opacity-0');
        alertOverlay.classList.add('flex', 'opacity-100');

        const title = document.getElementById('sim103-alert-title');
        const desc = document.getElementById('sim103-alert-desc');
        const icon = document.getElementById('sim103-alert-icon');

        if (addrHex === '080489AA') {
            icon.innerHTML = `<svg class="w-20 h-20 text-emerald-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
            title.textContent = "Normal Execution";
            title.className = "text-5xl font-black mb-4 tracking-tight text-emerald-400";
            desc.textContent = "The process called the legitimate_function correctly.";
        } else if (addrHex === '41414141' || !state.shellcodeActive) {
            icon.innerHTML = `<svg class="w-20 h-20 text-red-500 mx-auto animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
            title.textContent = "SEGMENTATION FAULT";
            title.className = "text-5xl font-black mb-4 tracking-tight text-red-500";
            desc.textContent = `The process crashed trying to execute code at invalid address 0x${addrHex}.`;
        } else {
            icon.innerHTML = `<svg class="w-20 h-20 text-amber-500 mx-auto animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`;
            title.textContent = "SYSTEM COMPROMISED!";
            title.className = "text-5xl font-black mb-4 tracking-tight text-amber-400";
            desc.textContent = `The function pointer was successfully altered to 0x${addrHex} (pointing to the buffer!). The CPU is now executing your payload from the Heap!`;
        }
        btnRun.innerHTML = `Call c->process()`;
    }

    function resetSim() {
        inputEl.value = "";
        inputEl.disabled = false;
        btnRun.disabled = false;
        state.isRunning = false;
        highlightCodeLine(0);
        cpuPointer.style.opacity = '0';
        updateStateFromInput();
    }

    inputEl.addEventListener('input', updateStateFromInput);
    btnRun.addEventListener('click', animateExecution);
    btnReset.addEventListener('click', resetSim);
    document.getElementById('sim103-alert-close').addEventListener('click', () => {
        alertOverlay.classList.remove('opacity-100');
        alertOverlay.classList.add('opacity-0');
        setTimeout(() => { alertOverlay.classList.add('hidden'); alertOverlay.classList.remove('flex'); }, 300);
    });

    initMemory(); renderMemory();
})();
