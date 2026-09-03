(function() {
    const container = document.getElementById('deep-sim-defenses-container');
    if (!container) return;

    let aslrEnabled = false;
    let depEnabled = false;

    function render() {
        // Mock addresses
        const stackAddr = aslrEnabled ? '0x7ffd' + Math.floor(Math.random() * 10000).toString(16) : '0x7fffffffa000';
        const libcAddr = aslrEnabled ? '0x7f' + Math.floor(Math.random() * 1000000).toString(16) : '0x7ffff7a0d000';

        container.innerHTML = `
            <div class="bg-slate-900 p-6 md:p-8 rounded-2xl shadow-xl border border-slate-700 text-slate-200">
                <h3 class="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <i class="fas fa-shield-alt text-emerald-400"></i> סימולטור מנגנוני הגנה: DEP & ASLR
                </h3>

                <div class="flex flex-col md:flex-row gap-6 mb-8">
                    <!-- Toggles -->
                    <div class="bg-slate-800 p-5 rounded-xl border border-slate-700 w-full md:w-1/3">
                        <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-600 pb-2">הפעלת הגנות</h4>
                        
                        <label class="flex items-center justify-between cursor-pointer mb-4">
                            <span class="font-bold ${depEnabled ? 'text-emerald-400' : 'text-slate-400'}">DEP (Data Execution Prevention)</span>
                            <div class="relative">
                                <input type="checkbox" id="toggle-dep" class="sr-only" ${depEnabled ? 'checked' : ''}>
                                <div class="block w-10 h-6 rounded-full transition-colors ${depEnabled ? 'bg-emerald-500' : 'bg-slate-600'}"></div>
                                <div class="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${depEnabled ? 'transform translate-x-4' : ''}"></div>
                            </div>
                        </label>
                        <p class="text-xs text-slate-500 mb-4">מונע הרצת קוד זדוני שנמצא באזור המחסנית.</p>
                        
                        <label class="flex items-center justify-between cursor-pointer">
                            <span class="font-bold ${aslrEnabled ? 'text-blue-400' : 'text-slate-400'}">ASLR (Address Randomization)</span>
                            <div class="relative">
                                <input type="checkbox" id="toggle-aslr" class="sr-only" ${aslrEnabled ? 'checked' : ''}>
                                <div class="block w-10 h-6 rounded-full transition-colors ${aslrEnabled ? 'bg-blue-500' : 'bg-slate-600'}"></div>
                                <div class="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${aslrEnabled ? 'transform translate-x-4' : ''}"></div>
                            </div>
                        </label>
                        <p class="text-xs text-slate-500 mt-2">מרנדם את כתובות הזיכרון בכל הרצה של התוכנית.</p>
                    </div>

                    <!-- Memory Map -->
                    <div class="bg-slate-800 p-5 rounded-xl border border-slate-700 w-full md:w-2/3">
                        <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-600 pb-2">מפת הזיכרון של התהליך</h4>
                        
                        <div class="space-y-3 font-mono text-sm direction-ltr" dir="ltr">
                            
                            <!-- LIBC -->
                            <div class="flex justify-between items-center bg-slate-700 p-3 rounded border-l-4 border-blue-500 relative overflow-hidden group">
                                <span class="text-slate-400">System (libc)</span>
                                <span class="font-bold text-white transition-all ${aslrEnabled ? 'text-blue-300' : ''}" id="addr-libc">${libcAddr}</span>
                                ${aslrEnabled ? '<div class="absolute inset-0 bg-blue-500/20 animate-pulse pointer-events-none"></div>' : ''}
                            </div>
                            
                            <!-- HEAP -->
                            <div class="flex justify-between items-center bg-slate-700 p-3 rounded border-l-4 border-slate-500">
                                <span class="text-slate-400">Heap (Dynamic)</span>
                                <span class="font-bold text-white">0x000000001000</span>
                            </div>

                            <!-- STACK -->
                            <div class="flex justify-between items-center bg-slate-700 p-3 rounded border-l-4 ${depEnabled ? 'border-emerald-500' : 'border-rose-500'} relative overflow-hidden">
                                <div class="flex items-center gap-2">
                                    <span class="text-slate-400">Stack (Variables)</span>
                                    ${depEnabled ? '<span class="bg-emerald-900 text-emerald-400 text-xs px-2 py-0.5 rounded">NX Bit Active (No Execute)</span>' : '<span class="bg-rose-900 text-rose-400 text-xs px-2 py-0.5 rounded animate-pulse">Executable (Vulnerable)</span>'}
                                </div>
                                <span class="font-bold text-white transition-all ${aslrEnabled ? 'text-blue-300' : ''}" id="addr-stack">${stackAddr}</span>
                            </div>

                        </div>
                    </div>
                </div>

                <div class="bg-slate-950 p-4 rounded text-sm text-center">
                    <p class="text-slate-400">הפעילו וכיבו את ההגנות כדי לראות את השפעתן על הזיכרון.</p>
                </div>
            </div>
        `;

        // Event listeners
        const toggleDep = document.getElementById('toggle-dep');
        const toggleAslr = document.getElementById('toggle-aslr');

        if (toggleDep) toggleDep.addEventListener('change', (e) => { depEnabled = e.target.checked; render(); });
        if (toggleAslr) toggleAslr.addEventListener('change', (e) => { aslrEnabled = e.target.checked; render(); });
    }

    render();
})();
