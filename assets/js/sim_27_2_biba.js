// sim_27_2_biba.js
// Interactive Simulation: Biba Integrity Model

window.initBibaSim = function() {
    var container = document.getElementById('sim_container_27_2');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden p-4 gap-4">
            
            <!-- Processes (Subjects) -->
            <div class="w-1/3 bg-slate-800 rounded-xl border border-slate-700 flex flex-col p-4 shadow-lg z-10 relative">
                <h3 class="text-white font-bold mb-4 border-b border-slate-700 pb-2"><i class="fas fa-microchip text-emerald-400 mr-2"></i> Active Process</h3>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs text-slate-400 mb-1">Select Process to Control:</label>
                        <select id="sim2-process" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-emerald-500">
                            <option value="2">Kernel / Critical System (High Integrity)</option>
                            <option value="1">Standard App (Medium Integrity)</option>
                            <option value="0">Untrusted Web Script (Low Integrity)</option>
                        </select>
                    </div>
                    
                    <div id="sim2-proc-card" class="bg-emerald-900/30 border-2 border-emerald-500 rounded-lg p-3 text-center transition-colors duration-300">
                        <div class="text-3xl text-emerald-400 mb-2"><i class="fas fa-cogs"></i></div>
                        <div id="sim2-proc-name" class="font-bold text-white text-lg">Kernel</div>
                        <div class="inline-block mt-1 px-2 py-0.5 rounded text-xs font-bold" id="sim2-proc-integrity">High Integrity</div>
                    </div>
                    
                    <div class="pt-4 border-t border-slate-700">
                        <h4 class="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Action Menu</h4>
                        <div class="space-y-2">
                            <button class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded text-xs transition-colors" onclick="window.sim2Action('read')">
                                <i class="fas fa-book-reader mr-1"></i> READ Data From Source
                            </button>
                            <button class="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 rounded text-xs transition-colors" onclick="window.sim2Action('write')">
                                <i class="fas fa-file-export mr-1"></i> WRITE Data To Target
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Data Sources (Objects) -->
            <div class="w-2/3 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col relative z-10 shadow-lg">
                <h3 class="text-white font-bold mb-4 border-b border-slate-800 pb-2"><i class="fas fa-database text-blue-400 mr-2"></i> Data Sources / Targets</h3>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4" id="sim2-objects">
                    <!-- Objects rendered here -->
                </div>

                <div class="mt-auto bg-black border border-slate-800 rounded-lg p-3 text-xs font-mono h-28 overflow-y-auto" id="sim2-log">
                    <div class="text-slate-500 italic">Biba Integrity Monitor active. Awaiting actions...</div>
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    var processes = [
        { level: 0, name: 'Untrusted Web Script', label: 'Low Integrity', color: 'bg-slate-500', icon: 'fa-spider' },
        { level: 1, name: 'Standard App', label: 'Medium Integrity', color: 'bg-blue-500', icon: 'fa-window-maximize' },
        { level: 2, name: 'Kernel / Critical', label: 'High Integrity', color: 'bg-emerald-500', icon: 'fa-cogs' }
    ];

    var objects = [
        { id: 'obj2', level: 2, name: 'System Config (boot.ini)', label: 'High Int', color: 'border-emerald-600', text: 'text-emerald-500', icon: 'fa-file-code' },
        { id: 'obj1', level: 1, name: 'User Document.docx', label: 'Medium Int', color: 'border-blue-600', text: 'text-blue-500', icon: 'fa-file-word' },
        { id: 'obj0', level: 0, name: 'Public Internet Data', label: 'Low Int', color: 'border-slate-500', text: 'text-slate-500', icon: 'fa-globe' }
    ];

    var activeProcIdx = 2; // Default High
    var selectedObjId = 'obj2';

    var elProcSelect = document.getElementById('sim2-process');
    var elProcName = document.getElementById('sim2-proc-name');
    var elProcIntegrity = document.getElementById('sim2-proc-integrity');
    var elProcCard = document.getElementById('sim2-proc-card');
    var elObjects = document.getElementById('sim2-objects');
    var elLog = document.getElementById('sim2-log');

    function renderObjects() {
        elObjects.innerHTML = '';
        objects.forEach(obj => {
            var isSelected = obj.id === selectedObjId;
            var ring = isSelected ? 'ring-2 ring-emerald-500 bg-slate-800' : 'opacity-70 hover:opacity-100 bg-slate-900';
            
            var d = document.createElement('div');
            d.className = `border-2 ${obj.color} rounded-lg p-3 cursor-pointer transition-all ${ring} text-center`;
            d.onclick = () => { selectedObjId = obj.id; renderObjects(); };
            d.innerHTML = `
                <div class="text-3xl mb-2 ${obj.text}"><i class="fas ${obj.icon}"></i></div>
                <div class="font-bold text-white text-sm mb-1">${obj.name}</div>
                <div class="text-[10px] ${obj.color.replace('border-', 'bg-')} text-white px-1 py-0.5 rounded uppercase font-bold inline-block">${obj.label}</div>
            `;
            elObjects.appendChild(d);
        });
    }

    function updateProcess() {
        // Find index based on value
        activeProcIdx = processes.findIndex(p => p.level == elProcSelect.value);
        var p = processes[activeProcIdx];
        elProcName.textContent = p.name;
        elProcIntegrity.textContent = p.label;
        elProcIntegrity.className = `inline-block mt-1 px-2 py-0.5 rounded text-xs font-bold ${p.color} text-white`;
        elProcCard.className = `bg-slate-900/50 border-2 ${p.color.replace('bg-', 'border-')} rounded-lg p-3 text-center transition-colors duration-300`;
    }

    elProcSelect.addEventListener('change', updateProcess);

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `mb-1 ${colorClass || 'text-slate-300'}`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    window.sim2Action = function(actionType) {
        var p = processes[activeProcIdx];
        var obj = objects.find(o => o.id === selectedObjId);
        
        log(`\n[${new Date().toLocaleTimeString()}] ${p.name} (${p.label}) requests ${actionType.toUpperCase()} on '${obj.name}' (${obj.label})...`, 'text-blue-300 font-bold');
        
        setTimeout(() => {
            if (actionType === 'read') {
                // No Read Down: Process Integrity <= Object Integrity
                if (p.level <= obj.level) {
                    log(`<span class="bg-emerald-900 text-emerald-400 px-1">✓ GRANTED</span>: Process Integrity (${p.level}) <= Object Integrity (${obj.level}).`, 'text-emerald-400');
                    log('Read operation successful. Trust is maintained.');
                } else {
                    log(`<span class="bg-rose-900 text-rose-400 px-1">✗ DENIED</span>: Simple Integrity Property violated (No Read Down).`, 'text-rose-400 font-bold');
                    log(`A ${p.label} process reading ${obj.label} data could be poisoned!`, 'text-slate-400');
                }
            } else if (actionType === 'write') {
                // No Write Up: Process Integrity >= Object Integrity
                if (p.level >= obj.level) {
                    log(`<span class="bg-emerald-900 text-emerald-400 px-1">✓ GRANTED</span>: Process Integrity (${p.level}) >= Object Integrity (${obj.level}).`, 'text-emerald-400');
                    log('Write operation successful.');
                } else {
                    log(`<span class="bg-rose-900 text-rose-400 px-1">✗ DENIED</span>: Integrity *-Property violated (No Write Up).`, 'text-rose-400 font-bold');
                    log(`A ${p.label} process cannot modify ${obj.label} data!`, 'text-slate-400');
                }
            }
        }, 400);
    };

    // Init
    updateProcess();
    renderObjects();
};

// Safe Auto-Initialization (Zero-Point standard)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initBibaSim);
} else {
    window.initBibaSim();
}

