// sim_26_5_crypto.js
// Interactive Simulation: BitLocker & TPM

window.initCryptoSim = function() {
    var container = document.getElementById('sim_container_26_5');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden">
            
            <!-- Left Side: Corp Laptop -->
            <div class="w-1/2 border-r border-slate-700 bg-slate-900 flex flex-col relative z-10 shadow-xl">
                <div class="p-4 border-b border-slate-800 bg-slate-800 flex justify-between items-center">
                    <h3 class="text-white font-bold text-lg"><i class="fas fa-laptop text-blue-400 mr-2"></i> Corporate Laptop</h3>
                    <button id="sim5-btn-encrypt" class="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-lg shadow-blue-500/20">
                        <i class="fas fa-lock mr-1"></i> Enable BitLocker
                    </button>
                </div>
                
                <div class="flex-1 p-6 flex flex-col items-center justify-center relative">
                    
                    <!-- Motherboard / TPM -->
                    <div class="w-full h-32 bg-emerald-900/20 border-2 border-emerald-800/50 rounded-xl mb-8 flex flex-col items-center justify-center relative shadow-inner">
                        <div class="absolute top-2 left-3 text-[10px] text-emerald-500 font-bold uppercase">Motherboard</div>
                        <div class="w-16 h-16 bg-slate-800 border-2 border-slate-600 rounded flex items-center justify-center text-xs font-bold flex-col shadow-lg z-20" id="sim5-tpm">
                            <i class="fas fa-microchip text-2xl text-emerald-400 mb-1"></i>
                            TPM
                        </div>
                        <!-- VMK (Key) inside TPM (hidden initially) -->
                        <div id="sim5-tpm-key" class="absolute bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg opacity-0 transition-opacity duration-300 transform translate-y-8 z-30">
                            <i class="fas fa-key mr-1"></i> VMK
                        </div>
                    </div>

                    <!-- Hard Drive -->
                    <div id="sim5-drive" class="w-64 h-32 bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl flex flex-col transition-all duration-700 ease-in-out cursor-grab active:cursor-grabbing relative z-40">
                        <div class="bg-slate-700 h-6 rounded-t-lg border-b border-slate-600 flex items-center px-3">
                            <i class="fas fa-hdd text-slate-400 text-xs mr-2"></i>
                            <span class="text-xs font-bold text-slate-300">C: Drive (Data)</span>
                        </div>
                        <div class="flex-1 p-3 flex gap-2 justify-center items-center">
                            <div class="sim5-file w-12 h-14 bg-white rounded border border-slate-300 flex flex-col items-center justify-center text-slate-800 shadow-sm transition-all duration-500">
                                <i class="fas fa-file-invoice-dollar text-xl text-emerald-600 mb-1"></i>
                            </div>
                            <div class="sim5-file w-12 h-14 bg-white rounded border border-slate-300 flex flex-col items-center justify-center text-slate-800 shadow-sm transition-all duration-500">
                                <i class="fas fa-file-word text-xl text-blue-600 mb-1"></i>
                            </div>
                            <div class="sim5-file w-12 h-14 bg-white rounded border border-slate-300 flex flex-col items-center justify-center text-slate-800 shadow-sm transition-all duration-500">
                                <i class="fas fa-image text-xl text-rose-600 mb-1"></i>
                            </div>
                        </div>
                        
                        <!-- Lock Overlay -->
                        <div id="sim5-drive-lock" class="absolute inset-0 bg-slate-900/80 backdrop-blur-sm rounded-xl flex items-center justify-center opacity-0 transition-opacity duration-500 pointer-events-none">
                            <i class="fas fa-lock text-4xl text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]"></i>
                        </div>
                    </div>

                    <!-- SATA Cable -->
                    <div id="sim5-cable-left" class="absolute w-2 h-16 bg-red-800/50 bottom-[40%] z-10 transition-opacity duration-300"></div>

                </div>
            </div>

            <!-- Right Side: Hacker PC -->
            <div class="w-1/2 bg-slate-950 flex flex-col relative z-10">
                <div class="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
                    <h3 class="text-rose-400 font-bold text-lg"><i class="fas fa-desktop text-rose-500 mr-2"></i> Hacker's Station</h3>
                    <button id="sim5-btn-steal" class="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors opacity-50 cursor-not-allowed">
                        <i class="fas fa-mask mr-1"></i> Steal Drive
                    </button>
                </div>
                
                <div class="flex-1 p-6 flex flex-col items-center justify-center relative">
                    <!-- Hacker Motherboard / No TPM -->
                    <div class="w-full h-32 bg-slate-900/50 border-2 border-slate-800/50 rounded-xl mb-8 flex flex-col items-center justify-center relative shadow-inner">
                        <div class="absolute top-2 left-3 text-[10px] text-slate-600 font-bold uppercase">Motherboard</div>
                        <div class="w-16 h-16 border-2 border-dashed border-rose-900 rounded flex items-center justify-center text-xs font-bold flex-col shadow-inner opacity-50">
                            <i class="fas fa-times text-xl text-rose-900 mb-1"></i>
                            No TPM
                        </div>
                    </div>

                    <!-- Drive Bay (Empty) -->
                    <div id="sim5-bay" class="w-64 h-32 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-600 text-xs font-bold">
                        <i class="fas fa-arrow-down mr-2"></i> Attach Drive Here
                    </div>
                </div>
            </div>

            <!-- System Log overlay -->
            <div id="sim5-log" class="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/90 border border-slate-700 text-slate-300 px-6 py-3 rounded-full text-xs font-mono shadow-2xl z-50 text-center transition-all duration-300 min-w-[300px]">
                Ready. Drive is currently UNENCRYPTED.
            </div>

        </div>
    `;

    container.innerHTML = html;

    var btnEncrypt = document.getElementById('sim5-btn-encrypt');
    var btnSteal = document.getElementById('sim5-btn-steal');
    var drive = document.getElementById('sim5-drive');
    var lockOverlay = document.getElementById('sim5-drive-lock');
    var tpmKey = document.getElementById('sim5-tpm-key');
    var elLog = document.getElementById('sim5-log');
    var files = document.querySelectorAll('.sim5-file');
    var cable = document.getElementById('sim5-cable-left');
    var bay = document.getElementById('sim5-bay');

    var isEncrypted = false;
    var isStolen = false;

    function setLog(msg, color) {
        elLog.innerHTML = msg;
        elLog.style.color = color || '#cbd5e1'; // slate-300
    }

    btnEncrypt.addEventListener('click', function() {
        if (isEncrypted) return;
        isEncrypted = true;
        
        btnEncrypt.disabled = true;
        btnEncrypt.classList.add('opacity-50', 'cursor-not-allowed');
        
        setLog('Encrypting drive...', '#60A5FA'); // blue-400
        
        // Step 1: Encrypt files visually
        files.forEach((f, i) => {
            setTimeout(() => {
                f.className = 'sim5-file w-12 h-14 bg-slate-900 rounded border border-slate-700 flex flex-col items-center justify-center text-slate-600 shadow-inner transition-all duration-500';
                f.innerHTML = '<i class="fas fa-file-code text-xl text-slate-600 mb-1"></i>';
            }, i * 300);
        });

        // Step 2: Show TPM Key
        setTimeout(() => {
            lockOverlay.style.opacity = '1';
            tpmKey.style.opacity = '1';
            drive.classList.add('border-blue-500', 'shadow-[0_0_15px_rgba(59,130,246,0.3)]');
            
            setLog('Drive encrypted. Volume Master Key (VMK) stored in TPM.', '#10B981'); // emerald-400
            
            // Enable Steal button
            btnSteal.classList.remove('opacity-50', 'cursor-not-allowed');
        }, 1500);
    });

    btnSteal.addEventListener('click', function() {
        if (!isEncrypted || isStolen) return;
        isStolen = true;
        
        btnSteal.disabled = true;
        btnSteal.classList.add('opacity-50', 'cursor-not-allowed');
        
        setLog('Powering off laptop and removing drive...', '#F59E0B'); // amber-500
        
        cable.style.opacity = '0';
        
        setTimeout(() => {
            // Move drive to right panel
            var rectBay = bay.getBoundingClientRect();
            var rectContainer = container.getBoundingClientRect();
            var targetX = rectBay.left - rectContainer.left;
            var targetY = rectBay.top - rectContainer.top;
            
            // Get original position relative to container
            var rectDrive = drive.getBoundingClientRect();
            var startX = rectDrive.left - rectContainer.left;
            var startY = rectDrive.top - rectContainer.top;
            
            // Apply absolute positioning to animate
            drive.style.position = 'absolute';
            drive.style.left = startX + 'px';
            drive.style.top = startY + 'px';
            drive.style.zIndex = '100';
            
            // Trigger reflow
            void drive.offsetWidth;
            
            // Move
            drive.style.left = targetX + 'px';
            drive.style.top = targetY + 'px';
            
            setLog('Attaching drive to Hacker PC...', '#F59E0B');
            
            setTimeout(() => {
                setLog('Booting Hacker PC... Requesting TPM Key...', '#F43F5E'); // rose-500
                
                setTimeout(() => {
                    setLog('<i class="fas fa-times-circle mr-1"></i> ACCESS DENIED: TPM missing. Key not found. Data remains locked.', '#F43F5E');
                    
                    // Flash drive red
                    drive.classList.remove('border-blue-500');
                    drive.classList.add('border-rose-500');
                    lockOverlay.innerHTML = '<i class="fas fa-lock text-4xl text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)] animate-pulse"></i>';
                    
                }, 1500);
            }, 800);

        }, 1000);
    });
};
