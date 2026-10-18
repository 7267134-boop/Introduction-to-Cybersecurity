// sim_26_2_acl.js
// Interactive Simulation: ACLs & Access Check Evaluation

window.initAclSim = function() {
    var container = document.getElementById('sim_container_26_2');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden p-4 gap-4">
            
            <!-- Target File Info -->
            <div class="absolute top-4 left-4 bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-md flex items-center gap-3">
                <i class="fas fa-file-alt text-3xl text-amber-500"></i>
                <div>
                    <div class="font-bold text-white">C:\\Finance\\Q4_Report.pdf</div>
                    <div class="text-xs text-slate-400">Owner: Administrators</div>
                </div>
            </div>

            <!-- Left Panel: DACL Editor -->
            <div class="w-1/2 bg-slate-800 rounded-xl border border-slate-700 flex flex-col mt-16 p-4 shadow-lg z-10">
                <h3 class="text-lg font-bold text-white mb-2 border-b border-slate-700 pb-2"><i class="fas fa-list-ol text-emerald-400 mr-2"></i> DACL Editor (Access Control List)</h3>
                <p class="text-xs text-slate-400 mb-4">Add Access Control Entries (ACEs). Remember: SRM evaluates top to bottom!</p>
                
                <div class="flex-1 bg-slate-950 border border-slate-700 rounded-lg overflow-y-auto mb-4 p-2 space-y-2" id="sim2-acl-list">
                    <!-- ACE items will be appended here -->
                </div>
                
                <div class="bg-slate-700 p-3 rounded-lg flex flex-wrap gap-2 items-end">
                    <div class="flex-1 min-w-[120px]">
                        <label class="block text-[10px] text-slate-300 mb-1 uppercase tracking-wider">Type</label>
                        <select id="sim2-ace-type" class="w-full bg-slate-900 border border-slate-600 rounded p-1.5 text-white outline-none">
                            <option value="allow" class="text-emerald-400">Allow</option>
                            <option value="deny" class="text-rose-400">Deny</option>
                        </select>
                    </div>
                    <div class="flex-1 min-w-[120px]">
                        <label class="block text-[10px] text-slate-300 mb-1 uppercase tracking-wider">Principal</label>
                        <select id="sim2-ace-user" class="w-full bg-slate-900 border border-slate-600 rounded p-1.5 text-white outline-none">
                            <option value="Alice">Alice</option>
                            <option value="Bob">Bob</option>
                            <option value="Everyone">Everyone</option>
                        </select>
                    </div>
                    <div class="flex-1 min-w-[120px]">
                        <label class="block text-[10px] text-slate-300 mb-1 uppercase tracking-wider">Permission</label>
                        <select id="sim2-ace-perm" class="w-full bg-slate-900 border border-slate-600 rounded p-1.5 text-white outline-none">
                            <option value="Read">Read</option>
                            <option value="Write">Write</option>
                            <option value="Full">Full Control</option>
                        </select>
                    </div>
                    <button id="sim2-btn-add" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded font-bold transition-colors">
                        Add ACE
                    </button>
                </div>
            </div>

            <!-- Right Panel: Access Check Evaluator -->
            <div class="flex-1 bg-slate-950 rounded-xl border border-slate-800 mt-16 p-4 flex flex-col shadow-lg z-10">
                <h3 class="text-lg font-bold text-white mb-2 border-b border-slate-800 pb-2"><i class="fas fa-shield-alt text-indigo-400 mr-2"></i> Security Reference Monitor (SRM)</h3>
                <p class="text-xs text-slate-500 mb-6">Test the access check against the DACL on the left.</p>
                
                <div class="bg-slate-900 border border-slate-700 p-4 rounded-lg mb-6">
                    <h4 class="text-sm font-bold text-slate-300 mb-3">Simulate Access Request:</h4>
                    <div class="flex gap-4 items-end">
                        <div class="flex-1">
                            <label class="block text-xs text-slate-400 mb-1">User Requesting Access</label>
                            <select id="sim2-req-user" class="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white outline-none focus:border-indigo-500">
                                <option value="Alice">Alice (Standard User)</option>
                                <option value="Bob">Bob (Standard User)</option>
                            </select>
                        </div>
                        <div class="flex-1">
                            <label class="block text-xs text-slate-400 mb-1">Desired Access</label>
                            <select id="sim2-req-perm" class="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white outline-none focus:border-indigo-500">
                                <option value="Read">Read Data</option>
                                <option value="Write">Write Data</option>
                            </select>
                        </div>
                        <button id="sim2-btn-test" class="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded font-bold transition-colors shadow-md">
                            Run Access Check
                        </button>
                    </div>
                </div>

                <div class="flex-1 bg-black rounded-lg border border-slate-800 p-4 font-mono text-xs overflow-y-auto" id="sim2-eval-log">
                    <div class="text-slate-600 italic">SRM Log Output...</div>
                </div>
                
                <div id="sim2-result" class="mt-4 text-center font-bold text-2xl py-3 rounded-lg opacity-0 transition-opacity">
                    <!-- Result injected here -->
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    var aclList = [];
    var elList = document.getElementById('sim2-acl-list');
    var elLog = document.getElementById('sim2-eval-log');
    var elResult = document.getElementById('sim2-result');

    function renderAcl() {
        elList.innerHTML = '';
        if (aclList.length === 0) {
            elList.innerHTML = '<div class="text-slate-500 text-center mt-8 italic">DACL is empty.<br>Implicit Deny (No Access) applies.</div>';
            return;
        }

        aclList.forEach((ace, index) => {
            var d = document.createElement('div');
            var typeColor = ace.type === 'allow' ? 'text-emerald-400' : 'text-rose-400';
            var typeIcon = ace.type === 'allow' ? 'fa-check-circle' : 'fa-times-circle';
            var bgHover = ace.type === 'allow' ? 'hover:bg-emerald-900/20' : 'hover:bg-rose-900/20';
            
            d.className = `flex justify-between items-center bg-slate-900 border border-slate-800 p-2 rounded transition-colors ${bgHover}`;
            d.id = `ace-item-${index}`;
            d.innerHTML = `
                <div class="flex items-center gap-3">
                    <span class="text-slate-500 font-bold w-4 text-center">${index + 1}.</span>
                    <i class="fas ${typeIcon} ${typeColor} text-lg"></i>
                    <div class="flex flex-col">
                        <span class="font-bold text-white">${ace.user}</span>
                        <span class="text-[10px] text-slate-400">${ace.type.toUpperCase()} ${ace.perm}</span>
                    </div>
                </div>
                <button class="text-slate-500 hover:text-rose-400 transition-colors px-2" onclick="window.sim2RemoveAce(${index})"><i class="fas fa-trash"></i></button>
            `;
            elList.appendChild(d);
        });
    }

    window.sim2RemoveAce = function(index) {
        aclList.splice(index, 1);
        renderAcl();
    };

    document.getElementById('sim2-btn-add').addEventListener('click', function() {
        var type = document.getElementById('sim2-ace-type').value;
        var user = document.getElementById('sim2-ace-user').value;
        var perm = document.getElementById('sim2-ace-perm').value;
        
        aclList.push({ type, user, perm });
        
        // In real Windows UI, Deny are visually pushed to top, but let's allow the user to see them appended in order to understand evaluation
        // actually let's sort them so Deny is on top to teach the lesson! Wait, the lesson said "If you do it in code you must sort it, UI does it automatically".
        // Let's do it like the API where the user sets the order, so they can make the mistake!
        
        renderAcl();
    });

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `mb-2 ${colorClass || 'text-slate-300'}`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    document.getElementById('sim2-btn-test').addEventListener('click', function() {
        var reqUser = document.getElementById('sim2-req-user').value;
        var reqPerm = document.getElementById('sim2-req-perm').value;
        
        elLog.innerHTML = '';
        elResult.style.opacity = '0';
        
        log(`[INFO] Access Check requested for user: <span class="text-white font-bold">${reqUser}</span>`, 'text-indigo-300');
        log(`[INFO] Desired access: <span class="text-white font-bold">${reqPerm}</span>`, 'text-indigo-300');
        log(`--------------------------------------------------`, 'text-slate-600');
        
        if (aclList.length === 0) {
            setTimeout(() => {
                log(`[DENY] DACL is empty. Implicit deny rule applies.`, 'text-rose-400 font-bold');
                showResult(false);
            }, 500);
            return;
        }

        var i = 0;
        var granted = false;
        var denied = false;

        function evalNext() {
            if (i >= aclList.length || granted || denied) {
                if (denied) {
                    showResult(false);
                } else if (granted) {
                    showResult(true);
                } else {
                    log(`[DENY] End of DACL reached without explicit Allow. Implicit deny applies.`, 'text-rose-400 font-bold');
                    showResult(false);
                }
                
                // Clear highlights
                aclList.forEach((_, idx) => {
                    var el = document.getElementById(`ace-item-${idx}`);
                    if(el) el.classList.remove('ring-2', 'ring-yellow-400');
                });
                return;
            }

            var ace = aclList[i];
            var el = document.getElementById(`ace-item-${i}`);
            
            // Highlight current
            aclList.forEach((_, idx) => {
                var elem = document.getElementById(`ace-item-${idx}`);
                if(elem) elem.classList.remove('ring-2', 'ring-yellow-400');
            });
            if (el) el.classList.add('ring-2', 'ring-yellow-400');

            setTimeout(() => {
                log(`Evaluating ACE #${i+1}: [${ace.type.toUpperCase()}] ${ace.user} -> ${ace.perm}`);
                
                var isMatch = (ace.user === reqUser || ace.user === 'Everyone');
                var isPermMatch = (ace.perm === 'Full' || ace.perm === reqPerm || (reqPerm === 'Read' && ace.perm === 'Write') /* Simplified */);
                if (ace.perm === 'Write' && reqPerm === 'Read') isPermMatch = false; // Write doesn't imply Read usually, but Full does.
                if (ace.perm === 'Full') isPermMatch = true;
                if (ace.perm === reqPerm) isPermMatch = true;

                if (isMatch && isPermMatch) {
                    if (ace.type === 'deny') {
                        log(`&nbsp;&nbsp;&nbsp;&nbsp;-> <span class="bg-rose-900 text-white px-1">DENY ACE MATCHED! Halting evaluation.</span>`, 'text-rose-400 font-bold');
                        denied = true;
                    } else {
                        log(`&nbsp;&nbsp;&nbsp;&nbsp;-> <span class="bg-emerald-900 text-white px-1">ALLOW ACE MATCHED! Access granted.</span>`, 'text-emerald-400 font-bold');
                        granted = true;
                    }
                } else {
                    log(`&nbsp;&nbsp;&nbsp;&nbsp;-> No match. Skipping to next ACE.`, 'text-slate-500');
                }
                
                i++;
                evalNext();
            }, 800);
        }

        evalNext();
    });

    function showResult(success) {
        elResult.style.opacity = '1';
        if (success) {
            elResult.className = 'mt-4 text-center font-bold text-2xl py-3 rounded-lg opacity-100 bg-emerald-900/40 text-emerald-400 border border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]';
            elResult.innerHTML = '<i class="fas fa-check-circle mr-2"></i> ACCESS GRANTED';
        } else {
            elResult.className = 'mt-4 text-center font-bold text-2xl py-3 rounded-lg opacity-100 bg-rose-900/40 text-rose-400 border border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)]';
            elResult.innerHTML = '<i class="fas fa-times-circle mr-2"></i> ACCESS DENIED (Error 5)';
        }
    }

    // Init default state
    aclList = [
        { type: 'allow', user: 'Everyone', perm: 'Read' },
        { type: 'deny', user: 'Bob', perm: 'Read' }
    ];
    renderAcl();
};
