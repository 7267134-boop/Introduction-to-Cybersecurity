// sim_27_3_poly.js
// Interactive Simulation: Database Polyinstantiation

window.initPolySim = function() {
    var container = document.getElementById('sim_container_27_3');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex flex-col h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden p-4 gap-4">
            
            <!-- Top Controls -->
            <div class="flex gap-4">
                <div class="w-1/3 bg-slate-800 rounded-xl border border-slate-700 p-4 shadow-lg">
                    <label class="block text-xs text-slate-400 mb-1">Logged In As:</label>
                    <select id="sim3-user" class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-blue-500 mb-3">
                        <option value="U">Recruiter (Unclassified)</option>
                        <option value="S">Director (Secret)</option>
                    </select>
                    <div id="sim3-user-badge" class="px-2 py-1 bg-slate-600 text-white rounded text-center font-bold text-xs">Unclassified Clearance</div>
                </div>

                <div class="w-2/3 bg-slate-800 rounded-xl border border-slate-700 p-4 shadow-lg flex gap-4">
                    <div class="flex-1">
                        <label class="block text-xs text-slate-400 mb-1">Agent ID (Primary Key):</label>
                        <input type="text" id="sim3-id" value="007" readonly class="w-full bg-slate-950 border border-slate-600 rounded p-2 text-slate-400 font-mono text-center">
                    </div>
                    <div class="flex-[2]">
                        <label class="block text-xs text-slate-400 mb-1">Agent Name/Cover:</label>
                        <input type="text" id="sim3-name" placeholder="Enter Name..." class="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white outline-none focus:border-blue-500">
                    </div>
                    <div class="flex items-end pb-0.5">
                        <button class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition-colors h-[38px] flex items-center" onclick="window.sim3Insert()">
                            <i class="fas fa-plus mr-2"></i> INSERT
                        </button>
                    </div>
                </div>
            </div>

            <!-- Database View -->
            <div class="flex-1 bg-slate-950 rounded-xl border border-slate-800 flex flex-col overflow-hidden shadow-lg relative">
                <div class="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center">
                    <div class="font-mono text-blue-400 text-xs"><i class="fas fa-terminal mr-2"></i> SELECT * FROM Agents;</div>
                    <div class="text-[10px] text-slate-500 uppercase tracking-wide">Polyinstantiation DB Engine</div>
                </div>
                
                <div class="flex-1 p-4 overflow-y-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-slate-700 text-slate-400 font-mono text-xs">
                                <th class="py-2 px-4 w-24">Agent_ID</th>
                                <th class="py-2 px-4">Name</th>
                                <th class="py-2 px-4 w-32">Classification</th>
                            </tr>
                        </thead>
                        <tbody id="sim3-tbody" class="text-white font-mono">
                            <!-- Rows -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Log -->
            <div class="bg-black border border-slate-800 rounded-lg p-3 text-xs font-mono h-24 overflow-y-auto" id="sim3-log">
                <div class="text-slate-500 italic">Database initialized. Secret agent 'James Bond' (ID: 007) is already in the database under Secret clearance.</div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    // Database state
    var db = [
        { id: '007', name: 'James Bond', class: 'S' }
    ];

    var elUser = document.getElementById('sim3-user');
    var elBadge = document.getElementById('sim3-user-badge');
    var elName = document.getElementById('sim3-name');
    var elTbody = document.getElementById('sim3-tbody');
    var elLog = document.getElementById('sim3-log');

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `mb-1 ${colorClass || 'text-slate-300'}`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    function renderTable() {
        elTbody.innerHTML = '';
        var currentUserLevel = elUser.value;

        // Filter: users can only see rows <= their clearance
        var visibleRows = db.filter(row => {
            if (currentUserLevel === 'S') return true; // Secret sees all (U and S)
            return row.class === 'U'; // Unclassified sees only U
        });

        if (visibleRows.length === 0) {
            elTbody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-slate-500 italic">0 rows returned.</td></tr>`;
        } else {
            visibleRows.forEach(row => {
                var badgeClass = row.class === 'S' ? 'bg-rose-900/50 text-rose-400 border border-rose-800' : 'bg-slate-800 text-slate-300 border border-slate-700';
                var tr = document.createElement('tr');
                tr.className = "border-b border-slate-800/50 hover:bg-slate-900/50 transition-colors";
                tr.innerHTML = `
                    <td class="py-3 px-4 text-amber-400">${row.id}</td>
                    <td class="py-3 px-4">${row.name}</td>
                    <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${badgeClass}">${row.class === 'S' ? 'SECRET' : 'UNCLASS'}</span>
                    </td>
                `;
                elTbody.appendChild(tr);
            });
        }
    }

    elUser.addEventListener('change', () => {
        var isSecret = elUser.value === 'S';
        elBadge.textContent = isSecret ? 'Secret Clearance' : 'Unclassified Clearance';
        elBadge.className = `px-2 py-1 text-white rounded text-center font-bold text-xs ${isSecret ? 'bg-rose-600' : 'bg-slate-600'}`;
        log(`\n[System] User changed context to: ${isSecret ? 'Secret' : 'Unclassified'}`, 'text-blue-400');
        renderTable();
    });

    window.sim3Insert = function() {
        var name = elName.value.trim();
        if (!name) {
            log('[Error] Please enter a name.', 'text-rose-400');
            return;
        }

        var currentUserLevel = elUser.value;
        var newId = '007';

        log(`\n> INSERT INTO Agents (Agent_ID, Name) VALUES ('${newId}', '${name}');`, 'text-slate-400');

        // Polyinstantiation Logic
        // Check if exact same PK + clearance already exists
        var exactExists = db.find(r => r.id === newId && r.class === currentUserLevel);
        
        if (exactExists) {
            log(`[DB Engine] <span class="text-rose-500 font-bold">ERROR:</span> Duplicate Key constraint violation for ID='${newId}' at clearance '${currentUserLevel}'.`, 'text-rose-400');
        } else {
            // Insert!
            db.push({ id: newId, name: name, class: currentUserLevel });
            log(`[DB Engine] <span class="text-emerald-500 font-bold">SUCCESS:</span> Row inserted.`, 'text-emerald-400');
            
            // Explain polyinstantiation if Unclassified just inserted
            if (currentUserLevel === 'U') {
                log(`<span class="text-amber-400">Polyinstantiation Action:</span> The DB silently created a second row with ID '007' instead of throwing a Duplicate Key error, preventing the Unclassified user from inferring that a Secret '007' exists.`, 'text-amber-300');
            }
            
            elName.value = '';
            renderTable();
        }
    };

    // Init
    renderTable();
};
