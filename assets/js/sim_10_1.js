(function() {
    const container = document.getElementById('sim-container-10-1');
    if (!container) return;

    // --- State ---
    const state = {
        inputHex: "41414141",
        stackMem: [], // Array of memory cells (each cell is 1 byte)
        isRunning: false,
        cpuEIP: 0x08048344, // Normal return
        sp: 0xBFFF0000,
        bp: 0xBFFF0010,
        bufferAddr: 0xBFFF0004,
        animStep: 0,
        simMode: 'explore', // explore, tutorial
        shellcodeActive: false
    };

    // Constants
    const STACK_SIZE = 24; // 24 bytes total
    const BASE_ADDR = 0xBFFF0000;
    const END_ADDR = BASE_ADDR + STACK_SIZE;

    function initMemory() {
        state.stackMem = [];
        for (let addr = BASE_ADDR; addr < END_ADDR; addr++) {
            let type = 'unused';
            let label = '';
            let defaultVal = '00';
            let isTarget = false;

            if (addr >= 0xBFFF0004 && addr < 0xBFFF000C) {
                type = 'buffer'; // 8 bytes buffer
                label = (addr === 0xBFFF0004) ? 'Buffer[0]' : '';
            } else if (addr >= 0xBFFF000C && addr < 0xBFFF0010) {
                type = 'ebp'; // 4 bytes EBP
                label = (addr === 0xBFFF000C) ? 'Saved EBP' : '';
                // EBP value = 0xBFFF0048 (Little endian: 48 00 FF BF)
                if(addr === 0xBFFF000C) defaultVal = '48';
                if(addr === 0xBFFF000D) defaultVal = '00';
                if(addr === 0xBFFF000E) defaultVal = 'FF';
                if(addr === 0xBFFF000F) defaultVal = 'BF';
            } else if (addr >= 0xBFFF0010 && addr < 0xBFFF0014) {
                type = 'eip'; // 4 bytes EIP
                label = (addr === 0xBFFF0010) ? 'Saved EIP (RET)' : '';
                isTarget = true;
                // EIP value = 0x08048344 (Little endian: 44 83 04 08)
                if(addr === 0xBFFF0010) defaultVal = '44';
                if(addr === 0xBFFF0011) defaultVal = '83';
                if(addr === 0xBFFF0012) defaultVal = '04';
                if(addr === 0xBFFF0013) defaultVal = '08';
            } else if (addr >= 0xBFFF0014) {
                type = 'param';
                label = (addr === 0xBFFF0014) ? 'Param 1' : '';
            }

            state.stackMem.push({
                addr: addr,
                val: defaultVal,
                originalVal: defaultVal,
                type: type,
                label: label,
                isTarget: isTarget,
                written: false
            });
        }
    }
    initMemory();

    // --- UI Construction ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-2xl p-8 shadow-2xl text-slate-200 font-sans border border-slate-700 relative overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(59,130,246,0.15)]">
            
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600"></div>

            <div class="flex justify-between items-start mb-8">
                <div>
                    <h3 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2 tracking-tight">Advanced Stack Smasher V2</h3>
                    <p class="text-slate-400 text-sm max-w-2xl">A byte-level interactive visualization of a Buffer Overflow. Watch exactly how data overflows byte-by-byte into the Return Address, and how Little-Endian architecture handles it.</p>
                </div>
                <div class="flex gap-2">
                    <button class="mode-btn px-4 py-1.5 rounded-full text-xs font-bold border border-blue-500 bg-blue-900/30 text-blue-300" data-mode="explore">Explore Mode</button>
                    <button class="mode-btn px-4 py-1.5 rounded-full text-xs font-bold border border-slate-700 text-slate-500 hover:text-slate-300 transition-colors" data-mode="tutorial">Guided Tutorial</button>
                </div>
            </div>
            
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <!-- Left Panel: Code & Controls (7 cols) -->
                <div class="xl:col-span-7 space-y-6 flex flex-col">
                    
                    <!-- Code Execution View -->
                    <div class="bg-slate-950 rounded-xl p-0 border border-slate-700 shadow-inner overflow-hidden relative group">
                        <div class="bg-slate-800/80 px-4 py-2 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
                            <span class="text-xs font-mono text-slate-400 flex items-center gap-2">
                                <svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                                vulnerable_func.c
                            </span>
                            <div class="flex gap-1.5">
                                <span class="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                                <span class="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                                <span class="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
                            </div>
                        </div>
                        <div class="p-5 font-mono text-sm leading-loose relative">
                            <div id="sim101-execution-pointer" class="absolute left-2 w-full h-8 bg-blue-500/10 border-l-2 border-blue-500 transition-all duration-300 -translate-y-1 opacity-0 z-0 pointer-events-none rounded-r-md"></div>
                            
                            <div class="relative z-10 space-y-1" id="sim101-code-lines">
                                <div class="code-line text-slate-300" data-line="1"><span class="text-blue-400">void</span> <span class="text-yellow-200">vulnerable_function</span>() {</div>
                                <div class="code-line pl-6 text-slate-300" data-line="2"><span class="text-blue-400">char</span> buffer[<span class="text-orange-400">8</span>];</div>
                                <div class="code-line pl-6 text-slate-300" data-line="3"><span class="text-yellow-200">gets</span>(buffer); <span class="text-slate-500 italic">// No bounds check!</span></div>
                                <div class="code-line pl-6 text-slate-300" data-line="4"><span class="text-blue-400">return</span>; <span class="text-slate-500 italic">// Pops EIP from stack</span></div>
                                <div class="code-line text-slate-300" data-line="5">}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Input Controls -->
                    <div class="bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-sm flex-1 flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-end mb-3">
                                <label class="block text-sm font-bold text-blue-300 tracking-wide uppercase">Payload Injector (gets input)</label>
                                <div class="flex gap-2">
                                    <button id="sim101-btn-preset-safe" class="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white transition-colors">Safe</button>
                                    <button id="sim101-btn-preset-crash" class="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white transition-colors">Crash (AAAA)</button>
                                    <button id="sim101-btn-preset-shell" class="px-3 py-1 bg-indigo-900/60 border border-indigo-500/50 hover:bg-indigo-800 rounded text-xs text-indigo-300 transition-colors flex items-center gap-1">
                                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                        Shellcode Hijack
                                    </button>
                                </div>
                            </div>
                            
                            <div class="relative group">
                                <input type="text" id="sim101-input" class="w-full bg-slate-900/80 border-2 border-slate-600 rounded-xl pl-4 pr-16 py-4 text-lg text-green-400 font-mono focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all shadow-inner" placeholder="Type hex bytes or chars..." autocomplete="off">
                                <div class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 bg-slate-800 px-2 py-1 rounded">
                                    <span id="sim101-char-count" class="text-white">0</span> B
                                </div>
                            </div>
                            
                            <!-- Dynamic Memory Map Preview -->
                            <div class="mt-6">
                                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Payload Mapping Preview</h4>
                                <div class="flex h-4 rounded overflow-hidden border border-slate-700 bg-slate-900" id="sim101-payload-preview">
                                    <!-- Segments generated via JS -->
                                </div>
                                <div class="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                                    <span>[0] Buffer Start</span>
                                    <span>[8] EBP Overwrite</span>
                                    <span>[12] EIP Overwrite</span>
                                </div>
                            </div>
                        </div>

                        <div class="flex gap-4 mt-8 pt-6 border-t border-slate-700/50">
                            <button id="sim101-btn-run" class="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-4 px-6 rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.3)] transform transition hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 text-lg">
                                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path></svg>
                                Execute Function
                            </button>
                            <button id="sim101-btn-reset" class="px-6 py-4 bg-slate-700/50 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors border border-slate-600">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Right Panel: Stack Visualizer (5 cols) -->
                <div class="xl:col-span-5 bg-slate-950 rounded-xl p-1 border border-slate-800 relative flex flex-col shadow-inner">
                    <div class="bg-slate-900 rounded-t-lg p-3 border-b border-slate-800 flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <span>Physical Memory (Stack)</span>
                        <span class="flex items-center gap-2">Little Endian <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span></span>
                    </div>
                    
                    <div class="flex-1 overflow-y-auto p-4 custom-scrollbar relative" id="sim101-stack-scroll">
                        
                        <!-- Addresses and Bytes Grid -->
                        <div class="flex font-mono text-sm gap-4">
                            <!-- Address Column -->
                            <div class="flex flex-col gap-1 text-slate-500 text-right pr-4 border-r border-slate-800" id="sim101-mem-addrs">
                                <!-- Generated -->
                            </div>
                            
                            <!-- Hex Bytes Column -->
                            <div class="flex-1 flex flex-col gap-1 relative" id="sim101-mem-bytes">
                                <!-- CPU Pointer (Absolute) -->
                                <div id="sim101-esp-pointer" class="absolute -left-14 text-orange-500 text-xs font-bold transition-all duration-500 z-20 flex items-center gap-1 opacity-0">
                                    ESP <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </div>
                                <!-- Generated -->
                            </div>
                            
                            <!-- ASCII Column -->
                            <div class="flex flex-col gap-1 text-slate-400 pl-4 border-l border-slate-800 w-16 text-center" id="sim101-mem-ascii">
                                <!-- Generated -->
                            </div>
                        </div>

                    </div>
                    
                    <div class="bg-slate-900 rounded-b-lg p-3 border-t border-slate-800 text-xs text-slate-500 flex justify-between">
                        <span>High Addresses ⬇️</span>
                        <span>Low Addresses ⬆️</span>
                    </div>
                </div>
            </div>

            <!-- Global Alert Overlay -->
            <div id="sim101-alert-overlay" class="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 hidden flex-col items-center justify-center p-8 text-center transition-all duration-300 opacity-0">
                <div id="sim101-alert-icon" class="mb-6 scale-150"></div>
                <h2 id="sim101-alert-title" class="text-5xl font-black mb-4 tracking-tight drop-shadow-lg"></h2>
                <div class="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-xl shadow-2xl mb-8 transform hover:scale-105 transition-transform">
                    <p id="sim101-alert-desc" class="text-lg text-slate-300 leading-relaxed"></p>
                    <div id="sim101-alert-details" class="mt-4 pt-4 border-t border-slate-700 font-mono text-sm text-left hidden">
                        <!-- Details injected here -->
                    </div>
                </div>
                <button id="sim101-alert-close" class="px-8 py-3 bg-white hover:bg-slate-200 text-slate-900 rounded-full font-bold transition-colors shadow-xl">Acknowledge</button>
            </div>
        </div>
    `;

    const inputEl = document.getElementById('sim101-input');
    const charCountEl = document.getElementById('sim101-char-count');
    const payloadPreviewEl = document.getElementById('sim101-payload-preview');
    const btnRun = document.getElementById('sim101-btn-run');
    const btnReset = document.getElementById('sim101-btn-reset');
    
    const memAddrsEl = document.getElementById('sim101-mem-addrs');
    const memBytesEl = document.getElementById('sim101-mem-bytes');
    const memAsciiEl = document.getElementById('sim101-mem-ascii');
    const espPointer = document.getElementById('sim101-esp-pointer');
    const codeLines = document.querySelectorAll('.code-line');
    const executionPointer = document.getElementById('sim101-execution-pointer');

    const alertOverlay = document.getElementById('sim101-alert-overlay');
    
    // Presets
    document.getElementById('sim101-btn-preset-safe').addEventListener('click', () => { inputEl.value = 'SAFE'; updateStateFromInput(); });
    document.getElementById('sim101-btn-preset-crash').addEventListener('click', () => { inputEl.value = 'AAAAAAAAAAAAAAAABBBB'; updateStateFromInput(); });
    document.getElementById('sim101-btn-preset-shell').addEventListener('click', () => { 
        // Payload: NOP sled + shellcode addr (0xBFFF0004 reversed = 04 00 FF BF)
        inputEl.value = 'AAAAAAAAAAAA\x04\x00\xFF\xBF'; 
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

        // Generate DOM for each byte
        state.stackMem.forEach((cell, idx) => {
            // Address
            let addrDiv = document.createElement('div');
            addrDiv.textContent = '0x' + cell.addr.toString(16).toUpperCase();
            memAddrsEl.appendChild(addrDiv);

            // Byte Container
            let byteDiv = document.createElement('div');
            byteDiv.className = `flex items-center gap-2 rounded px-2 relative group transition-colors duration-300`;
            byteDiv.id = `byte-${cell.addr}`;
            
            let bgClass = 'bg-slate-800/30';
            let textClass = 'text-slate-400';
            let borderClass = 'border-transparent';

            if (cell.type === 'buffer') {
                bgClass = 'bg-blue-900/20'; borderClass = 'border-blue-500/30';
                if (cell.written) { bgClass = 'bg-blue-600/40'; textClass = 'text-white font-bold'; }
            } else if (cell.type === 'ebp') {
                bgClass = 'bg-purple-900/20'; borderClass = 'border-purple-500/30';
                if (cell.written) { bgClass = 'bg-red-900/60'; textClass = 'text-red-400 font-bold'; }
            } else if (cell.type === 'eip') {
                bgClass = 'bg-amber-900/20'; borderClass = 'border-amber-500/30';
                if (cell.written) { bgClass = 'bg-red-600/40'; textClass = 'text-red-300 font-bold animate-pulse'; }
            } else {
                if (cell.written) { bgClass = 'bg-slate-700'; textClass = 'text-slate-300'; }
            }

            byteDiv.className += ` ${bgClass} border ${borderClass}`;
            
            // Value
            byteDiv.innerHTML = `<span class="${textClass}">${cell.val}</span>`;
            
            // Label if exists
            if (cell.label) {
                byteDiv.innerHTML += `<span class="absolute left-10 text-[10px] text-slate-500 whitespace-nowrap opacity-50 group-hover:opacity-100 transition-opacity uppercase tracking-widest">${cell.label}</span>`;
            }

            memBytesEl.appendChild(byteDiv);

            // ASCII
            let asciiDiv = document.createElement('div');
            let asciiChar = getAsciiChar(cell.val);
            asciiDiv.innerHTML = `<span class="${cell.written ? 'text-white font-bold' : ''}">${asciiChar}</span>`;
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

    function updatePayloadPreview(bytesLength) {
        payloadPreviewEl.innerHTML = '';
        const totalCap = 16; // Up to EIP end
        
        let bufWidth = Math.min(bytesLength, 8) / totalCap * 100;
        let ebpWidth = Math.min(Math.max(bytesLength - 8, 0), 4) / totalCap * 100;
        let eipWidth = Math.min(Math.max(bytesLength - 12, 0), 4) / totalCap * 100;
        let extraWidth = Math.max(bytesLength - 16, 0) / totalCap * 100;

        if(bufWidth > 0) payloadPreviewEl.innerHTML += `<div class="h-full bg-blue-500 transition-all duration-300" style="width: ${bufWidth}%"></div>`;
        if(ebpWidth > 0) payloadPreviewEl.innerHTML += `<div class="h-full bg-purple-500 transition-all duration-300" style="width: ${ebpWidth}%"></div>`;
        if(eipWidth > 0) payloadPreviewEl.innerHTML += `<div class="h-full bg-red-500 transition-all duration-300" style="width: ${eipWidth}%"></div>`;
        if(extraWidth > 0) payloadPreviewEl.innerHTML += `<div class="h-full bg-slate-500 transition-all duration-300" style="width: ${extraWidth}%"></div>`;
    }

    function updateStateFromInput() {
        if (state.isRunning) return;
        
        let input = inputEl.value;
        let bytes = stringToBytes(input);
        charCountEl.textContent = bytes.length;
        
        initMemory(); // Reset memory

        // Write bytes to memory sequentially starting from Buffer (0xBFFF0004)
        // Little Endian doesn't apply to string characters arrays, they are written sequentially lowest to highest address!
        let startIdx = state.stackMem.findIndex(c => c.addr === 0xBFFF0004);
        
        for (let i = 0; i < bytes.length; i++) {
            if (startIdx + i < state.stackMem.length) {
                state.stackMem[startIdx + i].val = bytes[i];
                state.stackMem[startIdx + i].written = true;
            }
        }

        updatePayloadPreview(bytes.length);
        renderMemory();
    }

    function highlightCodeLine(lineNum) {
        codeLines.forEach(l => l.classList.remove('bg-blue-900/30', 'font-bold'));
        if (lineNum > 0) {
            let el = document.querySelector(`.code-line[data-line="${lineNum}"]`);
            if (el) {
                el.classList.add('bg-blue-900/30', 'font-bold');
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
        
        // Step 1: gets() is called
        highlightCodeLine(3);
        
        // Show ESP moving
        espPointer.style.opacity = '1';
        let bufIdx = state.stackMem.findIndex(c => c.addr === 0xBFFF0004);
        let byteEl = document.getElementById(`byte-0xBFFF0004`);
        if(byteEl) espPointer.style.top = `${byteEl.offsetTop}px`;

        setTimeout(() => {
            // Step 2: Return is called, pops EIP
            highlightCodeLine(4);
            let eipStart = state.stackMem.findIndex(c => c.addr === 0xBFFF0010);
            let eipByteEl = document.getElementById(`byte-0xBFFF0010`);
            if(eipByteEl) espPointer.style.top = `${eipByteEl.offsetTop}px`;

            // Read 4 bytes of EIP (Little Endian!)
            let b0 = state.stackMem[eipStart].val;
            let b1 = state.stackMem[eipStart+1].val;
            let b2 = state.stackMem[eipStart+2].val;
            let b3 = state.stackMem[eipStart+3].val;
            let newEipHex = b3 + b2 + b1 + b0; 

            setTimeout(() => {
                showResult(newEipHex);
            }, 800);

        }, 1200);
    }

    function showResult(eipHex) {
        alertOverlay.classList.remove('hidden');
        
        // Trigger reflow for transition
        void alertOverlay.offsetWidth; 
        alertOverlay.classList.remove('opacity-0');
        alertOverlay.classList.add('flex', 'opacity-100');

        const title = document.getElementById('sim101-alert-title');
        const desc = document.getElementById('sim101-alert-desc');
        const icon = document.getElementById('sim101-alert-icon');
        const details = document.getElementById('sim101-alert-details');

        if (eipHex === '08048344') {
            icon.innerHTML = `<svg class="w-20 h-20 text-emerald-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
            title.textContent = "Safe Return";
            title.className = "text-5xl font-black mb-4 tracking-tight drop-shadow-lg text-emerald-400";
            desc.textContent = "The CPU correctly popped the legitimate return address and resumed execution.";
            details.classList.add('hidden');
        } else if (eipHex === '41414141' || !state.shellcodeActive) {
            icon.innerHTML = `<svg class="w-20 h-20 text-red-500 mx-auto animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
            title.textContent = "SEGMENTATION FAULT";
            title.className = "text-5xl font-black mb-4 tracking-tight drop-shadow-lg text-red-500";
            desc.textContent = `The CPU popped a corrupted address (0x${eipHex}) and tried to execute code there. Since it's invalid memory, the OS crashed the program!`;
            details.classList.remove('hidden');
            details.innerHTML = `<div class="text-red-400">EIP = 0x${eipHex} <br>Reason: SIGSEGV (Invalid memory reference)</div>`;
        } else if (state.shellcodeActive) {
            icon.innerHTML = `<svg class="w-20 h-20 text-indigo-500 mx-auto animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`;
            title.textContent = "SYSTEM COMPROMISED (ROOT)";
            title.className = "text-5xl font-black mb-4 tracking-tight drop-shadow-lg text-indigo-400";
            desc.textContent = `Brilliant! The CPU popped the address 0x${eipHex} (which points exactly to the start of your buffer) and started executing your shellcode. You now have a root terminal!`;
            details.classList.remove('hidden');
            details.innerHTML = `<div class="text-indigo-400">EIP = 0x${eipHex} (Points to Buffer[0])<br>Payload: Execution successful. Reverse shell opened.</div>`;
        }
        
        btnRun.innerHTML = `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path></svg> Execute Function`;
    }

    function resetSim() {
        inputEl.value = "";
        inputEl.disabled = false;
        btnRun.disabled = false;
        state.isRunning = false;
        state.shellcodeActive = false;
        highlightCodeLine(0);
        espPointer.style.opacity = '0';
        updateStateFromInput();
    }

    // --- Event Listeners ---
    inputEl.addEventListener('input', updateStateFromInput);
    btnRun.addEventListener('click', animateExecution);
    btnReset.addEventListener('click', resetSim);
    
    document.getElementById('sim101-alert-close').addEventListener('click', () => {
        alertOverlay.classList.remove('opacity-100');
        alertOverlay.classList.add('opacity-0');
        setTimeout(() => {
            alertOverlay.classList.add('hidden');
            alertOverlay.classList.remove('flex');
        }, 300);
    });

    // Initial Render
    initMemory();
    renderMemory();

})();
