/**
 * Chapter 19, Simulation 3: Privacy and Re-identification (מעבדת אנונימיזציה וזיהוי מחדש)
 * This simulation demonstrates the concepts of Anonymization, Quasi-Identifiers, 
 * Re-identification attacks (linkage attacks), and k-anonymity.
 * 
 * Includes:
 * 1. Auto Run (הרצה אוטומטית)
 * 2. User Run / Interactive (הפעלה ידנית)
 * 3. Reset (איפוס)
 * 
 * Built strictly according to the academic simulation designer guidelines.
 */

class PrivacyLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Data Models
        this.originalMedicalData = [
            { id: 1, zip: '90210', age: 33, gender: 'זכר', disease: 'סוכרת' },
            { id: 2, zip: '90210', age: 33, gender: 'נקבה', disease: 'אסתמה' },
            { id: 3, zip: '90212', age: 45, gender: 'זכר', disease: 'סרטן' },
            { id: 4, zip: '90214', age: 55, gender: 'נקבה', disease: 'לחץ דם' },
            { id: 5, zip: '90214', age: 55, gender: 'זכר', disease: 'אסתמה' },
            { id: 6, zip: '90215', age: 29, gender: 'נקבה', disease: 'מיגרנה' }
        ];

        this.voterData = [
            { name: 'דוד לוי', zip: '90210', age: 33, gender: 'זכר' },
            { name: 'שרית כהן', zip: '90210', age: 33, gender: 'נקבה' },
            { name: 'אבי ישראלי', zip: '90212', age: 45, gender: 'זכר' },
            { name: 'רבקה מור', zip: '90214', age: 55, gender: 'נקבה' },
            { name: 'חיים דהן', zip: '90214', age: 55, gender: 'זכר' },
            { name: 'נועה בר', zip: '90215', age: 29, gender: 'נקבה' }
        ];

        // State
        this.state = {
            currentStep: 0,
            isAnimating: false,
            medicalData: JSON.parse(JSON.stringify(this.originalMedicalData)),
            kAnonymityLevel: 1,
            matchedRecords: [],
            mode: 'idle' // idle, interactive, auto
        };

        // Initialize UI
        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.dir = 'rtl';
        this.container.className = 'w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col min-h-[700px] relative font-sans';

        // Header Section
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4';
        
        const titleArea = document.createElement('div');
        titleArea.innerHTML = `
            <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">
                מעבדת אנונימיזציה וזיהוי מחדש (Re-identification)
            </h2>
            <p class="text-slate-400 text-sm max-w-3xl">
                בסימולציה זו נדגים כיצד מאגר מידע רפואי ש"הוסרו ממנו פרטים מזהים" (שמות ותעודות זהות) עדיין חשוף לזיהוי. 
                באמצעות הצלבת נתונים דמוגרפיים (מיקוד, גיל ומגדר) - הנקראים <strong>Quasi-Identifiers (מזהים למחצה)</strong> 
                עם מאגר מידע ציבורי כמו פנקס בוחרי מיקוד, נוכל לחשוף את זהות המטופלים ואת מחלותיהם.
            </p>
        `;

        header.appendChild(titleArea);
        this.container.appendChild(header);

        // Main Layout: 3 Columns (Medical Data, Linkage Visualizer, Voter Data)
        this.mainWorkspace = document.createElement('div');
        this.mainWorkspace.className = 'flex-1 p-6 flex flex-col lg:flex-row gap-6 relative';
        
        // Left Column: Medical Data
        this.medicalCol = document.createElement('div');
        this.medicalCol.className = 'flex-1 bg-slate-800/50 rounded-2xl border border-slate-700 p-4 flex flex-col relative overflow-hidden';
        
        const medicalTitle = document.createElement('h3');
        medicalTitle.className = 'text-blue-300 font-bold text-lg mb-4 flex items-center gap-2';
        medicalTitle.innerHTML = '<i class="fas fa-notes-medical"></i> מאגר רפואי (אנונימי לכאורה)';
        this.medicalCol.appendChild(medicalTitle);

        this.medicalTableContainer = document.createElement('div');
        this.medicalTableContainer.className = 'flex-1 overflow-auto';
        this.medicalCol.appendChild(this.medicalTableContainer);

        // Middle Column: Operations & Visualization
        this.vizCol = document.createElement('div');
        this.vizCol.className = 'lg:w-1/4 flex flex-col items-center justify-center gap-6 relative';
        
        this.explanationBox = document.createElement('div');
        this.explanationBox.className = 'bg-blue-900/30 border border-blue-500/50 rounded-xl p-4 text-center text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.2)] w-full transition-all duration-300 min-h-[150px] flex items-center justify-center';
        this.explanationBox.innerHTML = '<p>בחר במצב הפעלה מתחת כדי להתחיל את הסימולציה.</p>';
        this.vizCol.appendChild(this.explanationBox);

        this.linkageArea = document.createElement('div');
        this.linkageArea.className = 'w-full h-40 relative flex items-center justify-center';
        this.vizCol.appendChild(this.linkageArea);

        // Tools panel inside Middle Column
        this.toolsPanel = document.createElement('div');
        this.toolsPanel.className = 'w-full bg-slate-800 rounded-xl p-4 border border-slate-600 flex flex-col gap-3';
        this.toolsPanel.innerHTML = `
            <h4 class="text-slate-300 font-bold text-sm text-center border-b border-slate-600 pb-2">כלי אנונימיזציה</h4>
        `;
        
        this.kAnonBtn = document.createElement('button');
        this.kAnonBtn.className = 'w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
        this.kAnonBtn.innerHTML = '<i class="fas fa-shield-alt ml-2"></i> החל K-Anonymity';
        this.kAnonBtn.onclick = () => this.handleKAnonymityClick();
        this.toolsPanel.appendChild(this.kAnonBtn);

        this.vizCol.appendChild(this.toolsPanel);


        // Right Column: Voter Data
        this.voterCol = document.createElement('div');
        this.voterCol.className = 'flex-1 bg-slate-800/50 rounded-2xl border border-slate-700 p-4 flex flex-col relative overflow-hidden';
        
        const voterTitle = document.createElement('h3');
        voterTitle.className = 'text-green-300 font-bold text-lg mb-4 flex items-center gap-2';
        voterTitle.innerHTML = '<i class="fas fa-users"></i> פנקס בוחרים (פומבי)';
        this.voterCol.appendChild(voterTitle);

        this.voterTableContainer = document.createElement('div');
        this.voterTableContainer.className = 'flex-1 overflow-auto';
        this.voterCol.appendChild(this.voterTableContainer);


        this.mainWorkspace.appendChild(this.medicalCol);
        this.mainWorkspace.appendChild(this.vizCol);
        this.mainWorkspace.appendChild(this.voterCol);

        this.container.appendChild(this.mainWorkspace);

        // Control Panel
        const controlPanel = document.createElement('div');
        controlPanel.className = 'bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap justify-center gap-4';

        const btnClass = "px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm";
        
        this.btnInteractive = document.createElement('button');
        this.btnInteractive.className = `${btnClass} bg-blue-600 hover:bg-blue-500 text-white border-b-4 border-blue-800 hover:border-blue-700 active:border-b-0 active:translate-y-1`;
        this.btnInteractive.innerHTML = '<i class="fas fa-hand-pointer"></i> הפעלה ידנית (הצלבת נתונים)';
        this.btnInteractive.onclick = () => this.startInteractiveMode();
        
        this.btnAuto = document.createElement('button');
        this.btnAuto.className = `${btnClass} bg-purple-600 hover:bg-purple-500 text-white border-b-4 border-purple-800 hover:border-purple-700 active:border-b-0 active:translate-y-1`;
        this.btnAuto.innerHTML = '<i class="fas fa-play"></i> הרצה אוטומטית (הדגמת תקיפה)';
        this.btnAuto.onclick = () => this.startAutoMode();

        this.btnReset = document.createElement('button');
        this.btnReset.className = `${btnClass} bg-slate-700 hover:bg-slate-600 text-white border-b-4 border-slate-900 hover:border-slate-800 active:border-b-0 active:translate-y-1`;
        this.btnReset.innerHTML = '<i class="fas fa-undo"></i> איפוס מעבדה';
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(this.btnInteractive);
        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnReset);

        this.container.appendChild(controlPanel);

        // Initial render
        this.renderTables();
    }

    renderTables() {
        this.medicalTableContainer.innerHTML = '';
        this.voterTableContainer.innerHTML = '';

        // Medical Table
        const mTable = document.createElement('table');
        mTable.className = 'w-full text-right text-sm text-slate-300';
        mTable.innerHTML = `
            <thead class="text-xs text-blue-200 uppercase bg-blue-900/50">
                <tr>
                    <th class="px-3 py-2 rounded-tr-lg">שם</th>
                    <th class="px-3 py-2 text-yellow-300">מיקוד</th>
                    <th class="px-3 py-2 text-yellow-300">גיל</th>
                    <th class="px-3 py-2 text-yellow-300">מגדר</th>
                    <th class="px-3 py-2 text-red-400 rounded-tl-lg">אבחנה (רגיש)</th>
                </tr>
            </thead>
            <tbody id="med-tbody">
            </tbody>
        `;
        this.medicalTableContainer.appendChild(mTable);
        const mTbody = mTable.querySelector('#med-tbody');

        this.state.medicalData.forEach((row, i) => {
            const tr = document.createElement('tr');
            tr.className = 'border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors';
            tr.id = `med-row-${i}`;
            
            // Checking if matched
            const isMatched = this.state.matchedRecords.find(m => m.medId === row.id);
            if (isMatched) {
                tr.classList.add('bg-red-900/30');
            }

            tr.innerHTML = `
                <td class="px-3 py-2 text-slate-500 font-mono">[הוסר]</td>
                <td class="px-3 py-2 font-mono" id="med-zip-${i}">${row.zip}</td>
                <td class="px-3 py-2 font-mono" id="med-age-${i}">${row.age}</td>
                <td class="px-3 py-2 font-mono" id="med-gen-${i}">${row.gender}</td>
                <td class="px-3 py-2 font-bold text-red-400" id="med-dis-${i}">${row.disease}</td>
            `;

            if (this.state.mode === 'interactive' && !isMatched) {
                tr.classList.add('cursor-pointer', 'hover:bg-blue-900/50');
                tr.onclick = () => this.handleMedicalRowClick(i);
            }

            mTbody.appendChild(tr);
        });


        // Voter Table
        const vTable = document.createElement('table');
        vTable.className = 'w-full text-right text-sm text-slate-300';
        vTable.innerHTML = `
            <thead class="text-xs text-green-200 uppercase bg-green-900/50">
                <tr>
                    <th class="px-3 py-2 rounded-tr-lg">שם מלא (מזהה ישיר)</th>
                    <th class="px-3 py-2 text-yellow-300">מיקוד</th>
                    <th class="px-3 py-2 text-yellow-300">גיל</th>
                    <th class="px-3 py-2 text-yellow-300 rounded-tl-lg">מגדר</th>
                </tr>
            </thead>
            <tbody id="vot-tbody">
            </tbody>
        `;
        this.voterTableContainer.appendChild(vTable);
        const vTbody = vTable.querySelector('#vot-tbody');

        this.voterData.forEach((row, i) => {
            const tr = document.createElement('tr');
            tr.className = 'border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors';
            tr.id = `vot-row-${i}`;
            
            const isMatched = this.state.matchedRecords.find(m => m.votName === row.name);
            if (isMatched) {
                tr.classList.add('bg-green-900/30');
            }

            tr.innerHTML = `
                <td class="px-3 py-2 font-bold text-white">${row.name}</td>
                <td class="px-3 py-2 font-mono">${row.zip}</td>
                <td class="px-3 py-2 font-mono">${row.age}</td>
                <td class="px-3 py-2 font-mono">${row.gender}</td>
            `;

            if (this.state.mode === 'interactive' && this.selectedMedicalRow !== null && !isMatched) {
                tr.classList.add('cursor-pointer', 'hover:bg-green-900/50');
                tr.onclick = () => this.handleVoterRowClick(i);
            }

            vTbody.appendChild(tr);
        });
    }

    setExplanation(html, type = 'info') {
        const colors = {
            'info': 'bg-blue-900/30 border-blue-500/50 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.2)]',
            'warning': 'bg-yellow-900/30 border-yellow-500/50 text-yellow-100 shadow-[0_0_15px_rgba(234,179,8,0.2)]',
            'danger': 'bg-red-900/30 border-red-500/50 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
            'success': 'bg-green-900/30 border-green-500/50 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
        };
        
        this.explanationBox.className = `border rounded-xl p-4 text-center w-full transition-all duration-500 min-h-[150px] flex flex-col justify-center gap-2 ${colors[type]}`;
        this.explanationBox.innerHTML = html;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Interactive Mode Methods
    startInteractiveMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'interactive';
        this.selectedMedicalRow = null;
        
        this.kAnonBtn.disabled = false;
        
        this.setExplanation(`
            <strong class="text-xl block mb-2">מצב אינטראקטיבי: התקפת Linkage</strong>
            <p>1. לחץ על שורה במאגר הרפואי כדי לבחור רשומה (שים לב ל-Quasi-Identifiers המסומנים בצהוב).</p>
            <p>2. לחץ על השורה התואמת בפנקס הבוחרים כדי לגלות מי החולה.</p>
        `, 'warning');

        this.renderTables();
    }

    handleMedicalRowClick(index) {
        if (this.state.isAnimating || this.state.mode !== 'interactive') return;
        this.selectedMedicalRow = index;
        
        const medData = this.state.medicalData[index];
        this.setExplanation(`
            <p>בחרת רשומה רפואית ללא שם.</p>
            <p>מזהים למחצה (Quasi-Identifiers):<br>
            <span class="font-mono bg-black/30 px-2 py-1 rounded text-yellow-300">מיקוד: ${medData.zip} | גיל: ${medData.age} | מגדר: ${medData.gender}</span></p>
            <p class="mt-2 text-sm">כעת מצא את הרשומה התואמת בפנקס הבוחרים ולחץ עליה.</p>
        `, 'warning');

        this.renderTables();
        
        // Highlight selected medical row visually
        const tr = document.getElementById(`med-row-${index}`);
        if(tr) tr.classList.add('bg-blue-800/50', 'border-blue-400');
    }

    handleVoterRowClick(voterIndex) {
        if (this.state.isAnimating || this.state.mode !== 'interactive' || this.selectedMedicalRow === null) return;
        
        const medData = this.state.medicalData[this.selectedMedicalRow];
        const votData = this.voterData[voterIndex];

        // Check if it's a match
        let isMatch = true;
        // In K-anonymity mode, zip might be 902** and age might be 30-40.
        // We need a sophisticated check.
        if (medData.zip.includes('*')) {
            const prefix = medData.zip.replace(/\*/g, '');
            if (!votData.zip.startsWith(prefix)) isMatch = false;
        } else if (medData.zip !== votData.zip) isMatch = false;

        if (medData.age.toString().includes('-')) {
            const [min, max] = medData.age.split('-').map(Number);
            if (votData.age < min || votData.age > max) isMatch = false;
        } else if (medData.age !== votData.age) isMatch = false;

        if (medData.gender !== votData.gender && medData.gender !== 'מוסתר') isMatch = false;

        if (isMatch) {
            // Success Match
            // Check if there are other matching voter records (k-anonymity protection)
            const possibleVoters = this.voterData.filter(v => {
                let m = true;
                if (medData.zip.includes('*')) {
                    const prefix = medData.zip.replace(/\*/g, '');
                    if (!v.zip.startsWith(prefix)) m = false;
                } else if (medData.zip !== v.zip) m = false;
                
                if (medData.age.toString().includes('-')) {
                    const [min, max] = medData.age.split('-').map(Number);
                    if (v.age < min || v.age > max) m = false;
                } else if (medData.age !== v.age) m = false;
                
                if (medData.gender !== v.gender && medData.gender !== 'מוסתר') m = false;
                return m;
            });

            if (possibleVoters.length > 1) {
                // K-anonymity works!
                this.setExplanation(`
                    <strong class="text-xl block mb-2 text-green-300">הזיהוי נכשל! (K-Anonymity)</strong>
                    <p>קיימים ${possibleVoters.length} אנשים בפנקס הבוחרים שתואמים לנתונים הללו (k=${possibleVoters.length}).</p>
                    <p>לא ניתן לדעת בוודאות מי מביניהם חולה ב${medData.disease}. הפרטיות נשמרה.</p>
                `, 'success');
            } else {
                // Re-identification successful!
                this.state.matchedRecords.push({ medId: medData.id, votName: votData.name });
                this.setExplanation(`
                    <strong class="text-xl block mb-2 text-red-300">זיהוי מחדש הצליח! (Re-identification)</strong>
                    <p>חשפנו ש-<strong class="text-white">${votData.name}</strong> חולה ב-<strong class="text-red-400">${medData.disease}</strong>.</p>
                    <p class="text-sm mt-2">כך תוקפים מצליבים נתונים אנונימיים כדי לפגוע בפרטיות.</p>
                `, 'danger');
                
                this.drawConnectionLine(this.selectedMedicalRow, voterIndex);
            }
        } else {
            // Mismatch
            this.setExplanation(`
                <strong class="text-xl block mb-2 text-red-300">אין התאמה!</strong>
                <p>הנתונים (מיקוד, גיל, מגדר) של הרשומה הרפואית לא תואמים לאדם זה.</p>
            `, 'danger');
        }

        this.selectedMedicalRow = null;
        this.renderTables();
    }

    drawConnectionLine(medIndex, votIndex) {
        // Draw a visual animated line or element showing the link
        this.linkageArea.innerHTML = '';
        
        const line = document.createElement('div');
        line.className = 'w-full h-1 bg-red-500 absolute top-1/2 transform -translate-y-1/2 origin-left shadow-[0_0_10px_rgba(239,68,68,0.8)]';
        line.style.animation = 'scaleX 0.5s ease-out forwards';
        
        // Custom keyframes injected
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes scaleX {
                0% { transform: scaleX(0) translateY(-50%); }
                100% { transform: scaleX(1) translateY(-50%); }
            }
        `;
        this.linkageArea.appendChild(style);
        this.linkageArea.appendChild(line);
        
        const icon = document.createElement('div');
        icon.className = 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-slate-900 rounded-full p-3 border-2 border-red-500 text-red-500 z-10';
        icon.innerHTML = '<i class="fas fa-link text-2xl"></i>';
        this.linkageArea.appendChild(icon);
    }

    // Auto Run Mode
    async startAutoMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'auto';
        this.state.isAnimating = true;
        
        this.btnInteractive.disabled = true;
        this.btnAuto.disabled = true;
        this.kAnonBtn.disabled = true;

        this.renderTables();

        try {
            this.setExplanation(`
                <strong class="text-xl block mb-2">הרצה אוטומטית: הדגמת התקפת זיהוי מחדש</strong>
                <p>הסימולציה תדגים כיצד תוקף מנתח רשומה אחר רשומה.</p>
            `, 'info');
            await this.sleep(2500);
            if(!this.state.isAnimating) throw "cancelled";

            // Target Record 3 (Avi Israeli)
            const targetMedIndex = 2; // id: 3, 90212, 45, male
            const targetVotIndex = 2; 
            
            // Highlight Medical Row
            this.setExplanation(`
                <p>התוקף בוחר רשומה מהמאגר הרפואי. השם הוסר, אבל הוא רואה:</p>
                <div class="mt-2 text-yellow-300 font-mono text-lg bg-black/40 inline-block px-3 py-1 rounded">
                    מיקוד 90212 | בן 45 | מחלה: סרטן
                </div>
            `, 'warning');
            
            let medTr = document.getElementById(`med-row-${targetMedIndex}`);
            if(medTr) medTr.classList.add('bg-blue-800/80', 'border-blue-400', 'transition-all', 'duration-500');
            
            await this.sleep(3000);
            if(!this.state.isAnimating) throw "cancelled";

            // Highlight Voter Row
            this.setExplanation(`
                <p>התוקף מחפש את אותם המאפיינים (Quasi-Identifiers) בפנקס הבוחרים הפומבי.</p>
                <p>הוא סורק את המאגר...</p>
            `, 'info');

            await this.sleep(2000);
            if(!this.state.isAnimating) throw "cancelled";

            this.setExplanation(`
                <strong class="text-xl block text-red-400 mb-2">בינגו! נמצאה התאמה ייחודית!</strong>
                <p>יש רק אדם אחד בפנקס הבוחרים שהוא גבר, בן 45 ממיקוד 90212.</p>
            `, 'danger');

            let votTr = document.getElementById(`vot-row-${targetVotIndex}`);
            if(votTr) votTr.classList.add('bg-green-800/80', 'border-green-400', 'transition-all', 'duration-500');

            await this.sleep(2000);
            if(!this.state.isAnimating) throw "cancelled";

            // Reveal
            this.state.matchedRecords.push({ medId: this.state.medicalData[targetMedIndex].id, votName: this.voterData[targetVotIndex].name });
            this.renderTables();
            this.drawConnectionLine(targetMedIndex, targetVotIndex);

            this.setExplanation(`
                <strong class="text-xl block mb-2 text-red-400">הפרטיות נפרצה לחלוטין</strong>
                <p>התוקף יודע כעת ש-<strong class="text-white">אבי ישראלי</strong> הוא החולה ב<strong class="text-red-400">סרטן</strong>.</p>
                <p class="mt-2 text-sm text-slate-300">זה קרה במציאות בשנת 1997 כאשר חוקרת חשפה את התיק הרפואי של מושל מסצ'וסטס!</p>
            `, 'danger');

            await this.sleep(4000);
            if(!this.state.isAnimating) throw "cancelled";

            this.setExplanation(`
                <strong class="text-xl block mb-2 text-indigo-300">איך מונעים זאת? עברו ל-K-Anonymity</strong>
                <p>במצב ידני, השתמשו בכפתור "החל K-Anonymity" כדי להכליל נתונים (Generalization) כך שכל רשומה תהיה זהה לפחות לעוד k-1 רשומות, מה שמונע זיהוי ודאי.</p>
            `, 'info');

        } catch(e) {
            if (e !== "cancelled") console.error(e);
        } finally {
            this.state.isAnimating = false;
            this.btnInteractive.disabled = false;
            this.btnAuto.disabled = false;
            this.kAnonBtn.disabled = false;
        }
    }

    handleKAnonymityClick() {
        if (this.state.isAnimating || this.state.mode === 'auto') return;

        if (this.state.kAnonymityLevel === 1) {
            // Apply k=2 (Hide last digit of zip, generalize age to decades)
            this.state.medicalData = this.originalMedicalData.map(row => {
                let ageRange = "";
                if (row.age >= 20 && row.age <= 30) ageRange = "20-30";
                else if (row.age >= 31 && row.age <= 40) ageRange = "31-40";
                else if (row.age >= 41 && row.age <= 50) ageRange = "41-50";
                else if (row.age >= 51 && row.age <= 60) ageRange = "51-60";
                
                return {
                    id: row.id,
                    zip: row.zip.slice(0, 4) + '*',
                    age: ageRange,
                    gender: row.gender,
                    disease: row.disease
                };
            });
            this.state.kAnonymityLevel = 2;
            this.kAnonBtn.innerHTML = '<i class="fas fa-shield-alt ml-2"></i> החל K-Anonymity מחמיר יותר';
            
            this.setExplanation(`
                <strong class="text-xl block mb-2 text-indigo-300">הופעל מנגנון הכללה (Generalization) k=2</strong>
                <p>הסתרנו את הספרה האחרונה במיקוד והפכנו את הגילאים לטווח עשור.</p>
                <p class="mt-2 text-sm">נסו עכשיו למצוא התאמה ודאית (Linkage Attack) במצב הידני. תגלו שעבור כל רשומה רפואית, יש עכשיו לפחות 2 חשודים אפשריים!</p>
            `, 'info');

        } else if (this.state.kAnonymityLevel === 2) {
            // Apply k=3 (Hide last 2 digits of zip, suppress gender)
            this.state.medicalData = this.originalMedicalData.map(row => {
                return {
                    id: row.id,
                    zip: row.zip.slice(0, 3) + '**',
                    age: "בוגר",
                    gender: 'מוסתר',
                    disease: row.disease
                };
            });
            this.state.kAnonymityLevel = 3;
            this.kAnonBtn.disabled = true;
            this.kAnonBtn.innerHTML = 'הגנת פרטיות מקסימלית (פגיעה בשימושיות)';

            this.setExplanation(`
                <strong class="text-xl block mb-2 text-indigo-300">הופעל K-Anonymity (k=3) עם העלמת מידע (Suppression)</strong>
                <p>הסתרנו יותר ספרות מיקוד והעלמנו את המגדר לחלוטין.</p>
                <p class="mt-2 text-sm text-yellow-200"><strong>שימו לב:</strong> הפרטיות מוגנת לחלוטין עכשיו, אבל איכות הנתונים למחקר נפגעה מאוד (Trade-off בין פרטיות לשימושיות המידע Data Utility).</p>
            `, 'info');
        }

        this.state.matchedRecords = [];
        this.linkageArea.innerHTML = '';
        this.selectedMedicalRow = null;
        this.renderTables();
    }

    resetSimulationState() {
        this.state.isAnimating = false;
        this.state.medicalData = JSON.parse(JSON.stringify(this.originalMedicalData));
        this.state.kAnonymityLevel = 1;
        this.state.matchedRecords = [];
        this.state.mode = 'idle';
        this.selectedMedicalRow = null;
        
        this.kAnonBtn.disabled = false;
        this.kAnonBtn.innerHTML = '<i class="fas fa-shield-alt ml-2"></i> החל K-Anonymity';
        
        this.linkageArea.innerHTML = '';
    }

    resetSimulation() {
        this.resetSimulationState();
        this.renderTables();
        this.setExplanation(`
            <strong class="text-xl block mb-2 text-green-400">הסימולציה אופסה בהצלחה.</strong>
            <p>בחר "הפעלה ידנית" כדי להתנסות בהצלבת נתונים או "הרצה אוטומטית" כדי לצפות בהדגמה.</p>
        `, 'success');
    }
}

// Global initialization function
window.initChap19SimPrivacy = function() {
    new PrivacyLab('sim-container-privacy');
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap19SimPrivacy);
} else {
    window.initChap19SimPrivacy();
}
