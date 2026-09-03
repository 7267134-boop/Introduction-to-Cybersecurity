// sim_27_4_tpm.js
// Interactive Simulation: TPM Measured Boot & Sealing

window.initTpmSim = function() {
    var container = document.getElementById('sim_container_27_4');
    if (!container) return;
    container.innerHTML = '';

    var html = `
        <div class="flex flex-col h-full w-full bg-slate-900 text-slate-300 font-sans text-sm relative overflow-hidden">
            
            <div class="flex-1 flex p-4 gap-4">
                <!-- Left: Control Panel -->
                <div class="w-1/3 bg-slate-800 rounded-xl border border-slate-700 flex flex-col p-4 shadow-lg">
                    <h3 class="text-white font-bold mb-4 border-b border-slate-700 pb-2"><i class="fas fa-power-off text-amber-400 mr-2"></i> Power Controls</h3>
                    
                    <button id="sim4-btn-boot" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded mb-4 transition-colors shadow-md" onclick="window.sim4Boot()">
                        <i class="fas fa-play mr-2"></i> Start Boot Sequence
                    </button>
                    
                    <div class="border-t border-slate-700 pt-4 mt-2">
                        <h4 class="text-xs font-bold text-rose-400 mb-2 uppercase tracking-wider"><i class="fas fa-skull-crossbones mr-1"></i> Attacker Actions</h4>
                        <p class="text-xs text-slate-400 mb-3 leading-tight">Inject a rootkit into the OS Kernel before booting to see how the TPM reacts.</p>
                        <button id="sim4-btn-hack" class="w-full bg-slate-900 hover:bg-rose-900/50 border border-rose-500/50 text-rose-400 font-bold py-2 rounded text-xs transition-colors shadow-md" onclick="window.sim4Inject()">
                            <i class="fas fa-bug mr-2"></i> Inject Rootkit
                        </button>
                    </div>
                </div>

                <!-- Right: TPM Architecture -->
                <div class="w-2/3 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col shadow-lg">
                    <h3 class="text-white font-bold mb-4 border-b border-slate-800 pb-2"><i class="fas fa-microchip text-slate-400 mr-2"></i> TPM Internal State</h3>
                    
                    <div class="grid grid-cols-2 gap-4 flex-1">
                        <!-- PCR Registers -->
                        <div class="bg-slate-900 border border-slate-700 rounded-lg p-3">
                            <h4 class="text-xs font-bold text-slate-400 mb-2">PCR Registers (Measurements)</h4>
                            <div class="space-y-2 font-mono text-[10px]">
                                <div class="flex justify-between items-center bg-slate-800 px-2 py-1.5 rounded">
                                    <span class="text-slate-500">PCR[0] (BIOS)</span>
                                    <span id="sim4-pcr0" class="text-emerald-400">00000000...</span>
                                </div>
                                <div class="flex justify-between items-center bg-slate-800 px-2 py-1.5 rounded">
                                    <span class="text-slate-500">PCR[2] (Option ROM)</span>
                                    <span id="sim4-pcr2" class="text-emerald-400">00000000...</span>
                                </div>
                                <div class="flex justify-between items-center bg-slate-800 px-2 py-1.5 rounded">
                                    <span class="text-slate-500">PCR[4] (OS Kernel)</span>
                                    <span id="sim4-pcr4" class="text-emerald-400">00000000...</span>
                                </div>
                            </div>
                        </div>

                        <!-- Sealed Data -->
                        <div class="bg-slate-900 border border-slate-700 rounded-lg p-3 flex flex-col">
                            <h4 class="text-xs font-bold text-slate-400 mb-2">Sealed Storage</h4>
                            <div class="flex-1 border-2 border-dashed border-slate-700 rounded flex flex-col items-center justify-center p-2 relative overflow-hidden" id="sim4-vault">
                                <i class="fas fa-lock text-4xl text-slate-600 mb-2" id="sim4-lock-icon"></i>
                                <div class="text-xs font-bold text-slate-500 text-center" id="sim4-vault-text">BitLocker Key<br>(Sealed)</div>
                                
                                <div class="mt-2 text-[9px] text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                                    Policy: PCR[4] == <span class="text-emerald-500">A8F3...</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bottom: Boot Log -->
            <div class="bg-black border-t border-slate-800 p-3 h-40 overflow-y-auto font-mono text-[11px] leading-relaxed flex flex-col" id="sim4-log">
                <div class="text-slate-600">Power off. Waiting for boot command...</div>
            </div>
            
        </div>
    `;

    container.innerHTML = html;

    var elLog = document.getElementById('sim4-log');
    var elPcr0 = document.getElementById('sim4-pcr0');
    var elPcr2 = document.getElementById('sim4-pcr2');
    var elPcr4 = document.getElementById('sim4-pcr4');
    var elVault = document.getElementById('sim4-vault');
    var elLockIcon = document.getElementById('sim4-lock-icon');
    var elVaultText = document.getElementById('sim4-vault-text');
    var elBtnBoot = document.getElementById('sim4-btn-boot');
    var elBtnHack = document.getElementById('sim4-btn-hack');

    var isHacked = false;
    var expectedKernelHash = "A8F39C92";
    var hackedKernelHash = "DEADBEEF";

    function log(msg, colorClass) {
        var d = document.createElement('div');
        d.className = `${colorClass || 'text-slate-300'}`;
        d.innerHTML = msg;
        elLog.appendChild(d);
        elLog.scrollTop = elLog.scrollHeight;
    }

    function resetUI() {
        elLog.innerHTML = '';
        elPcr0.textContent = "00000000...";
        elPcr0.className = "text-slate-600";
        elPcr2.textContent = "00000000...";
        elPcr2.className = "text-slate-600";
        elPcr4.textContent = "00000000...";
        elPcr4.className = "text-slate-600";
        
        elVault.className = "flex-1 border-2 border-dashed border-slate-700 rounded flex flex-col items-center justify-center p-2 relative overflow-hidden transition-all duration-500";
        elLockIcon.className = "fas fa-lock text-4xl text-slate-600 mb-2 transition-all duration-500";
        elLockIcon.classList.remove('fa-lock-open', 'text-emerald-400', 'text-rose-500');
        elVaultText.innerHTML = "BitLocker Key<br>(Sealed)";
        elVaultText.className = "text-xs font-bold text-slate-500 text-center";
    }

    window.sim4Inject = function() {
        if (elBtnBoot.disabled) return;
        isHacked = true;
        elBtnHack.innerHTML = '<i class="fas fa-check mr-2"></i> Rootkit Injected';
        elBtnHack.classList.replace('text-rose-400', 'text-rose-200');
        elBtnHack.classList.replace('bg-slate-900', 'bg-rose-900');
        log('[Attacker] Malicious code injected into OS Kernel partition.', 'text-rose-500 font-bold');
    };

    window.sim4Boot = function() {
        elBtnBoot.disabled = true;
        elBtnHack.disabled = true;
        resetUI();
        
        log('>>> POWER ON', 'text-white font-bold');
        
        // Step 1: BIOS
        setTimeout(() => {
            log('[CRTM] Measuring BIOS/UEFI firmware...');
            elPcr0.textContent = "7C8A2B11";
            elPcr0.className = "text-amber-400";
            log('[TPM] PCR[0] updated: <span class="text-amber-400">7C8A2B11</span>');
        }, 800);

        // Step 2: Option ROMs
        setTimeout(() => {
            log('[BIOS] Measuring hardware option ROMs...');
            elPcr2.textContent = "11F9D4E2";
            elPcr2.className = "text-amber-400";
            log('[TPM] PCR[2] updated: <span class="text-amber-400">11F9D4E2</span>');
        }, 1600);

        // Step 3: Kernel
        setTimeout(() => {
            log('[Bootloader] Measuring OS Kernel...');
            if (isHacked) {
                log('[Bootloader] Kernel hash calculated as: <span class="text-rose-500">DEADBEEF</span> (Tampered!)', 'text-rose-400 font-bold');
                elPcr4.textContent = hackedKernelHash;
                elPcr4.className = "text-rose-500 font-bold";
                log('[TPM] PCR[4] updated: <span class="text-rose-500">DEADBEEF</span>');
            } else {
                log('[Bootloader] Kernel hash calculated as: <span class="text-emerald-400">A8F39C92</span> (Clean)', 'text-emerald-400');
                elPcr4.textContent = expectedKernelHash;
                elPcr4.className = "text-amber-400";
                log('[TPM] PCR[4] updated: <span class="text-amber-400">A8F39C92</span>');
            }
        }, 2600);

        // Step 4: Unseal Request
        setTimeout(() => {
            log('\n[OS Kernel] Requesting TPM to UNSEAL BitLocker Key...', 'text-blue-300 font-bold');
            log('[TPM] Evaluating sealing policy: Require PCR[4] == A8F39C92');
            
            if (isHacked) {
                log('[TPM] <span class="bg-rose-900 text-rose-100 px-1">POLICY FAILED</span>: PCR[4] is DEADBEEF. Integrity compromised!', 'text-rose-400 font-bold');
                log('[OS Kernel] Cannot mount encrypted drive. Boot halted.', 'text-rose-500 font-bold');
                
                elVault.className = "flex-1 border-2 border-solid border-rose-900 bg-rose-950/50 rounded flex flex-col items-center justify-center p-2 relative overflow-hidden transition-all duration-500";
                elLockIcon.className = "fas fa-lock text-4xl text-rose-500 mb-2";
                elVaultText.innerHTML = "ACCESS DENIED";
                elVaultText.className = "text-xs font-bold text-rose-400 text-center";

            } else {
                log('[TPM] <span class="bg-emerald-900 text-emerald-100 px-1">POLICY MATCHED</span>: PCRs match authorized state.', 'text-emerald-400 font-bold');
                log('[TPM] Unsealing BitLocker key...', 'text-amber-300');
                log('[OS Kernel] Drive mounted successfully. Boot complete.', 'text-emerald-500 font-bold');
                
                elVault.className = "flex-1 border-2 border-solid border-emerald-900 bg-emerald-950/50 rounded flex flex-col items-center justify-center p-2 relative overflow-hidden transition-all duration-500";
                elLockIcon.className = "fas fa-lock-open text-4xl text-emerald-400 mb-2";
                elVaultText.innerHTML = "Key Unsealed:<br><span class='font-mono text-emerald-300'>FA8B-29C1...</span>";
                elVaultText.className = "text-xs font-bold text-emerald-500 text-center";
            }
            
            // Reset for next run
            setTimeout(() => {
                elBtnBoot.disabled = false;
                elBtnHack.disabled = false;
                isHacked = false;
                elBtnHack.innerHTML = '<i class="fas fa-bug mr-2"></i> Inject Rootkit';
                elBtnHack.classList.replace('text-rose-200', 'text-rose-400');
                elBtnHack.classList.replace('bg-rose-900', 'bg-slate-900');
            }, 1000);
            
        }, 3800);
    };
};
