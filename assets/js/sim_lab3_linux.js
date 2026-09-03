// sim_lab3_linux.js
// Interactive Simulation: Linux Privilege Escalation VM

window.initLinuxVmSim = function() {
    var container = document.getElementById('sim_container_lab3');
    if (!container) return;
    container.innerHTML = '';

    // Virtual File System (Linux Tree)
    var vfs = {
        '/': { type: 'dir', perms: 'drwxr-xr-x', owner: 'root', group: 'root', contents: ['etc', 'tmp', 'usr', 'home'] },
        '/etc': { type: 'dir', perms: 'drwxr-xr-x', owner: 'root', group: 'root', contents: ['passwd', 'shadow', 'issue'] },
        '/etc/passwd': { type: 'file', perms: '-rw-r--r--', owner: 'root', group: 'root', data: 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:,,,:/home/student:/bin/bash' },
        '/etc/shadow': { type: 'file', perms: '-rw-------', owner: 'root', group: 'shadow', data: 'root:$6$xyz$abc123DEF456:19000:0:99999:7:::\nstudent:$6$123$456:19000:0:99999:7:::' },
        '/etc/issue': { type: 'file', perms: '-rw-r--r--', owner: 'root', group: 'root', data: 'Ubuntu 20.04 LTS \\n \\l' },
        '/tmp': { type: 'dir', perms: 'drwxrwxrwt', owner: 'root', group: 'root', contents: [] },
        '/usr': { type: 'dir', perms: 'drwxr-xr-x', owner: 'root', group: 'root', contents: ['bin'] },
        '/usr/bin': { type: 'dir', perms: 'drwxr-xr-x', owner: 'root', group: 'root', contents: ['sys_diag', 'ls', 'cat', 'find'] },
        '/usr/bin/ls': { type: 'file', perms: '-rwxr-xr-x', owner: 'root', group: 'root', data: '<binary>' },
        '/usr/bin/cat': { type: 'file', perms: '-rwxr-xr-x', owner: 'root', group: 'root', data: '<binary>' },
        '/usr/bin/find': { type: 'file', perms: '-rwxr-xr-x', owner: 'root', group: 'root', data: '<binary>' },
        '/usr/bin/sys_diag': { type: 'file', perms: '-rwsr-xr-x', owner: 'root', group: 'root', data: '<binary>' }, // THE SUID VULNERABILITY!
        '/home': { type: 'dir', perms: 'drwxr-xr-x', owner: 'root', group: 'root', contents: ['student'] },
        '/home/student': { type: 'dir', perms: 'drwxr-xr-x', owner: 'student', group: 'student', contents: ['readme.txt'] },
        '/home/student/readme.txt': { type: 'file', perms: '-rw-r--r--', owner: 'student', group: 'student', data: 'Welcome to the lab.\nYour goal is to read /etc/shadow.\nGood luck.' }
    };

    var currentUser = 'student';
    var cwd = '/home/student';
    
    // HTML Structure
    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-mono text-sm relative overflow-hidden">
            
            <!-- Left Side: Terminal -->
            <div class="flex-1 border-r border-slate-700 bg-black flex flex-col relative z-10 w-1/2">
                <div class="bg-slate-800 text-slate-300 p-2 text-xs border-b border-slate-700 font-sans flex justify-between items-center shadow-md">
                    <div class="flex gap-2 items-center">
                        <i class="fab fa-linux text-emerald-500"></i>
                        <span>Linux Subsystem (Pen-Test VM)</span>
                    </div>
                    <div class="flex gap-2">
                        <span id="sim3-euid-badge" class="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-600 transition-colors">EUID: 1000 (student)</span>
                    </div>
                </div>
                
                <div id="sim3-term-output" class="flex-1 p-4 overflow-y-auto leading-relaxed break-all scroll-smooth">
                    <div class="text-slate-400 mb-4">
                        <span class="text-emerald-500 font-bold">Connected to Server 01.</span><br>
                        Type <span class="text-yellow-400">help</span> for a list of available commands.<br>
                    </div>
                </div>
                
                <div class="bg-slate-950 p-2 border-t border-slate-800 flex items-center">
                    <span id="sim3-term-prompt" class="text-emerald-500 mr-2 font-bold">student@server:~$</span>
                    <input type="text" id="sim3-term-input" class="flex-1 bg-transparent border-none outline-none text-slate-300 font-mono text-sm" autocomplete="off" spellcheck="false" placeholder="Enter command...">
                </div>
            </div>
            
            <!-- Right Side: Architecture Map -->
            <div class="w-1/2 bg-slate-800 flex flex-col relative">
                <div class="bg-slate-900 text-slate-300 p-2 text-xs border-b border-slate-700 font-sans flex items-center shadow-md">
                    <i class="fas fa-sitemap text-blue-400 mr-2"></i>
                    <span>Kernel Execution Visualizer</span>
                </div>
                
                <div class="flex-1 p-8 flex flex-col items-center justify-center gap-8 relative">
                    
                    <!-- User Context -->
                    <div id="sim3-viz-user" class="bg-slate-700 border-2 border-slate-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all duration-500">
                        <div class="flex items-center gap-4">
                            <div id="sim3-viz-user-icon" class="text-4xl text-slate-400"><i class="fas fa-user"></i></div>
                            <div>
                                <div class="text-slate-200 font-bold text-sm">Current Process Context</div>
                                <div id="sim3-viz-user-text" class="text-emerald-400 text-xs font-mono mt-1">RUID: student | EUID: student</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="h-12 w-1 bg-slate-600 relative">
                        <div id="sim3-viz-flow" class="absolute inset-0 bg-blue-400 w-full animate-pulse opacity-0"></div>
                    </div>
                    
                    <!-- File System Request -->
                    <div id="sim3-viz-target" class="bg-slate-700 border-2 border-slate-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all duration-500 opacity-50">
                        <div class="flex items-center gap-4">
                            <div class="text-4xl text-amber-500"><i class="fas fa-file-alt"></i></div>
                            <div>
                                <div id="sim3-viz-target-name" class="text-slate-200 font-bold text-sm">Target /etc/shadow</div>
                                <div class="text-rose-400 text-xs font-mono mt-1">Owner: root | Perms: -rw-------</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Result -->
                    <div id="sim3-viz-result" class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 text-6xl opacity-0 transition-opacity duration-300">
                        <!-- Icon injected here -->
                    </div>
                    
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    // Elements
    var elOutput = document.getElementById('sim3-term-output');
    var elInput = document.getElementById('sim3-term-input');
    var elPrompt = document.getElementById('sim3-term-prompt');
    var elBadge = document.getElementById('sim3-euid-badge');
    
    var vizUser = document.getElementById('sim3-viz-user');
    var vizUserIcon = document.getElementById('sim3-viz-user-icon');
    var vizUserText = document.getElementById('sim3-viz-user-text');
    var vizTarget = document.getElementById('sim3-viz-target');
    var vizResult = document.getElementById('sim3-viz-result');
    var vizFlow = document.getElementById('sim3-viz-flow');

    function updatePrompt() {
        if (currentUser === 'root') {
            elPrompt.textContent = 'root@server:' + (cwd === '/root' ? '~' : cwd) + '#';
            elPrompt.className = 'text-rose-500 mr-2 font-bold';
            elBadge.textContent = 'EUID: 0 (root)';
            elBadge.className = 'text-[10px] bg-rose-900 text-white px-2 py-0.5 rounded border border-rose-700 font-bold animate-pulse';
            
            vizUser.className = 'bg-rose-900/30 border-2 border-rose-500 p-4 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.4)] w-full max-w-sm flex items-center justify-between transition-all duration-500 scale-105';
            vizUserIcon.className = 'text-4xl text-rose-500';
            vizUserIcon.innerHTML = '<i class="fas fa-user-shield"></i>';
            vizUserText.innerHTML = 'RUID: student | <span class="text-white font-bold bg-rose-600 px-1 rounded">EUID: root (SUID)</span>';
        } else {
            var displayCwd = cwd;
            if (cwd === '/home/student') displayCwd = '~';
            else if (cwd.startsWith('/home/student/')) displayCwd = '~' + cwd.substring(13);
            
            elPrompt.textContent = 'student@server:' + displayCwd + '$';
            elPrompt.className = 'text-emerald-500 mr-2 font-bold';
            elBadge.textContent = 'EUID: 1000 (student)';
            elBadge.className = 'text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-600';
            
            vizUser.className = 'bg-slate-700 border-2 border-slate-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all duration-500';
            vizUserIcon.className = 'text-4xl text-slate-400';
            vizUserIcon.innerHTML = '<i class="fas fa-user"></i>';
            vizUserText.innerHTML = 'RUID: student | EUID: student';
        }
    }

    function printTerm(text, isHtml) {
        var d = document.createElement('div');
        d.className = 'mb-1';
        if (isHtml) d.innerHTML = text;
        else d.textContent = text;
        elOutput.appendChild(d);
        elOutput.scrollTop = elOutput.scrollHeight;
    }

    function printCmd(cmd) {
        var d = document.createElement('div');
        d.className = (currentUser === 'root' ? 'text-rose-400' : 'text-emerald-400') + ' font-bold mt-2 mb-1';
        d.textContent = elPrompt.textContent + ' ' + cmd;
        elOutput.appendChild(d);
    }

    function resolvePath(path) {
        if (path === '/') return '/';
        if (path.startsWith('/')) return path;
        if (cwd === '/') return '/' + path;
        return cwd + '/' + path;
    }

    function getParent(path) {
        if (path === '/') return null;
        var parts = path.split('/');
        parts.pop();
        var parent = parts.join('/');
        return parent === '' ? '/' : parent;
    }

    function animateAccess(targetPath, isSuccess) {
        vizTarget.classList.remove('opacity-50');
        vizTarget.classList.add('scale-105');
        document.getElementById('sim3-viz-target-name').textContent = 'Target ' + targetPath;
        vizFlow.classList.remove('opacity-0');
        
        setTimeout(() => {
            vizFlow.classList.add('opacity-0');
            vizResult.innerHTML = isSuccess ? '<i class="fas fa-check-circle text-emerald-500 drop-shadow-lg"></i>' : '<i class="fas fa-times-circle text-rose-500 drop-shadow-lg"></i>';
            vizResult.classList.remove('opacity-0');
            vizResult.classList.add('scale-150');
            
            if (isSuccess) {
                vizTarget.className = 'bg-emerald-900/30 border-2 border-emerald-500 p-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] w-full max-w-sm flex items-center justify-between transition-all duration-500';
            } else {
                vizTarget.className = 'bg-rose-900/30 border-2 border-rose-500 p-4 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.3)] w-full max-w-sm flex items-center justify-between transition-all duration-500';
            }
            
            setTimeout(() => {
                vizResult.classList.remove('scale-150');
                vizResult.classList.add('opacity-0');
                vizTarget.className = 'bg-slate-700 border-2 border-slate-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all duration-500 opacity-50';
            }, 2000);
        }, 600);
    }

    // Command Parser
    elInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            var cmd = this.value.trim();
            this.value = '';
            if (!cmd) return;
            
            printCmd(cmd);
            var args = cmd.split(/\s+/);
            var command = args[0];
            
            switch (command) {
                case 'help':
                    printTerm(`Commands: ls, cd, cat, find, clear, id, whoami, exit`);
                    break;
                case 'clear':
                    elOutput.innerHTML = '';
                    break;
                case 'id':
                    if (currentUser === 'root') printTerm('uid=1000(student) gid=1000(student) euid=0(root) groups=1000(student)');
                    else printTerm('uid=1000(student) gid=1000(student) groups=1000(student)');
                    break;
                case 'whoami':
                    printTerm(currentUser === 'root' ? 'root' : 'student');
                    break;
                case 'exit':
                    if (currentUser === 'root') {
                        currentUser = 'student';
                        updatePrompt();
                        printTerm('exit');
                    } else {
                        printTerm('logout');
                    }
                    break;
                case 'cd':
                    var target = args[1] || '/home/student';
                    if (target === '..') target = getParent(cwd);
                    else if (target === '.') target = cwd;
                    else target = resolvePath(target);
                    
                    if (vfs[target] && vfs[target].type === 'dir') cwd = target;
                    else printTerm(`cd: ${args[1]}: No such file or directory`);
                    updatePrompt();
                    break;
                case 'ls':
                    var target = args[1] ? resolvePath(args[1]) : cwd;
                    if (vfs[target]) {
                        if (vfs[target].type === 'dir') {
                            var out = args.includes('-l') ? '' : [];
                            vfs[target].contents.forEach(child => {
                                var childPath = target === '/' ? '/' + child : target + '/' + child;
                                var f = vfs[childPath];
                                if (!f) return;
                                
                                var color = 'text-slate-300';
                                if (f.type === 'dir') color = 'text-blue-400 font-bold';
                                else if (f.perms.includes('s')) color = 'bg-rose-900 text-white font-bold px-1';
                                else if (f.perms.includes('x')) color = 'text-emerald-400 font-bold';
                                
                                if (args.includes('-l')) {
                                    out += `${f.perms} 1 ${f.owner} ${f.group} 4096 Jan 1 12:00 <span class="${color}">${child}</span><br>`;
                                } else {
                                    out.push(`<span class="${color}">${child}</span>`);
                                }
                            });
                            printTerm(args.includes('-l') ? out : out.join('  '), true);
                        } else {
                            printTerm(args[1]);
                        }
                    } else {
                        printTerm(`ls: cannot access '${args[1]}': No such file or directory`);
                    }
                    break;
                case 'cat':
                    if (!args[1]) { printTerm('cat: missing operand'); break; }
                    var target = resolvePath(args[1]);
                    var file = vfs[target];
                    
                    if (!file) {
                        printTerm(`cat: ${args[1]}: No such file or directory`);
                        break;
                    }
                    if (file.type === 'dir') {
                        printTerm(`cat: ${args[1]}: Is a directory`);
                        break;
                    }
                    
                    // Check permissions
                    var canRead = false;
                    if (currentUser === 'root') canRead = true; // EUID 0 can read anything
                    else if (file.owner === 'student' && file.perms.charAt(1) === 'r') canRead = true;
                    else if (file.perms.charAt(7) === 'r') canRead = true; // World readable
                    
                    if (canRead) {
                        animateAccess(target, true);
                        setTimeout(() => printTerm(file.data), 700);
                        
                        if (target === '/etc/shadow') {
                            setTimeout(() => {
                                printTerm('<br><div class="bg-emerald-900/50 border border-emerald-500 p-2 rounded text-emerald-300 font-bold text-center animate-pulse">🎉 MISSION ACCOMPLISHED: /etc/shadow COMPROMISED 🎉</div>', true);
                            }, 1000);
                        }
                    } else {
                        animateAccess(target, false);
                        setTimeout(() => printTerm(`cat: ${args[1]}: Permission denied`), 700);
                    }
                    break;
                case 'find':
                    if (args.join(' ').includes('-perm -4000')) {
                        printTerm('Searching for SUID binaries...');
                        setTimeout(() => {
                            printTerm('<span class="bg-rose-900 text-white font-bold px-1">/usr/bin/sys_diag</span>', true);
                        }, 500);
                    } else {
                        printTerm('find: Please use specific flags for this lab (e.g. find / -perm -4000 2>/dev/null)');
                    }
                    break;
                case '/usr/bin/sys_diag':
                case 'sys_diag':
                    if (args[1] === 'bash' || args[1] === 'sh') {
                        printTerm('Executing interactive shell diagnostics...');
                        setTimeout(() => {
                            currentUser = 'root';
                            updatePrompt();
                            printTerm('<span class="text-rose-500 font-bold"># SUID Shell spawned successfully.</span>', true);
                        }, 500);
                    } else {
                        printTerm('System Diagnostics Utility v1.0');
                        printTerm('Usage: sys_diag <command>');
                        printTerm('Warning: Running as SUID root for diagnostic purposes.');
                    }
                    break;
                default:
                    printTerm(command + ': command not found');
            }
        }
    });
    
    document.querySelector('.flex-1.border-r').addEventListener('click', function() {
        elInput.focus();
    });
    
    updatePrompt();
};
