/**
 * Deep Simulation: Access Matrix, ACL, and Capability Lists
 * Module: sim_4_1_access_matrix.js
 * 
 * This simulation provides an interactive visualization of how an Access Matrix
 * is stored in memory, and allows the user to dynamically convert it into an 
 * Access Control List (ACL) or a Capability Ticket list.
 * 
 * Designed to meet the pedagogical depth requirement.
 */

const CIASimMatrixConfig = {
    containerId: 'deep-sim-matrix-container',
    version: '1.0.0',
    colors: {
        primary: '#4f46e5',
        acl: '#8b5cf6',
        capability: '#10b981',
        bgDark: '#0f172a',
        bgPanel: '#1e293b'
    }
};

const INLINE_STYLES_MATRIX = `
    .matrix-sim-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background-color: #0f172a; padding: 2rem; border-radius: 1rem; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); }
    .matrix-panel { background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(71, 85, 105, 0.5); border-radius: 1rem; overflow: hidden; }
    .matrix-cell { transition: all 0.3s ease; }
    .matrix-cell:hover { background-color: rgba(79, 70, 229, 0.2); transform: scale(1.05); }
    .matrix-btn { transition: all 0.2s; }
    .matrix-btn:hover { filter: brightness(1.2); transform: translateY(-2px); }
    .matrix-btn:active { transform: translateY(0); }
    
    .list-item { animation: slideIn 0.5s ease-out forwards; opacity: 0; transform: translateX(20px); }
    @keyframes slideIn { to { opacity: 1; transform: translateX(0); } }
`;

class MatrixSimulation {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.state = {
            view: 'matrix', // 'matrix', 'acl', 'capability'
            matrixData: [
                { subject: 'Alice', file1: 'R,W', file2: 'R', file3: '-', app1: 'X' },
                { subject: 'Bob', file1: 'R', file2: '-', file3: 'R,W', app1: '-' },
                { subject: 'Eve', file1: '-', file2: '-', file3: '-', app1: '-' }
            ],
            objects: ['file1', 'file2', 'file3', 'app1']
        };
        
        this.init();
    }
    
    init() {
        this.injectStyles();
        this.render();
    }
    
    injectStyles() {
        if (!document.getElementById('matrix-sim-styles')) {
            const style = document.createElement('style');
            style.id = 'matrix-sim-styles';
            style.textContent = INLINE_STYLES_MATRIX;
            document.head.appendChild(style);
        }
    }
    
    render() {
        this.container.innerHTML = \`
            <div class="matrix-sim-root" dir="rtl">
                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-table text-indigo-400"></i>
                        סימולטור מבני נתונים - בקרת גישה
                    </h3>
                    <div class="flex gap-3">
                        <button class="matrix-btn px-4 py-2 bg-indigo-600 rounded-lg text-white font-bold shadow-lg" id="btn-matrix">Access Matrix</button>
                        <button class="matrix-btn px-4 py-2 bg-purple-600 rounded-lg text-white font-bold shadow-lg" id="btn-acl">ACL (By Object)</button>
                        <button class="matrix-btn px-4 py-2 bg-emerald-600 rounded-lg text-white font-bold shadow-lg" id="btn-cap">Capability (By Subject)</button>
                    </div>
                </div>
                
                <div class="flex gap-6">
                    <div class="w-1/3 bg-slate-800 p-5 rounded-xl border border-slate-700 h-[400px] flex flex-col justify-center">
                        <div id="sim-explanation" class="text-slate-300 text-lg leading-relaxed">
                            <!-- Explanation goes here -->
                        </div>
                    </div>
                    
                    <div class="w-2/3 matrix-panel h-[400px] p-6 relative flex flex-col items-center justify-center bg-slate-900" id="sim-display">
                        <!-- Content goes here -->
                    </div>
                </div>
            </div>
        \`;
        
        document.getElementById('btn-matrix').addEventListener('click', () => this.setView('matrix'));
        document.getElementById('btn-acl').addEventListener('click', () => this.setView('acl'));
        document.getElementById('btn-cap').addEventListener('click', () => this.setView('capability'));
        
        this.updateDisplay();
    }
    
    setView(view) {
        this.state.view = view;
        this.updateDisplay();
    }
    
    updateDisplay() {
        const display = document.getElementById('sim-display');
        const exp = document.getElementById('sim-explanation');
        
        if (this.state.view === 'matrix') {
            exp.innerHTML = \`
                <h4 class="text-xl font-bold text-indigo-400 mb-4">מטריצת גישה (Access Matrix)</h4>
                <p class="mb-4">כל שורה מייצגת משתמש (Subject) וכל עמודה מייצגת משאב (Object).</p>
                <p class="text-rose-400 font-bold bg-rose-900/30 p-3 rounded-lg border border-rose-800/50">
                    <i class="fas fa-exclamation-triangle"></i> שים לב לכמות התאים הריקים (-). במערכת אמיתית עם מיליוני קבצים, המטריצה דלילה (Sparse) ומבזבזת זיכרון רב!
                </p>
            \`;
            
            let html = \`
                <table class="w-full text-center border-collapse">
                    <thead>
                        <tr>
                            <th class="p-3 border border-slate-600 bg-slate-800 text-indigo-300">Subjects \\ Objects</th>
                            <th class="p-3 border border-slate-600 bg-slate-800 text-amber-300">File_1</th>
                            <th class="p-3 border border-slate-600 bg-slate-800 text-amber-300">File_2</th>
                            <th class="p-3 border border-slate-600 bg-slate-800 text-amber-300">File_3</th>
                            <th class="p-3 border border-slate-600 bg-slate-800 text-amber-300">App_1</th>
                        </tr>
                    </thead>
                    <tbody>
            \`;
            
            this.state.matrixData.forEach(row => {
                html += \`
                    <tr>
                        <td class="p-3 border border-slate-600 bg-slate-800 font-bold text-blue-300">\${row.subject}</td>
                        <td class="p-3 border border-slate-700 matrix-cell \${row.file1 === '-' ? 'text-slate-600' : 'text-emerald-400 font-bold'}">\${row.file1}</td>
                        <td class="p-3 border border-slate-700 matrix-cell \${row.file2 === '-' ? 'text-slate-600' : 'text-emerald-400 font-bold'}">\${row.file2}</td>
                        <td class="p-3 border border-slate-700 matrix-cell \${row.file3 === '-' ? 'text-slate-600' : 'text-emerald-400 font-bold'}">\${row.file3}</td>
                        <td class="p-3 border border-slate-700 matrix-cell \${row.app1 === '-' ? 'text-slate-600' : 'text-emerald-400 font-bold'}">\${row.app1}</td>
                    </tr>
                \`;
            });
            
            html += \`</tbody></table>\`;
            display.innerHTML = html;
        } 
        else if (this.state.view === 'acl') {
            exp.innerHTML = \`
                <h4 class="text-xl font-bold text-purple-400 mb-4">רשימת בקרת גישה (ACL)</h4>
                <p class="mb-4">כעת חילקנו את המטריצה לפי <strong>עמודות</strong> (Objects). לכל קובץ מוצמדת רשימה של המשתמשים המורשים בלבד.</p>
                <p class="text-emerald-400 font-bold bg-emerald-900/30 p-3 rounded-lg border border-emerald-800/50">
                    <i class="fas fa-check-circle"></i> חסכנו זיכרון! לא שומרים משתמשים שאין להם גישה לקובץ (כמו Eve).
                </p>
            \`;
            
            let html = \`<div class="flex gap-4 w-full h-full p-4 overflow-x-auto">\`;
            this.state.objects.forEach((obj, idx) => {
                html += \`
                    <div class="flex-1 bg-slate-800 border-2 border-purple-500/50 rounded-xl p-4 flex flex-col items-center list-item" style="animation-delay: \${idx * 0.1}s">
                        <div class="w-12 h-12 bg-purple-900/50 rounded-full flex items-center justify-center text-purple-400 text-xl mb-3">
                            <i class="fas \${obj.startsWith('file') ? 'fa-file-alt' : 'fa-terminal'}"></i>
                        </div>
                        <h5 class="text-amber-300 font-bold text-lg mb-4 capitalize border-b border-slate-600 w-full text-center pb-2">\${obj}</h5>
                        <ul class="w-full space-y-2 text-center text-sm">
                \`;
                
                this.state.matrixData.forEach(row => {
                    if (row[obj] !== '-') {
                        html += \`
                            <li class="bg-slate-700/50 p-2 rounded text-emerald-300 font-mono">
                                <span class="text-blue-300 font-sans">\${row.subject}:</span> \${row[obj]}
                            </li>
                        \`;
                    }
                });
                
                html += \`</ul></div>\`;
            });
            html += \`</div>\`;
            display.innerHTML = html;
        }
        else if (this.state.view === 'capability') {
            exp.innerHTML = \`
                <h4 class="text-xl font-bold text-emerald-400 mb-4">כרטיסי הרשאה (Capability Tickets)</h4>
                <p class="mb-4">כעת חילקנו את המטריצה לפי <strong>שורות</strong> (Subjects). כל משתמש מחזיק "ארנק" עם הכרטיסים המקנים לו גישה למשאבים.</p>
                <p class="text-emerald-400 font-bold bg-emerald-900/30 p-3 rounded-lg border border-emerald-800/50">
                    <i class="fas fa-check-circle"></i> פתרון זה מעולה במערכות מבוזרות.
                </p>
            \`;
            
            let html = \`<div class="flex flex-col gap-4 w-full h-full p-4 overflow-y-auto">\`;
            this.state.matrixData.forEach((row, idx) => {
                // Count permissions
                let hasPerms = false;
                this.state.objects.forEach(obj => { if (row[obj] !== '-') hasPerms = true; });
                
                html += \`
                    <div class="w-full bg-slate-800 border-2 border-emerald-500/50 rounded-xl p-4 flex items-center list-item" style="animation-delay: \${idx * 0.15}s">
                        <div class="w-16 h-16 bg-emerald-900/50 rounded-full flex items-center justify-center text-emerald-400 text-2xl ml-4 shrink-0">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="flex-1">
                            <h5 class="text-blue-300 font-bold text-xl mb-2 border-b border-slate-700 pb-1">\${row.subject}'s Wallet</h5>
                            <div class="flex gap-2 flex-wrap">
                \`;
                
                if (!hasPerms) {
                    html += \`<span class="text-slate-500 italic">No tickets</span>\`;
                } else {
                    this.state.objects.forEach(obj => {
                        if (row[obj] !== '-') {
                            html += \`
                                <div class="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs px-3 py-1.5 rounded-md shadow flex items-center gap-2 border border-emerald-400">
                                    <i class="fas fa-ticket-alt"></i>
                                    <span>\${obj}: \${row[obj]}</span>
                                </div>
                            \`;
                        }
                    });
                }
                
                html += \`</div></div></div>\`;
            });
            html += \`</div>\`;
            display.innerHTML = html;
        }
    }
}

// Initialization with document.readyState check (Zero Point standard)
(function() {
    function initSim() {
        if (document.getElementById(CIASimMatrixConfig.containerId)) {
            new MatrixSimulation(CIASimMatrixConfig.containerId);
        }
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSim);
    } else {
        initSim();
    }
})();
