// sim_lab2_crypto.js
// Interactive Simulation: OpenSSL Crypto Terminal

window.initCryptoSim = function() {
    var container = document.getElementById('sim_container_lab2');
    if (!container) return;
    container.innerHTML = '';

    // Virtual File System
    var vfs = {
        'readme.txt': 'Welcome to the crypto lab.\nTry to encrypt a file using AES or RSA.'
    };

    var currentAesPassword = 'lab_password_123'; // Hardcoded for simplicity in sim
    
    // HTML Structure
    var html = `
        <div class="flex h-full w-full bg-[#1e1b4b] text-purple-300 font-mono text-sm relative overflow-hidden">
            
            <!-- Left Side: Terminal -->
            <div class="flex-1 border-r border-purple-900 bg-[#0f0b29] flex flex-col relative z-10 w-3/5">
                <div class="bg-[#1e1b4b] text-purple-200 p-2 text-xs border-b border-purple-800 font-sans flex justify-between items-center shadow-md">
                    <div class="flex gap-2 items-center">
                        <i class="fas fa-terminal text-purple-400"></i>
                        <span>OpenSSL Terminal Environment</span>
                    </div>
                    <span class="text-[10px] bg-purple-900/50 text-purple-300 px-2 py-0.5 rounded border border-purple-700">v1.1.1f</span>
                </div>
                
                <div id="sim2-term-output" class="flex-1 p-4 overflow-y-auto leading-relaxed break-all scroll-smooth">
                    <div class="text-slate-400 mb-4">
                        <span class="text-purple-400 font-bold">OpenSSL Virtual Environment Initialized.</span><br>
                        Type <span class="text-yellow-400">help</span> to see available commands.<br><br>
                        Goal: Create a text file, encrypt it with AES, and delete the original.
                    </div>
                </div>
                
                <div class="bg-[#0f0b29] p-2 border-t border-purple-900 flex items-center">
                    <span class="text-purple-500 mr-2 font-bold">user@crypto-lab:~$</span>
                    <input type="text" id="sim2-term-input" class="flex-1 bg-transparent border-none outline-none text-purple-300 font-mono text-sm" autocomplete="off" spellcheck="false" placeholder="Type command here...">
                </div>
            </div>
            
            <!-- Right Side: File System Visualizer -->
            <div class="w-2/5 bg-[#171336] flex flex-col relative">
                <div class="bg-[#1e1b4b] text-purple-200 p-2 text-xs border-b border-purple-800 font-sans flex items-center shadow-md">
                    <i class="fas fa-folder-open text-amber-400 mr-2"></i>
                    <span>Virtual File Explorer (~)</span>
                </div>
                
                <div id="sim2-file-list" class="p-2 flex-1 overflow-y-auto space-y-1">
                    <!-- Files go here -->
                </div>
                
                <div class="h-1/2 bg-[#0f0b29] border-t border-purple-900 flex flex-col">
                    <div class="bg-[#1e1b4b] text-purple-300 p-1 px-3 text-xs border-b border-purple-900 font-sans flex items-center">
                        <i class="fas fa-file-alt mr-2"></i> <span id="sim2-viewer-title">File Inspector</span>
                    </div>
                    <div id="sim2-file-viewer" class="p-3 text-xs overflow-y-auto text-purple-200 whitespace-pre-wrap font-mono break-all flex-1">
                        Select a file to inspect its contents.
                    </div>
                </div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    // Elements
    var elOutput = document.getElementById('sim2-term-output');
    var elInput = document.getElementById('sim2-term-input');
    var elFileList = document.getElementById('sim2-file-list');
    var elFileViewer = document.getElementById('sim2-file-viewer');
    var elViewerTitle = document.getElementById('sim2-viewer-title');

    function renderFiles() {
        elFileList.innerHTML = '';
        var keys = Object.keys(vfs);
        if (keys.length === 0) {
            elFileList.innerHTML = '<div class="text-slate-500 text-xs text-center mt-4">Directory is empty</div>';
            return;
        }
        
        keys.forEach(function(filename) {
            var row = document.createElement('div');
            row.className = 'flex items-center gap-2 p-2 hover:bg-purple-900/40 rounded cursor-pointer transition-colors text-xs text-purple-200 border border-transparent hover:border-purple-800/50';
            
            var icon = 'fa-file-alt text-blue-400';
            if (filename.endsWith('.pem') || filename.endsWith('.key')) icon = 'fa-key text-amber-400';
            else if (filename.endsWith('.enc')) icon = 'fa-file-shield text-rose-400';
            
            row.innerHTML = `<i class="fas ${icon} w-4 text-center"></i> <span>${filename}</span> <span class="ml-auto text-[10px] text-slate-500">${vfs[filename].length}B</span>`;
            
            row.onclick = function() {
                elViewerTitle.textContent = filename;
                
                // If it's encrypted, show hex-like gibberish
                if (filename.endsWith('.enc')) {
                    var gibberish = '';
                    for(var i=0; i<vfs[filename].length * 2; i++) {
                        gibberish += Math.floor(Math.random()*16).toString(16);
                        if (i>0 && i%32===0) gibberish += '\n';
                    }
                    elFileViewer.innerHTML = `<span class="text-rose-400">${gibberish}</span>`;
                } else if (filename.endsWith('.pem')) {
                    elFileViewer.innerHTML = `<span class="text-amber-300">${vfs[filename]}</span>`;
                } else {
                    elFileViewer.innerHTML = `<span class="text-blue-300">${vfs[filename]}</span>`;
                }
            };
            
            elFileList.appendChild(row);
        });
    }

    renderFiles();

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
        d.className = 'text-purple-500 font-bold mt-2 mb-1';
        d.textContent = 'user@crypto-lab:~$ ' + cmd;
        elOutput.appendChild(d);
    }

    // Command Parser
    elInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            var cmd = this.value.trim();
            this.value = '';
            if (!cmd) return;
            
            printCmd(cmd);
            
            // Basic shell parsing (handling echo "string" > file)
            if (cmd.startsWith('echo ')) {
                var match = cmd.match(/echo\s+["'](.*?)["']\s*>\s*([^\s]+)/);
                if (match) {
                    var content = match[1];
                    var filename = match[2];
                    vfs[filename] = content;
                    renderFiles();
                    return;
                }
                var match2 = cmd.match(/echo\s+([^\>]+)\s*>\s*([^\s]+)/);
                if (match2) {
                    vfs[match2[2]] = match2[1].trim();
                    renderFiles();
                    return;
                }
                printTerm(cmd.substring(5).replace(/["']/g, ''));
                return;
            }
            
            var args = cmd.split(/\s+/);
            var command = args[0];
            
            switch (command) {
                case 'help':
                    printTerm(`Supported Commands:
- <span class="text-yellow-400">ls</span> : List files
- <span class="text-yellow-400">cat &lt;file&gt;</span> : Read a file
- <span class="text-yellow-400">rm &lt;file&gt;</span> : Delete a file
- <span class="text-yellow-400">echo "text" > file.txt</span> : Create a text file
- <span class="text-yellow-400">clear</span> : Clear terminal
- <span class="text-yellow-400">openssl enc -aes-256-cbc -in &lt;in&gt; -out &lt;out&gt;</span> : Encrypt a file
- <span class="text-yellow-400">openssl enc -d -aes-256-cbc -in &lt;in&gt; -out &lt;out&gt;</span> : Decrypt a file
- <span class="text-yellow-400">openssl genrsa -out &lt;file.pem&gt; 2048</span> : Generate RSA Private Key
- <span class="text-yellow-400">openssl rsa -in &lt;priv.pem&gt; -pubout > &lt;pub.pem&gt;</span> : Extract Public Key`, true);
                    break;
                case 'ls':
                    var keys = Object.keys(vfs);
                    if (keys.length === 0) printTerm('');
                    else printTerm(keys.join('   '));
                    break;
                case 'cat':
                    if (!args[1]) { printTerm('cat: missing operand'); break; }
                    if (vfs[args[1]]) {
                        if (args[1].endsWith('.enc')) printTerm('U2FsdGVkX1' + btoa(Math.random().toString()).substring(0, 30) + '... (Binary encrypted data)');
                        else printTerm(vfs[args[1]]);
                    } else {
                        printTerm(`cat: ${args[1]}: No such file or directory`);
                    }
                    break;
                case 'rm':
                    if (!args[1]) { printTerm('rm: missing operand'); break; }
                    if (vfs[args[1]]) {
                        delete vfs[args[1]];
                        renderFiles();
                    } else {
                        printTerm(`rm: ${args[1]}: No such file or directory`);
                    }
                    break;
                case 'clear':
                    elOutput.innerHTML = '';
                    break;
                case 'openssl':
                    if (args[1] === 'enc') {
                        var decrypt = args.includes('-d');
                        var aes = args.includes('-aes-256-cbc');
                        
                        var inIdx = args.indexOf('-in');
                        var outIdx = args.indexOf('-out');
                        
                        if (!aes) { printTerm('openssl: algorithm not specified or supported (use -aes-256-cbc)'); break; }
                        if (inIdx === -1 || outIdx === -1 || !args[inIdx+1] || !args[outIdx+1]) {
                            printTerm('openssl: missing -in or -out arguments');
                            break;
                        }
                        
                        var inFile = args[inIdx+1];
                        var outFile = args[outIdx+1];
                        
                        if (!vfs[inFile]) {
                            printTerm(`openssl: Can't open ${inFile} for reading, No such file or directory`);
                            break;
                        }
                        
                        // Simulate asking for password
                        printTerm('enter aes-256-cbc encryption password: <span class="text-slate-500">****</span>', true);
                        printTerm('Verifying - enter aes-256-cbc encryption password: <span class="text-slate-500">****</span>', true);
                        
                        setTimeout(() => {
                            if (!decrypt) {
                                // Encrypting
                                vfs[outFile] = "ENCRYPTED_AES256_" + btoa(vfs[inFile]);
                                renderFiles();
                                printTerm(`<span class="text-green-400">[OK] Encrypted ${inFile} to ${outFile} successfully.</span>`, true);
                            } else {
                                // Decrypting
                                if (vfs[inFile].startsWith("ENCRYPTED_AES256_")) {
                                    vfs[outFile] = atob(vfs[inFile].replace("ENCRYPTED_AES256_", ""));
                                    renderFiles();
                                    printTerm(`<span class="text-green-400">[OK] Decrypted ${inFile} to ${outFile} successfully.</span>`, true);
                                } else {
                                    printTerm('bad decrypt\n140417242130496:error:06065064:digital envelope routines:EVP_DecryptFinal_ex:bad decrypt:../crypto/evp/evp_enc.c:536:');
                                }
                            }
                        }, 500);
                        
                    } else if (args[1] === 'genrsa') {
                        var outIdx = args.indexOf('-out');
                        if (outIdx === -1 || !args[outIdx+1]) { printTerm('openssl: missing -out argument'); break; }
                        var outFile = args[outIdx+1];
                        
                        printTerm('Generating RSA private key, 2048 bit long modulus...');
                        printTerm('.......................................................................+++++');
                        printTerm('............+++++');
                        printTerm('e is 65537 (0x010001)');
                        
                        setTimeout(() => {
                            vfs[outFile] = "-----BEGIN RSA PRIVATE KEY-----\nMIIEpAIBAAKCAQEA..." + Math.random().toString(36).substring(2) + "...\n-----END RSA PRIVATE KEY-----";
                            renderFiles();
                        }, 500);
                        
                    } else if (args[1] === 'rsa') {
                        var inIdx = args.indexOf('-in');
                        var puboutIdx = args.indexOf('-pubout');
                        var redirectIdx = args.indexOf('>');
                        
                        if (inIdx === -1 || !args[inIdx+1]) { printTerm('openssl: missing -in argument'); break; }
                        if (puboutIdx === -1) { printTerm('openssl: missing -pubout argument'); break; }
                        if (redirectIdx === -1 || !args[redirectIdx+1]) { printTerm('openssl: missing redirect > output'); break; }
                        
                        var inFile = args[inIdx+1];
                        var outFile = args[redirectIdx+1];
                        
                        if (!vfs[inFile]) {
                            printTerm(`Can't open ${inFile} for reading, No such file or directory`);
                            break;
                        }
                        
                        printTerm('writing RSA key');
                        setTimeout(() => {
                            vfs[outFile] = "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0B..." + Math.random().toString(36).substring(2) + "...\n-----END PUBLIC KEY-----";
                            renderFiles();
                        }, 300);
                    } else {
                        printTerm('openssl: invalid command. Try "openssl enc", "openssl genrsa", or "openssl rsa"');
                    }
                    break;
                default:
                    printTerm(command + ': command not found');
            }
        }
    });
    
    // Focus input on click anywhere in terminal
    document.querySelector('.flex-1.border-r').addEventListener('click', function() {
        elInput.focus();
    });
};
