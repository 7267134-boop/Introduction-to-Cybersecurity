/**
 * Simulation 12.6: Linux Permissions & Chroot Jail
 * An interactive fake terminal demonstrating Linux file system traversal,
 * permission denials, and the concept of a Chroot Jail.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-6');
    if (!container) return;

    // --- State & File System ---
    const fs = {
        '/': { type: 'dir', perms: 'rwxr-xr-x', owner: 'root', children: ['etc', 'home', 'var'] },
        '/etc': { type: 'dir', perms: 'rwxr-xr-x', owner: 'root', children: ['shadow', 'passwd'] },
        '/etc/shadow': { type: 'file', perms: 'rw-------', owner: 'root', content: 'root:$6$xyz...:18000:0:99999:7:::' },
        '/etc/passwd': { type: 'file', perms: 'rw-r--r--', owner: 'root', content: 'root:x:0:0:root:/root:/bin/bash\nuser:x:1000:1000:user:/home/user:/bin/bash' },
        '/home': { type: 'dir', perms: 'rwxr-xr-x', owner: 'root', children: ['user'] },
        '/home/user': { type: 'dir', perms: 'rwxr-xr-x', owner: 'user', children: ['secret.txt'] },
        '/home/user/secret.txt': { type: 'file', perms: 'rw-r--r--', owner: 'user', content: 'My secret password is: 123456' },
        '/var': { type: 'dir', perms: 'rwxr-xr-x', owner: 'root', children: ['www'] },
        '/var/www': { type: 'dir', perms: 'rwxr-xr-x', owner: 'root', children: ['html'] },
        '/var/www/html': { type: 'dir', perms: 'rwxrwxr-x', owner: 'www-data', children: ['index.html'] },
        '/var/www/html/index.html': { type: 'file', perms: 'rw-r--r--', owner: 'www-data', content: '<h1>Welcome to my website</h1>' }
    };

    const state = {
        user: 'www-data',
        cwd: '/var/www/html', // current working directory
        isChrooted: false,
        chrootRoot: '/var/www/html',
        history: [],
        historyIdx: -1,
        audioContext: null
    };

    // --- Audio ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {}
        }
    }
    
    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'type') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(400 + Math.random()*200, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.05, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.05);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.05);
        } else if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.2);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.2);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.background = '#000';
    container.style.color = '#10b981'; // Hacker green
    container.style.fontFamily = "'Courier New', Courier, monospace";
    container.style.padding = '20px';
    container.style.overflow = 'hidden';

    // Terminal Output
    const output = document.createElement('div');
    output.style.flex = '1';
    output.style.overflowY = 'auto';
    output.style.whiteSpace = 'pre-wrap';
    output.style.wordBreak = 'break-all';
    output.style.marginBottom = '10px';
    output.style.lineHeight = '1.5';
    container.appendChild(output);

    // Terminal Input Line
    const inputLine = document.createElement('div');
    inputLine.style.display = 'flex';
    inputLine.style.alignItems = 'center';
    
    const prompt = document.createElement('span');
    prompt.style.marginRight = '10px';
    prompt.style.color = '#38bdf8'; // Blue prompt
    prompt.style.fontWeight = 'bold';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.style.flex = '1';
    input.style.background = 'transparent';
    input.style.border = 'none';
    input.style.color = '#10b981';
    input.style.fontFamily = 'inherit';
    input.style.fontSize = 'inherit';
    input.style.outline = 'none';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');

    inputLine.appendChild(prompt);
    inputLine.appendChild(input);
    container.appendChild(inputLine);

    // --- Logic ---

    function getPromptString() {
        let displayCwd = state.cwd;
        if (state.isChrooted) {
            // In chroot, the chrootRoot appears as '/'
            if (state.cwd === state.chrootRoot) {
                displayCwd = '/';
            } else if (state.cwd.startsWith(state.chrootRoot)) {
                displayCwd = state.cwd.substring(state.chrootRoot.length);
                if (displayCwd === '') displayCwd = '/';
            }
        }
        return `${state.user}@server:${displayCwd}$ `;
    }

    function updatePrompt() {
        prompt.innerText = getPromptString();
    }

    function printOut(html) {
        const line = document.createElement('div');
        line.innerHTML = html;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    }

    function resolvePath(pathStr) {
        if (!pathStr) return state.cwd;
        
        let p = pathStr;
        if (!p.startsWith('/')) {
            p = state.cwd === '/' ? '/' + p : state.cwd + '/' + p;
        }

        // Handle .. and .
        const parts = p.split('/').filter(x => x !== '');
        const res = [];
        for (const part of parts) {
            if (part === '.') continue;
            if (part === '..') {
                res.pop();
            } else {
                res.push(part);
            }
        }

        let finalPath = '/' + res.join('/');
        
        // Chroot enforcement
        if (state.isChrooted) {
            // If they tried to go outside the chroot (e.g. by using lots of ..)
            // It just caps at the chroot root.
            if (!finalPath.startsWith(state.chrootRoot)) {
                finalPath = state.chrootRoot;
            }
        }
        return finalPath;
    }

    function checkReadPerm(path) {
        if (state.user === 'root') return true;
        const entry = fs[path];
        if (!entry) return false;
        
        // Basic naive permission check for simulation
        // owner gets first 3 chars, others get last 3 chars
        if (entry.owner === state.user) {
            return entry.perms[0] === 'r';
        } else {
            return entry.perms[6] === 'r'; // Others read
        }
    }

    function processCommand(cmdStr) {
        const parts = cmdStr.trim().split(/\s+/);
        const cmd = parts[0];
        const args = parts.slice(1);

        if (!cmd) return;

        if (cmd === 'clear') {
            output.innerHTML = '';
            return;
        }

        if (cmd === 'help') {
            printOut(`Available commands: ls, cd, cat, whoami, pwd, chroot, exit, help
            
<span style="color:#f59e0b">Goals:
1. Try to read /etc/shadow as www-data (will fail).
2. Use 'chroot' command to trap yourself in /var/www/html.
3. Try to escape the trap!</span>`);
            return;
        }

        if (cmd === 'whoami') {
            printOut(state.user);
            return;
        }

        if (cmd === 'pwd') {
            if (state.isChrooted) {
                let display = state.cwd.substring(state.chrootRoot.length);
                if (display === '') display = '/';
                printOut(display);
            } else {
                printOut(state.cwd);
            }
            return;
        }

        if (cmd === 'ls') {
            const target = resolvePath(args[0]);
            if (!fs[target]) {
                playSound('error');
                printOut(`ls: cannot access '${args[0] || target}': No such file or directory`);
                return;
            }
            if (fs[target].type !== 'dir') {
                printOut(args[0] || target);
                return;
            }
            if (!checkReadPerm(target)) {
                playSound('error');
                printOut(`ls: cannot open directory '${args[0] || target}': Permission denied`);
                return;
            }
            
            const children = fs[target].children || [];
            let html = '';
            children.forEach(c => {
                const childPath = target === '/' ? '/' + c : target + '/' + c;
                const childEntry = fs[childPath];
                if (childEntry.type === 'dir') {
                    html += `<span style="color:#3b82f6; font-weight:bold">${c}</span>  `;
                } else {
                    html += `${c}  `;
                }
            });
            printOut(html);
            return;
        }

        if (cmd === 'cd') {
            const target = resolvePath(args[0]);
            if (!fs[target] || fs[target].type !== 'dir') {
                playSound('error');
                printOut(`cd: ${args[0]}: No such file or directory`);
                return;
            }
            // In chroot, you can't cd above the root
            if (state.isChrooted && !target.startsWith(state.chrootRoot)) {
                state.cwd = state.chrootRoot;
            } else {
                state.cwd = target;
            }
            return;
        }

        if (cmd === 'cat') {
            const target = resolvePath(args[0]);
            if (!fs[target]) {
                playSound('error');
                printOut(`cat: ${args[0]}: No such file or directory`);
                return;
            }
            if (fs[target].type === 'dir') {
                playSound('error');
                printOut(`cat: ${args[0]}: Is a directory`);
                return;
            }
            if (!checkReadPerm(target)) {
                playSound('error');
                printOut(`<span style="color:#ef4444; font-weight:bold">cat: ${args[0]}: Permission denied! (DAC blocked you)</span>`);
                return;
            }
            printOut(fs[target].content);
            
            if (target === '/etc/shadow') {
                printOut('<span style="color:#ef4444; font-weight:bold">🚨 CRITICAL ALARM: SHADOW FILE READ!</span>');
            }
            return;
        }

        if (cmd === 'chroot') {
            if (state.isChrooted) {
                printOut('You are already inside a chroot jail!');
                return;
            }
            state.isChrooted = true;
            state.cwd = state.chrootRoot;
            printOut(`<span style="color:#f59e0b">Entered chroot jail. Root is now ${state.chrootRoot}. Try to 'cd /etc' now!</span>`);
            return;
        }
        
        if (cmd === 'exit') {
            if (state.isChrooted) {
                state.isChrooted = false;
                state.cwd = '/var/www/html';
                printOut(`<span style="color:#10b981">Exited chroot jail. Welcome back to the real root.</span>`);
            } else {
                printOut('logout');
            }
            return;
        }

        if (cmd === 'su') {
            if (args[0] === 'root') {
                state.user = 'root';
                printOut('<span style="color:#ef4444; font-weight:bold">WARNING: YOU ARE NOW ROOT. WITH GREAT POWER COMES GREAT RESPONSIBILITY.</span>');
            } else {
                state.user = 'www-data';
            }
            return;
        }

        playSound('error');
        printOut(`${cmd}: command not found`);
    }

    input.addEventListener('keydown', (e) => {
        initAudio();
        playSound('type');
        
        if (e.key === 'Enter') {
            const cmd = input.value;
            printOut(`${getPromptString()}${cmd}`);
            if (cmd.trim() !== '') {
                state.history.push(cmd);
                state.historyIdx = state.history.length;
                processCommand(cmd);
            }
            input.value = '';
            updatePrompt();
        } else if (e.key === 'ArrowUp') {
            if (state.historyIdx > 0) {
                state.historyIdx--;
                input.value = state.history[state.historyIdx];
            }
            e.preventDefault();
        } else if (e.key === 'ArrowDown') {
            if (state.historyIdx < state.history.length - 1) {
                state.historyIdx++;
                input.value = state.history[state.historyIdx];
            } else {
                state.historyIdx = state.history.length;
                input.value = '';
            }
            e.preventDefault();
        }
    });

    container.addEventListener('click', () => {
        input.focus();
    });

    // Boot sequence
    printOut('Linux 5.15.0-101-generic x86_64');
    printOut('Welcome to Ubuntu 22.04.4 LTS (GNU/Linux)');
    printOut(' * Documentation:  https://help.ubuntu.com');
    printOut(' * Management:     https://landscape.canonical.com');
    printOut('');
    printOut('Last login: ' + new Date().toString());
    printOut('<span style="color:#f59e0b">Type "help" to see available simulation commands.</span>');
    printOut('');
    updatePrompt();
    input.focus();
});
