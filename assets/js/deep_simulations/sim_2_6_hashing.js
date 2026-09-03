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
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[500px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .hash-char { display: inline-block; transition: all 0.2s; }
                    .hash-diff { color: #f43f5e; font-weight: bold; transform: scale(1.1); text-shadow: 0 0 5px rgba(244, 63, 94, 0.8); }
                    .hash-same { color: #10b981; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-fingerprint text-purple-500"></i> פונקציות גיבוב (Hashing) ואפקט המפולת
                    </h3>
                </div>

                <div class="flex-1 flex flex-col gap-6">
                    
                    <div class="text-sm text-slate-400 mb-2">
                        הקלד טקסט בשני השדות ושים לב מה קורה כשאתה משנה אפילו <span class="text-rose-400 font-bold">אות אחת בלבד</span>. פונקציית גיבוב אמיתית מייצרת פלט שונה לחלוטין (אפקט המפולת - Avalanche Effect).
                    </div>

                    <!-- Compare Section -->
                    <div class="flex flex-col lg:flex-row gap-6">
                        
                        <!-- Box 1 -->
                        <div class="flex-1 glass-panel rounded-xl p-6 border-blue-900/50 flex flex-col">
                            <h4 class="font-bold text-blue-400 mb-4 border-b border-blue-900/50 pb-2"><i class="fas fa-file-alt mr-2"></i> קובץ / הודעה 1</h4>
                            
                            <textarea id="hash-input-1" class="w-full h-24 bg-black border border-slate-600 rounded p-3 text-white font-mono text-sm resize-none focus:border-blue-500 outline-none mb-4">Hello World</textarea>
                            
                            <div class="mt-auto">
                                <div class="text-xs text-slate-400 mb-1">פלט הגיבוב (SHA-256 Simulation):</div>
                                <div id="hash-output-1" class="w-full min-h-[60px] bg-black border border-slate-700 rounded p-3 font-mono text-xs text-emerald-400 break-all leading-relaxed"></div>
                            </div>
                        </div>
                        
                        <!-- Box 2 -->
                        <div class="flex-1 glass-panel rounded-xl p-6 border-rose-900/50 flex flex-col">
                            <h4 class="font-bold text-rose-400 mb-4 border-b border-rose-900/50 pb-2"><i class="fas fa-file-alt mr-2"></i> קובץ / הודעה 2</h4>
                            
                            <textarea id="hash-input-2" class="w-full h-24 bg-black border border-slate-600 rounded p-3 text-white font-mono text-sm resize-none focus:border-rose-500 outline-none mb-4">hello World</textarea>
                            
                            <div class="mt-auto">
                                <div class="text-xs text-slate-400 mb-1 flex justify-between">
                                    <span>פלט הגיבוב:</span>
                                    <span id="hash-diff-counter" class="text-amber-400 font-bold bg-amber-900/30 px-2 rounded hidden">שינוי ב-X תווים</span>
                                </div>
                                <div id="hash-output-2" class="w-full min-h-[60px] bg-black border border-slate-700 rounded p-3 font-mono text-xs text-emerald-400 break-all leading-relaxed"></div>
                            </div>
                        </div>

                    </div>
                    
                    <!-- Properties Theory -->
                    <div class="glass-panel rounded-xl p-4 bg-slate-800 border-slate-600 mt-4">
                        <h4 class="font-bold text-amber-400 mb-2 border-b border-slate-700 pb-1 text-sm">תכונות חובה של פונקציית גיבוב קריפטוגרפית (One-Way Hash):</h4>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 mt-3">
                            <div class="bg-black/30 p-3 rounded">
                                <span class="text-blue-400 font-bold block mb-1">1. חד-כיווניות (One-Way)</span>
                                בלתי אפשרי מעשית לשחזר את הטקסט המקורי מתוך ה-Hash.
                            </div>
                            <div class="bg-black/30 p-3 rounded">
                                <span class="text-rose-400 font-bold block mb-1">2. עמידות להתנגשויות</span>
                                קשה מאוד למצוא שתי הודעות שונות לגמרי שייתנו את אותו ה-Hash.
                            </div>
                            <div class="bg-black/30 p-3 rounded">
                                <span class="text-emerald-400 font-bold block mb-1">3. אורך קבוע</span>
                                לא משנה מה אורך הקלט (מילה אחת או סרט של 4GB), הפלט תמיד באותו אורך (למשל 256 ביט).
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
