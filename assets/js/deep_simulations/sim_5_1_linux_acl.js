(function() {
    const container = document.getElementById('deep-sim-linux-container');
    if (!container) return;

    let perms = {
        u: { r: true, w: true, x: true },
        g: { r: true, w: false, x: true },
        o: { r: true, w: false, x: false }
    };

    function calculateOctal(group) {
        let val = 0;
        if (group.r) val += 4;
        if (group.w) val += 2;
        if (group.x) val += 1;
        return val;
    }

    function render() {
        const octalU = calculateOctal(perms.u);
        const octalG = calculateOctal(perms.g);
        const octalO = calculateOctal(perms.o);
        const octalString = `${octalU}${octalG}${octalO}`;

        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl p-6 md:p-10 shadow-2xl text-slate-200 border border-slate-700 relative overflow-hidden font-sans">
                <div class="absolute top-0 right-0 w-32 h-32 bg-orange-500 opacity-10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div class="absolute bottom-0 left-0 w-32 h-32 bg-blue-500 opacity-10 rounded-full blur-3xl -ml-10 -mb-10"></div>
                
                <h3 class="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                    <i class="fab fa-linux text-orange-400"></i> סימולטור הרשאות Linux (chmod)
                </h3>
                <p class="text-slate-400 mb-8 text-sm">לחצו על האותיות כדי להדליק/לכבות הרשאות, וראו כיצד הערך האוקטלי משתנה בהתאם.</p>

                <div class="flex flex-col md:flex-row gap-8 items-center justify-center mb-8">
                    <!-- Visual Representation -->
                    <div class="flex gap-4 direction-ltr" dir="ltr">
                        ${renderGroup('User (u)', perms.u, 'u', 'text-green-400', octalU)}
                        ${renderGroup('Group (g)', perms.g, 'g', 'text-blue-400', octalG)}
                        ${renderGroup('Others (o)', perms.o, 'o', 'text-red-400', octalO)}
                    </div>
                    
                    <div class="text-5xl font-mono font-bold text-white bg-slate-800 py-4 px-8 rounded-xl border border-slate-700 shadow-inner">
                        ${octalString}
                    </div>
                </div>

                <div class="bg-slate-800 rounded-xl p-5 border border-slate-700">
                    <h4 class="text-lg font-bold text-slate-300 mb-3 border-b border-slate-700 pb-2">משמעות ההרשאות כעת:</h4>
                    <ul class="space-y-2 text-sm">
                        <li><span class="text-green-400 font-bold w-20 inline-block">הבעלים:</span> ${describe(perms.u)}</li>
                        <li><span class="text-blue-400 font-bold w-20 inline-block">הקבוצה:</span> ${describe(perms.g)}</li>
                        <li><span class="text-red-400 font-bold w-20 inline-block">אחרים:</span> ${describe(perms.o)}</li>
                    </ul>
                    <div class="mt-4 pt-4 border-t border-slate-700 text-xs text-slate-500 font-mono text-left direction-ltr" dir="ltr">
                        > chmod ${octalString} file.txt
                    </div>
                </div>
            </div>
        `;

        // Add event listeners
        ['u', 'g', 'o'].forEach(group => {
            ['r', 'w', 'x'].forEach(perm => {
                const btn = document.getElementById(`btn-${group}-${perm}`);
                if (btn) {
                    btn.addEventListener('click', () => {
                        perms[group][perm] = !perms[group][perm];
                        render();
                    });
                }
            });
        });
    }

    function renderGroup(title, group, idPrefix, colorClass, octalVal) {
        return `
            <div class="flex flex-col items-center">
                <div class="text-xs text-slate-400 mb-2 uppercase tracking-wider">${title}</div>
                <div class="flex bg-slate-800 rounded-lg border border-slate-700 p-1 shadow-inner">
                    <button id="btn-${idPrefix}-r" class="w-12 h-14 flex items-center justify-center text-2xl font-mono font-bold rounded transition-all ${group.r ? colorClass + ' bg-slate-700 shadow-sm' : 'text-slate-600 hover:bg-slate-700/50'}">
                        ${group.r ? 'r' : '-'}
                    </button>
                    <button id="btn-${idPrefix}-w" class="w-12 h-14 flex items-center justify-center text-2xl font-mono font-bold rounded transition-all ${group.w ? colorClass + ' bg-slate-700 shadow-sm' : 'text-slate-600 hover:bg-slate-700/50'}">
                        ${group.w ? 'w' : '-'}
                    </button>
                    <button id="btn-${idPrefix}-x" class="w-12 h-14 flex items-center justify-center text-2xl font-mono font-bold rounded transition-all ${group.x ? colorClass + ' bg-slate-700 shadow-sm' : 'text-slate-600 hover:bg-slate-700/50'}">
                        ${group.x ? 'x' : '-'}
                    </button>
                </div>
                <div class="mt-2 text-sm font-bold ${colorClass}">=${octalVal}</div>
            </div>
        `;
    }

    function describe(group) {
        let acts = [];
        if (group.r) acts.push('קריאה');
        if (group.w) acts.push('כתיבה');
        if (group.x) acts.push('הרצה');
        
        if (acts.length === 0) return 'אין הרשאות כלל.';
        if (acts.length === 3) return 'גישה מלאה (קריאה, כתיבה והרצה).';
        return 'מורשה ל' + acts.join(' ול') + '.';
    }

    render();
})();
