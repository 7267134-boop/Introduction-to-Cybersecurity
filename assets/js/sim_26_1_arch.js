// sim_26_1_arch.js
// Interactive Simulation: Windows Security Architecture (Logon & Tokens)

window.initArchSim = function() {
    var container = document.getElementById('sim_container_26_1');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden p-4 gap-4">
            
            <!-- Left Panel: Logon Form -->
            <div class="w-1/3 bg-slate-800 rounded-xl border border-slate-700 flex flex-col items-center justify-center p-6 shadow-lg z-10 relative">
                <div class="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center mb-6 border-4 border-blue-500/30">
                    <i class="fab fa-windows text-4xl text-blue-400"></i>
                </div>
                <h3 class="text-xl font-bold text-white mb-6">Windows Logon</h3>
                
                <div class="w-full space-y-4">
                    <div>
                        <label class="block text-xs text-slate-400 mb-1">Username</label>
                        <input type="text" id="sim1-user" class="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-blue-500" value="admin">
                    </div>
                    <div>
                        <label class="block text-xs text-slate-400 mb-1">Password</label>
                        <input type="password" id="sim1-pass" class="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-blue-500" value="123456">
                    </div>
                    <div>
                        <label class="block text-xs text-slate-400 mb-1">Logon to:</label>
                        <select id="sim1-domain" class="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-blue-500">
                            <option value="local">LOCAL-PC (Workgroup)</option>
                            <option value="domain">CORP (Active Directory)</option>
                        </select>
                    </div>
                    <button id="sim1-btn-logon" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded mt-2 transition-colors">
                        Sign In
                    </button>
                </div>
                <div id="sim1-error" class="text-rose-400 text-xs mt-4 h-4 opacity-0 transition-opacity">Invalid credentials</div>
            </div>

            <!-- Middle/Right Panel: Architecture Visualizer -->
            <div class="flex-1 bg-slate-950 rounded-xl border border-slate-800 p-4 relative flex flex-col justify-between">
                
                <div class="text-center text-slate-500 font-bold mb-2 uppercase tracking-widest text-xs">Security Subsystem</div>
                
                <div class="flex-1 relative flex items-center justify-center">
                    
                    <!-- LSA Core -->
                    <div id="sim1-lsa" class="absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 bg-indigo-900/40 border-2 border-indigo-500 p-4 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.2)] text-center transition-all duration-300 w-32 z-20">
                        <i class="fas fa-shield-alt text-3xl text-indigo-400 mb-2"></i>
                        <div class="font-bold text-white">LSA</div>
                        <div class="text-[10px] text-indigo-300">Local Security Authority</div>
                    </div>

                    <!-- Flow lines -->
                    <div class="absolute inset-0 pointer-events-none z-10" id="sim1-svg-container">
                        <svg class="w-full h-full">
                            <!-- LSA to SAM line -->
                            <path d="M 33% 50% L 75% 25%" stroke="#334155" stroke-width="2" stroke-dasharray="4" fill="none" id="line-sam"/>
                            <!-- LSA to AD line -->
                            <path d="M 33% 50% L 75% 75%" stroke="#334155" stroke-width="2" stroke-dasharray="4" fill="none" id="line-ad"/>
                        </svg>
                    </div>

                    <!-- SAM Database -->
                    <div id="sim1-sam" class="absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2 bg-slate-800 border-2 border-slate-600 p-4 rounded-xl text-center transition-all duration-300 w-32 z-20">
                        <i class="fas fa-database text-3xl text-slate-400 mb-2"></i>
                        <div class="font-bold text-white">SAM</div>
                        <div class="text-[10px] text-slate-400">Local Accounts</div>
                    </div>

                    <!-- Active Directory -->
                    <div id="sim1-ad" class="absolute top-3/4 right-1/4 transform translate-x-1/2 -translate-y-1/2 bg-slate-800 border-2 border-slate-600 p-4 rounded-xl text-center transition-all duration-300 w-32 z-20">
                        <i class="fas fa-server text-3xl text-slate-400 mb-2"></i>
                        <div class="font-bold text-white">AD DC</div>
                        <div class="text-[10px] text-slate-400">Kerberos Auth</div>
                    </div>
                    
                    <!-- Token Generator (SRM) -->
                    <div id="sim1-token-box" class="absolute bottom-4 left-1/3 transform -translate-x-1/2 opacity-0 transition-opacity duration-500 z-30">
                        <div class="bg-emerald-900/40 border border-emerald-500 rounded-lg p-3 shadow-[0_0_20px_rgba(16,185,129,0.3)] min-w-[250px]">
                            <div class="text-emerald-400 font-bold text-xs mb-2 border-b border-emerald-500/30 pb-1">
                                <i class="fas fa-id-card mr-1"></i> Access Token Created
                            </div>
                            <div class="space-y-1 font-mono text-[10px]">
                                <div class="flex justify-between"><span class="text-slate-400">User SID:</span> <span class="text-white" id="tk-user">S-1-5-21...</span></div>
                                <div class="flex justify-between"><span class="text-slate-400">Group 1:</span> <span class="text-white">S-1-5-32-544 (Admins)</span></div>
                                <div class="flex justify-between"><span class="text-slate-400">Group 2:</span> <span class="text-white">S-1-5-32-545 (Users)</span></div>
                                <div class="flex justify-between mt-2 pt-1 border-t border-emerald-500/30"><span class="text-slate-400">Privileges:</span> <span class="text-amber-400">SeDebugPrivilege</span></div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Animation Particle -->
                    <div id="sim1-particle" class="absolute w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_10px_#60A5FA] opacity-0 z-40 transition-all duration-500 ease-in-out"></div>
                </div>

            </div>
        </div>
    `;

    container.innerHTML = html;

    var btnLogon = document.getElementById('sim1-btn-logon');
    var particle = document.getElementById('sim1-particle');
    var lsa = document.getElementById('sim1-lsa');
    var sam = document.getElementById('sim1-sam');
    var ad = document.getElementById('sim1-ad');
    var lineSam = document.getElementById('line-sam');
    var lineAd = document.getElementById('line-ad');
    var tokenBox = document.getElementById('sim1-token-box');
    var tkUser = document.getElementById('tk-user');
    var errorMsg = document.getElementById('sim1-error');
    
    // DB
    var localDb = { 'admin': '123456', 'guest': '' };
    var adDb = { 'ceo': 'corp123', 'admin': 'corp123' };

    btnLogon.addEventListener('click', function() {
        var user = document.getElementById('sim1-user').value.toLowerCase();
        var pass = document.getElementById('sim1-pass').value;
        var domain = document.getElementById('sim1-domain').value;
        
        btnLogon.disabled = true;
        btnLogon.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
        errorMsg.style.opacity = '0';
        tokenBox.style.opacity = '0';
        
        // Reset styles
        lsa.className = 'absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 bg-indigo-900/40 border-2 border-indigo-500 p-4 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.2)] text-center transition-all duration-300 w-32 z-20';
        sam.className = 'absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2 bg-slate-800 border-2 border-slate-600 p-4 rounded-xl text-center transition-all duration-300 w-32 z-20';
        ad.className = 'absolute top-3/4 right-1/4 transform translate-x-1/2 -translate-y-1/2 bg-slate-800 border-2 border-slate-600 p-4 rounded-xl text-center transition-all duration-300 w-32 z-20';
        lineSam.setAttribute('stroke', '#334155');
        lineAd.setAttribute('stroke', '#334155');

        // Start animation: Login form to LSA
        particle.style.left = '0%';
        particle.style.top = '50%';
        particle.style.opacity = '1';
        
        setTimeout(() => {
            particle.style.left = '33%'; // At LSA
            lsa.classList.add('scale-110', 'bg-indigo-700/50');
            
            setTimeout(() => {
                // Route to SAM or AD
                var targetLine = domain === 'local' ? lineSam : lineAd;
                var targetBox = domain === 'local' ? sam : ad;
                var topPos = domain === 'local' ? '25%' : '75%';
                
                targetLine.setAttribute('stroke', '#60A5FA');
                particle.style.left = '75%';
                particle.style.top = topPos;
                
                setTimeout(() => {
                    targetBox.classList.add('scale-110', 'bg-blue-900/40', 'border-blue-500');
                    targetBox.classList.remove('bg-slate-800', 'border-slate-600');
                    
                    // Verify logic
                    var isValid = false;
                    if (domain === 'local') {
                        if (localDb[user] === pass) isValid = true;
                    } else {
                        if (adDb[user] === pass) isValid = true;
                    }
                    
                    setTimeout(() => {
                        // Return trip
                        particle.style.left = '33%';
                        particle.style.top = '50%';
                        if (isValid) particle.style.backgroundColor = '#10B981'; // Green
                        else particle.style.backgroundColor = '#F43F5E'; // Red
                        
                        setTimeout(() => {
                            particle.style.opacity = '0';
                            targetBox.classList.remove('scale-110');
                            lsa.classList.remove('scale-110');
                            
                            btnLogon.disabled = false;
                            btnLogon.innerHTML = 'Sign In';
                            
                            if (isValid) {
                                lsa.className = 'absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 bg-emerald-900/40 border-2 border-emerald-500 p-4 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.3)] text-center transition-all duration-300 w-32 z-20';
                                
                                // Show Token
                                var sidPrefix = domain === 'local' ? 'S-1-5-21-111-222-333-' : 'S-1-5-21-999-888-777-';
                                var rid = Math.floor(Math.random() * 1000) + 1000;
                                tkUser.textContent = sidPrefix + rid;
                                tokenBox.style.opacity = '1';
                                
                            } else {
                                lsa.className = 'absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 bg-rose-900/40 border-2 border-rose-500 p-4 rounded-xl shadow-[0_0_15px_rgba(244,63,94,0.3)] text-center transition-all duration-300 w-32 z-20';
                                errorMsg.style.opacity = '1';
                            }
                            
                            // reset particle color
                            setTimeout(() => { particle.style.backgroundColor = '#60A5FA'; }, 500);
                            
                        }, 500);
                        
                    }, 800); // DB processing time
                    
                }, 500); // Travel to DB
                
            }, 600); // Travel to LSA
        }, 100);
    });
};
