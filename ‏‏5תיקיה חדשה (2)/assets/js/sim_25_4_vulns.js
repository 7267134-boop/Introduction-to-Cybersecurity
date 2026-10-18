// sim_25_4_vulns.js
// Interactive Simulation: Buffer Overflow (BOF)
// Pedagogical simulation of how memory is overwritten

window.initBofSim = function() {
    var container = document.getElementById('sim_container_25_4');
    if (!container) return;
    container.innerHTML = '';
    
    var html = `
        <div class="flex flex-col md:flex-row h-full w-full bg-slate-900 text-slate-300 font-mono text-sm relative">
            
            <!-- Left Side: User Input and Code -->
            <div class="flex-1 flex flex-col p-4 border-r border-slate-700 bg-[#0f1219]">
                <div class="mb-4">
                    <h3 class="text-white font-bold mb-2 flex items-center text-rose-500"><i class="fas fa-bug mr-2"></i> התוכנה הפגיעה (C Code)</h3>
                    <div class="bg-slate-950 p-3 rounded border border-slate-800 text-[11px] leading-relaxed">
<span class="text-purple-400">void</span> <span class="text-blue-400">vulnerable_function</span>(<span class="text-purple-400">char</span> *user_input) {
    <span class="text-purple-400">char</span> buffer[<span class="text-orange-400">8</span>];
    <span class="text-slate-500">// סכנה! הפונקציה strcpy מעתיקה בלי לבדוק אורך!</span>
    <span class="text-blue-400">strcpy</span>(buffer, user_input);
}
                    </div>
                </div>
                
                <div class="flex-1 flex flex-col justify-end">
                    <div class="bg-slate-800 rounded-lg p-4 border border-rose-900/50 relative overflow-hidden">
                        <div class="absolute top-0 right-0 w-2 h-full bg-rose-500"></div>
                        <h4 class="text-white font-bold mb-3 text-xs uppercase tracking-wider">הזרקת קלט (Payload)</h4>
                        
                        <div class="flex gap-2 mb-3">
                            <button id="sim254-btn-safe" class="flex-1 bg-slate-700 hover:bg-slate-600 text-xs py-2 rounded transition">קלט תקין ("HELLO")</button>
                            <button id="sim254-btn-crash" class="flex-1 bg-slate-700 hover:bg-slate-600 text-xs py-2 rounded transition">קלט ארוך (קריסה)</button>
                            <button id="sim254-btn-exploit" class="flex-1 bg-rose-900 hover:bg-rose-800 text-rose-200 text-xs py-2 rounded border border-rose-500/50 transition">Shellcode ☠️</button>
                        </div>
                        
                        <div class="relative">
                            <input type="text" id="sim254-input" class="w-full bg-slate-950 border border-slate-700 rounded p-2 text-rose-400 font-mono text-xs focus:outline-none focus:border-rose-500" value="HELLO" readonly>
                        </div>
                        
                        <button id="sim254-btn-run" class="w-full mt-3 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded text-sm transition shadow-lg flex items-center justify-center gap-2">
                            <i class="fas fa-play"></i> הרץ תוכנה
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Right Side: Memory Stack -->
            <div class="w-64 bg-slate-950 p-4 flex flex-col relative overflow-hidden">
                <h3 class="text-white font-bold mb-4 text-center border-b border-slate-800 pb-2">מחסנית הזיכרון (Stack)</h3>
                
                <div class="flex-1 flex flex-col justify-center items-center gap-1 w-full relative z-10" id="sim254-stack">
                    
                    <!-- Return Address -->
                    <div class="w-full text-center mb-2">
                        <div class="text-[10px] text-slate-500 mb-1">0x0000FFFF</div>
                        <div id="sim254-mem-ret" class="w-full bg-indigo-900/40 border-2 border-indigo-500 text-indigo-300 font-bold py-2 rounded transition-all duration-500 text-xs flex flex-col">
                            <span>Return Address</span>
                            <span class="text-[10px] opacity-70 mt-1 font-mono tracking-widest" id="sim254-mem-ret-val">0x080484E6</span>
                        </div>
                        <div class="text-[9px] text-indigo-400 mt-1">לאן לחזור בסוף?</div>
                    </div>
                    
                    <div class="w-4 h-4 border-l-2 border-slate-700 my-1 mx-auto"></div>
                    
                    <!-- Saved Frame Pointer -->
                    <div class="w-full text-center mb-2">
                        <div class="text-[10px] text-slate-500 mb-1">0x0000FFF0</div>
                        <div id="sim254-mem-sfp" class="w-full bg-slate-800 border-2 border-slate-600 text-slate-400 py-1.5 rounded transition-all duration-500 text-xs">
                            Saved FP
                        </div>
                    </div>

                    <div class="w-4 h-4 border-l-2 border-slate-700 my-1 mx-auto"></div>
                    
                    <!-- Buffer (8 bytes) -->
                    <div class="w-full text-center">
                        <div class="text-[10px] text-slate-500 mb-1">0x0000FFE8 (Buffer - 8 Bytes)</div>
                        <div class="grid grid-cols-4 gap-1 w-full" id="sim254-buffer-cells">
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                            <div class="bg-emerald-900/30 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all duration-300">00</div>
                        </div>
                    </div>
                </div>
                
                <!-- Explosion/Success Effect -->
                <div id="sim254-effect" class="absolute inset-0 pointer-events-none flex items-center justify-center opacity-0 transition-opacity duration-300 z-20">
                    <div class="text-6xl text-white drop-shadow-[0_0_15px_rgba(255,255,255,1)]" id="sim254-effect-icon">💥</div>
                </div>
            </div>
            
            <!-- Pedagogical Overlay -->
            <div id="sim254-overlay" class="absolute inset-0 bg-slate-950/95 z-30 flex flex-col items-center justify-center p-8 backdrop-blur-md transition-opacity duration-300 opacity-0 pointer-events-none">
                <div class="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl max-w-2xl w-full transform translate-y-4 transition-transform duration-300 relative overflow-hidden" id="sim254-overlay-box">
                    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-purple-500"></div>
                    <div class="flex items-center gap-4 mb-6">
                        <div class="w-16 h-16 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-inner text-3xl" id="sim254-overlay-icon">
                            🧠
                        </div>
                        <div>
                            <h3 id="sim254-overlay-title" class="text-2xl font-bold text-white mb-1">הבנת שחיטת חוצץ</h3>
                            <p class="text-slate-400 text-sm">ניתוח פעולת הזיכרון</p>
                        </div>
                    </div>
                    
                    <div id="sim254-overlay-text" class="text-slate-300 text-base leading-relaxed mb-8 bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                        Explanation
                    </div>
                    
                    <div class="flex justify-end">
                        <button id="sim254-overlay-close" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-8 rounded-lg transition-colors shadow-lg">
                            הבנתי, חזור לסימולציה
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    var elInput = document.getElementById('sim254-input');
    var cells = document.getElementById('sim254-buffer-cells').children;
    var elSfp = document.getElementById('sim254-mem-sfp');
    var elRet = document.getElementById('sim254-mem-ret');
    var elRetVal = document.getElementById('sim254-mem-ret-val');
    var overlay = document.getElementById('sim254-overlay');
    var overlayBox = document.getElementById('sim254-overlay-box');
    var effect = document.getElementById('sim254-effect');
    var isRunning = false;
    
    // Reset Memory
    function resetMemory() {
        for (var i=0; i<8; i++) {
            cells[i].textContent = '00';
            cells[i].className = 'bg-slate-800 border border-slate-700 h-8 flex items-center justify-center text-slate-500 font-bold rounded transition-all duration-300';
        }
        elSfp.className = 'w-full bg-slate-800 border-2 border-slate-600 text-slate-400 py-1.5 rounded transition-all duration-500 text-xs';
        elSfp.textContent = 'Saved FP';
        elRet.className = 'w-full bg-indigo-900/40 border-2 border-indigo-500 text-indigo-300 font-bold py-2 rounded transition-all duration-500 text-xs flex flex-col';
        elRetVal.textContent = '0x080484E6';
        effect.classList.add('opacity-0');
    }
    
    resetMemory();
    
    document.getElementById('sim254-btn-safe').onclick = function() { elInput.value = "HELLO"; resetMemory(); };
    document.getElementById('sim254-btn-crash').onclick = function() { elInput.value = "A".repeat(16); resetMemory(); };
    document.getElementById('sim254-btn-exploit').onclick = function() { elInput.value = "\\x90\\x90\\x90\\x90\\x31\\xc0\\x50\\x68//sh\\x68/bin\\x89\\xe3\\x50\\x53\\x89\\xe1\\xb0\\x0b\\xcd\\x80AABBB\\xE8\\xFF\\xFF\\x00"; resetMemory(); };
    
    document.getElementById('sim254-overlay-close').onclick = function() {
        overlay.classList.add('opacity-0', 'pointer-events-none');
        overlayBox.classList.remove('scale-100', 'translate-y-0');
        overlayBox.classList.add('scale-95', 'translate-y-4');
        resetMemory();
    };
    
    function showExplanation(title, text, type) {
        document.getElementById('sim254-overlay-title').textContent = title;
        document.getElementById('sim254-overlay-text').innerHTML = text;
        
        var icon = document.getElementById('sim254-overlay-icon');
        if (type === 'safe') {
            icon.innerHTML = '✅';
            icon.className = 'w-16 h-16 rounded-xl bg-emerald-900/50 flex items-center justify-center border border-emerald-500 text-3xl shadow-[0_0_15px_rgba(16,185,129,0.3)]';
        } else if (type === 'crash') {
            icon.innerHTML = '💥';
            icon.className = 'w-16 h-16 rounded-xl bg-amber-900/50 flex items-center justify-center border border-amber-500 text-3xl shadow-[0_0_15px_rgba(245,158,11,0.3)]';
        } else if (type === 'exploit') {
            icon.innerHTML = '☠️';
            icon.className = 'w-16 h-16 rounded-xl bg-rose-900/50 flex items-center justify-center border border-rose-500 text-3xl shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse';
        }
        
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlayBox.classList.remove('scale-95', 'translate-y-4');
        overlayBox.classList.add('scale-100', 'translate-y-0');
    }
    
    document.getElementById('sim254-btn-run').onclick = function() {
        if (isRunning) return;
        isRunning = true;
        resetMemory();
        
        var val = elInput.value;
        var isSafe = val === "HELLO";
        var isCrash = val === "A".repeat(16);
        var isExploit = val.includes("\\x90");
        
        var index = 0;
        
        function animateChar() {
            if (index < 8) {
                // Fill buffer
                var char = isSafe && index >= val.length ? "00" : (isExploit ? "90" : "41");
                if (isSafe && index < val.length) char = val.charCodeAt(index).toString(16).toUpperCase();
                
                cells[index].textContent = char;
                cells[index].className = 'bg-emerald-500 border border-emerald-400 h-8 flex items-center justify-center text-white font-bold rounded shadow-[0_0_10px_rgba(16,185,129,0.5)] scale-110 transition-all';
                
                setTimeout(function() {
                    cells[index-1].className = 'bg-emerald-900/50 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all';
                }, 150);
                
                index++;
                setTimeout(animateChar, 150);
            } 
            else if (index >= 8 && index < 12 && !isSafe) {
                // Overwrite SFP
                if (index === 8) {
                    elSfp.className = 'w-full bg-rose-500 border-2 border-rose-400 text-white font-bold py-1.5 rounded shadow-[0_0_15px_rgba(244,63,94,0.8)] scale-105 transition-all text-xs';
                    elSfp.textContent = isExploit ? '0x42424242' : '0x41414141';
                }
                index++;
                setTimeout(animateChar, 100);
            }
            else if (index >= 12 && index < 16 && !isSafe) {
                // Overwrite RET
                if (index === 12) {
                    elSfp.className = 'w-full bg-rose-900/50 border-2 border-rose-500 text-rose-300 font-bold py-1.5 rounded transition-all text-xs';
                    elRet.className = 'w-full bg-rose-600 border-2 border-rose-400 text-white font-bold py-2 rounded shadow-[0_0_20px_rgba(244,63,94,1)] scale-110 transition-all text-xs flex flex-col z-20';
                    elRetVal.textContent = isExploit ? '0x00FFE8 (Buffer!)' : '0x41414141 (Junk!)';
                }
                index++;
                setTimeout(animateChar, 100);
            }
            else {
                // Finished copying
                if (index > 0 && index <= 8) {
                    cells[index-1].className = 'bg-emerald-900/50 border border-emerald-500/50 h-8 flex items-center justify-center text-emerald-400 font-bold rounded transition-all';
                }
                
                setTimeout(function() {
                    if (isSafe) {
                        showExplanation(
                            'הפעולה עברה בשלום', 
                            'הזנו למערכת מחרוזת של 5 תווים (H-E-L-L-O). מכיוון שהחוצץ בזיכרון הוקצה ל-8 תווים, היה לו מספיק מקום להכיל את הנתונים, ושאר התאים נותרו ריקים (00).<br><br>כאשר הפונקציה תסיים, היא תסתכל על <strong>Return Address</strong> המקורי ותחזור להריץ את התוכנה כרגיל.', 
                            'safe'
                        );
                    } else if (isCrash) {
                        effect.innerHTML = '<div class="text-6xl text-white drop-shadow-[0_0_15px_rgba(255,255,255,1)]">💥 SEGFAULT</div>';
                        effect.classList.remove('opacity-0');
                        
                        setTimeout(function() {
                            showExplanation(
                                'התוכנה קרסה! (Segmentation Fault)', 
                                'הזנו בכוונה 16 פעמים את האות A. מכיוון שהפונקציה <code>strcpy</code> עיוורת לגודל החוצץ, היא המשיכה לכתוב את התווים מחוץ לגבולות החוצץ (Overflow).<br><br>היא <strong>דרסה את כתובת החזרה</strong> עם הערך של האות A (הקוד ההקסדצימלי 41). כשהפונקציה מנסה כעת לחזור, היא תחפש כתובת בזיכרון <code>0x41414141</code> שלא קיימת - ומערכת ההפעלה תהרוג את התוכנה מיד.', 
                                'crash'
                            );
                        }, 1000);
                    } else if (isExploit) {
                        effect.innerHTML = '<div class="text-5xl text-rose-500 font-bold bg-black/80 px-4 py-2 rounded border border-rose-500 shadow-[0_0_30px_rgba(244,63,94,1)]">☠️ root@ubuntu# </div>';
                        effect.classList.remove('opacity-0');
                        
                        setTimeout(function() {
                            showExplanation(
                                'נפרצתם! (Shellcode Execution)', 
                                'זוהי האומנות של ההאקרים. הם לא מכניסים סתם "A" כדי להקריס. הם מכניסים מחרוזת מחושבת מאוד:<br><br><ol class="list-decimal list-inside mt-2 space-y-1 ml-2 text-sm"><li>הקלט מתחיל בפקודות NOP (0x90) - פקודות סרק שלא עושות כלום.</li><li>אחריהן מגיעה תוכנית קטנה שההאקר כתב (Shellcode) שתפקידה לפתוח חלון פקודות (Shell).</li><li>בסוף, בדיוק במיקום של ה-Return Address, ההאקר שם את הכתובת <strong>שמצביעה חזרה אל החוצץ עצמו</strong> (0x00FFE8).</li></ol><br>כשהפונקציה מסיימת, במקום לחזור לתוכנה הרגילה, היא קופצת חזרה לתוך החוצץ, <strong>ומריצה את הקוד הזדוני של ההאקר!</strong> אם התוכנה רצה כ-root (למשל SetUID), ההאקר פשוט קיבל שליטה מלאה על השרת.', 
                                'exploit'
                            );
                        }, 1500);
                    }
                    isRunning = false;
                }, 500);
            }
        }
        
        animateChar();
    };
};
