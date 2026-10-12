(function() {
    const container = document.getElementById('deep-sim-hashing-container');
    if (!container) return;

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateHashes();
    }

    // A simple, fast non-cryptographic hash for visual demonstration of Avalanche effect
    function demoHash(str) {
        if (str.length === 0) return "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"; // SHA256 of empty
        
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0, ch; i < str.length; i++) {
            ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
        h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
        h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        
        // We want a 64 char hex string to simulate SHA-256 visually
        const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
        const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
        
        // We do some shuffling based on the length and string to make it look highly variable
        let finalHex = p1 + p2;
        while(finalHex.length < 64) {
            h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
            finalHex += (h1 >>> 0).toString(16).padStart(8, '0');
        }
        
        return finalHex.substring(0, 64);
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-xl border border-slate-700 text-slate-700 font-medium font-sans p-3.5 md:p-4 overflow-hidden relative min-h-0 flex flex-col">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .hash-char { display: inline-block; transition: all 0.2s; }
                    .hash-diff { color: #f43f5e; font-weight: bold; transform: scale(1.1); text-shadow: 0 0 5px rgba(244, 63, 94, 0.8); }
                    .hash-same { color: #10b981; }
                </style>

                <div class="flex justify-between items-center mb-2 border-b border-slate-700 pb-1.5 shrink-0">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-fingerprint text-purple-500 text-sm"></i> פונקציות גיבוב (Hashing) ואפקט המפולת
                    </h3>
                </div>

                <div class="flex-1 flex flex-col gap-2.5">
                    
                    <div class="text-xs text-slate-600 mb-0.5">
                        הקלד טקסט בשני השדות ושים לב מה קורה כשאתה משנה אפילו <span class="text-rose-400 font-bold">אות אחת בלבד</span> (אפקט המפולת - Avalanche Effect).
                    </div>

                    <!-- Compare Section -->
                    <div class="flex flex-col lg:flex-row gap-3">
                        
                        <!-- Box 1 -->
                        <div class="flex-1 glass-panel rounded-xl p-3 border-teal-500/30 flex flex-col">
                            <h4 class="font-bold text-teal-900 font-bold mb-1.5 border-b border-teal-900/50 pb-1 text-xs"><i class="fas fa-file-alt mr-1"></i> קובץ / הודעה 1</h4>
                            
                            <textarea id="hash-input-1" class="w-full h-14 bg-black border border-slate-600 rounded p-2 text-white font-mono text-xs resize-none focus:border-teal-500 outline-none mb-2">Hello World</textarea>
                            
                            <div class="mt-auto">
                                <div class="text-[10px] text-slate-600 mb-0.5">פלט הגיבוב (SHA-256 Simulation):</div>
                                <div id="hash-output-1" class="w-full min-h-[38px] bg-black border border-slate-700 rounded p-2 font-mono text-[11px] text-emerald-900 font-bold break-all leading-tight"></div>
                            </div>
                        </div>
                        
                        <!-- Box 2 -->
                        <div class="flex-1 glass-panel rounded-xl p-3 border-rose-900/50 flex flex-col">
                            <h4 class="font-bold text-rose-400 mb-1.5 border-b border-rose-900/50 pb-1 text-xs"><i class="fas fa-file-alt mr-1"></i> קובץ / הודעה 2</h4>
                            
                            <textarea id="hash-input-2" class="w-full h-14 bg-black border border-slate-600 rounded p-2 text-white font-mono text-xs resize-none focus:border-rose-500 outline-none mb-2">hello World</textarea>
                            
                            <div class="mt-auto">
                                <div class="text-[10px] text-slate-600 mb-0.5 flex justify-between">
                                    <span>פלט הגיבוב:</span>
                                    <span id="hash-diff-counter" class="text-amber-900 font-bold font-bold bg-amber-900/30 px-1.5 py-0.5 rounded text-[10px] hidden">שינוי ב-X תווים</span>
                                </div>
                                <div id="hash-output-2" class="w-full min-h-[38px] bg-black border border-slate-700 rounded p-2 font-mono text-[11px] text-emerald-900 font-bold break-all leading-tight"></div>
                            </div>
                        </div>

                    </div>
                    
                    <!-- Properties Theory -->
                    <div class="glass-panel rounded-xl p-2.5 bg-slate-100 text-slate-800 border border-slate-200 border-slate-600 mt-1">
                        <h4 class="font-bold text-amber-900 font-bold mb-1 border-b border-slate-700 pb-0.5 text-xs">תכונות חובה של פונקציית גיבוב קריפטוגרפית (One-Way Hash):</h4>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] text-slate-700 font-medium mt-1.5">
                            <div class="bg-black/30 p-2 rounded">
                                <span class="text-teal-900 font-bold font-bold block mb-0.5">1. חד-כיווניות (One-Way)</span>
                                בלתי אפשרי מעשית לשחזר את הטקסט המקורי מתוך ה-Hash.
                            </div>
                            <div class="bg-black/30 p-2 rounded">
                                <span class="text-rose-400 font-bold block mb-0.5">2. עמידות להתנגשויות</span>
                                קשה מאוד למצוא שתי הודעות שונות לגמרי שייתנו את אותו ה-Hash.
                            </div>
                            <div class="bg-black/30 p-2 rounded">
                                <span class="text-emerald-900 font-bold font-bold block mb-0.5">3. אורך קבוע</span>
                                לא משנה מה אורך הקלט, הפלט תמיד באותו אורך (למשל 256 ביט).
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input1 = document.getElementById('hash-input-1');
        dom.input2 = document.getElementById('hash-input-2');
        dom.output1 = document.getElementById('hash-output-1');
        dom.output2 = document.getElementById('hash-output-2');
        dom.diffCounter = document.getElementById('hash-diff-counter');
    }

    function bindEvents() {
        dom.input1.addEventListener('input', updateHashes);
        dom.input2.addEventListener('input', updateHashes);
    }

    function updateHashes() {
        const val1 = dom.input1.value;
        const val2 = dom.input2.value;
        
        const hash1 = demoHash(val1);
        const hash2 = demoHash(val2);
        
        dom.output1.innerText = hash1;
        
        // Compare and highlight differences in hash2
        let html2 = "";
        let diffCount = 0;
        
        for (let i = 0; i < hash2.length; i++) {
            if (hash2[i] !== hash1[i]) {
                html2 += `<span class="hash-char hash-diff">${hash2[i]}</span>`;
                diffCount++;
            } else {
                html2 += `<span class="hash-char hash-same">${hash2[i]}</span>`;
            }
        }
        
        dom.output2.innerHTML = html2;
        
        if (diffCount > 0) {
            dom.diffCounter.innerText = `שינוי ב-${diffCount}/64 תווים (${Math.round((diffCount/64)*100)}%)`;
            dom.diffCounter.classList.remove('hidden');
        } else {
            dom.diffCounter.classList.add('hidden');
        }
    }

    init();
})();
