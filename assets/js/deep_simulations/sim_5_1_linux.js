(function() {
    const container = document.getElementById('deep-sim-linux-container');
    if (!container) return;

    let state = {
        perms: {
            u: { r: true, w: true, x: false }, // User
            g: { r: true, w: false, x: false }, // Group
            o: { r: true, w: false, x: false }  // Other
        },
        filename: "secret_plan.txt"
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
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[500px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .perm-box { display: flex; flex-direction: column; align-items: center; background: rgba(0,0,0,0.3); border: 1px solid #475569; border-radius: 8px; padding: 10px; width: 30%; }
                    
                    .chk-wrapper { display: flex; align-items: center; gap: 8px; margin: 4px 0; cursor: pointer; }
                    .chk { appearance: none; width: 20px; height: 20px; border: 2px solid #64748b; border-radius: 4px; background: #1e293b; cursor: pointer; position: relative; transition: all 0.2s; }
                    .chk:checked { background: #10b981; border-color: #10b981; }
                    .chk:checked::after { content: '✔'; position: absolute; color: white; font-size: 14px; top: -1px; left: 3px; font-weight: bold; }
                    
                    .term-window { background: #000; border-radius: 8px; border: 1px solid #334155; padding: 10px; font-family: monospace; overflow: hidden; }
                    .term-header { display: flex; gap: 6px; margin-bottom: 10px; }
                    .term-dot { width: 12px; height: 12px; border-radius: 50%; }
                    .term-dot.r { background: #ef4444; }
                    .term-dot.y { background: #f59e0b; }
                    .term-dot.g { background: #10b981; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fab fa-linux text-yellow-500"></i> הרשאות בלינוקס (Chmod Calculator)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Terminal & Visual -->
                    <div class="lg:w-1/2 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl">
                            <h4 class="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-1">תצוגת הטרמינל (ls -l)</h4>
                            <div class="term-window">
                                <div class="term-header">
                                    <div class="term-dot r"></div><div class="term-dot y"></div><div class="term-dot g"></div>
                                </div>
                                <div class="text-green-400">user@ubuntu:~$ ls -l</div>
                                <div class="text-slate-300 mt-2">
                                    <span id="lx-perms-str" class="text-emerald-400 font-bold">-rw-r--r--</span> 
                                    1 alice staff 1024 Aug 23 10:00 <span class="text-white">${state.filename}</span>
                                </div>
                                <div class="text-green-400 mt-2">user@ubuntu:~$ <span id="lx-chmod-cmd" class="text-yellow-300"></span><span class="animate-pulse">_</span></div>
                            </div>
                        </div>
                        
                        <div class="glass-panel p-4 rounded-xl flex-1 flex flex-col justify-center items-center">
                            <div class="text-6xl text-slate-600 mb-2"><i class="fas fa-file-alt"></i></div>
                            <div class="font-mono font-bold text-xl text-white">${state.filename}</div>
                            <div class="flex gap-4 mt-4 w-full justify-center">
                                <div class="text-center">
                                    <div class="text-xs text-slate-400">Owner (u)</div>
                                    <div class="text-2xl font-bold text-teal-400" id="lx-octal-u">6</div>
                                </div>
                                <div class="text-center">
                                    <div class="text-xs text-slate-400">Group (g)</div>
                                    <div class="text-2xl font-bold text-emerald-400" id="lx-octal-g">4</div>
                                </div>
                                <div class="text-center">
                                    <div class="text-xs text-slate-400">Other (o)</div>
                                    <div class="text-2xl font-bold text-amber-400" id="lx-octal-o">4</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Checkboxes -->
                    <div class="lg:w-1/2 glass-panel p-6 rounded-xl flex flex-col">
                        <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2">עריכת הרשאות</h4>
                        
                        <div class="flex justify-between gap-2 h-full">
                            
                            <!-- User -->
                            <div class="perm-box border-t-4 border-t-teal-500">
                                <div class="font-bold text-teal-400 mb-4">User (u)</div>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="u" data-perm="r"> <span>Read (4)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="u" data-perm="w"> <span>Write (2)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="u" data-perm="x"> <span>Execute (1)</span></label>
                            </div>

                            <!-- Group -->
                            <div class="perm-box border-t-4 border-t-emerald-500">
                                <div class="font-bold text-emerald-400 mb-4">Group (g)</div>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="g" data-perm="r"> <span>Read (4)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="g" data-perm="w"> <span>Write (2)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="g" data-perm="x"> <span>Execute (1)</span></label>
                            </div>

                            <!-- Other -->
                            <div class="perm-box border-t-4 border-t-amber-500">
                                <div class="font-bold text-amber-400 mb-4">Other (o)</div>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="o" data-perm="r"> <span>Read (4)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="o" data-perm="w"> <span>Write (2)</span></label>
                                <label class="chk-wrapper w-full text-slate-300"><input type="checkbox" class="chk lx-chk" data-target="o" data-perm="x"> <span>Execute (1)</span></label>
                            </div>

                        </div>
                        
                        <div class="mt-6 bg-slate-800 p-3 rounded text-sm text-slate-400 border border-slate-700">
                            <strong>טיפ:</strong> כל הרשאה מיוצגת על ידי ביט. Read=4, Write=2, Execute=1. הסכום הכולל נותן את הייצוג האוקטלי (למשל 755).
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.chks = document.querySelectorAll('.lx-chk');
        dom.permsStr = document.getElementById('lx-perms-str');
        dom.chmodCmd = document.getElementById('lx-chmod-cmd');
        
        dom.octalU = document.getElementById('lx-octal-u');
        dom.octalG = document.getElementById('lx-octal-g');
        dom.octalO = document.getElementById('lx-octal-o');
    }

    function bindEvents() {
        dom.chks.forEach(chk => {
            chk.addEventListener('change', (e) => {
                const target = e.target.dataset.target;
                const perm = e.target.dataset.perm;
                state.perms[target][perm] = e.target.checked;
                updateUI();
            });
        });
    }

    function getOctal(pObj) {
        let sum = 0;
        if(pObj.r) sum += 4;
        if(pObj.w) sum += 2;
        if(pObj.x) sum += 1;
        return sum;
    }

    function getStr(pObj) {
        let str = "";
        str += pObj.r ? "r" : "-";
        str += pObj.w ? "w" : "-";
        str += pObj.x ? "x" : "-";
        return str;
    }

    function updateUI() {
        // Sync checkboxes with state
        dom.chks.forEach(chk => {
            const target = chk.dataset.target;
            const perm = chk.dataset.perm;
            chk.checked = state.perms[target][perm];
        });

        // Calculate values
        const oU = getOctal(state.perms.u);
        const oG = getOctal(state.perms.g);
        const oO = getOctal(state.perms.o);
        
        const sU = getStr(state.perms.u);
        const sG = getStr(state.perms.g);
        const sO = getStr(state.perms.o);

        const fullStr = "-" + sU + sG + sO;
        const fullOctal = "" + oU + oG + oO;

        // Update DOM
        dom.octalU.innerText = oU;
        dom.octalG.innerText = oG;
        dom.octalO.innerText = oO;

        dom.permsStr.innerText = fullStr;
        dom.chmodCmd.innerText = `chmod ${fullOctal} ${state.filename}`;
    }

    init();
})();
