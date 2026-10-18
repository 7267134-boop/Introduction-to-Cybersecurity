// simulations_chap4.js
// Complete Master Interactive Simulations for Chapter 4 (Access Control & ICAM)
// Built with rock-solid inline styling, math-based layout, and zero external framework dependencies

// =========================================================================
// 1. SimDacUnix (UNIX 12-Bit DAC)
// =========================================================================
class SimDacUnix {
    constructor(container) {
        this.container = container;
        this.isPlaying = false;
        this.autoPlayInterval = null;
        
        this.state = {
            type: 'file', // 'file' or 'dir'
            bits: {
                suid: false, sgid: false, sticky: false,
                ur: true, uw: true, ux: false,
                gr: true, gw: false, gx: false,
                or: true, ow: false, ox: false
            },
            testUser: 'owner', // owner, group, other
            testAction: 'read' // read, write, execute
        };
        
        this.scenarios = [
            { name: "קובץ טקסט רגיל (0644)", type: 'file', bits: {suid:false, sgid:false, sticky:false, ur:true, uw:true, ux:false, gr:true, gw:false, gx:false, or:true, ow:false, ox:false}, desc: "הבעלים יכול לקרוא ולכתוב. חברי הקבוצה ואחרים יכולים לקרוא בלבד." },
            { name: "תוכנית שירות משותפת (0755)", type: 'file', bits: {suid:false, sgid:false, sticky:false, ur:true, uw:true, ux:true, gr:true, gw:false, gx:true, or:true, ow:false, ox:true}, desc: "תוכנה בינארית. כל המשתמשים במערכת מורשים להריץ אותה, אך רק הבעלים יכול לערוך או להחליף אותה." },
            { name: "קובץ סודי אישי (0600)", type: 'file', bits: {suid:false, sgid:false, sticky:false, ur:true, uw:true, ux:false, gr:false, gw:false, gx:false, or:false, ow:false, ox:false}, desc: "הרשאת פרטיות מוחלטת. רק הבעלים רשאי לגשת. חברי הקבוצה והעולם החיצוני חסומים לחלוטין." },
            { name: "הרשאת SetUID קריטית (4755)", type: 'file', bits: {suid:true, sgid:false, sticky:false, ur:true, uw:true, ux:true, gr:true, gw:false, gx:true, or:true, ow:false, ox:true}, desc: "הרשאת SetUID מופעלת! כל משתמש שמריץ קובץ זה (למשל passwd) מקבל זמנית את הרשאות הבעלים (Root) למשך זמן הריצה." },
            { name: "ספרייה משותפת מוגנת (1777)", type: 'dir', bits: {suid:false, sgid:false, sticky:true, ur:true, uw:true, ux:true, gr:true, gw:true, gx:true, or:true, ow:true, ox:true}, desc: "תיקיית tmp/. כולן יכולים ליצור בה קבצים ולעבוד בה, אך ה-Sticky Bit מונע ממשתמשים למחוק קבצים של אחרים!" }
        ];
        this.scenarioIndex = 0;

        this.render();
        this.attachEvents();
        this.updateUI();
    }

    render() {
        this.container.innerHTML = `
            <div style="background-color: #0f172a; border: 2px solid #334155; border-radius: 1.25rem; padding: 1.25rem; box-shadow: 0 10px 30px rgba(0,0,0,0.5); max-height: 540px; display: flex; flex-direction: column; position: relative; color: #f8fafc; font-family: 'Heebo', sans-serif;" dir="rtl">
                
                <div style="text-align: center; margin-bottom: 1rem;">
                    <h3 style="font-size: 1.5rem; font-weight: 900; color: #38bdf8; margin-bottom: 0.25rem; text-shadow: 0 0 10px rgba(56,189,248,0.3);">סימולטור הרשאות UNIX (12-Bit DAC)</h3>
                    <p style="color: #94a3b8; font-weight: 500; font-size: 0.85rem;">לחצו על הביטים כדי לשנות את ההרשאות, וראו כיצד הייצוג הטקסטואלי, האוקטלי, ותוצאות הבדיקה משתנים בזמן אמת.</p>
                </div>

                <!-- Control Panel -->
                <div style="display: flex; flex-wrap: wrap; gap: 1.5rem; justify-content: center; margin-bottom: 2rem;">
                    
                    <!-- Type Selector -->
                    <div style="background: #1e293b; padding: 1.5rem; border-radius: 1rem; border: 1px solid #475569; display: flex; flex-direction: column; align-items: center; min-width: 160px;">
                        <span style="font-size: 0.9rem; font-weight: 700; color: #94a3b8; margin-bottom: 1rem;">סוג אובייקט</span>
                        <div style="display: flex; background: #0f172a; border-radius: 0.5rem; padding: 0.25rem; border: 1px solid #334155;">
                            <button class="dac-type-btn" data-type="file" style="padding: 0.5rem 1rem; border-radius: 0.35rem; font-weight: bold; font-size: 0.9rem; transition: all 0.2s; border: none; cursor: pointer; background: transparent; color: #64748b;">📄 קובץ</button>
                            <button class="dac-type-btn" data-type="dir" style="padding: 0.5rem 1rem; border-radius: 0.35rem; font-weight: bold; font-size: 0.9rem; transition: all 0.2s; border: none; cursor: pointer; background: transparent; color: #64748b;">📁 ספרייה</button>
                        </div>
                    </div>

                    <!-- 12-Bit Grid -->
                    <div style="background: #1e293b; padding: 1.5rem; border-radius: 1rem; border: 1px solid #475569; flex: 2; min-width: 320px;">
                        <span style="font-size: 0.9rem; font-weight: 700; color: #94a3b8; margin-bottom: 1rem; display: block; text-align: center;">מטריצת 12 הסיביות</span>
                        
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
                            <!-- Special -->
                            <div style="display: flex; flex-direction: column; gap: 0.5rem; border-left: 1px solid #334155; padding-left: 0.75rem;">
                                <div style="font-size: 0.8rem; color: #ef4444; font-weight: bold; text-align: center;">Special (4)</div>
                                <button class="dac-bit-btn" data-bit="suid" style="background: #0f172a; border: 1px solid #ef4444; color: #ef4444; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1rem; cursor: pointer; transition: all 0.2s;">SUID</button>
                                <button class="dac-bit-btn" data-bit="sgid" style="background: #0f172a; border: 1px solid #ef4444; color: #ef4444; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1rem; cursor: pointer; transition: all 0.2s;">SGID</button>
                                <button class="dac-bit-btn" data-bit="sticky" style="background: #0f172a; border: 1px solid #ef4444; color: #ef4444; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1rem; cursor: pointer; transition: all 0.2s;">Sticky</button>
                            </div>
                            <!-- Owner -->
                            <div style="display: flex; flex-direction: column; gap: 0.5rem; border-left: 1px solid #334155; padding-left: 0.75rem;">
                                <div style="font-size: 0.8rem; color: #f59e0b; font-weight: bold; text-align: center;">Owner (u)</div>
                                <button class="dac-bit-btn" data-bit="ur" style="background: #0f172a; border: 1px solid #f59e0b; color: #f59e0b; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">r</button>
                                <button class="dac-bit-btn" data-bit="uw" style="background: #0f172a; border: 1px solid #f59e0b; color: #f59e0b; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">w</button>
                                <button class="dac-bit-btn" data-bit="ux" style="background: #0f172a; border: 1px solid #f59e0b; color: #f59e0b; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">x</button>
                            </div>
                            <!-- Group -->
                            <div style="display: flex; flex-direction: column; gap: 0.5rem; border-left: 1px solid #334155; padding-left: 0.75rem;">
                                <div style="font-size: 0.8rem; color: #10b981; font-weight: bold; text-align: center;">Group (g)</div>
                                <button class="dac-bit-btn" data-bit="gr" style="background: #0f172a; border: 1px solid #10b981; color: #10b981; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">r</button>
                                <button class="dac-bit-btn" data-bit="gw" style="background: #0f172a; border: 1px solid #10b981; color: #10b981; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">w</button>
                                <button class="dac-bit-btn" data-bit="gx" style="background: #0f172a; border: 1px solid #10b981; color: #10b981; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">x</button>
                            </div>
                            <!-- Other -->
                            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                                <div style="font-size: 0.8rem; color: #8b5cf6; font-weight: bold; text-align: center;">Other (o)</div>
                                <button class="dac-bit-btn" data-bit="or" style="background: #0f172a; border: 1px solid #8b5cf6; color: #8b5cf6; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">r</button>
                                <button class="dac-bit-btn" data-bit="ow" style="background: #0f172a; border: 1px solid #8b5cf6; color: #8b5cf6; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">w</button>
                                <button class="dac-bit-btn" data-bit="ox" style="background: #0f172a; border: 1px solid #8b5cf6; color: #8b5cf6; border-radius: 0.5rem; padding: 0.5rem; font-family: monospace; font-size: 1.1rem; cursor: pointer; transition: all 0.2s;">x</button>
                            </div>
                        </div>
                    </div>

                    <!-- Output Screens -->
                    <div style="background: #1e293b; padding: 1.5rem; border-radius: 1rem; border: 1px solid #475569; flex: 1; min-width: 220px; display: flex; flex-direction: column; justify-content: space-around;">
                        <div style="text-align: center;">
                            <span style="font-size: 0.8rem; font-weight: 700; color: #94a3b8; display: block; margin-bottom: 0.25rem;">ייצוג טקסטואלי (ls -l)</span>
                            <div id="dac-text-output" style="font-family: monospace; font-size: 1.8rem; color: #38bdf8; background: #0f172a; padding: 0.5rem; border-radius: 0.5rem; letter-spacing: 0.1em; border: 1px solid #334155;">-rwxr-xr-x</div>
                        </div>
                        <div style="text-align: center; margin-top: 1rem;">
                            <span style="font-size: 0.8rem; font-weight: 700; color: #94a3b8; display: block; margin-bottom: 0.25rem;">ייצוג אוקטלי (Octal)</span>
                            <div id="dac-octal-output" style="font-family: monospace; font-size: 2.2rem; color: #10b981; font-weight: 900;">0755</div>
                        </div>
                    </div>
                </div>

                <!-- Explanation Box -->
                <div id="dac-scenario-desc" style="background: rgba(30, 41, 59, 0.7); border-right: 4px solid #38bdf8; padding: 1.25rem; border-radius: 0.5rem; margin-bottom: 1.5rem; font-size: 0.95rem; line-height: 1.6; color: #cbd5e1;">
                    טוען הסבר...
                </div>

                <!-- Interactive Test Zone -->
                <div style="background: #1e293b; padding: 1.5rem; border-radius: 1rem; border: 1px solid #475569; flex: 1; display: flex; gap: 2rem; align-items: center; justify-content: center; flex-wrap: wrap;">
                    <div style="display: flex; flex-direction: column; gap: 0.75rem; min-width: 220px;">
                        <span style="font-size: 0.85rem; font-weight: 700; color: #94a3b8;">אני מנסה בתור:</span>
                        <select id="dac-test-user" style="background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.6rem; font-family: inherit;">
                            <option value="owner">הבעלים של הקובץ (Owner)</option>
                            <option value="group">חבר בקבוצה (Group)</option>
                            <option value="other">מישהו אחר (Other)</option>
                        </select>
                        <span style="font-size: 0.85rem; font-weight: 700; color: #94a3b8; margin-top: 0.25rem;">לבצע פעולה:</span>
                        <select id="dac-test-action" style="background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.6rem; font-family: inherit;">
                            <option value="read">קריאה (Read / View)</option>
                            <option value="write">כתיבה / עריכה (Write / Modify)</option>
                            <option value="execute">הרצה / כניסה (Execute / Traverse)</option>
                        </select>
                    </div>
                    
                    <div style="display: flex; align-items: center; justify-content: center; width: 40px;">
                        <span style="font-size: 2rem; color: #64748b;">&larr;</span>
                    </div>
                    
                    <div id="dac-test-result" style="flex: 1; min-width: 250px; padding: 1.5rem; border-radius: 1rem; text-align: center; transition: all 0.3s; min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem;">
                        <div id="dac-test-result-icon" style="font-size: 3rem;">🔒</div>
                        <div id="dac-test-result-text" style="font-size: 1.2rem; font-weight: 800;">גישה נדחתה</div>
                        <div id="dac-test-result-desc" style="font-size: 0.85rem; opacity: 0.8;">הסבר בדיקה...</div>
                    </div>
                </div>

                <!-- Footer Controls -->
                <div style="margin-top: 2rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; padding-top: 1.5rem;">
                    <button id="btn-reset-dac" style="padding: 0.75rem 1.5rem; background: transparent; color: #94a3b8; font-weight: 800; border-radius: 0.5rem; border: 1px solid #475569; cursor: pointer; transition: all 0.2s;">איפוס מלא</button>
                    <button id="btn-auto-dac" style="padding: 0.75rem 2rem; background: #38bdf8; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: none; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 15px rgba(56,189,248,0.3); transition: all 0.2s;">
                        <span id="auto-icon-dac">▶️</span>
                        <span id="auto-text-dac">הפעל סימולציה אוטומטית</span>
                    </button>
                </div>
                
            </div>
        `;
    }

    attachEvents() {
        this.container.querySelectorAll('.dac-type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.state.type = e.target.dataset.type;
                this.updateUI();
            });
        });

        this.container.querySelectorAll('.dac-bit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bit = e.target.dataset.bit;
                this.state.bits[bit] = !this.state.bits[bit];
                this.updateUI();
            });
        });

        this.container.querySelector('#dac-test-user').addEventListener('change', (e) => {
            this.state.testUser = e.target.value;
            this.updateUI();
        });
        this.container.querySelector('#dac-test-action').addEventListener('change', (e) => {
            this.state.testAction = e.target.value;
            this.updateUI();
        });

        this.container.querySelector('#btn-reset-dac').addEventListener('click', () => {
            this.stopAuto();
            this.state.type = 'file';
            this.state.bits = {suid:false, sgid:false, sticky:false, ur:true, uw:true, ux:false, gr:true, gw:false, gx:false, or:true, ow:false, ox:false};
            this.updateUI();
        });
        
        this.container.querySelector('#btn-auto-dac').addEventListener('click', () => {
            if (this.isPlaying) {
                this.stopAuto();
            } else {
                this.startAuto();
            }
        });
    }

    startAuto() {
        this.isPlaying = true;
        this.scenarioIndex = 0;
        this.container.querySelector('#auto-icon-dac').textContent = '⏸️';
        this.container.querySelector('#auto-text-dac').textContent = 'עצור סימולציה';
        
        this.runScenario();
        this.autoPlayInterval = setInterval(() => {
            this.scenarioIndex++;
            if (this.scenarioIndex >= this.scenarios.length) {
                this.scenarioIndex = 0;
            }
            this.runScenario();
        }, 4500);
    }

    stopAuto() {
        this.isPlaying = false;
        clearInterval(this.autoPlayInterval);
        this.container.querySelector('#auto-icon-dac').textContent = '▶️';
        this.container.querySelector('#auto-text-dac').textContent = 'הפעל סימולציה אוטומטית';
    }

    runScenario() {
        const sc = this.scenarios[this.scenarioIndex];
        this.state.type = sc.type;
        this.state.bits = JSON.parse(JSON.stringify(sc.bits));
        this.updateUI();
        
        const descBox = this.container.querySelector('#dac-scenario-desc');
        descBox.style.backgroundColor = 'rgba(56, 189, 248, 0.2)';
        setTimeout(() => {
            descBox.style.backgroundColor = 'rgba(30, 41, 59, 0.7)';
        }, 500);
    }

    updateUI() {
        this.container.querySelectorAll('.dac-type-btn').forEach(btn => {
            if (btn.dataset.type === this.state.type) {
                btn.style.background = '#38bdf8';
                btn.style.color = '#0f172a';
            } else {
                btn.style.background = 'transparent';
                btn.style.color = '#64748b';
            }
        });

        const cMaps = {
            s: { on: '#ef4444' },
            u: { on: '#f59e0b' },
            g: { on: '#10b981' },
            o: { on: '#8b5cf6' }
        };

        this.container.querySelectorAll('.dac-bit-btn').forEach(btn => {
            const bit = btn.dataset.bit;
            let group = 'u';
            if (bit === 'suid' || bit === 'sgid' || bit === 'sticky') group = 's';
            else if (bit.startsWith('g')) group = 'g';
            else if (bit.startsWith('o')) group = 'o';
            
            const isOn = this.state.bits[bit];
            
            if (isOn) {
                btn.style.background = cMaps[group].on;
                btn.style.color = '#fff';
            } else {
                btn.style.background = '#0f172a';
                btn.style.color = cMaps[group].on;
            }
        });

        const b = this.state.bits;
        let specialOctal = (b.suid ? 4 : 0) + (b.sgid ? 2 : 0) + (b.sticky ? 1 : 0);
        let userOctal = (b.ur ? 4 : 0) + (b.uw ? 2 : 0) + (b.ux ? 1 : 0);
        let groupOctal = (b.gr ? 4 : 0) + (b.gw ? 2 : 0) + (b.gx ? 1 : 0);
        let otherOctal = (b.or ? 4 : 0) + (b.ow ? 2 : 0) + (b.ox ? 1 : 0);
        
        this.container.querySelector('#dac-octal-output').textContent = "" + specialOctal + userOctal + groupOctal + otherOctal;

        let textObj = this.state.type === 'dir' ? 'd' : '-';
        
        let txU = (b.ur ? 'r' : '-') + (b.uw ? 'w' : '-');
        if (b.suid) txU += (b.ux ? 's' : 'S');
        else txU += (b.ux ? 'x' : '-');
        
        let txG = (b.gr ? 'r' : '-') + (b.gw ? 'w' : '-');
        if (b.sgid) txG += (b.gx ? 's' : 'S');
        else txG += (b.gx ? 'x' : '-');
        
        let txO = (b.or ? 'r' : '-') + (b.ow ? 'w' : '-');
        if (b.sticky) txO += (b.ox ? 't' : 'T');
        else txO += (b.ox ? 'x' : '-');
        
        this.container.querySelector('#dac-text-output').textContent = textObj + txU + txG + txO;

        let matchedScen = this.scenarios.find(s => 
            s.type === this.state.type && 
            JSON.stringify(s.bits) === JSON.stringify(this.state.bits)
        );
        
        if (matchedScen) {
            this.container.querySelector('#dac-scenario-desc').innerHTML = "<strong>" + matchedScen.name + ":</strong> " + matchedScen.desc;
        } else {
            let customDesc = "הרשאות מותאמות אישית במערכת.";
            if (b.suid) customDesc += " ⚠️ אזהרה: SetUID מופעל! תוכנה זו תרוץ בזהות הבעלים. ";
            if (b.sticky && this.state.type === 'dir') customDesc += " 🔒 ספרייה עם חסינות מחיקה (Sticky Bit). ";
            if (!b.ur && !b.gr && !b.or) customDesc += " 🚫 לאף גורם אין הרשאת קריאה בקובץ. ";
            this.container.querySelector('#dac-scenario-desc').innerHTML = customDesc;
        }

        const isAllowed = this.evaluateAccess();
        const testBox = this.container.querySelector('#dac-test-result');
        const testIcon = this.container.querySelector('#dac-test-result-icon');
        const testText = this.container.querySelector('#dac-test-result-text');
        const testDesc = this.container.querySelector('#dac-test-result-desc');
        
        if (isAllowed) {
            testBox.style.background = 'rgba(16, 185, 129, 0.1)';
            testBox.style.border = '2px solid #10b981';
            testIcon.textContent = '🔓';
            testText.style.color = '#10b981';
            testText.textContent = 'גישה אושרה';
            
            if (this.state.testAction === 'execute' && this.state.type === 'dir') {
                testDesc.textContent = "מותר לך להיכנס לספרייה ולחפש בה (Execute flag on directory).";
            } else if (this.state.testAction === 'execute' && b.suid && this.state.testUser !== 'owner') {
                testDesc.textContent = "מותר להריץ, והתוכנית תרוץ בהרשאות-על של הבעלים בגלל דגל SUID!";
            } else {
                testDesc.textContent = "נמצאה הרשאה תואמת בקבוצה המבוקשת.";
            }
        } else {
            testBox.style.background = 'rgba(239, 68, 68, 0.1)';
            testBox.style.border = '2px solid #ef4444';
            testIcon.textContent = '🔒';
            testText.style.color = '#ef4444';
            testText.textContent = 'גישה נדחתה';
            
            testDesc.textContent = "חסרה הרשאת " + this.state.testAction + " עבור קבוצת ה-" + this.state.testUser + ".";
        }
    }

    evaluateAccess() {
        const u = this.state.testUser;
        const a = this.state.testAction;
        const b = this.state.bits;
        
        let prefix = u === 'owner' ? 'u' : (u === 'group' ? 'g' : 'o');
        let act = a === 'read' ? 'r' : (a === 'write' ? 'w' : 'x');
        
        return b[prefix + act] === true;
    }
}


// =========================================================================
// 2. SimRbacHierarchy (RBAC Hierarchy & Constraints)
// =========================================================================
class SimRbacHierarchy {
    constructor(container) {
        this.container = container;
        
        this.users = {
            'u1': { id: 'u1', name: 'יוסי (רופא מתמחה)', roles: [] },
            'u2': { id: 'u2', name: 'דנה (מנהלת מחלקה)', roles: ['senior_doctor'] },
            'u3': { id: 'u3', name: 'רוני (קניין רכש)', roles: ['buyer'] }
        };
        
        this.roles = {
            'admin': { id: 'admin', name: 'מנהל בית חולים', inherits: ['senior_doctor', 'finance'], perms: ['system_config', 'user_mgmt'], color: '#ef4444', x: 50, y: 15 },
            'senior_doctor': { id: 'senior_doctor', name: 'מנהל מחלקה', inherits: ['doctor'], perms: ['approve_surgery', 'prescribe_narcotics'], color: '#f59e0b', x: 25, y: 45 },
            'finance': { id: 'finance', name: 'מנהל כספים', inherits: ['buyer', 'approver'], perms: ['budget_alloc', 'audit_report'], color: '#8b5cf6', x: 75, y: 45 },
            'doctor': { id: 'doctor', name: 'רופא זוטר', inherits: [], perms: ['read_patient_file', 'write_vitals'], color: '#10b981', x: 25, y: 80 },
            'buyer': { id: 'buyer', name: 'קניין רכש', inherits: [], perms: ['create_purchase_order'], color: '#3b82f6', x: 65, y: 80 },
            'approver': { id: 'approver', name: 'מאשר תקציב', inherits: [], perms: ['approve_payment'], color: '#06b6d4', x: 85, y: 80 }
        };
        
        this.sodConstraints = [
            ['buyer', 'approver'] // Separation of Duties rule: Cannot hold both buyer & approver
        ];
        
        this.currentUser = 'u1';
        this.isPlaying = false;
        
        this.render();
        this.attachEvents();
        this.updateUI();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: linear-gradient(145deg, #0f172a, #1e293b); border: 2px solid #334155; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 15px 35px rgba(0,0,0,0.5); display: flex; flex-direction: column; position: relative; color: #f8fafc; font-family: 'Heebo', sans-serif;" dir="rtl">
                
                <div style="text-align: center; margin-bottom: 2rem;">
                    <h3 style="font-size: 1.8rem; font-weight: 900; color: #fcd34d; margin-bottom: 0.5rem; text-shadow: 0 0 15px rgba(245,158,11,0.3);">מודל RBAC (היררכיה ואילוצי SoD)</h3>
                    <p style="color: #94a3b8; font-weight: 500; font-size: 1rem;">בנו היררכיית הרשאות בארגון. צפו כיצד הרשאות עוברות בירושה, ואיך מנגנון SoD מונע ניגוד עניינים.</p>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 2rem; min-height: 420px;">
                    <!-- Role Tree Map -->
                    <div style="flex: 2; min-width: 380px; background: rgba(15,23,42,0.8); border-radius: 1rem; border: 1px solid #475569; position: relative; overflow: hidden; display: flex; flex-direction: column;">
                        <div style="padding: 0.75rem 1rem; background: #1e293b; border-bottom: 1px solid #334155; font-weight: bold; color: #e2e8f0; display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem;">
                            <span>🗺️ עץ התפקידים בארגון (Role Hierarchy Tree)</span>
                            <span style="font-size: 0.75rem; color: #94a3b8;">לחצו על תפקיד כדי להקצותו</span>
                        </div>
                        <div style="flex: 1; position: relative; min-height: 350px;" id="rbac-tree-container">
                            <div id="rbac-nodes-layer" style="position: absolute; inset: 0;"></div>
                        </div>
                    </div>

                    <!-- User Control Panel -->
                    <div style="flex: 1; min-width: 280px; display: flex; flex-direction: column; gap: 1.25rem;">
                        
                        <div style="background: rgba(15,23,42,0.8); border: 1px solid #475569; border-radius: 1rem; padding: 1.25rem;">
                            <h4 style="color: #38bdf8; font-weight: bold; margin-bottom: 0.75rem; border-bottom: 1px solid #334155; padding-bottom: 0.5rem; font-size: 0.95rem;">1. בחירת משתמש אקטיבי</h4>
                            <select id="rbac-user-select" style="width: 100%; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.6rem; font-family: inherit;">
                                <option value="u1">יוסי (רופא מתמחה)</option>
                                <option value="u2">דנה (מנהלת מחלקה)</option>
                                <option value="u3">רוני (קניין רכש)</option>
                            </select>
                        </div>
                        
                        <div style="background: rgba(15,23,42,0.8); border: 1px solid #475569; border-radius: 1rem; padding: 1.25rem; flex: 1; display: flex; flex-direction: column;">
                            <h4 style="color: #10b981; font-weight: bold; margin-bottom: 0.75rem; border-bottom: 1px solid #334155; padding-bottom: 0.5rem; font-size: 0.95rem;">2. סטטוס תפקידים והרשאות</h4>
                            
                            <div style="font-size: 0.8rem; color: #94a3b8; margin-bottom: 0.5rem;">תפקידים ישירים (Direct Roles):</div>
                            <div id="rbac-assigned-roles" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; min-height: 35px;"></div>
                            
                            <div style="font-size: 0.8rem; color: #94a3b8; margin-bottom: 0.5rem;">סך הכל הרשאות בפועל (Inherited Perms):</div>
                            <div id="rbac-effective-perms" style="background: #020617; border-radius: 0.5rem; padding: 0.75rem; font-family: monospace; font-size: 0.8rem; color: #10b981; min-height: 60px; word-break: break-all; border: 1px solid #1e293b; line-height: 1.5;"></div>
                        </div>

                    </div>
                </div>

                <!-- Logger Console -->
                <div style="margin-top: 1.5rem; background: #020617; border: 1px solid #334155; border-radius: 0.5rem; height: 110px; overflow-y: auto; padding: 0.75rem; font-family: monospace; font-size: 0.8rem; display: flex; flex-direction: column-reverse; gap: 0.25rem;" id="rbac-logger">
                </div>

                <!-- Footer Controls -->
                <div style="margin-top: 1.5rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; padding-top: 1.25rem;">
                    <button id="btn-reset-rbac" style="padding: 0.75rem 1.5rem; background: transparent; color: #94a3b8; font-weight: 800; border-radius: 0.5rem; border: 1px solid #475569; cursor: pointer; transition: all 0.2s;">איפוס מלא</button>
                    <button id="btn-auto-rbac" style="padding: 0.75rem 2rem; background: #f59e0b; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: none; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 15px rgba(245,158,11,0.3); transition: all 0.2s;">
                        <span id="auto-icon-rbac">▶️</span>
                        <span id="auto-text-rbac">הדגם תהליכים אוטומטית</span>
                    </button>
                </div>
            </div>
        `;
    }
    
    log(msg, type) {
        let color = '#cbd5e1';
        if (type === 'error') color = '#ef4444';
        if (type === 'success') color = '#10b981';
        if (type === 'warn') color = '#f59e0b';
        
        const line = document.createElement('div');
        line.style.color = color;
        line.textContent = "[" + new Date().toLocaleTimeString() + "] " + msg;
        
        const logger = this.container.querySelector('#rbac-logger');
        logger.prepend(line);
    }
    
    drawTree() {
        const nodesContainer = this.container.querySelector('#rbac-nodes-layer');
        let html = '';
        
        Object.keys(this.roles).forEach(roleId => {
            const role = this.roles[roleId];
            const isAssigned = this.users[this.currentUser].roles.includes(roleId);
            
            html += `
                <div class="rbac-node" data-role="${roleId}" 
                     style="position: absolute; left: ${role.x}%; top: ${role.y}%; transform: translate(-50%, -50%); 
                            background: ${isAssigned ? role.color : '#1e293b'}; 
                            color: ${isAssigned ? '#fff' : '#cbd5e1'};
                            border: 2px solid ${role.color}; 
                            border-radius: 0.5rem; padding: 0.5rem 0.75rem; cursor: pointer;
                            box-shadow: ${isAssigned ? '0 0 15px ' + role.color : 'none'};
                            text-align: center; min-width: 110px; transition: all 0.2s; z-index: 10;">
                    <div style="font-weight: bold; font-size: 0.85rem;">${role.name}</div>
                    <div style="font-size: 0.7rem; opacity: 0.8; margin-top: 0.2rem;">${role.perms.join(', ')}</div>
                </div>
            `;
        });
        
        nodesContainer.innerHTML = html;
    }
    
    attachEvents() {
        this.container.querySelector('#rbac-user-select').addEventListener('change', (e) => {
            this.currentUser = e.target.value;
            this.log("החלפת משתמש נוכחי: " + this.users[this.currentUser].name, 'info');
            this.updateUI();
        });
        
        this.container.querySelector('#rbac-nodes-layer').addEventListener('click', (e) => {
            const node = e.target.closest('.rbac-node');
            if (!node) return;
            
            const roleId = node.dataset.role;
            this.toggleRole(this.currentUser, roleId);
        });
        
        this.container.querySelector('#btn-reset-rbac').addEventListener('click', () => {
            this.stopAuto();
            this.users = {
                'u1': { id: 'u1', name: 'יוסי (רופא מתמחה)', roles: [] },
                'u2': { id: 'u2', name: 'דנה (מנהלת מחלקה)', roles: ['senior_doctor'] },
                'u3': { id: 'u3', name: 'רוני (קניין רכש)', roles: ['buyer'] }
            };
            this.currentUser = 'u1';
            this.container.querySelector('#rbac-user-select').value = 'u1';
            this.container.querySelector('#rbac-logger').innerHTML = '';
            this.log("המערכת אופסה למצב ההתחלתי.", 'info');
            this.updateUI();
        });
        
        this.container.querySelector('#btn-auto-rbac').addEventListener('click', () => {
            if (this.isPlaying) this.stopAuto();
            else this.startAuto();
        });
    }
    
    toggleRole(userId, roleId) {
        const user = this.users[userId];
        const hasRole = user.roles.includes(roleId);
        
        if (hasRole) {
            user.roles = user.roles.filter(r => r !== roleId);
            this.log("התפקיד '" + this.roles[roleId].name + "' הוסר מ-" + user.name, 'warn');
        } else {
            let violation = false;
            for (let i = 0; i < this.sodConstraints.length; i++) {
                const constraint = this.sodConstraints[i];
                if (constraint.includes(roleId)) {
                    const otherRole = constraint.find(r => r !== roleId);
                    if (user.roles.includes(otherRole)) {
                        this.log("חסימת SoD (הפרדת סמכויות)! המשתמש כבר נושא את התפקיד '" + this.roles[otherRole].name + "' ולא יכול להיות גם '" + this.roles[roleId].name + "'!", 'error');
                        violation = true;
                        break;
                    }
                }
            }
            if (!violation) {
                user.roles.push(roleId);
                this.log("התפקיד '" + this.roles[roleId].name + "' נוסף בהצלחה ל-" + user.name, 'success');
            }
        }
        this.updateUI();
    }
    
    getEffectivePerms(userId) {
        const user = this.users[userId];
        const effectivePerms = new Set();
        
        const processRole = (rId) => {
            const role = this.roles[rId];
            if (!role) return;
            role.perms.forEach(p => effectivePerms.add(p));
            role.inherits.forEach(childId => processRole(childId));
        };
        
        user.roles.forEach(rId => processRole(rId));
        return Array.from(effectivePerms);
    }
    
    updateUI() {
        this.drawTree();
        
        const user = this.users[this.currentUser];
        const assignedContainer = this.container.querySelector('#rbac-assigned-roles');
        
        if (user.roles.length === 0) {
            assignedContainer.innerHTML = '<span style="color: #64748b; font-style: italic; font-size: 0.85rem;">ללא תפקידים ישירים</span>';
        } else {
            assignedContainer.innerHTML = user.roles.map(rId => 
                '<span style="background: ' + this.roles[rId].color + '; color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">' + this.roles[rId].name + '</span>'
            ).join('');
        }
        
        const perms = this.getEffectivePerms(this.currentUser);
        const permsContainer = this.container.querySelector('#rbac-effective-perms');
        if (perms.length === 0) {
            permsContainer.innerHTML = '<span style="color: #64748b;">(אין הרשאות זמינות)</span>';
        } else {
            permsContainer.innerHTML = perms.map(p => 
                '<span style="display: inline-block; margin-left: 0.5rem; margin-bottom: 0.25rem; background: #1e293b; padding: 2px 6px; border-radius: 4px; border: 1px solid #334155;">[' + p + ']</span>'
            ).join('');
        }
    }
    
    async startAuto() {
        this.isPlaying = true;
        this.container.querySelector('#auto-icon-rbac').textContent = '⏸️';
        this.container.querySelector('#auto-text-rbac').textContent = 'עצור אוטומציה';
        
        this.container.querySelector('#btn-reset-rbac').click();
        this.isPlaying = true;
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        this.log("🤖 מתחיל סימולציה אוטומטית: הדגמת ירושת הרשאות.", 'info');
        await sleep(1500); if (!this.isPlaying) return;
        
        this.toggleRole('u1', 'senior_doctor');
        this.log("🤖 שים לב: 'מנהל מחלקה' ירש אוטומטית גם את הרשאות 'רופא זוטר'!", 'success');
        await sleep(3000); if (!this.isPlaying) return;
        
        this.log("🤖 כעת נדגים חסימת SoD. נעבור למשתמש רוני (קניין).", 'info');
        this.container.querySelector('#rbac-user-select').value = 'u3';
        this.currentUser = 'u3';
        this.updateUI();
        await sleep(1500); if (!this.isPlaying) return;
        
        this.log("🤖 ננסה להוסיף לרוני את התפקיד 'מאשר תקציב'...", 'info');
        await sleep(1500); if (!this.isPlaying) return;
        
        this.toggleRole('u3', 'approver');
        await sleep(3000); if (!this.isPlaying) return;
        
        this.log("🤖 סימולציית RBAC הסתיימה בהצלחה.", 'info');
        this.stopAuto();
    }
    
    stopAuto() {
        this.isPlaying = false;
        this.container.querySelector('#auto-icon-rbac').textContent = '▶️';
        this.container.querySelector('#auto-text-rbac').textContent = 'הדגם תהליכים אוטומטית';
    }
}


// =========================================================================
// 3. SimAbacPolicy (ABAC Real-time Policy Evaluation)
// =========================================================================
class SimAbacPolicy {
    constructor(container) {
        this.container = container;
        
        this.state = {
            subject: { age: 16, sub: 'Standard' },
            object: { rating: 'R', isNew: true }
        };
        
        this.isPlaying = false;
        
        this.render();
        this.attachEvents();
        this.updateUI();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: linear-gradient(135deg, #020617, #0f172a); border: 2px solid #1e293b; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 15px 35px rgba(0,0,0,0.6); display: flex; flex-direction: column; position: relative; color: #f8fafc; font-family: 'Heebo', sans-serif; min-height: 500px;" dir="rtl">
                
                <div style="text-align: center; margin-bottom: 2rem;">
                    <h3 style="font-size: 1.8rem; font-weight: 900; color: #10b981; margin-bottom: 0.5rem; text-shadow: 0 0 15px rgba(16,185,129,0.3);">מנוע החוקים (ABAC Real-Time Policy Engine)</h3>
                    <p style="color: #94a3b8; font-weight: 500; font-size: 1rem;">שנו את מאפייני המשתמש (Subject) ואת מאפייני הסרט (Object) וראו כיצד החוקים מחושבים בזמן אמת.</p>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 1.5rem; align-items: stretch; justify-content: center;">
                    
                    <!-- Subject Attributes -->
                    <div style="flex: 1; min-width: 240px; background: rgba(30,41,59,0.5); border: 1px solid #3b82f6; border-radius: 1rem; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
                        <h4 style="color: #3b82f6; font-weight: bold; border-bottom: 1px solid #1e293b; padding-bottom: 0.5rem; text-align: center;">מאפייני משתמש - ATTR(s)</h4>
                        
                        <div>
                            <label style="display: block; font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.25rem;">גיל המשתמש (Age): <span id="abac-age-val" style="color: #fff; font-weight: bold;">16</span></label>
                            <input type="range" id="abac-age" min="10" max="30" value="16" style="width: 100%; accent-color: #3b82f6;">
                        </div>
                        
                        <div>
                            <label style="display: block; font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.25rem;">סוג מנוי (Sub):</label>
                            <select id="abac-sub" style="width: 100%; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.5rem; font-family: inherit;">
                                <option value="Standard">רגיל (Standard)</option>
                                <option value="Premium">פרימיום (Premium)</option>
                            </select>
                        </div>
                    </div>

                    <!-- Rule Engine (Middle) -->
                    <div style="flex: 1.5; min-width: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.25rem;">
                        
                        <!-- R1 -->
                        <div id="abac-r1-box" style="background: #0f172a; border: 2px solid #475569; border-radius: 0.75rem; padding: 1rem; width: 100%; text-align: center; transition: all 0.3s; position: relative;">
                            <div style="font-size: 0.7rem; color: #94a3b8; position: absolute; top: -10px; right: 15px; background: #0f172a; padding: 0 5px;">R1 (חוק גיל)</div>
                            <div style="font-family: monospace; font-size: 0.95rem; color: #e2e8f0; direction: ltr;">
                                Age &ge; 17 <span style="color: #f59e0b; font-weight: bold;">OR</span> Rating &ne; 'R'
                            </div>
                            <div id="abac-r1-eval" style="font-family: monospace; font-size: 0.85rem; margin-top: 0.5rem; font-weight: bold;"></div>
                        </div>

                        <!-- R2 -->
                        <div id="abac-r2-box" style="background: #0f172a; border: 2px solid #475569; border-radius: 0.75rem; padding: 1rem; width: 100%; text-align: center; transition: all 0.3s; position: relative;">
                            <div style="font-size: 0.7rem; color: #94a3b8; position: absolute; top: -10px; right: 15px; background: #0f172a; padding: 0 5px;">R2 (חוק מנוי)</div>
                            <div style="font-family: monospace; font-size: 0.95rem; color: #e2e8f0; direction: ltr;">
                                Sub == 'Premium' <span style="color: #f59e0b; font-weight: bold;">OR</span> IsNew == False
                            </div>
                            <div id="abac-r2-eval" style="font-family: monospace; font-size: 0.85rem; margin-top: 0.5rem; font-weight: bold;"></div>
                        </div>
                        
                        <!-- AND Gate -->
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
                            <div style="width: 2px; height: 15px; background: #475569;"></div>
                            <div style="background: #1e293b; border: 1px solid #475569; padding: 0.25rem 0.75rem; border-radius: 1rem; font-weight: bold; color: #f59e0b; font-family: monospace; font-size: 0.8rem;">AND</div>
                            <div style="width: 2px; height: 15px; background: #475569;"></div>
                        </div>
                        
                        <!-- Final Result -->
                        <div id="abac-result-box" style="background: #0f172a; border: 2px solid #475569; border-radius: 0.75rem; padding: 0.75rem 1.5rem; text-align: center; transition: all 0.3s; width: 100%;">
                            <div id="abac-result-icon" style="font-size: 1.8rem; margin-bottom: 0.2rem;">🔒</div>
                            <div id="abac-result-text" style="font-weight: 900; font-size: 1.1rem;">גישה נדחתה</div>
                        </div>

                    </div>

                    <!-- Object Attributes -->
                    <div style="flex: 1; min-width: 240px; background: rgba(30,41,59,0.5); border: 1px solid #8b5cf6; border-radius: 1rem; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
                        <h4 style="color: #a78bfa; font-weight: bold; border-bottom: 1px solid #1e293b; padding-bottom: 0.5rem; text-align: center;">מאפייני אובייקט - ATTR(o)</h4>
                        
                        <div>
                            <label style="display: block; font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.25rem;">סיווג הסרט (Rating):</label>
                            <select id="abac-rating" style="width: 100%; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.5rem; font-family: inherit;">
                                <option value="G">לכל המשפחה (G)</option>
                                <option value="R" selected>למבוגרים בלבד (R)</option>
                            </select>
                        </div>
                        
                        <div>
                            <label style="display: block; font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.25rem;">סטטוס סרט (IsNew):</label>
                            <select id="abac-isnew" style="width: 100%; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 0.5rem; padding: 0.5rem; font-family: inherit;">
                                <option value="true">סרט חדש (True)</option>
                                <option value="false">סרט ישן (False)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Footer Controls -->
                <div style="margin-top: 2rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1e293b; padding-top: 1.25rem;">
                    <button id="btn-reset-abac" style="padding: 0.75rem 1.5rem; background: transparent; color: #94a3b8; font-weight: 800; border-radius: 0.5rem; border: 1px solid #334155; cursor: pointer; transition: all 0.2s;">איפוס מלא</button>
                    <button id="btn-auto-abac" style="padding: 0.75rem 2rem; background: #10b981; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: none; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 15px rgba(16,185,129,0.3); transition: all 0.2s;">
                        <span id="auto-icon-abac">▶️</span>
                        <span id="auto-text-abac">הפעל הדגמה אוטומטית</span>
                    </button>
                </div>
            </div>
        `;
    }
    
    attachEvents() {
        const agIn = this.container.querySelector('#abac-age');
        const agVal = this.container.querySelector('#abac-age-val');
        agIn.addEventListener('input', (e) => {
            this.state.subject.age = parseInt(e.target.value);
            agVal.textContent = this.state.subject.age;
            this.updateUI();
        });
        
        this.container.querySelector('#abac-sub').addEventListener('change', (e) => {
            this.state.subject.sub = e.target.value;
            this.updateUI();
        });
        
        this.container.querySelector('#abac-rating').addEventListener('change', (e) => {
            this.state.object.rating = e.target.value;
            this.updateUI();
        });
        
        this.container.querySelector('#abac-isnew').addEventListener('change', (e) => {
            this.state.object.isNew = e.target.value === 'true';
            this.updateUI();
        });
        
        this.container.querySelector('#btn-reset-abac').addEventListener('click', () => {
            this.stopAuto();
            this.setForm(16, 'Standard', 'R', true);
        });
        
        this.container.querySelector('#btn-auto-abac').addEventListener('click', () => {
            if (this.isPlaying) this.stopAuto();
            else this.startAuto();
        });
    }
    
    updateUI() {
        const s = this.state.subject;
        const o = this.state.object;
        
        const r1_part1 = s.age >= 17;
        const r1_part2 = o.rating !== 'R';
        const r1_res = r1_part1 || r1_part2;
        
        const r2_part1 = s.sub === 'Premium';
        const r2_part2 = o.isNew === false;
        const r2_res = r2_part1 || r2_part2;
        
        const final_res = r1_res && r2_res;
        
        const r1Box = this.container.querySelector('#abac-r1-box');
        const r1Eval = this.container.querySelector('#abac-r1-eval');
        r1Box.style.borderColor = r1_res ? '#10b981' : '#ef4444';
        r1Box.style.boxShadow = r1_res ? '0 0 15px rgba(16,185,129,0.2)' : '0 0 15px rgba(239,68,68,0.2)';
        r1Eval.innerHTML = '<span style="color: ' + (r1_part1 ? '#10b981' : '#ef4444') + '">' + r1_part1 + '</span> OR <span style="color: ' + (r1_part2 ? '#10b981' : '#ef4444') + '">' + r1_part2 + '</span> &rarr; <span style="color: ' + (r1_res ? '#10b981' : '#ef4444') + '">' + r1_res + '</span>';
        
        const r2Box = this.container.querySelector('#abac-r2-box');
        const r2Eval = this.container.querySelector('#abac-r2-eval');
        r2Box.style.borderColor = r2_res ? '#10b981' : '#ef4444';
        r2Box.style.boxShadow = r2_res ? '0 0 15px rgba(16,185,129,0.2)' : '0 0 15px rgba(239,68,68,0.2)';
        r2Eval.innerHTML = '<span style="color: ' + (r2_part1 ? '#10b981' : '#ef4444') + '">' + r2_part1 + '</span> OR <span style="color: ' + (r2_part2 ? '#10b981' : '#ef4444') + '">' + r2_part2 + '</span> &rarr; <span style="color: ' + (r2_res ? '#10b981' : '#ef4444') + '">' + r2_res + '</span>';
        
        const resBox = this.container.querySelector('#abac-result-box');
        const resIcon = this.container.querySelector('#abac-result-icon');
        const resText = this.container.querySelector('#abac-result-text');
        
        if (final_res) {
            resBox.style.borderColor = '#10b981';
            resBox.style.background = 'rgba(16,185,129,0.1)';
            resIcon.textContent = '🔓';
            resText.textContent = 'גישה אושרה (GRANTED)';
            resText.style.color = '#10b981';
        } else {
            resBox.style.borderColor = '#ef4444';
            resBox.style.background = 'rgba(239,68,68,0.1)';
            resIcon.textContent = '🔒';
            resText.textContent = 'גישה נדחתה (DENIED)';
            resText.style.color = '#ef4444';
        }
    }
    
    setForm(age, sub, rating, isNew) {
        this.state.subject = { age, sub };
        this.state.object = { rating, isNew };
        
        this.container.querySelector('#abac-age').value = age;
        this.container.querySelector('#abac-age-val').textContent = age;
        this.container.querySelector('#abac-sub').value = sub;
        this.container.querySelector('#abac-rating').value = rating;
        this.container.querySelector('#abac-isnew').value = isNew ? 'true' : 'false';
        
        this.updateUI();
    }
    
    async startAuto() {
        this.isPlaying = true;
        this.container.querySelector('#auto-icon-abac').textContent = '⏸️';
        this.container.querySelector('#auto-text-abac').textContent = 'עצור הדגמה';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        if (!this.isPlaying) return;
        this.setForm(16, 'Standard', 'R', true);
        await sleep(2500);
        
        if (!this.isPlaying) return;
        this.setForm(16, 'Standard', 'G', true);
        await sleep(2500);
        
        if (!this.isPlaying) return;
        this.setForm(16, 'Premium', 'G', true);
        await sleep(2500);
        
        if (!this.isPlaying) return;
        this.setForm(18, 'Standard', 'R', false);
        await sleep(2500);
        
        this.stopAuto();
    }
    
    stopAuto() {
        this.isPlaying = false;
        this.container.querySelector('#auto-icon-abac').textContent = '▶️';
        this.container.querySelector('#auto-text-abac').textContent = 'הפעל הדגמה אוטומטית';
    }
}


// =========================================================================
// 4. SimIcamFederation (Identity Federation, OITF & SSO Flow)
// =========================================================================
class SimIcamFederation {
    constructor(container) {
        this.container = container;
        
        this.nodes = {
            subject: { id: 'subject', name: 'משתמש', icon: '👤', x: 15, y: 50, color: '#94a3b8' },
            rp: { id: 'rp', name: 'חנות משקאות (RP)', icon: '🍷', x: 85, y: 50, color: '#f59e0b' },
            idp: { id: 'idp', name: 'גוגל (IDP)', icon: '🛡️', x: 50, y: 15, color: '#3b82f6' },
            ap: { id: 'ap', name: 'משרד הפנים (AP)', icon: '🏛️', x: 50, y: 85, color: '#10b981' }
        };
        
        this.stepIndex = 0;
        this.isPlaying = false;
        
        this.flow = [
            { from: 'subject', to: 'rp', msg: 'מבקש לקנות יין', desc: 'המשתמש מנסה להיכנס לאתר חנות המשקאות (Relying Party).' },
            { from: 'rp', to: 'subject', msg: 'הזדהה + הוכח גיל', desc: 'האתר דורש מהמשתמש להזדהות דרך IDP ולהוכיח שהוא מעל 18 דרך AP.' },
            { from: 'subject', to: 'idp', msg: 'התחברות (SSO)', desc: 'המשתמש מופנה לגוגל ומקליד שם וסיסמה.' },
            { from: 'idp', to: 'rp', msg: 'טוקן אימות: זהו יוסי', desc: 'גוגל (IDP) שולח לאתר אישור דיגיטלי מוצפן המאשר את זהותו של המשתמש.' },
            { from: 'subject', to: 'ap', msg: 'בקשת הוכחת גיל', desc: 'המשתמש מופנה לפורטל משרד הפנים לאישור שליחת נתונים.' },
            { from: 'ap', to: 'rp', msg: 'TRUE (>18)', desc: 'משרד הפנים (AP) שולח לאתר רק תשובת כן/לא (עקרון ה-Need to Know) בלא לחשוף תאריך לידה.' },
            { from: 'rp', to: 'subject', msg: 'גישה אושרה', desc: 'האתר (RP) מקבל את כל ההוכחות מהספקים השונים ומאשר כניסה לחשבון.' }
        ];
        
        this.render();
        this.attachEvents();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: linear-gradient(180deg, #1e293b, #0f172a); border: 2px solid #334155; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 15px 35px rgba(0,0,0,0.5); display: flex; flex-direction: column; position: relative; color: #f8fafc; font-family: 'Heebo', sans-serif;" dir="rtl">
                
                <div style="text-align: center; margin-bottom: 2rem;">
                    <h3 style="font-size: 1.8rem; font-weight: 900; color: #a78bfa; margin-bottom: 0.5rem; text-shadow: 0 0 15px rgba(167,139,250,0.3);">תרשים זרימת פדרציית זהויות (OITF / SSO)</h3>
                    <p style="color: #94a3b8; font-weight: 500; font-size: 1rem;">הדגמה כיצד מנותב המידע בשרשרת ה-OITF תוך שמירה על פרטיות (Need-to-Know).</p>
                </div>

                <div style="display: flex; gap: 2rem; flex-wrap: wrap; justify-content: center;">
                    <!-- Diagram -->
                    <div style="flex: 2; min-width: 360px; min-height: 320px; background: rgba(0,0,0,0.2); border: 1px solid #334155; border-radius: 1rem; position: relative; overflow: hidden;" id="icam-canvas">
                        
                        <!-- Nodes -->
                        ${Object.values(this.nodes).map(n => `
                            <div style="position: absolute; left: ${n.x}%; top: ${n.y}%; transform: translate(-50%, -50%); 
                                        background: #0f172a; border: 2px solid ${n.color}; border-radius: 50%; width: 85px; height: 85px;
                                        display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10;
                                        box-shadow: 0 0 15px ${n.color}40;">
                                <div style="font-size: 1.8rem;">${n.icon}</div>
                                <div style="font-size: 0.65rem; font-weight: bold; color: #cbd5e1; text-align: center; margin-top: 0.2rem;">${n.name}</div>
                            </div>
                        `).join('')}
                        
                        <!-- Animated Packet -->
                        <div id="icam-packet" style="position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); 
                                                     background: #fff; color: #0f172a; padding: 0.25rem 0.75rem; border-radius: 1rem;
                                                     font-weight: bold; font-size: 0.8rem; box-shadow: 0 4px 10px rgba(255,255,255,0.3);
                                                     opacity: 0; transition: left 1s ease-in-out, top 1s ease-in-out, opacity 0.3s; z-index: 20; white-space: nowrap;">
                            טוקן
                        </div>
                    </div>

                    <!-- Explanations & Controls -->
                    <div style="flex: 1; min-width: 250px; display: flex; flex-direction: column; justify-content: space-between;">
                        
                        <div style="background: rgba(30,41,59,0.8); border: 1px solid #475569; border-radius: 1rem; padding: 1.25rem; flex: 1;">
                            <h4 style="color: #a78bfa; font-weight: bold; border-bottom: 1px solid #334155; padding-bottom: 0.5rem; margin-bottom: 0.75rem; font-size: 0.95rem;">שלב נוכחי בתהליך</h4>
                            <div id="icam-step-counter" style="color: #94a3b8; font-size: 0.8rem; margin-bottom: 0.25rem; font-weight: bold;">ממתין להפעלה...</div>
                            <div id="icam-step-desc" style="color: #f8fafc; font-size: 0.95rem; line-height: 1.5;">לחצו על כפתור ההפעלה כדי להתחיל בהדגמת התהליך.</div>
                        </div>

                        <!-- Manual Stepper -->
                        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                            <button class="icam-btn" id="icam-prev" style="flex: 1; background: #334155; border: none; color: #cbd5e1; padding: 0.5rem; border-radius: 0.5rem; cursor: pointer; transition: 0.2s;" disabled>הקודם</button>
                            <button class="icam-btn" id="icam-next" style="flex: 1; background: #334155; border: none; color: #cbd5e1; padding: 0.5rem; border-radius: 0.5rem; cursor: pointer; transition: 0.2s;">הבא (ידני)</button>
                        </div>
                        
                        <!-- Auto Play Button -->
                        <div style="margin-top: 1rem;">
                            <button id="btn-auto-icam" style="width: 100%; padding: 0.75rem; background: #a78bfa; color: #0f172a; font-weight: 900; border-radius: 0.75rem; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; box-shadow: 0 4px 15px rgba(167,139,250,0.3); transition: all 0.2s;">
                                <span id="auto-icon-icam">▶️</span>
                                <span id="auto-text-icam">הפעל הדגמה אוטומטית</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    attachEvents() {
        this.container.querySelector('#icam-next').addEventListener('click', () => this.nextStep());
        this.container.querySelector('#icam-prev').addEventListener('click', () => this.prevStep());
        
        this.container.querySelector('#btn-auto-icam').addEventListener('click', () => {
            if (this.isPlaying) this.stopAuto();
            else this.startAuto();
        });
    }
    
    updateBtns() {
        const next = this.container.querySelector('#icam-next');
        const prev = this.container.querySelector('#icam-prev');
        next.disabled = this.stepIndex >= this.flow.length;
        prev.disabled = this.stepIndex === 0;
        
        [next, prev].forEach(b => {
            if (b.disabled) { b.style.opacity = '0.5'; b.style.cursor = 'not-allowed'; }
            else { b.style.opacity = '1'; b.style.cursor = 'pointer'; }
        });
    }
    
    nextStep() {
        if (this.stepIndex >= this.flow.length) {
            this.stepIndex = 0;
        }
        this.runStep(this.stepIndex);
        this.stepIndex++;
        this.updateBtns();
    }
    
    prevStep() {
        if (this.stepIndex > 1) {
            this.stepIndex -= 2;
            this.nextStep();
        } else {
            this.stepIndex = 0;
            this.runStep(-1);
            this.updateBtns();
        }
    }
    
    runStep(idx) {
        const packet = this.container.querySelector('#icam-packet');
        const counter = this.container.querySelector('#icam-step-counter');
        const desc = this.container.querySelector('#icam-step-desc');
        
        if (idx < 0) {
            packet.style.opacity = 0;
            counter.textContent = 'ממתין להפעלה...';
            desc.textContent = 'לחצו על כפתור ההפעלה כדי להתחיל בהדגמת התהליך.';
            return;
        }
        
        const f = this.flow[idx];
        const nFrom = this.nodes[f.from];
        const nTo = this.nodes[f.to];
        
        counter.textContent = "שלב " + (idx+1) + " מתוך " + this.flow.length;
        desc.innerHTML = '<strong style="color: ' + nTo.color + '">' + nFrom.name + ' &rarr; ' + nTo.name + ':</strong><br>' + f.desc;
        
        packet.style.transition = 'none';
        packet.style.left = nFrom.x + '%';
        packet.style.top = nFrom.y + '%';
        packet.style.background = nFrom.color;
        packet.textContent = f.msg;
        packet.style.opacity = 0;
        
        setTimeout(() => {
            packet.style.transition = 'left 1.2s ease-in-out, top 1.2s ease-in-out, opacity 0.3s';
            packet.style.opacity = 1;
            packet.style.left = nTo.x + '%';
            packet.style.top = nTo.y + '%';
        }, 50);
        
        setTimeout(() => {
            if (this.stepIndex - 1 === idx) {
                packet.style.opacity = 0;
            }
        }, 1400);
    }
    
    async startAuto() {
        this.isPlaying = true;
        this.stepIndex = 0;
        this.updateBtns();
        
        this.container.querySelector('#auto-icon-icam').textContent = '⏸️';
        this.container.querySelector('#auto-text-icam').textContent = 'עצור הדגמה';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        while (this.isPlaying && this.stepIndex < this.flow.length) {
            this.nextStep();
            await sleep(2600);
        }
        
        this.stopAuto();
    }
    
    stopAuto() {
        this.isPlaying = false;
        this.container.querySelector('#auto-icon-icam').textContent = '▶️';
        this.container.querySelector('#auto-text-icam').textContent = 'הפעל הדגמה אוטומטית';
    }
}


// =========================================================================
// Master Initialization Handler at the bottom of script
// =========================================================================
function initChap4Simulations() {
    const dacContainer = document.getElementById('sim-container-dac');
    if (dacContainer) {
        window.simDac = new SimDacUnix(dacContainer);
    }
    
    const rbacContainer = document.getElementById('sim-container-rbac');
    if (rbacContainer) {
        window.simRbac = new SimRbacHierarchy(rbacContainer);
    }

    const abacContainer = document.getElementById('sim-container-abac');
    if (abacContainer) {
        window.simAbac = new SimAbacPolicy(abacContainer);
    }

    const icamContainer = document.getElementById('sim-container-icam');
    if (icamContainer) {
        window.simIcam = new SimIcamFederation(icamContainer);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap4Simulations);
} else {
    initChap4Simulations();
}
