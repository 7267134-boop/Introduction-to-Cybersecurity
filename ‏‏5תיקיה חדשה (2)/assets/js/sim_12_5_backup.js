/**
 * Simulation 12.5: Ransomware vs Backups
 * A File Explorer UI where files get encrypted by Ransomware.
 * Demonstrates why Local Backups fail and Air-Gapped Backups succeed.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-12-5');
    if (!container) return;

    // --- State ---
    const state = {
        audioContext: null,
        status: 'secure', // secure, infected, restored
        files: [
            { id: 1, name: 'Q3_Financial_Report.xlsx', type: 'excel', locked: false, loc: 'main' },
            { id: 2, name: 'Customer_Database.sql', type: 'db', locked: false, loc: 'main' },
            { id: 3, name: 'CEO_Passwords.txt', type: 'txt', locked: false, loc: 'main' },
            { id: 4, name: 'Family_Photos.zip', type: 'archive', locked: false, loc: 'main' },
            
            // Local Backup (Connected Drive)
            { id: 5, name: 'Backup_Fin.xlsx', type: 'excel', locked: false, loc: 'local' },
            { id: 6, name: 'Backup_DB.sql', type: 'db', locked: false, loc: 'local' },
            
            // Air-Gapped Backup (Cloud / Offline)
            { id: 7, name: 'Archive_Fin.xlsx', type: 'excel', locked: false, loc: 'airgap' },
            { id: 8, name: 'Archive_DB.sql', type: 'db', locked: false, loc: 'airgap' }
        ]
    };

    // --- Audio ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {}
        }
    }

    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'ransom') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, state.audioContext.currentTime + 1.5);
            gain.gain.setValueAtTime(0.5, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 1.5);
            osc.start();
            osc.stop(state.audioContext.currentTime + 1.5);
        } else if (type === 'lock') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(1000, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'restore') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(800, state.audioContext.currentTime + 0.5);
            gain.gain.setValueAtTime(0.3, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.5);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.5);
        }
    }

    // --- UI Construction ---
    container.innerHTML = '';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    container.style.background = '#0f172a';
    container.style.color = '#fff';
    container.style.padding = '20px';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.style.marginBottom = '20px';
    header.style.paddingBottom = '20px';
    header.style.borderBottom = '2px solid #334155';

    const title = document.createElement('h3');
    title.innerText = 'מערכת קבצים - שרת מרכזי';
    title.style.fontSize = '24px';
    title.style.fontWeight = 'bold';

    const ransomBtn = document.createElement('button');
    ransomBtn.innerHTML = '☠️ הפעל נוזקת כופר (Ransomware)';
    ransomBtn.className = 'bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded shadow-lg';
    
    header.appendChild(title);
    header.appendChild(ransomBtn);
    container.appendChild(header);

    const drivesWrap = document.createElement('div');
    drivesWrap.style.display = 'flex';
    drivesWrap.style.gap = '20px';
    drivesWrap.style.flex = '1';

    // Helper to create a drive panel
    function createDrive(titleText, loc, iconClass, borderColor) {
        const wrap = document.createElement('div');
        wrap.style.flex = '1';
        wrap.style.background = '#1e293b';
        wrap.style.borderRadius = '15px';
        wrap.style.padding = '20px';
        wrap.style.borderTop = `5px solid ${borderColor}`;
        
        const h = document.createElement('h4');
        h.innerHTML = `<i class="${iconClass} mr-2"></i> ${titleText}`;
        h.style.marginBottom = '15px';
        h.style.color = '#cbd5e1';
        h.style.borderBottom = '1px solid #334155';
        h.style.paddingBottom = '10px';

        const fileGrid = document.createElement('div');
        fileGrid.style.display = 'grid';
        fileGrid.style.gridTemplateColumns = '1fr';
        fileGrid.style.gap = '10px';
        fileGrid.id = `grid-${loc}`;

        wrap.appendChild(h);
        wrap.appendChild(fileGrid);

        // Buttons for restores
        if (loc === 'local' || loc === 'airgap') {
            const btn = document.createElement('button');
            btn.innerText = '🔄 שחזר מגיבוי זה';
            btn.className = 'w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded';
            btn.onclick = () => restoreFrom(loc);
            wrap.appendChild(btn);
        }

        return { wrap, fileGrid };
    }

    const mainDrive = createDrive('C:\\\\ (כונן ראשי)', 'main', 'fas fa-hdd', '#3b82f6');
    const localDrive = createDrive('D:\\\\ (גיבוי מקומי / USB)', 'local', 'fas fa-usb', '#f59e0b');
    const airgapDrive = createDrive('Cloud / Air-Gapped Backup', 'airgap', 'fas fa-cloud', '#10b981');

    drivesWrap.appendChild(mainDrive.wrap);
    drivesWrap.appendChild(localDrive.wrap);
    drivesWrap.appendChild(airgapDrive.wrap);
    
    container.appendChild(drivesWrap);

    const alertBox = document.createElement('div');
    alertBox.style.marginTop = '20px';
    alertBox.style.padding = '15px';
    alertBox.style.borderRadius = '10px';
    alertBox.style.background = '#020617';
    alertBox.style.border = '1px solid #334155';
    alertBox.style.textAlign = 'center';
    alertBox.style.minHeight = '50px';
    alertBox.innerHTML = 'הכל תקין. השרת פועל כרגיל.';
    container.appendChild(alertBox);

    // --- Logic ---

    function getIconForType(type) {
        switch(type) {
            case 'excel': return 'fa-file-excel text-green-500';
            case 'db': return 'fa-database text-blue-500';
            case 'txt': return 'fa-file-alt text-gray-400';
            case 'archive': return 'fa-file-archive text-yellow-500';
            default: return 'fa-file';
        }
    }

    function renderFiles() {
        ['main', 'local', 'airgap'].forEach(loc => {
            const grid = document.getElementById(`grid-${loc}`);
            grid.innerHTML = '';
            
            const locFiles = state.files.filter(f => f.loc === loc);
            locFiles.forEach(f => {
                const el = document.createElement('div');
                el.style.background = '#0f172a';
                el.style.padding = '10px';
                el.style.borderRadius = '8px';
                el.style.display = 'flex';
                el.style.alignItems = 'center';
                el.style.gap = '10px';
                el.style.transition = 'all 0.3s ease';

                if (f.locked) {
                    el.style.background = '#450a0a';
                    el.style.border = '1px solid #dc2626';
                    el.innerHTML = `
                        <i class="fas fa-lock text-red-500 text-xl"></i>
                        <span style="color:#fca5a5; text-decoration:line-through">${f.name}</span>
                        <span style="color:#ef4444; font-size:12px; margin-right:auto">.LOCKED</span>
                    `;
                } else {
                    el.style.border = '1px solid #334155';
                    el.innerHTML = `
                        <i class="fas ${getIconForType(f.type)} text-xl"></i>
                        <span>${f.name}</span>
                    `;
                }

                grid.appendChild(el);
            });
        });
    }

    async function executeRansomware() {
        if (state.status === 'infected') return;
        state.status = 'infected';
        initAudio();
        ransomBtn.disabled = true;
        ransomBtn.classList.add('opacity-50', 'cursor-not-allowed');
        
        playSound('ransom');
        container.style.boxShadow = 'inset 0 0 100px rgba(239, 68, 68, 0.2)';
        
        alertBox.innerHTML = '<span style="color:#ef4444; font-weight:bold; font-size:18px">🚨 פריצה זוהתה! נוזקת כופר מצפינה קבצים...</span>';
        
        // Encrypt Main files sequentially
        const mainFiles = state.files.filter(f => f.loc === 'main');
        for (let i = 0; i < mainFiles.length; i++) {
            await new Promise(r => setTimeout(r, 400));
            mainFiles[i].locked = true;
            playSound('lock');
            renderFiles();
        }

        alertBox.innerHTML = '<span style="color:#ef4444; font-weight:bold; font-size:18px">🚨 הכופרה מתפשטת ברשת! מחפשת כונני גיבוי מחוברים...</span>';
        
        // Encrypt Local Backup (because it's connected)
        await new Promise(r => setTimeout(r, 1000));
        const localFiles = state.files.filter(f => f.loc === 'local');
        for (let i = 0; i < localFiles.length; i++) {
            await new Promise(r => setTimeout(r, 400));
            localFiles[i].locked = true;
            playSound('lock');
            renderFiles();
        }

        alertBox.innerHTML = `
            <div style="color:#ef4444; font-weight:bold; font-size:24px; margin-bottom:10px">☠️ הקבצים שלך הוצפנו! ☠️</div>
            שלם 3 ביטקוין או שהמידע ימחק לתמיד.<br>
            <span style="color:#f59e0b; font-size:14px">נסה לשחזר את המידע מאחד הגיבויים.</span>
        `;
    }

    function restoreFrom(loc) {
        initAudio();
        if (state.status !== 'infected') {
            alert('אין צורך בשחזור, המערכת תקינה.');
            return;
        }

        if (loc === 'local') {
            // Local backup is locked!
            alertBox.innerHTML = `
                <div style="color:#ef4444; font-weight:bold; font-size:20px">❌ שחזור נכשל!</div>
                הגיבוי המקומי מחובר תמיד לשרת (D:\\\\), ולכן נוזקת הכופר הצפינה גם אותו. 
                מסקנה: גיבוי שמחובר לרשת אינו נחשב גיבוי אמין בפני כופרה!
            `;
            playSound('lock');
            return;
        }

        if (loc === 'airgap') {
            // Airgap is safe!
            alertBox.innerHTML = `
                <div style="color:#10b981; font-weight:bold; font-size:20px">✅ שחזור הצליח!</div>
                מכיוון שהגיבוי היה מנותק מהרשת (Air-Gapped / Cold Storage), הכופרה לא יכלה להגיע אליו.
                מפעיל תהליך שחזור קבצים...
            `;
            
            setTimeout(() => {
                playSound('restore');
                container.style.boxShadow = 'none';
                // Unlock main files
                state.files.forEach(f => f.locked = false);
                state.status = 'restored';
                renderFiles();
                
                ransomBtn.disabled = false;
                ransomBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                
                setTimeout(() => {
                    alertBox.innerHTML = '<span style="color:#10b981">הקבצים שוחזרו בהצלחה. מערכת חזרה לשגרה.</span>';
                }, 2000);
                
            }, 1500);
        }
    }

    ransomBtn.onclick = executeRansomware;

    renderFiles();
});
