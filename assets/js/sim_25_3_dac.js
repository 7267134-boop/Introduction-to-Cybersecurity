// sim_25_3_dac.js
// Interactive Simulation: Linux DAC Permission Calculator

window.initDacSim = function() {
    var container = document.getElementById('sim_container_25_3');
    if (!container) return;
    container.innerHTML = '';
    
    var html = `
        <div class="flex flex-col h-full w-full bg-slate-900 text-slate-200 font-sans p-6 overflow-y-auto">
            
            <div class="flex flex-col md:flex-row gap-8 items-center justify-center mb-8">
                <!-- Permission Blocks -->
                <div class="flex flex-col gap-4">
                    
                    <!-- USER -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-blue-500/30 relative shadow-lg w-full max-w-sm">
                        <div class="absolute -top-3 right-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">בעלים (User)</div>
                        <div class="flex justify-between items-center mt-2 gap-4">
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-u-r" class="sr-only peer" checked onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Read (4)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-u-w" class="sr-only peer" checked onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Write (2)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-u-x" class="sr-only peer" onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Execute (1)</span>
                            </div>
                        </div>
                    </div>

                    <!-- GROUP -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-emerald-500/30 relative shadow-lg w-full max-w-sm mt-2">
                        <div class="absolute -top-3 right-4 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">קבוצה (Group)</div>
                        <div class="flex justify-between items-center mt-2 gap-4">
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-g-r" class="sr-only peer" checked onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Read (4)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-g-w" class="sr-only peer" onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Write (2)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-g-x" class="sr-only peer" onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Execute (1)</span>
                            </div>
                        </div>
                    </div>

                    <!-- OTHER -->
                    <div class="bg-slate-800 p-4 rounded-xl border border-orange-500/30 relative shadow-lg w-full max-w-sm mt-2">
                        <div class="absolute -top-3 right-4 bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">אחרים (Other)</div>
                        <div class="flex justify-between items-center mt-2 gap-4">
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-o-r" class="sr-only peer" checked onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Read (4)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-o-w" class="sr-only peer" onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Write (2)</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="dac-o-x" class="sr-only peer" onchange="window.updateDacCalc()">
                                    <div class="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                                </label>
                                <span class="text-xs mt-1 font-bold">Execute (1)</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Results Block -->
                <div class="flex-1 flex flex-col justify-center items-center gap-6 p-6">
                    <div class="text-center w-full">
                        <div class="text-slate-400 text-sm font-bold mb-2 uppercase tracking-widest">ייצוג מחרוזת (String)</div>
                        <div id="dac-string-result" class="font-mono text-4xl font-bold bg-slate-950 py-4 px-6 rounded-xl border border-slate-700 shadow-inner tracking-widest text-white">
                            -rw-r--r--
                        </div>
                    </div>
                    
                    <div class="text-center w-full mt-4">
                        <div class="text-slate-400 text-sm font-bold mb-2 uppercase tracking-widest">ייצוג אוקטלי (Octal)</div>
                        <div id="dac-octal-result" class="font-mono text-5xl font-black bg-slate-950 py-4 px-6 rounded-xl border border-slate-700 shadow-inner text-blue-400 tracking-[0.2em]">
                            644
                        </div>
                    </div>
                    
                    <div id="dac-explanation" class="mt-4 bg-slate-800/80 border border-blue-500/30 p-4 rounded-xl text-sm leading-relaxed text-blue-200 w-full max-w-sm text-center">
                        קובץ סטנדרטי: הבעלים יכול לקרוא ולכתוב, כולם יכולים לקרוא.
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    window.updateDacCalc = function() {
        var ur = document.getElementById('dac-u-r').checked;
        var uw = document.getElementById('dac-u-w').checked;
        var ux = document.getElementById('dac-u-x').checked;
        
        var gr = document.getElementById('dac-g-r').checked;
        var gw = document.getElementById('dac-g-w').checked;
        var gx = document.getElementById('dac-g-x').checked;
        
        var or = document.getElementById('dac-o-r').checked;
        var ow = document.getElementById('dac-o-w').checked;
        var ox = document.getElementById('dac-o-x').checked;
        
        // Calculate Octal
        var o_u = (ur?4:0) + (uw?2:0) + (ux?1:0);
        var o_g = (gr?4:0) + (gw?2:0) + (gx?1:0);
        var o_o = (or?4:0) + (ow?2:0) + (ox?1:0);
        var octal = "" + o_u + o_g + o_o;
        
        // Calculate String
        var str = "-";
        str += ur ? "r" : "-";
        str += uw ? "w" : "-";
        str += ux ? "x" : "-";
        str += gr ? "r" : "-";
        str += gw ? "w" : "-";
        str += gx ? "x" : "-";
        str += or ? "r" : "-";
        str += ow ? "w" : "-";
        str += ox ? "x" : "-";
        
        // Output
        document.getElementById('dac-octal-result').textContent = octal;
        
        // Format string with colors
        var coloredStr = '<span class="text-slate-500">-</span>';
        coloredStr += '<span class="text-blue-400">' + (ur?'r':'-') + (uw?'w':'-') + (ux?'x':'-') + '</span>';
        coloredStr += '<span class="text-emerald-400">' + (gr?'r':'-') + (gw?'w':'-') + (gx?'x':'-') + '</span>';
        coloredStr += '<span class="text-orange-400">' + (or?'r':'-') + (ow?'w':'-') + (ox?'x':'-') + '</span>';
        
        document.getElementById('dac-string-result').innerHTML = coloredStr;
        
        // Explanation
        var expl = document.getElementById('dac-explanation');
        if (octal === "777") {
            expl.innerHTML = '<span class="text-rose-400 font-bold"><i class="fas fa-radiation"></i> מסוכן מאוד!</span> לכולם מותר לקרוא, לכתוב ולהריץ את הקובץ. מתכון לאסון באבטחת מידע.';
            expl.className = "mt-4 bg-rose-900/30 border border-rose-500/50 p-4 rounded-xl text-sm leading-relaxed text-rose-200 w-full max-w-sm text-center";
        } else if (octal === "644") {
            expl.innerHTML = 'מצב נפוץ: בעלים קורא/כותב, כל השאר יכולים רק לקרוא.';
            expl.className = "mt-4 bg-slate-800/80 border border-blue-500/30 p-4 rounded-xl text-sm leading-relaxed text-blue-200 w-full max-w-sm text-center";
        } else if (octal === "755") {
            expl.innerHTML = 'מצב נפוץ לסקריפטים ותיקיות: הבעלים שולט לחלוטין, השאר יכולים לקרוא ולהריץ.';
            expl.className = "mt-4 bg-slate-800/80 border border-emerald-500/30 p-4 rounded-xl text-sm leading-relaxed text-emerald-200 w-full max-w-sm text-center";
        } else if (octal === "600") {
            expl.innerHTML = 'קובץ פרטי ומאובטח. רק הבעלים יכול לגשת אליו. מצוין למפתחות SSH פרטיים.';
            expl.className = "mt-4 bg-slate-800/80 border border-purple-500/30 p-4 rounded-xl text-sm leading-relaxed text-purple-200 w-full max-w-sm text-center";
        } else if (o_o > 0 && o_u === 0) {
            expl.innerHTML = 'הגדרה מוזרה! לבעלים אין הרשאות אבל לאחרים יש? ייתכן ומדובר בטעות הגדרה (Misconfiguration).';
            expl.className = "mt-4 bg-amber-900/30 border border-amber-500/50 p-4 rounded-xl text-sm leading-relaxed text-amber-200 w-full max-w-sm text-center";
        } else {
            expl.innerHTML = 'הגדרות הרשאה מותאמות אישית. שימו לב מי יכול לכתוב (w) לקובץ!';
            expl.className = "mt-4 bg-slate-800/80 border border-slate-600 p-4 rounded-xl text-sm leading-relaxed text-slate-300 w-full max-w-sm text-center";
        }
    };
    
    // Initial calc
    window.updateDacCalc();
};
