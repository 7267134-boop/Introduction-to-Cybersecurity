(function() {
    const container = document.getElementById('deep-sim-xss-container');
    if (!container) return;

    let state = {
        comments: [
            { id: 1, author: 'Alice', text: 'אתר נהדר! תודה על המידע.' },
            { id: 2, author: 'Bob', text: 'מתי יוצא העדכון הבא?' }
        ],
        currentUser: 'You',
        isSanitized: false // Can toggle defense
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        renderComments();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Comment Box */
                    .comment-box { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
                    .comment-author { font-weight: bold; color: #38bdf8; margin-bottom: 4px; font-size: 14px; }
                    .comment-text { color: #e2e8f0; font-size: 14px; word-wrap: break-word; }
                    
                    /* Mock Alert */
                    .mock-alert-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.8); z-index: 50; display: flex; items-center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity 0.3s; }
                    .mock-alert { background: #e2e8f0; border-radius: 8px; width: 300px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5); transform: translateY(-20px); transition: transform 0.3s; }
                    .mock-alert-header { background: #cbd5e1; padding: 10px 15px; color: #334155; font-size: 12px; display: flex; justify-content: space-between; align-items: center; }
                    .mock-alert-body { padding: 20px; color: #0f172a; text-align: center; display: flex; gap: 15px; align-items: center; }
                    .mock-alert-btn { display: block; width: calc(100% - 30px); margin: 0 auto 15px; padding: 8px; background: #10b981; color: white; text-align: center; border-radius: 4px; cursor: pointer; }
                    .mock-alert-btn:hover { background: #059669; }
                    
                    .show-alert { opacity: 1; pointer-events: auto; }
                    .show-alert .mock-alert { transform: translateY(0); }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-file-code text-orange-500"></i> Stored XSS (Cross-Site Scripting)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">הזרקת קוד זדוני לתוך מסד הנתונים של האתר, שיופעל על דפדפן של כל גולש שיצפה בעמוד.</p>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6 relative">
                    
                    <!-- Left: Form -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-slate-600 flex-1">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-pen mr-2 text-emerald-400"></i> הוספת תגובה (Guestbook)</h4>
                            
                            <textarea id="xss-input" class="w-full h-32 bg-slate-800 border border-slate-600 rounded p-3 text-white font-mono text-sm outline-none focus:border-orange-500 resize-none mb-4" placeholder="Write a comment here..."></textarea>
                            
                            <div class="flex gap-2 mb-4">
                                <button class="px-2 py-1 bg-slate-800 border border-slate-600 rounded text-[11px] hover:bg-slate-700 flex-1" onclick="document.getElementById('xss-input').value='<script>alert(\\'You are Hacked! Session: \\' + document.cookie)</script>'">הזרק סקריפט (XSS)</button>
                                <button class="px-2 py-1 bg-slate-800 border border-slate-600 rounded text-[11px] hover:bg-slate-700 flex-1" onclick="document.getElementById('xss-input').value='<img src=x onerror=\\'alert(\"XSS via Image tag!\")\\'>'">הזרק תמונה פגומה</button>
                            </div>
                            
                            <button id="xss-btn-submit" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded font-bold transition-colors">Post Comment</button>
                            
                            <!-- Defense Toggle -->
                            <div class="mt-8 bg-slate-800 border border-slate-700 rounded-lg p-4">
                                <div class="text-sm font-bold text-white mb-2 flex items-center justify-between">
                                    <span><i class="fas fa-shield-alt text-emerald-400 mr-2"></i> מנגנון הגנה: Sanitization</span>
                                    
                                    <label class="relative inline-flex items-center cursor-pointer">
                                      <input type="checkbox" id="xss-toggle-defense" class="sr-only peer">
                                      <div class="w-9 h-5 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                                    </label>
                                </div>
                                <div class="text-[10px] text-slate-400">כאשר דלוק, המערכת תמיר תווים מיוחדים לישויות HTML (כמו <code>&amp;lt;</code>) כדי למנוע הרצת קוד.</div>
                            </div>
                            
                        </div>
                    </div>

                    <!-- Right: Comments Feed (Victim's View) -->
                    <div class="lg:w-2/3 flex flex-col gap-4 relative">
                        
                        <div class="absolute top-2 right-2 bg-rose-900/80 text-rose-200 text-xs px-2 py-1 rounded border border-rose-700 z-10 font-bold">
                            Victim's Browser View <i class="fas fa-eye ml-1"></i>
                        </div>
                        
                        <div class="glass-panel p-6 rounded-xl flex-1 flex flex-col border border-slate-600 bg-slate-800 relative overflow-hidden" id="xss-feed-container">
                            <h4 class="font-bold text-white mb-4 border-b border-slate-700 pb-2 text-xl">Recent Comments</h4>
                            
                            <div id="xss-comments-list" class="flex-1 overflow-y-auto pr-2">
                                <!-- Comments injected here -->
                            </div>
                            
                        </div>
                    </div>
                    
                </div>
                
                <!-- Mock Browser Alert -->
                <div id="xss-mock-alert-container" class="mock-alert-overlay">
                    <div class="mock-alert">
                        <div class="mock-alert-header">
                            <span>The page at localhost says:</span>
                            <i class="fas fa-times text-slate-400 cursor-pointer" onclick="closeMockAlert()"></i>
                        </div>
                        <div class="mock-alert-body">
                            <i class="fas fa-exclamation-triangle text-3xl text-amber-500"></i>
                            <span id="xss-alert-text" class="font-bold"></span>
                        </div>
                        <div class="mock-alert-btn" onclick="closeMockAlert()">OK</div>
                    </div>
                </div>

            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('xss-input');
        dom.btnSubmit = document.getElementById('xss-btn-submit');
        dom.toggleDefense = document.getElementById('xss-toggle-defense');
        dom.commentsList = document.getElementById('xss-comments-list');
        
        dom.alertContainer = document.getElementById('xss-mock-alert-container');
        dom.alertText = document.getElementById('xss-alert-text');
    }

    function bindEvents() {
        dom.btnSubmit.addEventListener('click', postComment);
        dom.toggleDefense.addEventListener('change', (e) => {
            state.isSanitized = e.target.checked;
        });
        
        // Expose close function to global temporarily for inline onclick, 
        // but better to just use ID and event listener.
        window.closeMockAlert = function() {
            dom.alertContainer.classList.remove('show-alert');
            // Stop glitch effect if any
            dom.commentsList.parentElement.classList.remove('animate-pulse', 'border-rose-500');
        }
    }
    
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    function postComment() {
        const text = dom.input.value.trim();
        if (!text) return;
        
        // Save to DB
        const newId = state.comments.length + 1;
        state.comments.push({ id: newId, author: 'Attacker (You)', text: text });
        
        // Clear input
        dom.input.value = "";
        
        // Re-render feed
        renderComments();
    }
    
    function renderComments() {
        dom.commentsList.innerHTML = '';
        
        state.comments.forEach(comment => {
            let processedText = comment.text;
            
            if (state.isSanitized) {
                // DEFENSE ON: Escape HTML
                processedText = escapeHtml(processedText);
            }
            
            let isAttacker = comment.author === 'Attacker (You)';
            let authorClass = isAttacker ? 'text-rose-400' : 'text-emerald-400';
            
            // We need to carefully inject this.
            // If defense is OFF, we actually want to simulate the XSS visually.
            // But we can't let it run actual JS that breaks our IDE/Page.
            // So we will parse the text manually to look for <script> or <img onerror>.
            
            let htmlToInject = "";
            let triggerAlertMsg = "";
            
            if (!state.isSanitized) {
                // Simulated execution for safety
                // We check if it matches basic XSS patterns
                const scriptMatch = processedText.match(/<script>(.*?)<\/script>/i);
                const imgMatch = processedText.match(/<img[^>]+onerror=['"](.*?)['"][^>]*>/i);
                
                if (scriptMatch) {
                    // Extract alert message if it exists
                    const alertMatch = scriptMatch[1].match(/alert\((['"])(.*?)\1\)/i);
                    triggerAlertMsg = alertMatch ? alertMatch[2] : "XSS Executed!";
                    // Strip the script tag from visual display, just like a real browser would (it's hidden)
                    processedText = processedText.replace(/<script>(.*?)<\/script>/gi, "<span class='text-rose-500 italic text-xs'>[Script executed invisibly in DOM]</span>");
                }
                else if (imgMatch) {
                    const alertMatch = imgMatch[1].match(/alert\((['"])(.*?)\1\)/i);
                    triggerAlertMsg = alertMatch ? alertMatch[2] : "XSS Executed via Image!";
                    // Show broken image icon
                    processedText = processedText.replace(/<img[^>]+>/gi, "<i class='fas fa-image text-rose-500 text-3xl' title='Broken Image'></i>");
                }
            }
            
            dom.commentsList.innerHTML += `
                <div class="comment-box border ${isAttacker ? 'border-rose-900/50' : 'border-slate-600'}">
                    <div class="comment-author ${authorClass}"><i class="fas fa-user-circle mr-1"></i> ${comment.author}</div>
                    <div class="comment-text">${processedText}</div>
                </div>
            `;
            
            if (triggerAlertMsg) {
                // Fire the mock alert after rendering
                setTimeout(() => {
                    fireMockAlert(triggerAlertMsg);
                }, 500);
            }
        });
        
        // Scroll to bottom
        dom.commentsList.scrollTop = dom.commentsList.scrollHeight;
    }
    
    function fireMockAlert(msg) {
        dom.alertText.innerText = msg;
        dom.alertContainer.classList.add('show-alert');
        
        // Visual hacked effect on the victim's view
        dom.commentsList.parentElement.classList.add('animate-pulse', 'border-rose-500');
    }

    init();
})();
