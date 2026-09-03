// simulations_chap1.js
// Complete Master Interactive Simulations for Chapter 1 (1.1 - 1.13)
// Built with rock-solid inline styling, math-based layout, and zero external framework dependencies

// =========================================================================
// 1. SimSecurityLifeCycle (Intro)
// =========================================================================
class SimSecurityLifeCycle {
    constructor(container) {
        this.container = container;
        this.step = 0;
        this.isPlaying = false;
        this.autoPlayInterval = null;
        
        this.stages = [
            { id: 'assets', icon: '📦', title: 'נכסים (Assets)', color: '#2563eb', bg: '#eff6ff', desc: 'מיפוי וזיהוי המשאבים היקרים לארגון (מידע, חומרה, תוכנה, אנשים).' },
            { id: 'threats', icon: '⚠️', title: 'איומים (Threats)', color: '#dc2626', bg: '#fef2f2', desc: 'מיפוי הסכנות והתוקפים הפוטנציאליים העלולים לפגוע בנכסים.' },
            { id: 'counter', icon: '🛡️', title: 'אמצעי נגד (Countermeasures)', color: '#059669', bg: '#ecfdf5', desc: 'יישום מנגנוני הגנה ובקרות אבטחה להפחתת הסיכון.' },
            { id: 'monitor', icon: '🔍', title: 'ניטור (Monitoring)', color: '#9333ea', bg: '#faf5ff', desc: 'מעקב מתמיד אחר תפקוד המערכת, תגובה לאירועים ופקודות חוזרות.' }
        ];
        
        this.render();
        this.setupEvents();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background-color: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 540px; display: flex; flex-direction: column; position: relative;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מחזור החיים של אבטחת מידע</h3>
                    <p style="color: #475569; font-weight: 600; font-size: 0.95rem;">תהליך מעגלי מתמשך ולא פתרון חד-פעמי. לחצו על השלבים או הפעילו אוטומטית.</p>
                </div>
                
                <div style="flex: 1; display: flex; align-items: center; justify-content: center; position: relative; min-height: 300px; width: 100%; max-width: 600px; margin: 0 auto;">
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 130px; height: 130px; border-radius: 50%; border: 3px dashed #94a3b8; display: flex; align-items: center; justify-content: center; background: #f8fafc;">
                        <div style="text-align: center;">
                            <span style="font-size: 2rem; display: block;">🔄</span>
                            <span style="font-size: 0.8rem; font-weight: 800; color: #1e293b;">מעגל האבטחה</span>
                        </div>
                    </div>
                    
                    <div id="lifecycle-nodes" style="position: absolute; inset: 0; width: 100%; height: 100%;"></div>
                </div>
                
                <div id="info-panel" style="margin-top: 1.5rem; background: #eff6ff; border: 2px solid #2563eb; border-radius: 1rem; padding: 1.25rem; transition: all 0.3s ease;">
                    <h4 id="info-title" style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;"></h4>
                    <p id="info-desc" style="color: #1e293b; font-size: 1rem; line-height: 1.6; margin: 0; font-weight: 500;"></p>
                </div>
                
                <div style="margin-top: 1.25rem; display: flex; justify-content: space-between; align-items: center; background: #ffffff; padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid #cbd5e1;">
                    <div style="display: flex; gap: 0.75rem;">
                        <button id="btn-prev" style="padding: 0.5rem 1.25rem; background: #f1f5f9; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: 1px solid #cbd5e1; cursor: pointer;">הקודם</button>
                        <button id="btn-play" style="padding: 0.5rem 1.5rem; background: #2563eb; color: #ffffff; font-weight: 800; border-radius: 0.5rem; border: none; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 6px -1px rgba(37,99,235,0.3);">
                            <span id="play-icon">▶️</span>
                            <span id="play-text">הפעל אוטומטית</span>
                        </button>
                        <button id="btn-next" style="padding: 0.5rem 1.25rem; background: #f1f5f9; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: 1px solid #cbd5e1; cursor: pointer;">הבא</button>
                    </div>
                    <div style="font-weight: 800; color: #475569; font-size: 0.9rem;" id="step-indicator">שלב 1 מתוך 4</div>
                </div>
            </div>
        `;
        this.updateNodes();
    }
    
    updateNodes() {
        const nodesContainer = this.container.querySelector('#lifecycle-nodes');
        if (!nodesContainer) return;
        
        const radiusX = 170;
        const radiusY = 100;
        let html = '';
        
        this.stages.forEach((stage, i) => {
            const angle = (i * Math.PI * 2 / this.stages.length) - Math.PI/2;
            const x = Math.cos(angle) * radiusX;
            const y = Math.sin(angle) * radiusY;
            
            const isActive = i === this.step;
            const scale = isActive ? 'scale(1.15)' : 'scale(1)';
            const borderStyle = isActive ? `4px solid ${stage.color}` : '2px solid #94a3b8';
            const shadowStyle = isActive ? `0 10px 25px ${stage.color}40` : '0 2px 6px rgba(0,0,0,0.08)';
            const bgStyle = isActive ? stage.bg : '#ffffff';
            
            html += `
                <div class="node-item" 
                     style="position: absolute; top: calc(50% + ${y}px); left: calc(50% + ${x}px); transform: translate(-50%, -50%) ${scale}; transition: all 0.4s ease; cursor: pointer; z-index: ${isActive ? 20 : 10};"
                     data-index="${i}">
                    <div style="width: 65px; height: 65px; border-radius: 50%; background: ${bgStyle}; border: ${borderStyle}; box-shadow: ${shadowStyle}; display: flex; align-items: center; justify-content: center; font-size: 1.85rem;">
                        ${stage.icon}
                    </div>
                    <div style="margin-top: 0.4rem; text-align: center; font-weight: 800; font-size: 0.85rem; color: ${isActive ? stage.color : '#334155'}; background: #ffffff; padding: 2px 8px; border-radius: 6px; border: 1px solid #cbd5e1; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        ${stage.title}
                    </div>
                </div>
            `;
        });
        
        nodesContainer.innerHTML = html;
        
        this.container.querySelectorAll('.node-item').forEach(el => {
            el.addEventListener('click', () => {
                this.step = parseInt(el.dataset.index);
                this.updateState();
            });
        });
    }
    
    setupEvents() {
        this.container.querySelector('#btn-next').addEventListener('click', () => {
            this.step = (this.step + 1) % this.stages.length;
            this.updateState();
            this.pause();
        });
        
        this.container.querySelector('#btn-prev').addEventListener('click', () => {
            this.step = (this.step - 1 + this.stages.length) % this.stages.length;
            this.updateState();
            this.pause();
        });
        
        this.container.querySelector('#btn-play').addEventListener('click', () => {
            this.isPlaying ? this.pause() : this.play();
        });
        
        this.updateState();
    }
    
    updateState() {
        this.updateNodes();
        
        const stage = this.stages[this.step];
        const infoPanel = this.container.querySelector('#info-panel');
        const infoTitle = this.container.querySelector('#info-title');
        const infoDesc = this.container.querySelector('#info-desc');
        const stepInd = this.container.querySelector('#step-indicator');
        
        infoPanel.style.borderColor = stage.color;
        infoPanel.style.backgroundColor = stage.bg;
        
        infoTitle.innerHTML = `<span>${stage.icon}</span> <span style="color: ${stage.color};">${stage.title}</span>`;
        infoDesc.innerHTML = stage.desc;
        stepInd.innerHTML = `שלב ${this.step + 1} מתוך 4`;
    }
    
    play() {
        this.isPlaying = true;
        this.container.querySelector('#play-icon').innerText = '⏸️';
        this.container.querySelector('#play-text').innerText = 'השהה';
        
        this.autoPlayInterval = setInterval(() => {
            this.step = (this.step + 1) % this.stages.length;
            this.updateState();
        }, 3000);
    }
    
    pause() {
        this.isPlaying = false;
        this.container.querySelector('#play-icon').innerText = '▶️';
        this.container.querySelector('#play-text').innerText = 'הפעל אוטומטית';
        clearInterval(this.autoPlayInterval);
    }
}

// =========================================================================
// 2. SimCIA (1.1 CIA Triangle)
// =========================================================================
class SimCIA {
    constructor(container) {
        this.container = container;
        this.activeNode = null;
        
        this.nodes = {
            'C': { 
                id: 'C', title: 'סודיות (Confidentiality)', color: '#4f46e5', bg: '#f5f3ff', icon: '🔒',
                pos: { x: 50, y: 22 },
                subs: [
                    { title: 'סודיות נתונים', desc: 'הגנה על המידע עצמו מפני חשיפה לגורם בלתי מורשה.' },
                    { title: 'פרטיות', desc: 'שליטת האדם על המידע שנאסף עליו ולמי הוא נחשף.' }
                ],
                threats: ['האזנת סתר', 'גניבת זהות', 'דליפת נתונים']
            },
            'I': { 
                id: 'I', title: 'שלמות (Integrity)', color: '#059669', bg: '#ecfdf5', icon: '✅',
                pos: { x: 80, y: 72 },
                subs: [
                    { title: 'שלמות נתונים', desc: 'הבטחה שהמידע משתנה רק באופנים מורשים ומצד גורמים מורשים.' },
                    { title: 'שלמות מערכת', desc: 'הבטחה שהמערכת פועלת כראוי ללא מניפולציות חיצוניות.' }
                ],
                threats: ['שינוי נתונים', 'קוד זדוני', 'הזרקת פקודות']
            },
            'A': { 
                id: 'A', title: 'זמינות (Availability)', color: '#d97706', bg: '#fffbeb', icon: '⚡',
                pos: { x: 20, y: 72 },
                subs: [
                    { title: 'זמינות שירות', desc: 'המערכת פועלת במהירות ומעניקה שירות למשתמשים.' },
                    { title: 'התאוששות מאסון', desc: 'היכולת של המערכת לחזור לתפקוד מהיר לאחר קריסה.' }
                ],
                threats: ['DDoS', 'כופרה', 'נפילת חשמל']
            }
        };
        
        this.render();
        this.setupEvents();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 550px; display: flex; flex-direction: column; position: relative;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">משולש ה-CIA</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על קודקודי המשולש כדי לחקור כל יסוד באבטחת מידע</p>
                </div>
                
                <div style="flex: 1; display: flex; flex-wrap: wrap; gap: 2rem; position: relative; z-index: 10;">
                    <div style="flex: 1; min-width: 280px; position: relative; min-height: 340px; display: flex; align-items: center; justify-content: center;">
                        <svg style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                            <polygon points="50,22 80,72 20,72" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round" />
                            <line x1="50" y1="22" x2="50" y2="55" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
                            <line x1="80" y1="72" x2="50" y2="55" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
                            <line x1="20" y1="72" x2="50" y2="55" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
                        </svg>
                        <div id="cia-nodes" style="position: absolute; inset: 0; width: 100%; height: 100%;"></div>
                    </div>
                    
                    <div style="flex: 1; min-width: 300px; display: flex; align-items: center;">
                        <div id="cia-content-panel" style="width: 100%; background: #f8fafc; border-radius: 1.25rem; border: 2px solid #cbd5e1; padding: 1.5rem; min-height: 320px; transition: all 0.3s ease;"></div>
                    </div>
                </div>
            </div>
        `;
        
        this.renderNodes();
    }
    
    renderNodes() {
        const nodesContainer = this.container.querySelector('#cia-nodes');
        let html = '';
        
        for (const [key, node] of Object.entries(this.nodes)) {
            html += `
                <div class="cia-node"
                     style="position: absolute; left: ${node.pos.x}%; top: ${node.pos.y}%; transform: translate(-50%, -50%); width: 75px; height: 75px; border-radius: 1.25rem; background: #ffffff; border: 3px solid ${node.color}; box-shadow: 0 4px 12px rgba(0,0,0,0.08); cursor: pointer; transition: all 0.3s ease; display: flex; flex-direction: column; align-items: center; justify-content: center;"
                     data-id="${key}">
                    <span style="font-size: 1.75rem;">${node.icon}</span>
                    <span style="font-weight: 900; font-size: 0.9rem; color: ${node.color};">${key}</span>
                </div>
            `;
        }
        
        nodesContainer.innerHTML = html;
    }
    
    setupEvents() {
        const nodes = this.container.querySelectorAll('.cia-node');
        nodes.forEach(node => {
            node.addEventListener('click', () => {
                const id = node.dataset.id;
                this.setActiveNode(id);
            });
        });
        
        setTimeout(() => this.setActiveNode('C'), 150);
    }
    
    setActiveNode(id) {
        this.activeNode = id;
        const nodeData = this.nodes[id];
        const panel = this.container.querySelector('#cia-content-panel');
        
        this.container.querySelectorAll('.cia-node').forEach(node => {
            const nid = node.dataset.id;
            const ndata = this.nodes[nid];
            if (nid === id) {
                node.style.transform = 'translate(-50%, -50%) scale(1.15)';
                node.style.background = ndata.bg;
                node.style.boxShadow = `0 10px 25px ${ndata.color}40`;
            } else {
                node.style.transform = 'translate(-50%, -50%) scale(1)';
                node.style.background = '#ffffff';
                node.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            }
        });
        
        let subsHtml = '';
        nodeData.subs.forEach(sub => {
            subsHtml += `
                <div style="background: #ffffff; padding: 0.85rem; border-radius: 0.75rem; margin-bottom: 0.75rem; border-right: 5px solid ${nodeData.color}; box-shadow: 0 2px 5px rgba(0,0,0,0.04); border-top: 1px solid #e2e8f0; border-left: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
                    <strong style="color: #0f172a; display: block; margin-bottom: 0.25rem; font-size: 1.05rem;">${sub.title}</strong>
                    <p style="color: #334155; margin: 0; font-size: 0.95rem; line-height: 1.5; font-weight: 500;">${sub.desc}</p>
                </div>
            `;
        });
        
        let threatsHtml = '';
        nodeData.threats.forEach(t => {
            threatsHtml += `<span style="display: inline-block; background: #fee2e2; color: #991b1b; font-size: 0.85rem; font-weight: 800; padding: 0.4rem 0.85rem; border-radius: 9999px; margin: 0.2rem; border: 1px solid #fca5a5;">😈 ${t}</span>`;
        });
        
        panel.style.borderColor = nodeData.color;
        panel.style.backgroundColor = nodeData.bg;
        panel.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 2px solid ${nodeData.color}30;">
                <span style="font-size: 2.2rem;">${nodeData.icon}</span>
                <h4 style="font-size: 1.4rem; font-weight: 900; color: ${nodeData.color}; margin: 0;">${nodeData.title}</h4>
            </div>
            
            <div style="margin-bottom: 1.25rem;">
                <h5 style="color: #475569; font-weight: 800; font-size: 0.85rem; text-transform: uppercase; margin-bottom: 0.5rem;">תתי-קטגוריות מרכזיות:</h5>
                ${subsHtml}
            </div>
            
            <div>
                <h5 style="color: #475569; font-weight: 800; font-size: 0.85rem; text-transform: uppercase; margin-bottom: 0.5rem;">איומים בולטים:</h5>
                <div>${threatsHtml}</div>
            </div>
        `;
    }
}

// =========================================================================
// 3. SimPentagon (1.2 Pentagon Model)
// =========================================================================
class SimPentagon {
    constructor(container) {
        this.container = container;
        this.activeNode = null;
        
        this.nodes = {
            'C': { id: 'C', title: 'סודיות', fullTitle: 'סודיות (Confidentiality)', color: '#4f46e5', bg: '#f5f3ff', icon: '🔒', desc: 'הגנה על מידע מפני צפייה לא מורשית.', angle: -Math.PI / 2 },
            'I': { id: 'I', title: 'שלמות', fullTitle: 'שלמות (Integrity)', color: '#059669', bg: '#ecfdf5', icon: '✅', desc: 'הבטחה שהמידע ומערכות לא שונו ללא אישור.', angle: -Math.PI / 2 + (Math.PI * 2 / 5) },
            'A': { id: 'A', title: 'זמינות', fullTitle: 'זמינות (Availability)', color: '#d97706', bg: '#fffbeb', icon: '⚡', desc: 'הבטחת גישה למידע למשתמשים מורשים.', angle: -Math.PI / 2 + 2 * (Math.PI * 2 / 5) },
            'Auth': { id: 'Auth', title: 'אותנטיות', fullTitle: 'אותנטיות (Authenticity)', color: '#db2777', bg: '#fdf2f8', icon: '🎭', desc: 'אימות זהות המקור של המידע או המשתמש (אישור שאתה מי שאתה טוען).', angle: -Math.PI / 2 + 3 * (Math.PI * 2 / 5) },
            'Acc': { id: 'Acc', title: 'אחריותיות', fullTitle: 'אחריותיות (Accountability)', color: '#7c3aed', bg: '#f5f3ff', icon: '📜', desc: 'שיוך ברור וחד-משמעי של פעולות לישות ספציפית (למניעת התכחשות ולתחקור).', angle: -Math.PI / 2 + 4 * (Math.PI * 2 / 5) }
        };
        
        this.render();
        this.setupEvents();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 520px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מודל המחומש המורחב</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על קודקודי המחומש כדי ללמוד על דרישות האבטחה המורחבות</p>
                </div>
                
                <div style="flex: 1; display: flex; flex-wrap: wrap; gap: 2rem; align-items: center;">
                    <div style="flex: 1; min-width: 280px; position: relative; min-height: 350px; display: flex; align-items: center; justify-content: center;">
                        <svg style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                            <polygon id="pentagon-bg" points="" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" stroke-linejoin="round" />
                        </svg>
                        <div id="pentagon-nodes" style="position: absolute; inset: 0; width: 100%; height: 100%;"></div>
                    </div>
                    
                    <div style="flex: 1; min-width: 300px; display: flex; align-items: center;">
                        <div id="pentagon-panel" style="width: 100%; background: #f8fafc; border-radius: 1.25rem; border: 2px solid #cbd5e1; padding: 2rem; text-align: center; min-height: 280px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                            <span style="font-size: 3.5rem; margin-bottom: 1rem;">🛡️</span>
                            <h4 style="font-size: 1.5rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מודל המחומש של NIST</h4>
                            <p style="color: #475569; font-weight: 600; font-size: 1rem;">לחצו על הקודקודים כדי ללמוד על כל דרישה.</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.drawPentagon();
    }
    
    drawPentagon() {
        const cx = 50; const cy = 50; const radius = 36;
        const nodesContainer = this.container.querySelector('#pentagon-nodes');
        const bgPolygon = this.container.querySelector('#pentagon-bg');
        let html = ''; let points = [];
        
        Object.values(this.nodes).forEach((node) => {
            const x = cx + Math.cos(node.angle) * radius;
            const y = cy + Math.sin(node.angle) * radius;
            points.push(`${x},${y}`);
            
            html += `
                <div class="pentagon-node"
                     style="position: absolute; left: ${x}%; top: ${y}%; transform: translate(-50%, -50%); width: 70px; height: 70px; border-radius: 50%; background: #ffffff; border: 3px solid ${node.color}; box-shadow: 0 4px 10px rgba(0,0,0,0.08); cursor: pointer; transition: all 0.3s ease; display: flex; flex-direction: column; align-items: center; justify-content: center;"
                     data-id="${node.id}">
                    <span style="font-size: 1.5rem;">${node.icon}</span>
                    <span style="font-weight: 900; font-size: 0.75rem; color: ${node.color}; margin-top: 2px;">${node.title}</span>
                </div>
            `;
        });
        
        bgPolygon.setAttribute('points', points.join(' '));
        nodesContainer.innerHTML = html;
    }
    
    setupEvents() {
        const nodes = this.container.querySelectorAll('.pentagon-node');
        nodes.forEach(node => {
            node.addEventListener('click', () => {
                this.activateNode(node.dataset.id);
            });
        });
    }
    
    activateNode(id) {
        this.activeNode = id;
        const nodeData = this.nodes[id];
        const panel = this.container.querySelector('#pentagon-panel');
        
        this.container.querySelectorAll('.pentagon-node').forEach(node => {
            const nid = node.dataset.id;
            const ndata = this.nodes[nid];
            if (nid === id) {
                node.style.transform = 'translate(-50%, -50%) scale(1.2)';
                node.style.background = ndata.bg;
                node.style.boxShadow = `0 10px 25px ${ndata.color}50`;
            } else {
                node.style.transform = 'translate(-50%, -50%) scale(1)';
                node.style.background = '#ffffff';
                node.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
            }
        });
        
        panel.style.borderColor = nodeData.color;
        panel.style.backgroundColor = nodeData.bg;
        panel.innerHTML = `
            <span style="font-size: 3.5rem; margin-bottom: 0.75rem;">${nodeData.icon}</span>
            <h4 style="font-size: 1.6rem; font-weight: 900; color: ${nodeData.color}; margin-bottom: 0.75rem;">${nodeData.fullTitle}</h4>
            <p style="color: #1e293b; font-size: 1.1rem; line-height: 1.6; font-weight: 600; margin: 0; max-width: 400px;">${nodeData.desc}</p>
        `;
    }
}

// =========================================================================
// 4. SimFIPS199 (1.3 Impact Rating)
// =========================================================================
class SimFIPS199 {
    constructor(container) {
        this.container = container;
        this.level = 'Low';
        this.levels = {
            'Low': { title: 'נמוך (Low)', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', desc: 'אפקט שלילי מוגבל. המערכת ממשיכה לתפקד, יש נזק שולי וקל בלבד.', examples: 'ספריית טלפונים של העובדים, סקר אינטרנטי פתוח' },
            'Moderate': { title: 'בינוני (Moderate)', color: '#ca8a04', bg: '#fefce8', border: '#fef08a', desc: 'אפקט שלילי רציני. פגיעה ניכרת ביכולת הארגון, הפסד כספי גדול או נזק לתדמית.', examples: 'מערכת ניהול הזמנות, מסד נתוני שכר עובדים' },
            'High': { title: 'גבוה (High)', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', desc: 'אפקט קטסטרופלי! קריסה מוחלטת של משימות הארגון, סכנת חיים או נזק כספי עצום.', examples: 'ציוני סטודנטים במוסד אקדמי, תיקים רפואיים בבית חולים, שרת אימות מרכזי' }
        };
        this.render();
        this.setupEvents();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סימולטור FIPS 199 - הערכת עוצמת פגיעה</h3>
                    <p style="color: #475569; font-weight: 600;">הזיזו את הסליידר כדי לבדוק את רמות הפגיעה והשפעתן (High Water Mark)</p>
                </div>
                
                <div style="flex: 1; display: flex; flex-direction: column; align-items: center; max-width: 650px; margin: 0 auto; width: 100%;">
                    <div style="width: 100%; height: 160px; background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; overflow: hidden; position: relative; display: flex; align-items: flex-end; margin-bottom: 1.5rem;">
                        <div id="fips-water" style="width: 100%; height: 33%; background: #16a34a; transition: all 0.5s ease; display: flex; align-items: center; justify-content: center;">
                            <span id="fips-water-label" style="font-size: 1.75rem; font-weight: 900; color: #ffffff; letter-spacing: 2px;">LOW</span>
                        </div>
                    </div>
                    
                    <div style="width: 100%; margin-bottom: 1.5rem;">
                        <input type="range" id="fips-slider" min="1" max="3" value="1" style="width: 100%; height: 10px; cursor: pointer; accent-color: #16a34a;">
                        <div style="display: flex; justify-content: space-between; font-weight: 800; color: #475569; font-size: 0.95rem; margin-top: 0.5rem;">
                            <span>נמוך (Low - 1)</span>
                            <span>בינוני (Moderate - 2)</span>
                            <span>גבוה (High - 3)</span>
                        </div>
                    </div>
                    
                    <div id="fips-card" style="background: #f0fdf4; border: 2px solid #16a34a; border-radius: 1rem; padding: 1.25rem; transition: all 0.3s ease; width: 100%;">
                        <h4 id="fips-title" style="font-size: 1.35rem; font-weight: 900; color: #16a34a; margin-bottom: 0.5rem;">נמוך (Low)</h4>
                        <p id="fips-desc" style="color: #1e293b; font-size: 1rem; line-height: 1.6; margin-bottom: 0.75rem; font-weight: 500;">אפקט שלילי מוגבל. המערכת ממשיכה לתפקד, יש נזק שולי וקל בלבד.</p>
                        <div style="background: #ffffff; padding: 0.6rem 1rem; border-radius: 0.5rem; font-size: 0.9rem; color: #334155; border: 1px solid #cbd5e1;">
                            <strong style="color: #0f172a;">דוגמאות מהשטח:</strong> <span id="fips-examples">ספריית טלפונים של העובדים, סקר אינטרנטי פתוח</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    setupEvents() {
        const slider = this.container.querySelector('#fips-slider');
        slider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            let k = 'Low';
            if (val === 2) k = 'Moderate';
            if (val === 3) k = 'High';
            this.updateLevel(k);
        });
    }
    
    updateLevel(k) {
        this.level = k;
        const d = this.levels[k];
        const water = this.container.querySelector('#fips-water');
        const waterLabel = this.container.querySelector('#fips-water-label');
        const slider = this.container.querySelector('#fips-slider');
        const card = this.container.querySelector('#fips-card');
        const title = this.container.querySelector('#fips-title');
        const desc = this.container.querySelector('#fips-desc');
        const examples = this.container.querySelector('#fips-examples');
        
        let h = '33%';
        if (k === 'Moderate') h = '66%';
        if (k === 'High') h = '100%';
        
        water.style.height = h;
        water.style.backgroundColor = d.color;
        waterLabel.innerText = k.toUpperCase();
        slider.style.accentColor = d.color;
        
        card.style.backgroundColor = d.bg;
        card.style.borderColor = d.color;
        title.style.color = d.color;
        title.innerText = d.title;
        desc.innerText = d.desc;
        examples.innerText = d.examples;
    }
}

// =========================================================================
// 5. SimComplexity (1.4 Security Complexity)
// =========================================================================
class SimComplexity {
    constructor(container) {
        this.container = container;
        this.factors = [
            { id: 'asymmetry', title: 'חוסר סימטריה אכזרי', icon: '⚖️', color: '#6366f1', pct: 95, desc: 'התוקף צריך למצוא רק חולשה אחת ויחידה כדי לנצח. המגן חייב לאטום 100% מהחולשות כל הזמן.' },
            { id: 'counter', title: 'חשיבה הפוכה מורכבת', icon: '🔄', color: '#10b981', pct: 80, desc: 'אבטחה מבוססת על הבנת הדרכים העקיפות והיצירתיות שבהן תוקף ינסה להערים על המערכת.' },
            { id: 'mgmt', title: 'ניהול ומיקום המנגנונים', icon: '📍', color: '#f59e0b', pct: 85, desc: 'גם המנגנון החזק בעולם אינו מועיל אם המפתחות מנוהלים ברשלנות או ממקומות בצורה לא נכונה.' },
            { id: 'human', title: 'הפסיכולוגיה והגורם האנושי', icon: '👤', color: '#ef4444', pct: 98, desc: 'משתמשים עוקפים מנגנוני אבטחה שנתפסים כמטרד, ומהווים את החוליה החלשה ביותר בשרשרת.' }
        ];
        this.activeFactor = 0;
        this.render();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 520px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מדוע אבטחת מידע היא אתגר כה מורכב?</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על האתגרים כדי לנתח את משקלם והשפעתם בשטח</p>
                </div>
                
                <div style="flex: 1; display: flex; flex-direction: column; gap: 1rem; max-width: 750px; margin: 0 auto; width: 100%;">
                    <div id="complexity-bars" style="display: flex; flex-direction: column; gap: 0.75rem;"></div>
                    
                    <div id="complexity-detail" style="margin-top: 1rem; background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; transition: all 0.3s ease;"></div>
                </div>
            </div>
        `;
        this.updateView();
    }
    
    updateView() {
        const barsContainer = this.container.querySelector('#complexity-bars');
        const detailContainer = this.container.querySelector('#complexity-detail');
        let html = '';
        
        this.factors.forEach((f, i) => {
            const isActive = i === this.activeFactor;
            html += `
                <div class="c-bar-item" data-index="${i}" style="background: ${isActive ? '#ffffff' : '#f8fafc'}; border: 2px solid ${isActive ? f.color : '#cbd5e1'}; padding: 0.85rem 1.25rem; border-radius: 1rem; cursor: pointer; transition: all 0.3s ease; box-shadow: ${isActive ? '0 4px 12px rgba(0,0,0,0.08)' : 'none'};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                        <span style="font-weight: 800; font-size: 1.05rem; color: #0f172a;">${f.icon} ${f.title}</span>
                        <span style="font-weight: 900; color: ${f.color}; font-size: 0.95rem;">קושי: ${f.pct}%</span>
                    </div>
                    <div style="width: 100%; height: 8px; background: #e2e8f0; border-radius: 9999px; overflow: hidden;">
                        <div style="width: ${f.pct}%; height: 100%; background: ${f.color}; border-radius: 9999px; transition: width 1s ease;"></div>
                    </div>
                </div>
            `;
        });
        
        barsContainer.innerHTML = html;
        
        const current = this.factors[this.activeFactor];
        detailContainer.style.borderColor = current.color;
        detailContainer.style.backgroundColor = `${current.color}10`;
        detailContainer.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                <span style="font-size: 2rem;">${current.icon}</span>
                <h4 style="font-size: 1.35rem; font-weight: 900; color: ${current.color}; margin: 0;">${current.title}</h4>
            </div>
            <p style="color: #1e293b; font-size: 1.05rem; line-height: 1.6; margin: 0; font-weight: 600;">${current.desc}</p>
        `;
        
        this.container.querySelectorAll('.c-bar-item').forEach(el => {
            el.addEventListener('click', () => {
                this.activeFactor = parseInt(el.dataset.index);
                this.updateView();
            });
        });
    }
}

// =========================================================================
// 6. SimSecurityModel (1.5 RFC 2828 Fundamental Model)
// =========================================================================
class SimSecurityModel {
    constructor(container) {
        this.container = container;
        this.activeNode = 'asset';
        this.nodes = {
            'owner': { title: 'בעלים (Owner)', icon: '👑', color: '#2563eb', desc: 'הגורם האחראי על המנצלים והנכסים של הארגון, שמעוניין לצמצם את הסיכון.' },
            'asset': { title: 'נכס (Asset)', icon: '📦', color: '#4f46e5', desc: 'כל משאב בעל ערך לארגון (חומרה, תוכנה, נתונים, שירותים).' },
            'vuln': { title: 'חולשה (Vulnerability)', icon: '🔓', color: '#d97706', desc: 'פגם או נקודת תורפה בנכס שעלולה להיות מנוצלת ע"י איום.' },
            'threat': { title: 'איום (Threat)', icon: '⚠️', color: '#dc2626', desc: 'סכנה פוטנציאלית העלולה למוטט את הסודיות, השלמות או הזמינות.' },
            'adv': { title: 'יריב (Adversary)', icon: '🥷', color: '#7c3aed', desc: 'גורם עוין בשר ודם שמממש איומים באופן אקטיבי.' },
            'counter': { title: 'אמצעי נגד (Countermeasure)', icon: '🛡️', color: '#059669', desc: 'בקרת אבטחה שמשפרת את ההגנה ומפחיתה סיכון.' },
            'risk': { title: 'סיכון שיורי (Residual Risk)', icon: '📉', color: '#db2777', desc: 'הסיכון הנותר במערכת גם לאחר יישום כל אמצעי הנגד.' }
        };
        this.render();
    }
    
    render() {
        let gridHtml = '';
        Object.entries(this.nodes).forEach(([k, n]) => {
            const isActive = k === this.activeNode;
            gridHtml += `
                <button class="model-node-btn" data-key="${k}" style="background: ${isActive ? n.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${n.color}; border-radius: 0.85rem; padding: 0.75rem 1rem; font-weight: 800; cursor: pointer; transition: all 0.25s ease; display: flex; align-items: center; gap: 0.5rem; box-shadow: ${isActive ? '0 4px 12px ' + n.color + '40' : '0 2px 4px rgba(0,0,0,0.04)'};">
                    <span style="font-size: 1.25rem;">${n.icon}</span>
                    <span>${n.title}</span>
                </button>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מפת מושגי היסוד באבטחה (RFC 2828)</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על רכיבי השרשרת כדי ללמוד את תפקידם במערך האבטחה</p>
                </div>
                
                <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; margin-bottom: 1.5rem;">
                    ${gridHtml}
                </div>
                
                <div id="model-desc-panel" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; transition: all 0.3s ease; flex: 1; display: flex; flex-direction: column; justify-content: center;"></div>
            </div>
        `;
        
        this.updatePanel();
        
        this.container.querySelectorAll('.model-node-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeNode = btn.dataset.key;
                this.render();
            });
        });
    }
    
    updatePanel() {
        const n = this.nodes[this.activeNode];
        const panel = this.container.querySelector('#model-desc-panel');
        panel.style.borderColor = n.color;
        panel.style.backgroundColor = `${n.color}08`;
        panel.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                <span style="font-size: 2.5rem;">${n.icon}</span>
                <h4 style="font-size: 1.5rem; font-weight: 900; color: ${n.color}; margin: 0;">${n.title}</h4>
            </div>
            <p style="color: #0f172a; font-size: 1.15rem; line-height: 1.6; font-weight: 600; margin: 0;">${n.desc}</p>
        `;
    }
}

// =========================================================================
// 7. SimAttackClassification (1.6 Attack Classification Axes)
// =========================================================================
class SimAttackClassification {
    constructor(container) {
        this.container = container;
        this.attacks = [
            { title: 'האזנת סתר לרשת (Eavesdropping)', type: 'פסיבית + חוץ', color: '#4f46e5', desc: 'התוקף יושב מבחוץ ומאזין לתעבורה מבלי לשנות נתונים.' },
            { title: 'התקפת כופרה (Ransomware)', type: 'אקטיבית + חוץ', color: '#dc2626', desc: 'תוקף חיצוני מצפין את קבצי הארגון ודורש כופר לשחרורם.' },
            { title: 'סבוטאז\' פנימי ע"י עובד', type: 'אקטיבית + פנים', color: '#9333ea', desc: 'עובד ממורמר בעל הרשאות מוחק מסדי נתונים מתוך הארגון.' },
            { title: 'איסוף מידע פנימי לא מורשה', type: 'פסיבית + פנים', color: '#059669', desc: 'עובד לגיטימי מציץ בקבצים חסויים שאין לו צורך מקצועי בהם.' }
        ];
        this.activeIdx = 0;
        this.render();
    }
    
    render() {
        let itemsHtml = '';
        this.attacks.forEach((a, i) => {
            const isActive = i === this.activeIdx;
            itemsHtml += `
                <div class="attack-item-btn" data-idx="${i}" style="background: ${isActive ? a.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${a.color}; border-radius: 1rem; padding: 1rem; font-weight: 800; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 6px rgba(0,0,0,0.04);">
                    <div style="font-size: 1.1rem; margin-bottom: 0.25rem;">${a.title}</div>
                    <div style="font-size: 0.85rem; opacity: 0.9;">סיווג: ${a.type}</div>
                </div>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סיווג התקפות סייבר (ציר כפול)</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על סוגי ההתקפות לניתוח מקור התוקף ואופי הפעולה</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                    ${itemsHtml}
                </div>
                
                <div id="attack-detail-box" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; transition: all 0.3s ease;"></div>
            </div>
        `;
        
        this.updateDetail();
        
        this.container.querySelectorAll('.attack-item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeIdx = parseInt(btn.dataset.idx);
                this.render();
            });
        });
    }
    
    updateDetail() {
        const a = this.attacks[this.activeIdx];
        const box = this.container.querySelector('#attack-detail-box');
        box.style.borderColor = a.color;
        box.style.backgroundColor = `${a.color}08`;
        box.innerHTML = `
            <h4 style="font-size: 1.35rem; font-weight: 900; color: ${a.color}; margin-bottom: 0.5rem;">${a.title}</h4>
            <div style="display: inline-block; background: ${a.color}; color: #ffffff; font-weight: 800; font-size: 0.85rem; padding: 0.25rem 0.75rem; border-radius: 9999px; margin-bottom: 0.75rem;">${a.type}</div>
            <p style="color: #0f172a; font-size: 1.05rem; line-height: 1.6; font-weight: 600; margin: 0;">${a.desc}</p>
        `;
    }
}

// =========================================================================
// 8. SimThreats (1.7 Threat Consequences)
// =========================================================================
class SimThreats {
    constructor(container) {
        this.container = container;
        this.activeCat = 'disclosure';
        this.categories = {
            'disclosure': { title: 'חשיפה בלתי מורשית (Disclosure)', color: '#4f46e5', icon: '👁️', cia: 'סודיות', subs: ['Exposure (חשיפה פומבית)', 'Interception (יירוט בתקשורת)', 'Inference (הסקה עקיפה)', 'Intrusion (חדירה מאובטחת)'] },
            'deception': { title: 'הונאה (Deception)', color: '#059669', icon: '🎭', cia: 'שלמות ואותנטיות', subs: ['Masquerade (התחזות למשתמש)', 'Falsification (זיוף נתונים)', 'Repudiation (התכחשות לפעולה)'] },
            'disruption': { title: 'שיבוש (Disruption)', color: '#d97706', icon: '⚡', cia: 'זמינות ושלמות', subs: ['Incapacitation (השבתת מערכת)', 'Corruption (השחתת מנגנונים)', 'Obstruction (חסימה והפרעה)'] },
            'usurpation': { title: 'השתלטות / גזילה (Usurpation)', color: '#dc2626', icon: '🏴‍☠️', cia: 'שלמות מערכת', subs: ['Misappropriation (מעילה במשאבים)', 'Misuse (שימוש לרעה בהרשאות)'] }
        };
        this.render();
    }
    
    render() {
        let tabsHtml = '';
        Object.entries(this.categories).forEach(([k, c]) => {
            const isActive = k === this.activeCat;
            tabsHtml += `
                <button class="threat-tab-btn" data-key="${k}" style="background: ${isActive ? c.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${c.color}; border-radius: 0.85rem; padding: 0.75rem 1rem; font-weight: 800; cursor: pointer; transition: all 0.25s ease; font-size: 0.95rem;">
                    ${c.icon} ${c.title.split(' ')[0]}
                </button>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סיווג איומים והשלכותיהם (Threat Consequences)</h3>
                    <p style="color: #475569; font-weight: 600;">בחרו קטגוריה כדי לראות את תתי-האיומים והפגיעה ביעדי ה-CIA</p>
                </div>
                
                <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; margin-bottom: 1.5rem;">
                    ${tabsHtml}
                </div>
                
                <div id="threat-panel" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; flex: 1;"></div>
            </div>
        `;
        
        this.updatePanel();
        
        this.container.querySelectorAll('.threat-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeCat = btn.dataset.key;
                this.render();
            });
        });
    }
    
    updatePanel() {
        const c = this.categories[this.activeCat];
        const panel = this.container.querySelector('#threat-panel');
        panel.style.borderColor = c.color;
        panel.style.backgroundColor = `${c.color}08`;
        
        let subsHtml = '';
        c.subs.forEach(s => {
            subsHtml += `
                <div style="background: #ffffff; border-right: 4px solid ${c.color}; padding: 0.75rem 1rem; border-radius: 0.5rem; font-weight: 700; color: #0f172a; border-top: 1px solid #e2e8f0; border-left: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
                    ${s}
                </div>
            `;
        });
        
        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid ${c.color}30;">
                <h4 style="font-size: 1.4rem; font-weight: 900; color: ${c.color}; margin: 0;">${c.icon} ${c.title}</h4>
                <span style="background: ${c.color}; color: #ffffff; padding: 0.3rem 0.85rem; border-radius: 9999px; font-weight: 800; font-size: 0.85rem;">פגיעה ב: ${c.cia}</span>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <h5 style="color: #475569; font-weight: 800; margin: 0;">תתי-האיומים בקטגוריה:</h5>
                ${subsHtml}
            </div>
        `;
    }
}

// =========================================================================
// 9. SimDesignPrinciples (1.8 Saltzer & Schroeder Principles)
// =========================================================================
class SimDesignPrinciples {
    constructor(container) {
        this.container = container;
        this.activeP = 0;
        this.principles = [
            { title: 'חיסכון במנגנון (Economy of Mechanism)', color: '#2563eb', desc: 'שמרו על תכנון פשוט וקטן ככל האפשר. פשטות מפחיתה באגים וחורים בקוד.' },
            { title: 'ברירת מחדל בטוחה (Fail-safe Defaults)', color: '#dc2626', desc: 'ברירת המחדל חייבת להיות מניעה (Deny). גישה ניתנת רק באישור מפורש.' },
            { title: 'תיווך מלא (Complete Mediation)', color: '#059669', desc: 'כל גישה לכל משאב חייבת להיבדק מחדש, ללא הסתמכות על מטמון ישן.' },
            { title: 'עיצוב פתוח (Open Design)', color: '#d97706', desc: 'האבטחה לא תתבסס על סודיות האלגוריתם, אלא אך ורק על סודיות המפתחות.' },
            { title: 'הפרדת הרשאות (Separation of Privilege)', color: '#7c3aed', desc: 'דרישת אישור ממספר מנגנונים בלתי תלויים לביצוע פעולה קריטית (כמו MFA).' },
            { title: 'הרשאה מינימלית (Least Privilege)', color: '#db2777', desc: 'מתן הרשאה מצומצמת לזמן המינימלי הדרוש בלבד לביצוע המשימה.' }
        ];
        this.render();
    }
    
    render() {
        let btnsHtml = '';
        this.principles.forEach((p, i) => {
            const isActive = i === this.activeP;
            btnsHtml += `
                <button class="p-btn" data-idx="${i}" style="background: ${isActive ? p.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${p.color}; border-radius: 0.85rem; padding: 0.75rem 1rem; font-weight: 800; cursor: pointer; transition: all 0.25s ease; text-align: right;">
                    ${i + 1}. ${p.title}
                </button>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">עקרונות עיצוב יסודיים באבטחה</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על העקרונות כדי לראות את הנחיית הארכיטקטורה</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem;">
                    ${btnsHtml}
                </div>
                
                <div id="p-detail" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; flex: 1; display: flex; flex-direction: column; justify-content: center;"></div>
            </div>
        `;
        
        this.updateDetail();
        
        this.container.querySelectorAll('.p-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeP = parseInt(btn.dataset.idx);
                this.render();
            });
        });
    }
    
    updateDetail() {
        const p = this.principles[this.activeP];
        const detail = this.container.querySelector('#p-detail');
        detail.style.borderColor = p.color;
        detail.style.backgroundColor = `${p.color}08`;
        detail.innerHTML = `
            <h4 style="font-size: 1.4rem; font-weight: 900; color: ${p.color}; margin-bottom: 0.75rem;">עיקרון ${this.activeP + 1}: ${p.title}</h4>
            <p style="color: #0f172a; font-size: 1.15rem; line-height: 1.6; font-weight: 600; margin: 0;">${p.desc}</p>
        `;
    }
}

// =========================================================================
// 10. SimAssuranceEval (1.12 Assurance & Evaluation)
// =========================================================================
class SimAssuranceEval {
    constructor(container) {
        this.container = container;
        this.render();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 440px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">הבטחה מול הערכה (Assurance vs Evaluation)</h3>
                    <p style="color: #475569; font-weight: 600;">השוואה בין תחושת הביטחון במערכת לבין תהליך הבדיקה המעשי</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; flex: 1;">
                    <div style="background: #eff6ff; border: 3px solid #2563eb; border-radius: 1.25rem; padding: 1.5rem;">
                        <div style="font-size: 2rem; margin-bottom: 0.5rem;">🛡️</div>
                        <h4 style="font-size: 1.35rem; font-weight: 900; color: #1e40af; margin-bottom: 0.5rem;">הבטחה (Assurance)</h4>
                        <p style="color: #1e293b; font-size: 1rem; line-height: 1.6; font-weight: 600;">מידת האמון והביטחון שיש לנו בכך שהמערכת פועלת בדיוק כפי שהיא מתוכננת, וממלאת את דרישות האבטחה ללא חורים בקוד.</p>
                    </div>
                    
                    <div style="background: #ecfdf5; border: 3px solid #059669; border-radius: 1.25rem; padding: 1.5rem;">
                        <div style="font-size: 2rem; margin-bottom: 0.5rem;">🧪</div>
                        <h4 style="font-size: 1.35rem; font-weight: 900; color: #065f46; margin-bottom: 0.5rem;">הערכה (Evaluation)</h4>
                        <p style="color: #1e293b; font-size: 1rem; line-height: 1.6; font-weight: 600;">התהליך המעשי והאקטיבי של בחינת המערכת מול קריטריונים מוגדרים מראש (למשל Common Criteria) ע"י מעבדה מוסמכת.</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// =========================================================================
// 11. SimStandardsOrg (1.13 Standards Organizations)
// =========================================================================
class SimStandardsOrg {
    constructor(container) {
        this.container = container;
        this.activeOrg = 'NIST';
        this.orgs = {
            'NIST': { title: 'NIST', fullName: 'National Institute of Standards and Technology', color: '#2563eb', desc: 'גוף אמריקאי פדרלי שמפרסם את תקני FIPS ומסמכי SP 800 הנחשבים לתנ"ך של אבטחת המידע בעולם.' },
            'ISOC': { title: 'ISOC / IETF', fullName: 'Internet Society / IETF', color: '#7c3aed', desc: 'אחראי על פרוטוקולי האינטרנט והנחיות ה-RFC (כמו HTTP, TLS, IPsec).' },
            'ITU-T': { title: 'ITU-T', fullName: 'International Telecommunication Union', color: '#059669', desc: 'סוכנות האו"ם לתקשורת. מפרסמת המלצות לתשתיות כמו תקן X.509 לאישורים דיגיטליים.' },
            'ISO': { title: 'ISO', fullName: 'International Organization for Standardization', color: '#dc2626', desc: 'פדרציה עולמית של גופי תקינה לאומיים. מפרסמת את תקן אבטחת המידע הארגוני ISO 27001.' }
        };
        this.render();
    }
    
    render() {
        let btnsHtml = '';
        Object.entries(this.orgs).forEach(([k, o]) => {
            const isActive = k === this.activeOrg;
            btnsHtml += `
                <button class="org-btn" data-key="${k}" style="background: ${isActive ? o.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${o.color}; border-radius: 0.85rem; padding: 0.75rem 1.25rem; font-weight: 900; font-size: 1.1rem; cursor: pointer; transition: all 0.25s ease;">
                    ${o.title}
                </button>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 440px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">ארגוני תקינה בינלאומיים</h3>
                    <p style="color: #475569; font-weight: 600;">לחצו על הארגונים ללמוד על תפקידם ביצירת תקני סייבר עולמיים</p>
                </div>
                
                <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; margin-bottom: 1.5rem;">
                    ${btnsHtml}
                </div>
                
                <div id="org-panel" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; flex: 1; display: flex; flex-direction: column; justify-content: center;"></div>
            </div>
        `;
        
        this.updatePanel();
        
        this.container.querySelectorAll('.org-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeOrg = btn.dataset.key;
                this.render();
            });
        });
    }
    
    updatePanel() {
        const o = this.orgs[this.activeOrg];
        const panel = this.container.querySelector('#org-panel');
        panel.style.borderColor = o.color;
        panel.style.backgroundColor = `${o.color}08`;
        panel.innerHTML = `
            <h4 style="font-size: 1.5rem; font-weight: 900; color: ${o.color}; margin-bottom: 0.25rem;">${o.title}</h4>
            <div style="color: #475569; font-weight: 700; font-size: 0.95rem; margin-bottom: 0.75rem;">${o.fullName}</div>
            <p style="color: #0f172a; font-size: 1.1rem; line-height: 1.6; font-weight: 600; margin: 0;">${o.desc}</p>
        `;
    }
}

// =========================================================================
// Master Initialization Handler at the bottom of script
// =========================================================================
function initChap1Simulations() {
    const lifecycleContainer = document.getElementById('sim-container-lifecycle');
    if (lifecycleContainer) new SimSecurityLifeCycle(lifecycleContainer);
    
    const ciaContainer = document.getElementById('sim-container-cia');
    if (ciaContainer) new SimCIA(ciaContainer);
    
    const pentagonContainer = document.getElementById('sim-container-pentagon');
    if (pentagonContainer) new SimPentagon(pentagonContainer);
    
    const fipsContainer = document.getElementById('sim-container-fips199');
    if (fipsContainer) new SimFIPS199(fipsContainer);
    
    const complexityContainer = document.getElementById('sim-container-complexity');
    if (complexityContainer) new SimComplexity(complexityContainer);
    
    const modelContainer = document.getElementById('sim-container-model');
    if (modelContainer) new SimSecurityModel(modelContainer);
    
    const attacksContainer = document.getElementById('sim-container-attacks');
    if (attacksContainer) new SimAttackClassification(attacksContainer);
    
    const threatsContainer = document.getElementById('sim-container-threats');
    if (threatsContainer) new SimThreats(threatsContainer);
    
    const principlesContainer = document.getElementById('sim-container-principles');
    if (principlesContainer) new SimDesignPrinciples(principlesContainer);
    
    const assuranceContainer = document.getElementById('sim-container-assurance');
    if (assuranceContainer) new SimAssuranceEval(assuranceContainer);
    
    const standardsContainer = document.getElementById('sim-container-standards');
    if (standardsContainer) new SimStandardsOrg(standardsContainer);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap1Simulations);
} else {
    initChap1Simulations();
}
