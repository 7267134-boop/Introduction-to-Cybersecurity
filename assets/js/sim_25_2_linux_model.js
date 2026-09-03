// sim_25_2_linux_model.js
// Interactive Simulation: The Linux Root Model
// A detailed simulation showcasing the "Zero-Sum Game" of Root vs Standard User

window.initRootSim = function() {
    var container = document.getElementById('sim_container_25_2');
    if (!container) return;
    container.innerHTML = ''; // Clear existing
    
    // UI Layout
    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-mono text-sm relative">
            <!-- Sidebar -->
            <div class="w-64 bg-slate-800 border-l border-slate-700 flex flex-col z-10">
                <div class="p-4 border-b border-slate-700 bg-slate-900">
                    <h3 class="text-white font-bold mb-1 flex items-center"><i class="fas fa-server mr-2 text-blue-400"></i> Server Status</h3>
                    <div class="text-xs text-slate-400 flex justify-between"><span>Host:</span> <span class="text-emerald-400">ubuntu-srv-01</span></div>
                </div>
                
                <div class="p-4 flex-1">
                    <div class="mb-4">
                        <h4 class="text-xs font-bold text-slate-500 uppercase mb-2">Current User</h4>
                        <div id="sim252-user-badge" class="bg-slate-700 rounded p-2 flex items-center gap-3 border border-slate-600 transition-colors">
                            <div id="sim252-user-icon" class="w-8 h-8 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                <i class="fas fa-user"></i>
                            </div>
                            <div>
                                <div id="sim252-user-name" class="font-bold text-white">student</div>
                                <div class="text-[10px] text-slate-400">UID: 1000 | GID: 1000</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <h4 class="text-xs font-bold text-slate-500 uppercase mb-2">File System</h4>
                        <ul class="space-y-1 text-xs">
                            <li class="flex items-center gap-2 text-slate-400"><i class="fas fa-folder text-blue-400"></i> /etc</li>
                            <li class="flex items-center gap-2 pl-4 text-slate-300"><i class="fas fa-file-alt text-slate-500"></i> passwd <span class="text-[9px] bg-slate-700 px-1 rounded ml-auto">rw-r--r--</span></li>
                            <li class="flex items-center gap-2 pl-4 text-rose-400 font-bold"><i class="fas fa-file-shield text-rose-500"></i> shadow <span class="text-[9px] bg-rose-900/50 px-1 rounded ml-auto text-rose-300">rw-------</span></li>
                            <li class="flex items-center gap-2 pl-4 text-slate-300"><i class="fas fa-file-code text-slate-500"></i> sudoers <span class="text-[9px] bg-slate-700 px-1 rounded ml-auto">r--r-----</span></li>
                            <li class="flex items-center gap-2 mt-2 text-slate-400"><i class="fas fa-folder text-blue-400"></i> /home</li>
                            <li class="flex items-center gap-2 pl-4 text-emerald-400"><i class="fas fa-folder-open text-blue-300"></i> student <span class="text-[9px] bg-emerald-900/50 px-1 rounded ml-auto text-emerald-300">rwxr-xr-x</span></li>
                        </ul>
                    </div>
                </div>
                
                <div class="p-4 border-t border-slate-700">
                    <button id="sim252-btn-su" class="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded text-xs transition-colors flex items-center justify-center gap-2">
                        <i class="fas fa-bolt text-yellow-400"></i> Switch to Root (su -)
                    </button>
                    <button id="sim252-btn-exit" class="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded text-xs transition-colors flex items-center justify-center gap-2 hidden mt-2">
                        <i class="fas fa-sign-out-alt text-slate-400"></i> Exit to user
                    </button>
                </div>
            </div>
            
            <!-- Terminal -->
            <div class="flex-1 flex flex-col relative bg-[#0c0c0c]">
                <div class="bg-slate-800 p-2 text-center text-xs border-b border-slate-700 font-sans font-bold flex justify-between items-center px-4">
                    <div class="flex gap-1.5">
                        <div class="w-3 h-3 rounded-full bg-rose-500"></div>
                        <div class="w-3 h-3 rounded-full bg-amber-500"></div>
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                    </div>
                    <span class="text-slate-400">Terminal - ubuntu-srv-01</span>
                    <div class="w-10"></div>
                </div>
                
                <div id="sim252-terminal-output" class="flex-1 p-4 overflow-y-auto font-mono text-[13px] leading-relaxed break-all">
                    <div class="text-emerald-400 mb-2">Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-89-generic x86_64)</div>
                    <div class="text-slate-400 mb-4">
                        * Documentation:  https://help.ubuntu.com<br>
                        * Management:     https://landscape.canonical.com<br>
                        * Support:        https://ubuntu.com/advantage
                    </div>
                </div>
                
                <!-- Input Area -->
                <div class="p-2 border-t border-slate-800 bg-[#111] flex items-center gap-2">
                    <span id="sim252-prompt" class="text-emerald-400 font-bold whitespace-nowrap">student@ubuntu:~$</span>
                    <input type="text" id="sim252-input" class="flex-1 bg-transparent border-none outline-none text-white font-mono text-[13px]" placeholder="Try commands: whoami, id, cat /etc/shadow, ls -l /etc/shadow" autocomplete="off" spellcheck="false">
                </div>
                
                <!-- Pedagogical Overlay (Teacher Mode) -->
                <div id="sim252-overlay" class="absolute inset-0 bg-slate-900/90 z-20 flex flex-col items-center justify-center p-8 backdrop-blur-sm transition-opacity duration-300 pointer-events-none opacity-0">
                    <div class="bg-slate-800 border-2 border-blue-500 p-6 rounded-xl shadow-2xl max-w-lg text-center transform translate-y-4 transition-transform duration-300" id="sim252-overlay-box">
                        <div class="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/50">
                            <i id="sim252-overlay-icon" class="fas fa-info text-3xl text-white"></i>
                        </div>
                        <h3 id="sim252-overlay-title" class="text-2xl font-bold text-white mb-2">Notice</h3>
                        <p id="sim252-overlay-text" class="text-slate-300 text-sm leading-relaxed mb-6">Explanation text</p>
                        <button id="sim252-overlay-close" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-8 rounded-lg transition-colors pointer-events-auto shadow-md">
                            הבנתי
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // State
    var state = {
        isRoot: false,
        history: [],
        historyIndex: -1,
        learnedRoot: false,
        learnedShadow: false
    };
    
    // Elements
    var elInput = document.getElementById('sim252-input');
    var elOutput = document.getElementById('sim252-terminal-output');
    var elPrompt = document.getElementById('sim252-prompt');
    var btnSu = document.getElementById('sim252-btn-su');
    var btnExit = document.getElementById('sim252-btn-exit');
    
    // UI Elements for user badge
    var badgeIcon = document.getElementById('sim252-user-icon');
    var badgeName = document.getElementById('sim252-user-name');
    var badgeParent = document.getElementById('sim252-user-badge');
    
    // Overlay elements
    var overlay = document.getElementById('sim252-overlay');
    var overlayBox = document.getElementById('sim252-overlay-box');
    var overlayTitle = document.getElementById('sim252-overlay-title');
    var overlayText = document.getElementById('sim252-overlay-text');
    var overlayIcon = document.getElementById('sim252-overlay-icon');
    var overlayClose = document.getElementById('sim252-overlay-close');
    
    // Helper: Add output to terminal
    function printTerminal(text, isHtml) {
        var div = document.createElement('div');
        div.className = 'mb-1';
        if (isHtml) {
            div.innerHTML = text;
        } else {
            div.textContent = text;
        }
        elOutput.appendChild(div);
        elOutput.scrollTop = elOutput.scrollHeight;
    }
    
    // Helper: Add command echo
    function printCommand(cmd) {
        var p = state.isRoot ? '<span class="text-rose-400 font-bold">root@ubuntu:~#</span>' : '<span class="text-emerald-400 font-bold">student@ubuntu:~$</span>';
        printTerminal(p + ' ' + cmd, true);
    }
    
    // Show overlay
    function showOverlay(title, text, type) {
        overlayTitle.textContent = title;
        overlayText.innerHTML = text;
        
        var colorClass = 'blue';
        var iconClass = 'fa-info';
        
        if (type === 'error') { colorClass = 'rose'; iconClass = 'fa-lock'; }
        if (type === 'success') { colorClass = 'emerald'; iconClass = 'fa-check'; }
        if (type === 'warning') { colorClass = 'amber'; iconClass = 'fa-exclamation-triangle'; }
        if (type === 'root') { colorClass = 'rose'; iconClass = 'fa-radiation'; }
        
        overlayBox.className = 'bg-slate-800 border-2 p-6 rounded-xl shadow-2xl max-w-lg text-center transform scale-100 transition-all duration-300 pointer-events-auto';
        overlayBox.classList.add('border-' + colorClass + '-500');
        
        var iconContainer = overlayBox.querySelector('div');
        iconContainer.className = 'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg';
        iconContainer.classList.add('bg-' + colorClass + '-500');
        iconContainer.classList.add('shadow-' + colorClass + '-500/50');
        
        overlayIcon.className = 'fas text-3xl text-white ' + iconClass;
        
        overlayClose.className = 'text-white font-bold py-2 px-8 rounded-lg transition-colors pointer-events-auto shadow-md';
        overlayClose.classList.add('bg-' + colorClass + '-600');
        overlayClose.classList.add('hover:bg-' + colorClass + '-500');
        
        overlay.classList.remove('opacity-0', 'pointer-events-none');
    }
    
    overlayClose.addEventListener('click', function() {
        overlay.classList.add('opacity-0', 'pointer-events-none');
        overlayBox.classList.remove('scale-100');
        overlayBox.classList.add('scale-95');
        elInput.focus();
    });
    
    // Switch to Root
    function switchToRoot() {
        state.isRoot = true;
        elPrompt.innerHTML = 'root@ubuntu:~#';
        elPrompt.className = 'text-rose-400 font-bold whitespace-nowrap';
        
        // Update Sidebar
        badgeParent.className = 'bg-rose-900/30 rounded p-2 flex items-center gap-3 border border-rose-500 transition-colors shadow-[0_0_10px_rgba(244,63,94,0.3)]';
        badgeIcon.className = 'w-8 h-8 rounded bg-rose-500 text-white flex items-center justify-center shadow-lg';
        badgeIcon.innerHTML = '<i class="fas fa-radiation"></i>';
        badgeName.textContent = 'root';
        badgeName.className = 'font-bold text-rose-400';
        badgeParent.querySelector('.text-[10px]').textContent = 'UID: 0 | GID: 0';
        
        btnSu.classList.add('hidden');
        btnExit.classList.remove('hidden');
        
        if (!state.learnedRoot) {
            state.learnedRoot = true;
            setTimeout(function() {
                showOverlay(
                    'הפכתם ל-Root!', 
                    'שימו לב: סמל ה-# בשורת הפקודה (במקום $) מעיד שאתם כעת מנהלי המערכת.<br><br>בתור root, השומרים של מערכת ההפעלה (מנגנוני ה-DAC) מתעלמים לחלוטין מהבקשות שלכם ומאפשרים לכם לעשות <strong>הכל</strong>.<br><br>נסו עכשיו להריץ <code>cat /etc/shadow</code>.',
                    'root'
                );
            }, 500);
        }
    }
    
    // Switch to User
    function switchToUser() {
        state.isRoot = false;
        elPrompt.innerHTML = 'student@ubuntu:~$';
        elPrompt.className = 'text-emerald-400 font-bold whitespace-nowrap';
        
        // Update Sidebar
        badgeParent.className = 'bg-slate-700 rounded p-2 flex items-center gap-3 border border-slate-600 transition-colors';
        badgeIcon.className = 'w-8 h-8 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center';
        badgeIcon.innerHTML = '<i class="fas fa-user"></i>';
        badgeName.textContent = 'student';
        badgeName.className = 'font-bold text-white';
        badgeParent.querySelector('.text-[10px]').textContent = 'UID: 1000 | GID: 1000';
        
        btnExit.classList.add('hidden');
        btnSu.classList.remove('hidden');
    }
    
    btnSu.addEventListener('click', function() {
        printCommand('su -');
        printTerminal('Password: ', false);
        setTimeout(switchToRoot, 300);
    });
    
    btnExit.addEventListener('click', function() {
        printCommand('exit');
        printTerminal('logout', false);
        switchToUser();
    });
    
    // Process Command
    function processCommand(cmdText) {
        var cmd = cmdText.trim();
        if (!cmd) return;
        
        state.history.push(cmd);
        state.historyIndex = state.history.length;
        
        printCommand(cmd);
        
        var parts = cmd.split(' ').filter(function(x) { return x.length > 0; });
        var prog = parts[0];
        
        if (prog === 'clear') {
            elOutput.innerHTML = '';
        }
        else if (prog === 'whoami') {
            printTerminal(state.isRoot ? 'root' : 'student', false);
        }
        else if (prog === 'id') {
            if (state.isRoot) {
                printTerminal('uid=0(root) gid=0(root) groups=0(root)', false);
            } else {
                printTerminal('uid=1000(student) gid=1000(student) groups=1000(student),4(adm),27(sudo)', false);
            }
        }
        else if (prog === 'ls') {
            var target = parts.length > 1 ? parts[parts.length - 1] : '.';
            if (target === '/etc/shadow' || target === '-l' && parts.includes('/etc/shadow')) {
                printTerminal('<span class="text-slate-300">-rw-r----- 1 root shadow 1234 Aug 15 14:00 /etc/shadow</span>', true);
                if (!state.isRoot && !state.learnedShadow) {
                    setTimeout(function() {
                        showOverlay(
                            'הסבר: מבנה הרשאות', 
                            'פקודת <code>ls -l</code> חושפת את ההרשאות של הקובץ.<br><br><div class="bg-slate-900 p-2 rounded mt-2 text-left font-mono text-xs"><b>-rw-r----- 1 root shadow</b></div><br>שימו לב! הבעלים הוא root (מותר לו r,w). הקבוצה היא shadow (מותר לה r). לכל שאר המשתמשים במערכת (Other) - הוגדרו אפס הרשאות (---). מכיוון שאתם student, מערכת ההפעלה תחסום אתכם.',
                            'info'
                        );
                    }, 800);
                }
            } else if (target === '/etc/passwd') {
                printTerminal('<span class="text-slate-300">-rw-r--r-- 1 root root 2048 Aug 15 14:00 /etc/passwd</span>', true);
            } else {
                printTerminal('<span class="text-blue-400 font-bold">Documents  Downloads  Music  Pictures  Public  Templates  Videos</span>', true);
            }
        }
        else if (prog === 'cat') {
            if (parts.length < 2) {
                printTerminal('cat: missing operand', false);
                return;
            }
            var file = parts[1];
            
            if (file === '/etc/shadow') {
                if (state.isRoot) {
                    var shadowContent = `root:$6$v1...$XyZ.HashString.VeryLong...:19200:0:99999:7:::<br>
daemon:*:19200:0:99999:7:::<br>
bin:*:19200:0:99999:7:::<br>
sys:*:19200:0:99999:7:::<br>
student:$6$aB...$Qwe.AnotherHash.123...:19200:0:99999:7:::`;
                    printTerminal('<span class="text-slate-400">' + shadowContent + '</span>', true);
                    
                    setTimeout(function() {
                        showOverlay(
                            'הצלחה מסוכנת', 
                            'כל הכבוד (או שלא)!<br><br>בתור root הצלחתם לקרוא את קובץ סיסמאות המערכת. אלו הגיבובים (Hashes) של סיסמאות כל המשתמשים במערכת. האקר יקח את הקובץ הזה ויפעיל עליו כלים כמו John the Ripper כדי לפצח את הסיסמאות במחשב שלו.<br><br><strong>זו בדיוק הסיבה שהרשאות ה-root מהוות "נקודת כשל יחידה" בלינוקס הקלאסי.</strong>',
                            'success'
                        );
                    }, 1000);
                } else {
                    printTerminal('<span class="text-rose-400">cat: /etc/shadow: Permission denied</span>', true);
                    if (!state.learnedShadow) {
                        state.learnedShadow = true;
                        setTimeout(function() {
                            showOverlay(
                                'הגישה נדחתה!', 
                                'ניסיתם לקרוא קובץ רגיש, אך כלי ה-DAC של לינוקס בלם אתכם. למה?<br><br>כי הזהות שלכם (התהליך שמריץ את cat) היא <strong>UID=1000 (student)</strong>, אבל הקובץ שייך ל-UID=0 (root).<br><br>נסו לעבור ל-root על ידי לחיצה על הכפתור הצהוב בצד או הקלדת <code>su -</code>.',
                                'error'
                            );
                        }, 500);
                    }
                }
            } else if (file === '/etc/passwd') {
                printTerminal('<span class="text-slate-400">root:x:0:0:root:/root:/bin/bash<br>student:x:1000:1000:student,,,:/home/student:/bin/bash</span>', true);
            } else {
                printTerminal('cat: ' + file + ': No such file or directory', false);
            }
        }
        else if (prog === 'su') {
            printTerminal('Password: ', false);
            setTimeout(switchToRoot, 300);
        }
        else if (prog === 'exit') {
            if (state.isRoot) {
                switchToUser();
            } else {
                printTerminal('logout', false);
            }
        }
        else if (prog === 'sudo') {
            printTerminal('[sudo] password for student: ', false);
            setTimeout(switchToRoot, 600);
        }
        else {
            printTerminal(prog + ': command not found', false);
        }
    }
    
    // Handle Input Event
    elInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            processCommand(elInput.value);
            elInput.value = '';
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (state.historyIndex > 0) {
                state.historyIndex--;
                elInput.value = state.history[state.historyIndex];
            }
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (state.historyIndex < state.history.length - 1) {
                state.historyIndex++;
                elInput.value = state.history[state.historyIndex];
            } else {
                state.historyIndex = state.history.length;
                elInput.value = '';
            }
        }
    });
    
    // Click to focus
    container.addEventListener('click', function(e) {
        if (!overlayBox.contains(e.target)) {
            elInput.focus();
        }
    });
};
