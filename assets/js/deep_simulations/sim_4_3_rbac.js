(function() {
    const container = document.getElementById('deep-sim-rbac-container');
    if (!container) return;

    let state = {
        users: [
            { id: 'u1', name: 'Alice', roleId: 'r_admin' },
            { id: 'u2', name: 'Bob', roleId: 'r_editor' },
            { id: 'u3', name: 'Charlie', roleId: 'r_viewer' }
        ],
        roles: [
            { id: 'r_admin', name: 'Admin', perms: ['read', 'write', 'delete'] },
            { id: 'r_editor', name: 'Editor', perms: ['read', 'write'] },
            { id: 'r_viewer', name: 'Viewer', perms: ['read'] }
        ],
        permissions: [
            { id: 'read', name: 'קריאת נתונים (Read)', icon: 'fa-book-open', color: 'text-blue-400' },
            { id: 'write', name: 'עריכת נתונים (Write)', icon: 'fa-edit', color: 'text-amber-400' },
            { id: 'delete', name: 'מחיקת נתונים (Delete)', icon: 'fa-trash-alt', color: 'text-rose-400' }
        ],
        activeUserIndex: 0
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .sel-btn { padding: 8px 12px; border-radius: 8px; border: 1px solid #475569; background: #1e293b; cursor: pointer; transition: all 0.2s; text-align: center; }
                    .sel-btn:hover { background: #334155; transform: translateY(-2px); }
                    .sel-btn.active { border-color: #3b82f6; background: rgba(59, 130, 246, 0.2); box-shadow: 0 0 10px rgba(59, 130, 246, 0.3); }
                    
                    .role-card { background: #1e293b; border: 1px solid #475569; border-radius: 8px; padding: 10px; margin-bottom: 10px; transition: all 0.3s; position: relative; overflow: hidden; }
                    .role-card.highlight { border-color: #10b981; box-shadow: 0 0 15px rgba(16, 185, 129, 0.3); }
                    .role-card.highlight::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: #10b981; }
                    
                    .perm-item { display: flex; items-center; gap: 8px; padding: 6px; border-radius: 4px; background: rgba(0,0,0,0.2); margin-bottom: 4px; border: 1px solid transparent; transition: all 0.3s; }
                    .perm-item.granted { border-color: #10b981; background: rgba(16, 185, 129, 0.1); }
                    .perm-item.denied { border-color: #e11d48; background: rgba(225, 29, 72, 0.1); opacity: 0.5; }
                    
                    /* SVG Lines for connections */
                    #rbac-svg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
                    .connection { stroke: #475569; stroke-width: 2; fill: none; transition: stroke 0.3s, stroke-width 0.3s; stroke-dasharray: 5,5; }
                    .connection.active-line { stroke: #10b981; stroke-width: 3; stroke-dasharray: none; filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.8)); }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0 relative z-10">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-sitemap text-emerald-500"></i> מודל RBAC (Role-Based Access Control)
                    </h3>
                </div>

                <div class="flex-1 relative">
                    <!-- Dynamic SVG lines container -->
                    <svg id="rbac-svg"></svg>
                    
                    <div class="flex flex-col md:flex-row justify-between relative z-10 h-full">
                        
                        <!-- Column 1: Users -->
                        <div class="w-full md:w-1/3 flex flex-col gap-4 p-4 border-l border-dashed border-slate-700/50">
                            <h4 class="font-bold text-slate-300 text-center mb-2"><i class="fas fa-users text-blue-400 mr-2"></i> משתמשים (Users)</h4>
                            <div id="rbac-users" class="flex flex-col gap-3">
                                <!-- Injected -->
                            </div>
                            
                            <div class="mt-auto bg-slate-800 p-3 rounded text-xs text-slate-400 border border-slate-700">
                                במודל RBAC, אי אפשר לתת הרשאה ישירות למשתמש. המשתמש חייב להיות משויך לתפקיד!
                            </div>
                        </div>

                        <!-- Column 2: Roles -->
                        <div class="w-full md:w-1/3 flex flex-col gap-4 p-4 border-l border-dashed border-slate-700/50">
                            <h4 class="font-bold text-slate-300 text-center mb-2"><i class="fas fa-id-badge text-emerald-400 mr-2"></i> תפקידים (Roles)</h4>
                            <div id="rbac-roles" class="flex flex-col gap-2">
                                <!-- Injected -->
                            </div>
                        </div>

                        <!-- Column 3: Permissions -->
                        <div class="w-full md:w-1/3 flex flex-col gap-4 p-4">
                            <h4 class="font-bold text-slate-300 text-center mb-2"><i class="fas fa-key text-rose-400 mr-2"></i> הרשאות (Permissions)</h4>
                            <div id="rbac-perms" class="flex flex-col gap-3">
                                <!-- Injected -->
                            </div>
                            
                            <div id="rbac-test-box" class="mt-auto bg-black p-4 rounded border border-slate-700">
                                <h5 class="text-xs font-bold text-slate-400 mb-2 border-b border-slate-700 pb-1">בדיקת גישה עבור <span id="rbac-test-name" class="text-white"></span></h5>
                                <div class="flex gap-2">
                                    <button class="test-btn flex-1 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-xs transition-colors" data-perm="read">נסה לקרוא</button>
                                    <button class="test-btn flex-1 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-xs transition-colors" data-perm="write">נסה לכתוב</button>
                                    <button class="test-btn flex-1 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-xs transition-colors" data-perm="delete">נסה למחוק</button>
                                </div>
                                <div id="rbac-test-feedback" class="mt-2 text-center text-sm font-bold h-6"></div>
                            </div>
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.users = document.getElementById('rbac-users');
        dom.roles = document.getElementById('rbac-roles');
        dom.perms = document.getElementById('rbac-perms');
        dom.svg = document.getElementById('rbac-svg');
        
        dom.testName = document.getElementById('rbac-test-name');
        dom.testBtns = document.querySelectorAll('.test-btn');
        dom.testFeedback = document.getElementById('rbac-test-feedback');
    }

    function bindEvents() {
        // User selection
        dom.users.addEventListener('click', (e) => {
            const btn = e.target.closest('.sel-btn');
            if (btn) {
                state.activeUserIndex = parseInt(btn.dataset.idx);
                dom.testFeedback.innerHTML = '';
                updateUI();
            }
        });
        
        // Role change for user
        dom.users.addEventListener('change', (e) => {
            if (e.target.classList.contains('role-select')) {
                const userIdx = parseInt(e.target.dataset.idx);
                state.users[userIdx].roleId = e.target.value;
                dom.testFeedback.innerHTML = '';
                updateUI();
            }
        });

        // Test buttons
        dom.testBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const permId = e.target.dataset.perm;
                const user = state.users[state.activeUserIndex];
                const role = state.roles.find(r => r.id === user.roleId);
                
                if (role && role.perms.includes(permId)) {
                    dom.testFeedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle"></i> גישה מאושרת! (בזכות תפקיד ${role.name})</span>`;
                } else {
                    dom.testFeedback.innerHTML = `<span class="text-rose-500"><i class="fas fa-times-circle"></i> גישה נדחתה! (לתפקיד ${role ? role.name : 'None'} אין הרשאה)</span>`;
                }
            });
        });

        // Redraw lines on resize
        window.addEventListener('resize', drawLines);
    }

    function updateUI() {
        const activeUser = state.users[state.activeUserIndex];
        const activeRole = state.roles.find(r => r.id === activeUser.roleId);
        
        // Render Users
        dom.users.innerHTML = '';
        state.users.forEach((user, idx) => {
            const isActive = idx === state.activeUserIndex;
            
            let roleOptions = state.roles.map(r => 
                `<option value="${r.id}" ${user.roleId === r.id ? 'selected' : ''}>${r.name}</option>`
            ).join('');
            roleOptions += `<option value="none" ${user.roleId === 'none' ? 'selected' : ''}>ללא תפקיד</option>`;

            dom.users.innerHTML += `
                <div class="sel-btn flex flex-col ${isActive ? 'active' : ''}" data-idx="${idx}" id="u-node-${idx}">
                    <div class="font-bold flex justify-between items-center w-full">
                        <span><i class="fas fa-user text-blue-400 mr-2"></i>${user.name}</span>
                        ${isActive ? '<i class="fas fa-caret-left text-blue-500"></i>' : ''}
                    </div>
                    <div class="mt-2 text-xs text-right" onclick="event.stopPropagation()">
                        <span class="text-slate-400">שיוך לתפקיד:</span>
                        <select class="role-select bg-black border border-slate-600 rounded p-1 text-white w-full mt-1" data-idx="${idx}">
                            ${roleOptions}
                        </select>
                    </div>
                </div>
            `;
        });

        // Render Roles
        dom.roles.innerHTML = '';
        state.roles.forEach(role => {
            const isHighlight = activeRole && activeRole.id === role.id;
            
            dom.roles.innerHTML += `
                <div class="role-card ${isHighlight ? 'highlight' : ''}" id="r-node-${role.id}">
                    <div class="font-bold text-white mb-2"><i class="fas fa-id-badge text-emerald-400 mr-2"></i>${role.name}</div>
                    <div class="text-[10px] text-slate-400">מכיל הרשאות:</div>
                    <div class="flex flex-wrap gap-1 mt-1">
                        ${role.perms.map(p => {
                            const pData = state.permissions.find(x => x.id === p);
                            return `<span class="bg-black border border-slate-600 px-1 rounded text-[9px] ${pData.color}">${pData.name.split(' ')[0]}</span>`;
                        }).join('')}
                    </div>
                </div>
            `;
        });

        // Render Permissions
        dom.perms.innerHTML = '';
        state.permissions.forEach(perm => {
            let statusClass = "denied";
            let iconHtml = '<i class="fas fa-times text-rose-500 ml-2"></i>';
            
            if (activeRole && activeRole.perms.includes(perm.id)) {
                statusClass = "granted";
                iconHtml = '<i class="fas fa-check text-emerald-500 ml-2"></i>';
            }
            
            dom.perms.innerHTML += `
                <div class="perm-item ${statusClass}" id="p-node-${perm.id}">
                    ${iconHtml}
                    <i class="fas ${perm.icon} ${perm.color} text-lg"></i>
                    <span class="text-sm font-bold text-slate-200">${perm.name}</span>
                </div>
            `;
        });
        
        dom.testName.innerText = activeUser.name;
        
        // Use timeout to let DOM render before drawing lines
        setTimeout(drawLines, 50);
    }

    function drawLines() {
        dom.svg.innerHTML = '';
        const containerRect = container.getBoundingClientRect();
        
        const activeUser = state.users[state.activeUserIndex];
        
        // Draw User -> Role line
        if (activeUser.roleId !== 'none') {
            const userEl = document.getElementById(`u-node-${state.activeUserIndex}`);
            const roleEl = document.getElementById(`r-node-${activeUser.roleId}`);
            
            if (userEl && roleEl) {
                drawLineBetween(userEl, roleEl, containerRect, true);
            }
        }
        
        // Draw Role -> Permissions lines
        const activeRole = state.roles.find(r => r.id === activeUser.roleId);
        if (activeRole) {
            const roleEl = document.getElementById(`r-node-${activeRole.id}`);
            
            activeRole.perms.forEach(permId => {
                const permEl = document.getElementById(`p-node-${permId}`);
                if (roleEl && permEl) {
                    drawLineBetween(roleEl, permEl, containerRect, true);
                }
            });
        }
        
        // Draw dashed lines for inactive roles for context
        state.roles.forEach(role => {
            if (!activeRole || role.id !== activeRole.id) {
                const roleEl = document.getElementById(`r-node-${role.id}`);
                role.perms.forEach(permId => {
                    const permEl = document.getElementById(`p-node-${permId}`);
                    if (roleEl && permEl) {
                        drawLineBetween(roleEl, permEl, containerRect, false);
                    }
                });
            }
        });
    }
    
    function drawLineBetween(el1, el2, containerRect, isActive) {
        const r1 = el1.getBoundingClientRect();
        const r2 = el2.getBoundingClientRect();
        
        // Connect from left of right element to right of left element (RTL layout)
        const x1 = r1.left - containerRect.left - 5;
        const y1 = r1.top - containerRect.top + (r1.height / 2);
        
        const x2 = r2.right - containerRect.left + 5;
        const y2 = r2.top - containerRect.top + (r2.height / 2);
        
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const className = isActive ? "connection active-line" : "connection opacity-30";
        
        // Bezier curve
        const d = \`M \${x1} \${y1} C \${x1 - 40} \${y1}, \${x2 + 40} \${y2}, \${x2} \${y2}\`;
        
        path.setAttribute("d", d);
        path.setAttribute("class", className);
        dom.svg.appendChild(path);
    }

    init();
})();
