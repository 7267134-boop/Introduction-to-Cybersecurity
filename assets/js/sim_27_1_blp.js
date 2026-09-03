// sim_27_1_blp.js
// Interactive Simulation: Bell-LaPadula (BLP) Model

window.initBlpSim = function() {
    var container = document.getElementById('sim_container_27_1');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden p-4 gap-4">
            
            <!-- Left Side: User Control -->
            <div class="w-1/3 bg-slate-800 rounded-xl border border-slate-700 flex flex-col p-4 shadow-lg z-10 relative">
                <h3 class="text-white font-bold mb-4 border-b border-slate-700 pb-2"><i class="fas fa-user-shield text-indigo-400 mr-2"></i> Current User</h3>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs text-slate-400 mb-1">Select User Persona:</label>
                        <select id="sim1-user" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-indigo-500">
                            <option value="0">Alice (Unclassified)</option>
                            <option value="1">Bob (Confidential)</option>
                            <option value="2">Charlie (Secret)</option>
                            <option value="3">General Dave (Top Secret)</option>
                        </select>
                    </div>
                    
                    <div id="sim1-user-card" class="bg-indigo-900/30 border-2 border-indigo-500 rounded-lg p-3 text-center transition-colors duration-300">
                        <div class="text-3xl text-indigo-400 mb-2"><i class="fas fa-user"></i></div>
                        <div id="sim1-user-name" class="font-bold text-white text-lg">Alice</div>
                        <div class="inline-block mt-1 px-2 py-0.5 rounded text-xs font-bold" id="sim1-user-clearance">Unclassified</div>
                    </div>
                    
                    <div class="pt-4 border-t border-slate-700">
                        <h4 class="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Action Menu</h4>
                        <div class="space-y-2">
                            <button class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded text-xs transition-colors" onclick="window.sim1Action('read')">
                                <i class="fas fa-book-open mr-1"></i> READ selected document
                            </button>
                            <button class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded text-xs transition-colors" onclick="window.sim1Action('write')">
                                <i class="fas fa-pen mr-1"></i> WRITE to selected document
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Side: Document System -->
            <div class="w-2/3 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col relative z-10 shadow-lg">
                <h3 class="text-white font-bold mb-4 border-b border-slate-800 pb-2"><i class="fas fa-folder-open text-amber-400 mr-2"></i> File System (Objects)</h3>
                
                <div class="grid grid-cols-2 gap-4" id="sim1-docs">
                    <!-- Docs will be rendered here -->
                </div>

                <div class="mt-auto bg-black border border-slate-800 rounded-lg p-3 text-xs font-mono h-24 overflow-y-auto" id="sim1-log">
                    <div class="text-slate-500 italic">Reference Monitor ready. Awaiting actions...</div>
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    var users = [
        { name: 'Alice', level: 0, label: 'Unclassified', color: 'bg-slate-500' },
        { name: 'Bob', level: 1, label: 'Confidential', color: 'bg-green-600' },
        { name: 'Charlie', level: 2, label: 'Secret', color: 'bg-amber-600' },
        { name: 'General Dave', level: 3, label: 'Top Secret', color: 'bg-rose-600' }
    ];

    var docs = [
        { id: 'doc0', name: 'Cafeteria Menu', level: 0, label: 'Unclassified', icon: 'fa-utensils', color: 'border-slate-500', text: 'text-slate-400' },
        { id: 'doc1', name: 'Training Manual', level: 1, label: 'Confidential', icon: 'fa-book', color: 'border-green-600', text: 'text-green-500' },
        { id: 'doc2', name: 'Troop Movements', level: 2, label: 'Secret', icon: 'fa-map-marked-alt', color: 'border-amber-600', text: 'text-amber-500' },
        { id: 'doc3', name: 'Nuclear Codes', level: 3, label: 'Top Secret', icon: 'fa-radiation', color: 'border-rose-600', text: 'text-rose-500' }
    ];

    var activeUserIdx = 0;
    var selectedDocId = 'doc0';

    var elUserSelect = document.getElementById('sim1-user');
    var elUserName = document.getElementById('sim1-user-name');
    var elUserClearance = document.getElementById('sim1-user-clearance');
    var elUserCard = document.getElementById('sim1-user-card');
    var elDocs = document.getElementById('sim1-docs');
    var elLog = document.getElementById('sim1-log');

    function renderDocs() {
        elDocs.innerHTML = '';
        docs.forEach(doc => {
            var isSelected = doc.id === selectedDocId;
            var ring = isSelected ? 'ring-2 ring-blue-500' : 'opacity-80 hover:opacity-100';
            
            var d = document.createElement('div');
            d.className = `bg-slate-900 border-2 ${doc.color} rounded-lg p-3 cursor-pointer transition-all ${ring}`;
            d.onclick = () => { selectedDocId = doc.id; renderDocs(); };
            d.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                    <i class="fas ${doc.icon} ${doc.text} text-2xl"></i>
                    <span class="text-[9px] ${doc.color.replace('border-', 'bg-')} text-white px-1 py-0.5 rounded uppercase font-bold">${doc.label}</span>
                </div>
                <div class="font-bold text-white text-sm">${doc.name}</div>
            `;
            elDocs.appendChild(d);
        });
    }

    function updateUser() {
        activeUserIdx = parseInt(elUserSelect.value);
        var u = users[activeUserIdx];
        elUserName.textContent = u.name;
        elUserClearance.textContent = u.label;
        elUserClearance.className = `inline-block mt-1 px-2 py-0.5 rounded text-xs font-bold ${u.color} text-white`;
        
        // Match card border to clearance
        elUserCard.className = `bg-slate-900/50 border-2 ${u.color.replace('bg-', 'border-')} rounded-lg p-3 text-center transition-colors duration-300`;
    }

    elUserSelect.addEventListener('change', updateUser);

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `mb-1 ${colorClass || 'text-slate-300'}`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    window.sim1Action = function(actionType) {
        var u = users[activeUserIdx];
        var doc = docs.find(d => d.id === selectedDocId);
        
        log(`\n[${new Date().toLocaleTimeString()}] ${u.name} (${u.label}) requests ${actionType.toUpperCase()} on '${doc.name}' (${doc.label})...`, 'text-blue-300 font-bold');
        
        setTimeout(() => {
            if (actionType === 'read') {
                // No Read Up: User Level >= Doc Level
                if (u.level >= doc.level) {
                    log(`<span class="bg-emerald-900 text-emerald-400 px-1">✓ GRANTED</span>: User Clearance (${u.level}) >= Object Classification (${doc.level}).`, 'text-emerald-400');
                    log('Read operation successful.');
                } else {
                    log(`<span class="bg-rose-900 text-rose-400 px-1">✗ DENIED</span>: Simple Security Property violated (No Read Up).`, 'text-rose-400 font-bold');
                    log(`User Clearance (${u.level}) < Object Classification (${doc.level}).`, 'text-slate-400');
                }
            } else if (actionType === 'write') {
                // No Write Down: User Level <= Doc Level
                if (u.level <= doc.level) {
                    log(`<span class="bg-emerald-900 text-emerald-400 px-1">✓ GRANTED</span>: User Clearance (${u.level}) <= Object Classification (${doc.level}).`, 'text-emerald-400');
                    log('Write operation successful.');
                } else {
                    log(`<span class="bg-rose-900 text-rose-400 px-1">✗ DENIED</span>: Star Property (*-property) violated (No Write Down).`, 'text-rose-400 font-bold');
                    log(`User Clearance (${u.level}) > Object Classification (${doc.level}).`, 'text-slate-400');
                    if (u.level > 0 && doc.level === 0) {
                        log('<em>Hint: To write to this file, the user must log in with a lower clearance.</em>', 'text-amber-400 text-[10px]');
                    }
                }
            }
        }, 400);
    };

    // Init
    updateUser();
    renderDocs();
};
