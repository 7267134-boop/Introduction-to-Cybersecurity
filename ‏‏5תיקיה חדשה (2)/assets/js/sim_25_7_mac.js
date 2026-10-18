// sim_25_7_mac.js
// Interactive Simulation: Mandatory Access Control (SELinux)

window.initMacSim = function() {
    var container = document.getElementById('sim_container_25_7');
    if (!container) return;
    container.innerHTML = '';
    
    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-200 font-sans relative overflow-hidden">
            
            <!-- Left Side: Terminal -->
            <div class="flex-1 border-r border-slate-700 bg-black p-4 flex flex-col font-mono relative z-10">
                <div class="bg-slate-800 p-2 text-center text-xs border-b border-slate-700 font-sans font-bold flex justify-between items-center rounded-t">
                    <div class="flex gap-1.5">
                        <div class="w-3 h-3 rounded-full bg-rose-500"></div>
                        <div class="w-3 h-3 rounded-full bg-amber-500"></div>
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                    </div>
                    <span class="text-slate-400">Hacker Console</span>
                    <div class="w-10"></div>
                </div>
                
                <div id="sim257-terminal-output" class="flex-1 p-4 overflow-y-auto text-xs leading-relaxed break-all bg-[#0c0c0c] rounded-b border border-slate-800 border-t-0">
                    <div class="text-rose-500 mb-2 font-bold">>>> EXPLOIT SUCCESSFUL. SHELL OPENED.</div>
                    <div class="text-emerald-500 mb-4">uid=0(root) gid=0(root) groups=0(root) context=system_u:system_r:httpd_t:s0</div>
                    <div class="text-slate-400 mb-2">You have compromised the Apache Web Server.<br>You are now running as the 'root' user!</div>
                </div>
                
                <div class="mt-4 flex gap-2 justify-center">
                    <button id="sim257-btn-dac" class="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-4 border border-slate-600 rounded text-xs transition shadow font-sans">
                        <i class="fas fa-file-alt text-blue-400 mr-1"></i> קרא קובץ קונפיגורציה
                    </button>
                    <button id="sim257-btn-mac" class="flex-1 bg-rose-900 hover:bg-rose-800 text-rose-200 py-2 px-4 border border-rose-700 rounded text-xs transition shadow font-sans">
                        <i class="fas fa-key text-amber-400 mr-1"></i> קרא קובץ סיסמאות (/etc/shadow)
                    </button>
                </div>
            </div>
            
            <!-- Right Side: Architecture Map -->
            <div class="w-1/2 p-6 flex flex-col relative bg-slate-900 overflow-y-auto">
                <div class="mb-4">
                    <h2 class="text-white font-bold text-lg mb-1 flex items-center"><i class="fab fa-linux text-indigo-400 mr-2 text-2xl"></i> מנוע אכיפת הרשאות</h2>
                    <p class="text-slate-400 text-[11px]">כיצד לינוקס מטפלת בבקשות גישה בפועל</p>
                </div>
                
                <div class="flex-1 flex flex-col items-center justify-start gap-4">
                    
                    <!-- The Process -->
                    <div class="bg-rose-900/30 border border-rose-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all" id="sim257-process">
                        <div class="flex items-center gap-3">
                            <div class="text-3xl text-rose-500"><i class="fas fa-ghost"></i></div>
                            <div>
                                <div class="text-white font-bold text-sm">תהליך זדוני (Web Server)</div>
                                <div class="text-rose-400 text-xs">UID: 0 (root)</div>
                            </div>
                        </div>
                        <div class="bg-rose-950 px-2 py-1 rounded text-[10px] text-rose-300 border border-rose-800 font-mono">
                            Type: httpd_t
                        </div>
                    </div>
                    
                    <div class="text-slate-600 text-xl"><i class="fas fa-arrow-down" id="sim257-arr-1"></i></div>
                    
                    <!-- DAC Engine -->
                    <div class="bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all" id="sim257-engine-dac">
                        <div class="flex items-center gap-3">
                            <div class="text-3xl text-blue-400"><i class="fas fa-user-shield"></i></div>
                            <div>
                                <div class="text-white font-bold text-sm">מנגנון ה-DAC</div>
                                <div class="text-slate-400 text-xs">בודק: האם ה-UID מורשה?</div>
                            </div>
                        </div>
                        <div class="text-2xl text-slate-700" id="sim257-status-dac">
                            <i class="fas fa-spinner"></i>
                        </div>
                    </div>
                    
                    <div class="text-slate-600 text-xl"><i class="fas fa-arrow-down" id="sim257-arr-2"></i></div>
                    
                    <!-- MAC Engine -->
                    <div class="bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all" id="sim257-engine-mac">
                        <div class="flex items-center gap-3">
                            <div class="text-3xl text-purple-500"><i class="fas fa-ban"></i></div>
                            <div>
                                <div class="text-white font-bold text-sm">מנגנון ה-MAC (SELinux)</div>
                                <div class="text-slate-400 text-xs">בודק: פוליסת אבטחה (Type)</div>
                            </div>
                        </div>
                        <div class="text-2xl text-slate-700" id="sim257-status-mac">
                            <i class="fas fa-spinner"></i>
                        </div>
                    </div>
                    
                    <div class="text-slate-600 text-xl"><i class="fas fa-arrow-down" id="sim257-arr-3"></i></div>
                    
                    <!-- Target File -->
                    <div class="bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all" id="sim257-target">
                        <div class="flex items-center gap-3">
                            <div class="text-3xl text-amber-500" id="sim257-target-icon"><i class="fas fa-file"></i></div>
                            <div>
                                <div class="text-white font-bold text-sm" id="sim257-target-name">Target File</div>
                                <div class="text-slate-400 text-xs" id="sim257-target-uid">UID: 0 (root)</div>
                            </div>
                        </div>
                        <div class="bg-slate-900 px-2 py-1 rounded text-[10px] text-slate-400 border border-slate-700 font-mono" id="sim257-target-type">
                            Type: unknown_t
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Result Overlay -->
            <div id="sim257-overlay" class="absolute inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-8 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300">
                <div class="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl max-w-xl text-center" id="sim257-overlay-box">
                    <div class="text-6xl mb-4" id="sim257-overlay-icon">✅</div>
                    <h3 class="text-2xl font-bold text-white mb-4" id="sim257-overlay-title">תוצאה</h3>
                    <p class="text-slate-300 mb-8 leading-relaxed" id="sim257-overlay-desc">תיאור...</p>
                    <button id="sim257-overlay-btn" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-8 rounded-lg transition-colors">סגור</button>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Elements
    var elOutput = document.getElementById('sim257-terminal-output');
    var elProcess = document.getElementById('sim257-process');
    var elDac = document.getElementById('sim257-engine-dac');
    var elMac = document.getElementById('sim257-engine-mac');
    var elTarget = document.getElementById('sim257-target');
    
    var elStatDac = document.getElementById('sim257-status-dac');
    var elStatMac = document.getElementById('sim257-status-mac');
    
    var elTargetIcon = document.getElementById('sim257-target-icon');
    var elTargetName = document.getElementById('sim257-target-name');
    var elTargetUid = document.getElementById('sim257-target-uid');
    var elTargetType = document.getElementById('sim257-target-type');
    
    var arr1 = document.getElementById('sim257-arr-1');
    var arr2 = document.getElementById('sim257-arr-2');
    var arr3 = document.getElementById('sim257-arr-3');
    
    var isRunning = false;
    
    function resetFlow() {
        elDac.className = 'bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all';
        elMac.className = 'bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all';
        elTarget.className = 'bg-slate-800 border border-slate-600 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all opacity-50';
        
        elStatDac.innerHTML = '<i class="fas fa-spinner"></i>';
        elStatMac.innerHTML = '<i class="fas fa-spinner"></i>';
        elStatDac.className = 'text-2xl text-slate-700';
        elStatMac.className = 'text-2xl text-slate-700';
        
        arr1.className = 'fas fa-arrow-down text-slate-700';
        arr2.className = 'fas fa-arrow-down text-slate-700';
        arr3.className = 'fas fa-arrow-down text-slate-700';
    }
    
    resetFlow();
    
    function printTerm(cmd, output, isHtml) {
        var d1 = document.createElement('div');
        d1.className = 'text-rose-400 font-bold mt-3 mb-1';
        d1.textContent = 'root@ubuntu:~# ' + cmd;
        elOutput.appendChild(d1);
        
        var d2 = document.createElement('div');
        d2.className = 'mb-1';
        if (isHtml) d2.innerHTML = output;
        else d2.textContent = output;
        elOutput.appendChild(d2);
        
        elOutput.scrollTop = elOutput.scrollHeight;
    }
    
    document.getElementById('sim257-overlay-btn').onclick = function() {
        document.getElementById('sim257-overlay').classList.add('opacity-0', 'pointer-events-none');
        resetFlow();
    };
    
    function showEnd(title, desc, ok) {
        var overlay = document.getElementById('sim257-overlay');
        document.getElementById('sim257-overlay-title').textContent = title;
        document.getElementById('sim257-overlay-desc').innerHTML = desc;
        
        var icon = document.getElementById('sim257-overlay-icon');
        if (ok) {
            icon.innerHTML = '✅';
            document.getElementById('sim257-overlay-box').className = 'bg-slate-900 border-2 border-emerald-500 p-8 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] max-w-xl text-center';
        } else {
            icon.innerHTML = '🛡️';
            document.getElementById('sim257-overlay-box').className = 'bg-slate-900 border-2 border-purple-500 p-8 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.3)] max-w-xl text-center';
        }
        
        overlay.classList.remove('opacity-0', 'pointer-events-none');
    }
    
    document.getElementById('sim257-btn-dac').onclick = function() {
        if (isRunning) return;
        isRunning = true;
        resetFlow();
        
        // Setup Target
        elTargetName.textContent = '/etc/apache2/apache2.conf';
        elTargetIcon.innerHTML = '<i class="fas fa-file-code"></i>';
        elTargetUid.textContent = 'UID: 0 (root) | 644';
        elTargetType.textContent = 'Type: httpd_config_t';
        elTargetType.className = 'bg-indigo-900 px-2 py-1 rounded text-[10px] text-indigo-300 border border-indigo-700 font-mono';
        elTarget.classList.remove('opacity-50');
        
        printTerm('cat /etc/apache2/apache2.conf', '...', false);
        
        setTimeout(function() {
            arr1.className = 'fas fa-arrow-down text-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]';
            elDac.className = 'bg-blue-900/30 border border-blue-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all scale-105';
            
            setTimeout(function() {
                elStatDac.innerHTML = '<i class="fas fa-check-circle"></i>';
                elStatDac.className = 'text-2xl text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]';
                
                setTimeout(function() {
                    arr2.className = 'fas fa-arrow-down text-purple-400 drop-shadow-[0_0_5px_rgba(192,132,252,0.8)]';
                    elMac.className = 'bg-purple-900/30 border border-purple-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all scale-105';
                    
                    setTimeout(function() {
                        elStatMac.innerHTML = '<i class="fas fa-check-circle"></i>';
                        elStatMac.className = 'text-2xl text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]';
                        
                        setTimeout(function() {
                            arr3.className = 'fas fa-arrow-down text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]';
                            elTarget.className = 'bg-emerald-900/30 border border-emerald-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] scale-105';
                            
                            var output = '<span class="text-slate-400"># This is the main Apache server configuration file.<br>DefaultRuntimeDir ${APACHE_RUN_DIR}<br>PidFile ${APACHE_PID_FILE}</span>';
                            printTerm('cat /etc/apache2/apache2.conf', output, true);
                            
                            setTimeout(function() {
                                showEnd('הגישה אושרה', 'התוקף, שהוא ה-root, מבקש לקרוא קובץ קונפיגורציה של השרת.<br><br>1. ה-<strong>DAC</strong> ראה את בקשת ה-root והתיר אותה מיד.<br>2. ה-<strong>MAC (SELinux)</strong> בדק את הפוליסה: "האם ל-<code>httpd_t</code> מותר לקרוא <code>httpd_config_t</code>?". התשובה היא כן, ולכן הפעולה הושלמה בהצלחה.', true);
                                isRunning = false;
                            }, 1000);
                        }, 500);
                    }, 1000);
                }, 500);
            }, 1000);
        }, 500);
    };
    
    document.getElementById('sim257-btn-mac').onclick = function() {
        if (isRunning) return;
        isRunning = true;
        resetFlow();
        
        // Setup Target
        elTargetName.textContent = '/etc/shadow';
        elTargetIcon.innerHTML = '<i class="fas fa-file-shield text-rose-500"></i>';
        elTargetUid.textContent = 'UID: 0 (root) | 600';
        elTargetType.textContent = 'Type: shadow_t';
        elTargetType.className = 'bg-rose-900 px-2 py-1 rounded text-[10px] text-rose-300 border border-rose-700 font-mono';
        elTarget.classList.remove('opacity-50');
        
        printTerm('cat /etc/shadow', '...', false);
        
        setTimeout(function() {
            arr1.className = 'fas fa-arrow-down text-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]';
            elDac.className = 'bg-blue-900/30 border border-blue-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all scale-105';
            
            setTimeout(function() {
                elStatDac.innerHTML = '<i class="fas fa-check-circle"></i>';
                elStatDac.className = 'text-2xl text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]';
                
                setTimeout(function() {
                    arr2.className = 'fas fa-arrow-down text-purple-400 drop-shadow-[0_0_5px_rgba(192,132,252,0.8)]';
                    elMac.className = 'bg-purple-900/30 border border-purple-500 p-4 rounded-xl shadow-lg w-full max-w-sm flex items-center justify-between transition-all scale-105';
                    
                    setTimeout(function() {
                        elStatMac.innerHTML = '<i class="fas fa-times-circle"></i>';
                        elStatMac.className = 'text-2xl text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]';
                        elMac.className = 'bg-rose-900/30 border-2 border-rose-500 p-4 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.4)] w-full max-w-sm flex items-center justify-between transition-all scale-105';
                        arr3.className = 'fas fa-times text-rose-500 drop-shadow-[0_0_5px_rgba(244,63,94,0.8)] text-3xl mt-2';
                        
                        var output = '<span class="text-rose-500 font-bold">cat: /etc/shadow: Permission denied</span>';
                        printTerm('cat /etc/shadow', output, true);
                        
                        setTimeout(function() {
                            showEnd('SELinux חסם את הפורץ!', 'התוקף, למרות שהוא מחזיק בהרשאות root, מנסה לקרוא את קובץ סיסמאות המערכת.<br><br>1. ה-<strong>DAC</strong> ראה root והתיר את הבקשה.<br>2. ה-<strong>MAC (SELinux)</strong> התערב! הוא בדק את הפוליסה: "האם ל-<code>httpd_t</code> (שרת אינטרנט) מותר לגשת ל-<code>shadow_t</code> (סיסמאות)?". התשובה היא לא מוחלט - אין שום סיבה טובה ששרת אינטרנט יקרא סיסמאות מערכת. <br><br><strong>הפעולה נחסמה, וההאקר נכשל למרות שהוא root!</strong>', false);
                            isRunning = false;
                        }, 1500);
                    }, 1500);
                }, 500);
            }, 1000);
        }, 500);
    };
};
