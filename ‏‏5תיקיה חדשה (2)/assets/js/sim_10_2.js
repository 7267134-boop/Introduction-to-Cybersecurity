(function() {
    const container = document.getElementById('sim-container-10-2');
    if (!container) return;

    // --- State ---
    const state = {
        inputHex: "41414141",
        stackMem: [],
        isRunning: false,
        cpuEIP: 0x08048344,
        masterCanary: "CCBBAA00", // Little endian for 0x00AABBCC
        animStep: 0
    };

    const BASE_ADDR = 0xBFFF0000;
    const END_ADDR = BASE_ADDR + 24;

    function initMemory() {
        state.stackMem = [];
        for (let addr = BASE_ADDR; addr < END_ADDR; addr++) {
            let type = 'unused';
            let label = '';
            let defaultVal = '00';

            if (addr >= 0xBFFF0004 && addr < 0xBFFF000C) {
                type = 'buffer';
                label = (addr === 0xBFFF0004) ? 'Buffer[0]' : '';
            } else if (addr >= 0xBFFF000C && addr < 0xBFFF0010) {
                type = 'canary'; // 4 bytes Canary
                label = (addr === 0xBFFF000C) ? 'Stack Canary' : '';
                // Canary value = 0x00AABBCC (Little endian: 00 AA BB CC)
                if(addr === 0xBFFF000C) defaultVal = '00';
                if(addr === 0xBFFF000D) defaultVal = 'AA';
                if(addr === 0xBFFF000E) defaultVal = 'BB';
                if(addr === 0xBFFF000F) defaultVal = 'CC';
            } else if (addr >= 0xBFFF0010 && addr < 0xBFFF0014) {
                type = 'ebp';
                label = (addr === 0xBFFF0010) ? 'Saved EBP' : '';
                if(addr === 0xBFFF0010) defaultVal = '48';
                if(addr === 0xBFFF0011) defaultVal = '00';
                if(addr === 0xBFFF0012) defaultVal = 'FF';
                if(addr === 0xBFFF0013) defaultVal = 'BF';
            } else if (addr >= 0xBFFF0014 && addr < 0xBFFF0018) {
                type = 'eip';
                label = (addr === 0xBFFF0014) ? 'Saved EIP (RET)' : '';
                if(addr === 0xBFFF0014) defaultVal = '44';
                if(addr === 0xBFFF0015) defaultVal = '83';
                if(addr === 0xBFFF0016) defaultVal = '04';
                if(addr === 0xBFFF0017) defaultVal = '08';
            }

            state.stackMem.push({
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
        <div class="bg-slate-900 rounded-2xl p-8 shadow-2xl text-slate-200 font-sans border border-slate-700 relative overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]">
            
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500"></div>

            <div class="flex justify-between items-start mb-8">
                <div>
                    <h3 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2 tracking-tight">Stack Canary Defense V2</h3>
                    <p class="text-slate-400 text-sm max-w-2xl">Watch how the compiler automatically injects a random 'Canary' value between the buffer and the return address, and verifies it before returning.</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <!-- Left Panel -->
                <div class="xl:col-span-7 space-y-6 flex flex-col">
                    
                    <div class="bg-slate-950 rounded-xl p-0 border border-slate-700 shadow-inner overflow-hidden relative group">
                        <div class="bg-slate-800/80 px-4 py-2 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
                            <span class="text-xs font-mono text-slate-400 flex items-center gap-2">
                                <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7a4 4 0 00-8 0v4h8z"></path></svg>
                                protected_func.c (Compiled with -fstack-protector)
                            </span>
                        </div>
                        <div class="p-5 font-mono text-sm leading-loose relative">
                            <div id="sim102-execution-pointer" class="absolute left-2 w-full h-8 bg-emerald-500/10 border-l-2 border-emerald-500 transition-all duration-300 -translate-y-1 opacity-0 z-0 pointer-events-none rounded-r-md"></div>
                            
                            <div class="relative z-10 space-y-1">
                                <div class="code-line text-slate-300" data-line="1"><span class="text-emerald-400 text-xs italic">// PROLOGUE: Canary = fs:0x28</span></div>
                                <div class="code-line text-slate-300" data-line="2"><span class="text-blue-400">void</span> <span class="text-yellow-200">protected_function</span>() {</div>
                                <div class="code-line pl-6 text-slate-300" data-line="3"><span class="text-blue-400">char</span> buffer[<span class="text-orange-400">8</span>];</div>
                                <div class="code-line pl-6 text-slate-300" data-line="4"><span class="text-yellow-200">gets</span>(buffer);</div>
                                <div class="code-line text-slate-300" data-line="5"><span class="text-emerald-400 text-xs italic">    // EPILOGUE: Check Canary</span></div>
                                <div class="code-line pl-6 text-slate-300" data-line="6">    <span class="text-blue-400">if</span> (canary != fs:0x28) <span class="text-yellow-200">__stack_chk_fail</span>();</div>
                                <div class="code-line pl-6 text-slate-300" data-line="7"><span class="text-blue-400">return</span>;</div>
                                <div class="code-line text-slate-300" data-line="8">}</div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-sm flex-1 flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-end mb-3">
                                <label class="block text-sm font-bold text-emerald-300 tracking-wide uppercase">Attacker Payload</label>
                                <div class="flex gap-2">
                                    <button id="sim102-btn-safe" class="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white">Safe (8B)</button>
                                    <button id="sim102-btn-smash" class="px-3 py-1 bg-red-900/60 border border-red-500/50 hover:bg-red-800 rounded text-xs text-red-300">Smash EIP (16B)</button>
                                </div>
                            </div>
                            
                            <input type="text" id="sim102-input" class="w-full bg-slate-900/80 border-2 border-slate-600 rounded-xl px-4 py-3 text-lg text-emerald-400 font-mono focus:outline-none focus:border-emerald-500 transition-all shadow-inner" placeholder="Type hex bytes or chars..." autocomplete="off">
                            
                            <div class="mt-4 flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-700">
                                <span class="text-xs font-bold text-slate-400">TLS Master Canary:</span>
                                <span class="font-mono text-cyan-400 tracking-widest font-bold">0x00AABBCC</span>
                            </div>
                        </div>

                        <div class="flex gap-4 mt-6 pt-6 border-t border-slate-700/50">
                            <button id="sim102-btn-run" class="flex-1 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-3 px-6 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transform transition hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 text-lg">
                                Execute & Verify
                            </button>
                            <button id="sim102-btn-reset" class="px-6 py-3 bg-slate-700/50 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors border border-slate-600">Reset</button>
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Stack Visualizer (5 cols) -->
                <div class="xl:col-span-5 bg-slate-950 rounded-xl p-1 border border-slate-800 relative flex flex-col shadow-inner">
                    <div class="bg-slate-900 rounded-t-lg p-3 border-b border-slate-800 flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <span>Physical Memory (Stack)</span>
                        <span class="text-cyan-500 animate-pulse font-bold">PROTECTED</span>
                    </div>
                    
                    <div class="flex-1 overflow-y-auto p-4 custom-scrollbar relative" id="sim102-stack-scroll">
                        <div class="flex font-mono text-sm gap-4">
                            <div class="flex flex-col gap-1 text-slate-500 text-right pr-4 border-r border-slate-800" id="sim102-mem-addrs"></div>
                            <div class="flex-1 flex flex-col gap-1 relative" id="sim102-mem-bytes">
                                <div id="sim102-esp-pointer" class="absolute -left-14 text-orange-500 text-xs font-bold transition-all duration-500 z-20 flex items-center gap-1 opacity-0">
                                    ESP <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </div>
                            </div>
                            <div class="flex flex-col gap-1 text-slate-400 pl-4 border-l border-slate-800 w-16 text-center" id="sim102-mem-ascii"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Global Alert Overlay -->
            <div id="sim102-alert-overlay" class="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 hidden flex-col items-center justify-center p-8 text-center transition-all duration-300 opacity-0">
                <div id="sim102-alert-icon" class="mb-6 scale-150"></div>
                <h2 id="sim102-alert-title" class="text-5xl font-black mb-4 tracking-tight drop-shadow-lg"></h2>
                <div class="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-xl shadow-2xl mb-8 transform hover:scale-105 transition-transform">
                    <p id="sim102-alert-desc" class="text-lg text-slate-300 leading-relaxed"></p>
                </div>
                <button id="sim102-alert-close" class="px-8 py-3 bg-white hover:bg-slate-200 text-slate-900 rounded-full font-bold transition-colors shadow-xl">Acknowledge</button>
            </div>
        </div>
    `;

    const inputEl = document.getElementById('sim102-input');
    const btnRun = document.getElementById('sim102-btn-run');
    const btnReset = document.getElementById('sim102-btn-reset');
    
    const memAddrsEl = document.getElementById('sim102-mem-addrs');
    const memBytesEl = document.getElementById('sim102-mem-bytes');
    const memAsciiEl = document.getElementById('sim102-mem-ascii');
    const espPointer = document.getElementById('sim102-esp-pointer');
    const executionPointer = document.getElementById('sim102-execution-pointer');
    const alertOverlay = document.getElementById('sim102-alert-overlay');
    
    document.getElementById('sim102-btn-safe').addEventListener('click', () => { inputEl.value = 'SAFE_VAR'; updateStateFromInput(); });
    document.getElementById('sim102-btn-smash').addEventListener('click', () => { inputEl.value = 'AAAAAAAAHACKEDDD'; updateStateFromInput(); });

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

        state.stackMem.forEach((cell) => {
            let addrDiv = document.createElement('div');
            addrDiv.textContent = '0x' + cell.addr.toString(16).toUpperCase();
            memAddrsEl.appendChild(addrDiv);

            let byteDiv = document.createElement('div');
            byteDiv.className = `flex items-center gap-2 rounded px-2 relative group transition-colors duration-300`;
            byteDiv.id = `byte2-${cell.addr}`;
            
            let bgClass = 'bg-slate-800/30';
            let textClass = 'text-slate-400';
            let borderClass = 'border-transparent';

            if (cell.type === 'buffer') {
                bgClass = 'bg-emerald-900/20'; borderClass = 'border-emerald-500/30';
                if (cell.written) { bgClass = 'bg-emerald-600/40'; textClass = 'text-white font-bold'; }
            } else if (cell.type === 'canary') {
                bgClass = 'bg-cyan-900/30'; borderClass = 'border-cyan-500';
                if (cell.written) { bgClass = 'bg-red-900/60'; textClass = 'text-red-400 font-bold'; borderClass='border-red-500'; }
                else textClass = 'text-cyan-300 font-bold';
            } else if (cell.type === 'ebp' || cell.type === 'eip') {
                bgClass = 'bg-purple-900/20'; borderClass = 'border-purple-500/30';
                if (cell.written) { bgClass = 'bg-orange-600/40'; textClass = 'text-white font-bold'; }
            } else {
                if (cell.written) { bgClass = 'bg-slate-700'; textClass = 'text-slate-300'; }
            }

            byteDiv.className += ` ${bgClass} border ${borderClass}`;
            byteDiv.innerHTML = `<span class="${textClass}">${cell.val}</span>`;
            
            if (cell.label) byteDiv.innerHTML += `<span class="absolute left-10 text-[10px] text-slate-500 opacity-50 uppercase">${cell.label}</span>`;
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
        let startIdx = state.stackMem.findIndex(c => c.addr === 0xBFFF0004);
        for (let i = 0; i < bytes.length; i++) {
            if (startIdx + i < state.stackMem.length) {
                state.stackMem[startIdx + i].val = bytes[i];
                state.stackMem[startIdx + i].written = true;
            }
        }
        renderMemory();
    }

    function highlightCodeLine(lineNum) {
        document.querySelectorAll('#sim-container-10-2 .code-line').forEach(l => l.classList.remove('bg-emerald-900/30', 'font-bold'));
        if (lineNum > 0) {
            let el = document.querySelector(`#sim-container-10-2 .code-line[data-line="${lineNum}"]`);
            if (el) {
                el.classList.add('bg-emerald-900/30', 'font-bold');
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
        
        highlightCodeLine(4); // gets()
        espPointer.style.opacity = '1';
        let byteEl = document.getElementById(`byte2-0xBFFF0004`);
        if(byteEl) espPointer.style.top = `${byteEl.offsetTop}px`;

        setTimeout(() => {
            highlightCodeLine(6); // check canary
            let canStart = state.stackMem.findIndex(c => c.addr === 0xBFFF000C);
            let canByteEl = document.getElementById(`byte2-0xBFFF000C`);
            if(canByteEl) espPointer.style.top = `${canByteEl.offsetTop}px`;

            let b0 = state.stackMem[canStart].val;
            let b1 = state.stackMem[canStart+1].val;
            let b2 = state.stackMem[canStart+2].val;
            let b3 = state.stackMem[canStart+3].val;
            let currentCanary = b0 + b1 + b2 + b3; // Read exactly how it sits in memory (Little Endian comparison)

            setTimeout(() => {
                if (currentCanary === state.masterCanary) {
                    // Success, move to RET
                    highlightCodeLine(7);
                    let eipByteEl = document.getElementById(`byte2-0xBFFF0014`);
                    if(eipByteEl) espPointer.style.top = `${eipByteEl.offsetTop}px`;
                    
                    setTimeout(() => showResult(true), 600);
                } else {
                    // Canary mismatch!
                    let badEl = document.getElementById(`byte2-0xBFFF000C`);
                    if(badEl) {
                        badEl.classList.remove('bg-red-900/60');
                        badEl.classList.add('bg-red-500', 'animate-pulse');
                    }
                    setTimeout(() => showResult(false), 800);
                }
            }, 800);

        }, 1200);
    }

    function showResult(success) {
        alertOverlay.classList.remove('hidden');
        void alertOverlay.offsetWidth; 
        alertOverlay.classList.remove('opacity-0');
        alertOverlay.classList.add('flex', 'opacity-100');

        const title = document.getElementById('sim102-alert-title');
        const desc = document.getElementById('sim102-alert-desc');
        const icon = document.getElementById('sim102-alert-icon');

        if (success) {
            icon.innerHTML = `<svg class="w-20 h-20 text-emerald-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
            title.textContent = "Safe Return";
            title.className = "text-5xl font-black mb-4 tracking-tight text-emerald-400";
            desc.textContent = "The Canary matched the master value! The CPU safely returned to the caller.";
        } else {
            icon.innerHTML = `<svg class="w-20 h-20 text-red-500 mx-auto animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
            title.textContent = "*** STACK SMASHING DETECTED ***";
            title.className = "text-5xl font-black mb-4 tracking-tight text-red-500";
            desc.textContent = "The OS intercepted a corrupted canary before executing the Return Address. The process was safely terminated (__stack_chk_fail) preventing the exploit!";
        }
        btnRun.innerHTML = `Execute & Verify`;
    }

    function resetSim() {
        inputEl.value = "";
        inputEl.disabled = false;
        btnRun.disabled = false;
        state.isRunning = false;
        highlightCodeLine(0);
        espPointer.style.opacity = '0';
        updateStateFromInput();
    }

    inputEl.addEventListener('input', updateStateFromInput);
    btnRun.addEventListener('click', animateExecution);
    btnReset.addEventListener('click', resetSim);
    document.getElementById('sim102-alert-close').addEventListener('click', () => {
        alertOverlay.classList.remove('opacity-100');
        alertOverlay.classList.add('opacity-0');
        setTimeout(() => { alertOverlay.classList.add('hidden'); alertOverlay.classList.remove('flex'); }, 300);
    });

    initMemory(); renderMemory();
})();
