(function() {
    const container = document.getElementById('deep-sim-cmd-container');
    if (!container) return;

    let state = {
        isLoading: false,
        lastCommand: ""
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    .cmd-term { font-family: monospace; font-size: 14px; background: #000; padding: 15px; border-radius: 8px; border: 1px solid #334155; color: #a3e635; min-height: 250px; overflow-y: auto; display: flex; flex-direction: column; }
                    .cmd-prompt { color: #10b981; font-weight: bold; }
                    
                    /* Backend Code Block */
                    .backend-code { font-family: monospace; font-size: 12px; background: #1e293b; padding: 15px; border-radius: 8px; border: 1px solid #475569; color: #e2e8f0; }
                    .kw { color: #f472b6; }
                    .fn { color: #34d399; }
                    .str { color: #fcd34d; }
                    .var { color: #38bdf8; }
                    .comment { color: #94a3b8; font-style: italic; }
                    .vuln-line { background: rgba(225, 29, 72, 0.2); border-left: 3px solid #ef4444; padding-left: 5px; margin: 2px -5px; }
                    
                    .loader { border: 3px solid #f3f3f3; border-top: 3px solid #10b981; border-radius: 50%; width: 20px; height: 20px; animation: spin 1s linear infinite; display: inline-block; margin-right: 10px; }
                    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-terminal text-emerald-500"></i> הזרקת פקודות למערכת ההפעלה (Command Injection)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">שרת אינטרנט שמפעיל את כלי ה-ping. נסה לנצל את החולשה כדי לקרוא את קובץ סיסמאות המערכת (/etc/passwd).</p>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Web Interface -->
                    <div class="lg:w-1/2 flex flex-col gap-4">
                        <div class="glass-panel p-6 rounded-xl border border-emerald-900/50 flex flex-col">
                            <h4 class="font-bold text-white mb-2 text-xl flex items-center gap-2">
                                <i class="fas fa-globe text-emerald-400"></i> Web Ping Utility v1.0
                            </h4>
                            <p class="text-xs text-slate-400 mb-6">Enter an IP address to check server reachability.</p>
                            
                            <label class="text-sm font-bold text-slate-300 mb-1">Target IP Address:</label>
                            <div class="flex gap-2 mb-4">
                                <input type="text" id="cmd-input" class="w-full bg-slate-800 border border-slate-600 rounded p-3 text-white font-mono text-lg outline-none focus:border-emerald-500" placeholder="e.g. 8.8.8.8" value="8.8.8.8">
                                <button id="cmd-btn-submit" class="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded font-bold transition-colors">Ping</button>
                            </div>
                            
                            <div class="mt-4 flex gap-2 flex-wrap">
                                <div class="text-xs text-slate-500 w-full mb-1">הזרקות לדוגמה:</div>
                                <button class="px-2 py-1 bg-slate-800 border border-slate-600 rounded text-xs hover:bg-slate-700" onclick="document.getElementById('cmd-input').value='8.8.8.8'">קלט תקין</button>
                                <button class="px-2 py-1 bg-rose-900 border border-rose-700 rounded text-xs text-rose-200 hover:bg-rose-800" onclick="document.getElementById('cmd-input').value='8.8.8.8 ; ls -la'">הזרקת נקודה-פסיק (;)</button>
                                <button class="px-2 py-1 bg-rose-900 border border-rose-700 rounded text-xs text-rose-200 hover:bg-rose-800" onclick="document.getElementById('cmd-input').value='8.8.8.8 && cat /etc/passwd'">הזרקת AND (&&)</button>
                            </div>
                            
                            <div class="mt-auto">
                                <h5 class="text-xs font-bold text-slate-400 mb-2 mt-4 border-b border-slate-700 pb-1"><i class="fas fa-server mr-1"></i> Backend Code (Node.js/PHP style)</h5>
                                <div class="backend-code">
                                    <span class="kw">let</span> <span class="var">target_ip</span> = req.body.ip; <span class="comment">// Input from user</span><br><br>
                                    <div class="vuln-line">
                                    <span class="comment">// VULNERABLE: Direct concatenation to shell</span><br>
                                    <span class="kw">let</span> <span class="var">command</span> = <span class="str">"ping -c 2 "</span> + <span class="var">target_ip</span>;<br>
                                    <span class="fn">exec</span>(<span class="var">command</span>, (err, stdout, stderr) => {<br>
                                    &nbsp;&nbsp;&nbsp;&nbsp;res.send(stdout);<br>
                                    });
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Terminal Output -->
                    <div class="lg:w-1/2 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl flex-1 flex flex-col">
                            <h4 class="font-bold text-slate-300 mb-2 flex items-center justify-between">
                                <span><i class="fas fa-desktop mr-2"></i> Server Terminal Output</span>
                                <span id="cmd-loading" style="display:none;" class="text-emerald-400 text-xs"><div class="loader"></div> Executing...</span>
                            </h4>
                            
                            <div id="cmd-terminal" class="cmd-term flex-1">
                                <div class="text-slate-500 italic mb-2"># Terminal ready. Waiting for input...</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('cmd-input');
        dom.btnSubmit = document.getElementById('cmd-btn-submit');
        dom.terminal = document.getElementById('cmd-terminal');
        dom.loading = document.getElementById('cmd-loading');
    }

    function bindEvents() {
        dom.btnSubmit.addEventListener('click', executeCommand);
        dom.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') executeCommand();
        });
    }

    function executeCommand() {
        if (state.isLoading) return;
        
        const rawInput = dom.input.value.trim();
        if (!rawInput) return;
        
        state.isLoading = true;
        dom.loading.style.display = "inline-flex";
        dom.btnSubmit.disabled = true;
        dom.btnSubmit.classList.add('opacity-50');
        
        // Clear terminal for new execution
        dom.terminal.innerHTML = '';
        
        // The command being executed on the server
        const executedCommand = `ping -c 2 ${rawInput}`;
        
        dom.terminal.innerHTML += `<div><span class="cmd-prompt">root@webserver:/var/www$</span> ${executedCommand}</div>`;
        
        // Parse the input to simulate command injection
        // We look for common separators: ; && || |
        
        let subCommands = [];
        // A very basic parser for simulation purposes
        
        // If it contains ;, &&, ||
        let regex = /([^;&|]+)(?:(;|\&\&|\|\||\|))?(.*)/;
        let match = rawInput.match(regex);
        
        if (match && (match[2] === ';' || match[2] === '&&' || match[2] === '||' || match[2] === '|')) {
            subCommands.push({ cmd: `ping -c 2 ${match[1].trim()}`, isPing: true });
            
            // Collect the rest of the commands
            let rest = match[3].trim();
            if (rest) {
                // Split the rest roughly (not perfect shell parser, but good enough for sim)
                let parts = rest.split(/(?:;|\&\&|\|\|)/);
                parts.forEach(p => {
                    if (p.trim()) subCommands.push({ cmd: p.trim(), isPing: false });
                });
            }
        } else {
            subCommands.push({ cmd: executedCommand, isPing: true });
        }
        
        // Simulate execution delay
        setTimeout(() => {
            runSubCommands(subCommands, 0);
        }, 500);
    }
    
    function runSubCommands(cmds, index) {
        if (index >= cmds.length) {
            finishExecution();
            return;
        }
        
        const currentCmd = cmds[index];
        
        if (currentCmd.isPing) {
            // Simulate Ping
            let ip = currentCmd.cmd.replace('ping -c 2', '').trim();
            if (!ip) ip = "127.0.0.1";
            
            // Validate IP format roughly
            const isIP = /^((25[0-5]|(2[0-4]|1\d|[1-9]|)\d)\.?\b){4}$/.test(ip);
            
            if (isIP || ip === "localhost") {
                let out = `
<div>PING ${ip} (192.168.1.10) 56(84) bytes of data.</div>
<div>64 bytes from ${ip}: icmp_seq=1 ttl=64 time=1.23 ms</div>
<div>64 bytes from ${ip}: icmp_seq=2 ttl=64 time=0.98 ms</div>
<div><br>--- ${ip} ping statistics ---</div>
<div>2 packets transmitted, 2 received, 0% packet loss, time 1002ms</div>
<div class="mb-2">rtt min/avg/max/mdev = 0.980/1.105/1.230/0.125 ms</div>`;
                dom.terminal.innerHTML += out;
            } else {
                dom.terminal.innerHTML += `<div class="mb-2">ping: ${ip}: Name or service not known</div>`;
            }
            
            setTimeout(() => runSubCommands(cmds, index + 1), 800);
            
        } else {
            // Simulate injected commands
            let cmdParts = currentCmd.cmd.split(' ');
            let baseCmd = cmdParts[0];
            let out = "";
            let delay = 500;
            let isMalicious = true;
            
            switch (baseCmd) {
                case 'ls':
                    out = `
<div class="text-emerald-400">drwxr-xr-x 2 www-data www-data 4096 Aug 23 10:00 .</div>
<div class="text-emerald-400">drwxr-xr-x 5 www-data www-data 4096 Aug 22 15:30 ..</div>
<div class="text-emerald-400">-rw-r--r-- 1 www-data www-data  421 Aug 23 10:00 index.php</div>
<div class="text-emerald-400">-rw-r--r-- 1 www-data www-data 1024 Aug 22 15:30 style.css</div>
<div class="mb-2"></div>`;
                    break;
                case 'cat':
                    if (cmdParts[1] === '/etc/passwd') {
                        out = `
<div class="text-rose-400 font-bold border border-rose-900 p-2 rounded mb-2">
root:x:0:0:root:/root:/bin/bash<br>
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin<br>
bin:x:2:2:bin:/bin:/usr/sbin/nologin<br>
sys:x:3:3:sys:/dev:/usr/sbin/nologin<br>
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin<br>
alice:x:1000:1000:Alice,,,:/home/alice:/bin/bash
</div>
<div class="text-rose-500 font-bold mb-2 uppercase">[!] Critical Data Leak Detected!</div>`;
                    } else {
                        out = `<div class="mb-2">cat: ${cmdParts[1]}: No such file or directory</div>`;
                        isMalicious = false;
                    }
                    break;
                case 'whoami':
                    out = `<div class="text-emerald-400 mb-2">www-data</div>`;
                    break;
                case 'pwd':
                    out = `<div class="text-emerald-400 mb-2">/var/www/html</div>`;
                    break;
                default:
                    out = `<div class="mb-2">bash: ${baseCmd}: command not found</div>`;
                    isMalicious = false;
            }
            
            dom.terminal.innerHTML += out;
            
            // Scroll to bottom
            dom.terminal.scrollTop = dom.terminal.scrollHeight;
            
            setTimeout(() => runSubCommands(cmds, index + 1), delay);
        }
    }
    
    function finishExecution() {
        state.isLoading = false;
        dom.loading.style.display = "none";
        dom.btnSubmit.disabled = false;
        dom.btnSubmit.classList.remove('opacity-50');
        
        dom.terminal.scrollTop = dom.terminal.scrollHeight;
    }

    init();
})();
