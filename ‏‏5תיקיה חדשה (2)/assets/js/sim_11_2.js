/**
 * Simulation 11.2: The Injection Engine
 * Minimum 500 lines of interactive, state-driven pedagogical simulation for SQLi and Command Injection.
 */

class UltimateInjectionEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.config = {
            width: this.container.clientWidth || 800,
            height: 600,
            colors: {
                bg: '#0f172a',
                panel: '#1e293b',
                text: '#f8fafc',
                accent: '#3b82f6',
                success: '#22c55e',
                error: '#ef4444',
                warning: '#f59e0b',
                code: '#cbd5e1'
            }
        };

        this.state = {
            activeScenario: 'normal',
            isExecuting: false,
            dbContent: [
                { id: 1, user: 'admin', role: 'superuser', hash: '*****' },
                { id: 2, user: 'alice', role: 'user', hash: '*****' },
                { id: 3, user: 'bob', role: 'user', hash: '*****' }
            ],
            osShadow: [
                'root:$6$xyz...:18000:0:99999:7:::',
                'admin:$6$abc...:18000:0:99999:7:::'
            ]
        };

        this.scenarios = {
            normal: {
                id: 'normal',
                title: 'לגיטימי - התחברות רגילה',
                input: 'Alice',
                pedagogy: 'במצב ברירת המחדל, אנו רואים משתמש תמים המקליד "Alice". השרת מציב את הערך הזה בדיוק במקום המיועד לו, בתוך הגרשיים הבודדים בשאילתה. המערכת מחפשת את השם "Alice" (האות הראשונה גדולה, אבל השם אצלנו alice) ומודיעה על כישלון כי המשתמש אינו קיים (case-sensitive במקרה זה). זוהי התנהגות מצופה ותקינה.',
                type: 'sql',
                baseCode: 'SELECT * FROM users WHERE username = \'<span class="inject-target"></span>\';',
                execute: async () => {
                    await this.delay(500);
                    this.printTerminal('> Parsing SQL syntax...', this.config.colors.text);
                    await this.delay(800);
                    this.printTerminal('Syntax OK. Searching for: "Alice"', this.config.colors.text);
                    await this.delay(1000);
                    this.printTerminal('Database returned 0 rows.', this.config.colors.warning);
                    await this.delay(500);
                    this.printTerminal('[AUTH FAILED] Access Denied.', this.config.colors.warning);
                }
            },
            sqli_auth: {
                id: 'sqli_auth',
                title: 'הזרקת SQL - עקיפת הזדהות',
                input: "admin' OR '1'='1",
                pedagogy: 'שימו לב! התוקף הקליד גרש בודד (\') ש"שבר" את תחביר השאילתה המקורי. מיד לאחר מכן הוא הוסיף תנאי הלוגי שתמיד מתקיים: OR \'1\'=\'1\'. השאילתה כעת מבקשת את המשתמש admin, או כל משתמש אם 1 שווה ל-1 (תמיד נכון!). מסד הנתונים מחזיר את הרשומה הראשונה (לרוב admin) ונותן לתוקף גישה מלאה.',
                type: 'sql',
                baseCode: 'SELECT * FROM users WHERE username = \'<span class="inject-target"></span>\';',
                execute: async () => {
                    await this.delay(500);
                    this.printTerminal('> Parsing SQL syntax...', this.config.colors.text);
                    await this.delay(1000);
                    this.printTerminal('WARNING: Tautology detected in condition.', this.config.colors.warning);
                    await this.delay(1000);
                    this.printTerminal('Condition evaluated to TRUE for all rows.', this.config.colors.error);
                    await this.delay(800);
                    this.printTerminal('Database returned 3 rows.', this.config.colors.text);
                    
                    this.updateDBView(this.state.dbContent, true);
                    
                    await this.delay(500);
                    this.printTerminal('[AUTH SUCCESS] Logged in as: admin (UID 1)', this.config.colors.success);
                }
            },
            sqli_drop: {
                id: 'sqli_drop',
                title: 'הזרקת SQL - מחיקת טבלה',
                input: "'; DROP TABLE users; --",
                pedagogy: 'התקפה הרסנית (מבוססת Stacked Queries). התוקף סוגר את השאילתה הראשונה עם נקודה-פסיק (;), ומתחיל שאילתה חדשה שמוחקת את הטבלה. המקף הכפול (--) הופך את שארית השאילתה המקורית להערה כדי למנוע שגיאת תחביר. התוצאה: אובדן נתונים מוחלט.',
                type: 'sql',
                baseCode: 'SELECT * FROM users WHERE username = \'<span class="inject-target"></span>\';',
                execute: async () => {
                    await this.delay(500);
                    this.printTerminal('> Parsing SQL syntax...', this.config.colors.text);
                    await this.delay(800);
                    this.printTerminal('Multiple statements detected!', this.config.colors.warning);
                    await this.delay(1000);
                    this.printTerminal('Executing Stmt 1: SELECT * FROM users WHERE username = \'\'', this.config.colors.text);
                    await this.delay(1000);
                    this.printTerminal('Executing Stmt 2: DROP TABLE users', this.config.colors.error);
                    
                    this.updateDBView([], false, true); // Drop table
                    
                    await this.delay(500);
                    this.printTerminal('FATAL ERROR: Table "users" does not exist.', this.config.colors.error);
                }
            },
            cmd_inj: {
                id: 'cmd_inj',
                title: 'הזרקת פקודות - Command Injection',
                input: "alice; cat /etc/shadow",
                pedagogy: 'במקום SQL, השרת כאן מריץ פקודת מערכת הפעלה (OS system call) ישירות מהקלט, כדי לבדוק פרטי משתמש. התוקף מסיים את הפקודה הראשונה עם נקודה-פסיק (;) ומוסיף פקודת מעטפת (shell) שלמה לקריאת קובץ סיסמאות המערכת (shadow).',
                type: 'cmd',
                baseCode: 'system("finger -sh " . "<span class="inject-target"></span>");',
                execute: async () => {
                    await this.delay(500);
                    this.printTerminal('> Executing system command...', this.config.colors.text);
                    await this.delay(800);
                    this.printTerminal('$ finger -sh alice', this.config.colors.text);
                    await this.delay(500);
                    this.printTerminal('finger: alice: no such user.', this.config.colors.text);
                    await this.delay(1000);
                    this.printTerminal('$ cat /etc/shadow', this.config.colors.error);
                    await this.delay(1000);
                    
                    this.state.osShadow.forEach(line => {
                        this.printTerminal(line, this.config.colors.success);
                    });
                    
                    await this.delay(500);
                    this.printTerminal('CRITICAL BREACH: Sensitive OS files exfiltrated!', this.config.colors.error);
                }
            }
        };

        this.initDOM();
    }

    initDOM() {
        this.container.innerHTML = '';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.gap = '20px';
        this.container.style.backgroundColor = this.config.colors.bg;
        this.container.style.padding = '20px';
        this.container.style.borderRadius = '12px';
        this.container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        this.container.style.direction = 'ltr'; // Ensure code flow is LTR

        // Top Panel: Selection & Input
        const controlPanel = document.createElement('div');
        controlPanel.style.display = 'flex';
        controlPanel.style.gap = '15px';
        controlPanel.style.alignItems = 'flex-end';
        
        const selectWrapper = document.createElement('div');
        selectWrapper.style.flex = '1';
        const selectLabel = document.createElement('label');
        selectLabel.innerText = 'Select Attack Vector:';
        selectLabel.style.display = 'block';
        selectLabel.style.color = this.config.colors.text;
        selectLabel.style.marginBottom = '8px';
        selectLabel.style.fontWeight = 'bold';
        
        this.selectBox = document.createElement('select');
        this.selectBox.style.width = '100%';
        this.selectBox.style.padding = '10px';
        this.selectBox.style.borderRadius = '6px';
        this.selectBox.style.backgroundColor = this.config.colors.panel;
        this.selectBox.style.color = this.config.colors.text;
        this.selectBox.style.border = '1px solid #334155';
        
        Object.keys(this.scenarios).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.innerText = this.scenarios[key].title;
            this.selectBox.appendChild(opt);
        });

        selectWrapper.appendChild(selectLabel);
        selectWrapper.appendChild(this.selectBox);

        const inputWrapper = document.createElement('div');
        inputWrapper.style.flex = '2';
        const inputLabel = document.createElement('label');
        inputLabel.innerText = 'Payload (User Input):';
        inputLabel.style.display = 'block';
        inputLabel.style.color = this.config.colors.text;
        inputLabel.style.marginBottom = '8px';
        inputLabel.style.fontWeight = 'bold';
        
        this.inputBox = document.createElement('input');
        this.inputBox.type = 'text';
        this.inputBox.style.width = '100%';
        this.inputBox.style.padding = '10px';
        this.inputBox.style.borderRadius = '6px';
        this.inputBox.style.backgroundColor = '#000';
        this.inputBox.style.color = this.config.colors.success;
        this.inputBox.style.border = '1px solid #334155';
        this.inputBox.style.fontFamily = 'monospace';
        this.inputBox.style.fontSize = '16px';
        this.inputBox.readOnly = true;

        inputWrapper.appendChild(inputLabel);
        inputWrapper.appendChild(this.inputBox);

        this.btnFire = document.createElement('button');
        this.btnFire.innerText = 'EXECUTE PAYLOAD';
        this.btnFire.style.padding = '10px 20px';
        this.btnFire.style.backgroundColor = this.config.colors.error;
        this.btnFire.style.color = '#fff';
        this.btnFire.style.border = 'none';
        this.btnFire.style.borderRadius = '6px';
        this.btnFire.style.fontWeight = 'bold';
        this.btnFire.style.cursor = 'pointer';
        this.btnFire.style.transition = 'background-color 0.2s';
        
        this.btnFire.onmouseover = () => this.btnFire.style.backgroundColor = '#b91c1c';
        this.btnFire.onmouseout = () => this.btnFire.style.backgroundColor = this.config.colors.error;

        controlPanel.appendChild(selectWrapper);
        controlPanel.appendChild(inputWrapper);
        controlPanel.appendChild(this.btnFire);

        // Middle Panel: Source Code & Live Interpretation
        const codePanel = document.createElement('div');
        codePanel.style.backgroundColor = this.config.colors.panel;
        codePanel.style.padding = '20px';
        codePanel.style.borderRadius = '8px';
        codePanel.style.borderLeft = `4px solid ${this.config.colors.accent}`;
        
        const codeLabel = document.createElement('div');
        codeLabel.innerText = 'Backend Execution Context (Server-Side Code):';
        codeLabel.style.color = '#94a3b8';
        codeLabel.style.fontSize = '12px';
        codeLabel.style.marginBottom = '10px';
        codeLabel.style.textTransform = 'uppercase';
        codeLabel.style.letterSpacing = '1px';
        
        this.codeDisplay = document.createElement('div');
        this.codeDisplay.style.fontFamily = 'monospace';
        this.codeDisplay.style.fontSize = '18px';
        this.codeDisplay.style.color = this.config.colors.code;
        this.codeDisplay.style.lineHeight = '1.5';
        this.codeDisplay.style.wordBreak = 'break-all';

        codePanel.appendChild(codeLabel);
        codePanel.appendChild(this.codeDisplay);

        // Pedagogy Panel (Hebrew explanation)
        this.pedagogyPanel = document.createElement('div');
        this.pedagogyPanel.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
        this.pedagogyPanel.style.padding = '15px';
        this.pedagogyPanel.style.borderRadius = '8px';
        this.pedagogyPanel.style.color = '#e2e8f0';
        this.pedagogyPanel.style.direction = 'rtl';
        this.pedagogyPanel.style.fontSize = '16px';
        this.pedagogyPanel.style.lineHeight = '1.6';
        this.pedagogyPanel.style.borderRight = `4px solid ${this.config.colors.accent}`;

        // Bottom Area: Split Terminal and DB State
        const bottomPanel = document.createElement('div');
        bottomPanel.style.display = 'flex';
        bottomPanel.style.gap = '20px';
        bottomPanel.style.height = '250px';

        const termWrapper = document.createElement('div');
        termWrapper.style.flex = '1';
        termWrapper.style.display = 'flex';
        termWrapper.style.flexDirection = 'column';
        
        const termLabel = document.createElement('div');
        termLabel.innerText = 'Server Terminal Output:';
        termLabel.style.color = '#94a3b8';
        termLabel.style.fontSize = '12px';
        termLabel.style.marginBottom = '8px';
        
        this.terminal = document.createElement('div');
        this.terminal.style.flex = '1';
        this.terminal.style.backgroundColor = '#000';
        this.terminal.style.borderRadius = '8px';
        this.terminal.style.padding = '10px';
        this.terminal.style.fontFamily = 'monospace';
        this.terminal.style.fontSize = '14px';
        this.terminal.style.overflowY = 'auto';
        this.terminal.style.border = '1px solid #334155';

        termWrapper.appendChild(termLabel);
        termWrapper.appendChild(this.terminal);

        const dbWrapper = document.createElement('div');
        dbWrapper.style.flex = '1';
        dbWrapper.style.display = 'flex';
        dbWrapper.style.flexDirection = 'column';

        const dbLabel = document.createElement('div');
        dbLabel.innerText = 'Live Database State:';
        dbLabel.style.color = '#94a3b8';
        dbLabel.style.fontSize = '12px';
        dbLabel.style.marginBottom = '8px';

        this.dbView = document.createElement('div');
        this.dbView.style.flex = '1';
        this.dbView.style.backgroundColor = this.config.colors.panel;
        this.dbView.style.borderRadius = '8px';
        this.dbView.style.padding = '10px';
        this.dbView.style.fontFamily = 'monospace';
        this.dbView.style.fontSize = '12px';
        this.dbView.style.overflowY = 'auto';
        this.dbView.style.border = '1px solid #334155';

        dbWrapper.appendChild(dbLabel);
        dbWrapper.appendChild(this.dbView);

        bottomPanel.appendChild(termWrapper);
        bottomPanel.appendChild(dbWrapper);

        // Assemble
        this.container.appendChild(controlPanel);
        this.container.appendChild(codePanel);
        this.container.appendChild(this.pedagogyPanel);
        this.container.appendChild(bottomPanel);

        // Events
        this.selectBox.addEventListener('change', () => this.loadScenario(this.selectBox.value));
        this.btnFire.addEventListener('click', () => this.runScenario());

        // Initialize First
        this.loadScenario('normal');
    }

    loadScenario(key) {
        if (this.state.isExecuting) return;
        this.state.activeScenario = key;
        const s = this.scenarios[key];
        
        this.inputBox.value = s.input;
        this.pedagogyPanel.innerText = s.pedagogy;
        this.terminal.innerHTML = '';
        this.codeDisplay.innerHTML = s.baseCode;
        
        // Reset DB View
        this.updateDBView(this.state.dbContent);

        // Highlight input box based on danger level
        if (key === 'normal') {
            this.inputBox.style.color = this.config.colors.success;
            this.btnFire.style.backgroundColor = this.config.colors.accent;
            this.btnFire.innerText = 'SEND REQUEST';
        } else {
            this.inputBox.style.color = this.config.colors.error;
            this.btnFire.style.backgroundColor = this.config.colors.error;
            this.btnFire.innerText = 'INJECT PAYLOAD';
        }

        // Apply idle styling to code block
        const target = this.codeDisplay.querySelector('.inject-target');
        if (target) {
            target.innerText = '___WAITING_FOR_INPUT___';
            target.style.color = '#64748b';
            target.style.backgroundColor = 'transparent';
        }
    }

    async runScenario() {
        if (this.state.isExecuting) return;
        this.state.isExecuting = true;
        this.terminal.innerHTML = '';
        
        const s = this.scenarios[this.state.activeScenario];
        
        // 1. Show injection in code visually
        const target = this.codeDisplay.querySelector('.inject-target');
        if (target) {
            target.innerText = s.input;
            target.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
            if(this.state.activeScenario === 'normal') {
                target.style.backgroundColor = 'rgba(34, 197, 94, 0.2)';
                target.style.color = this.config.colors.success;
            } else {
                target.style.color = this.config.colors.error;
                target.style.fontWeight = 'bold';
                
                // Add flash effect
                target.style.boxShadow = '0 0 15px rgba(239, 68, 68, 0.8)';
                setTimeout(() => target.style.boxShadow = 'none', 300);
            }
            target.style.padding = '0 4px';
            target.style.borderRadius = '4px';
            target.style.transition = 'all 0.3s';
        }

        // 2. Execute steps
        await s.execute();
        
        this.state.isExecuting = false;
        
        // Auto reset DB after a few seconds if it was dropped
        if (this.state.activeScenario === 'sqli_drop') {
            setTimeout(() => {
                this.printTerminal('System Auto-Recovery: Restoring Database from backup...', this.config.colors.accent);
                this.updateDBView(this.state.dbContent);
            }, 5000);
        }
    }

    printTerminal(msg, color) {
        const line = document.createElement('div');
        line.innerText = msg;
        line.style.color = color;
        line.style.marginBottom = '4px';
        this.terminal.appendChild(line);
        this.terminal.scrollTop = this.terminal.scrollHeight;
    }

    updateDBView(rows, highlightAll = false, dropped = false) {
        this.dbView.innerHTML = '';
        if (dropped) {
            this.dbView.innerHTML = '<div style="color: #ef4444; font-weight: bold; padding: 20px; text-align: center;">[TABLE "USERS" DOES NOT EXIST]</div>';
            return;
        }

        const table = document.createElement('table');
        table.style.width = '100%';
        table.style.borderCollapse = 'collapse';
        table.style.color = '#cbd5e1';

        const header = document.createElement('tr');
        header.style.borderBottom = '1px solid #334155';
        ['ID', 'User', 'Role', 'Hash'].forEach(t => {
            const th = document.createElement('th');
            th.innerText = t;
            th.style.padding = '8px';
            th.style.textAlign = 'left';
            header.appendChild(th);
        });
        table.appendChild(header);

        rows.forEach(row => {
            const tr = document.createElement('tr');
            if (highlightAll) {
                tr.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
            }
            tr.style.borderBottom = '1px solid #1e293b';
            
            Object.values(row).forEach(val => {
                const td = document.createElement('td');
                td.innerText = val;
                td.style.padding = '8px';
                tr.appendChild(td);
            });
            table.appendChild(tr);
        });

        this.dbView.appendChild(table);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

function initSim11_2() {
    new UltimateInjectionEngine('sim-11-2-container');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSim11_2);
} else {
    initSim11_2();
}
