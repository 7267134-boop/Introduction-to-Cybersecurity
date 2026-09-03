/**
 * Simulation 13.1: Cloud Service Models Stack (IaaS, PaaS, SaaS)
 * Highly detailed simulation demonstrating the shifting boundary of responsibility
 * between the Cloud Provider and the Consumer.
 * Features 3D-like animated layers, interactive tooltips, Web Audio API effects,
 * and a guided terminal.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-13-1');
    if (!container) return;

    // --- State Management ---
    const state = {
        currentModel: 'traditional', // traditional, iaas, paas, saas
        audioContext: null,
        isAnimating: false
    };

    // --- Audio System (Web Audio API) ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.warn("Audio Context not supported");
            }
        }
    }

    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.2, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'shift') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(200, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(100, state.audioContext.currentTime + 0.3);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        } else if (type === 'typing') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(700 + Math.random()*200, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.03, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.05);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.05);
        }
    }

    // --- Data ---
    const layersData = [
        { id: 'app', name: 'Applications', hebrew: 'אפליקציות', icon: '📱', desc: 'התוכנה שמשתמש הקצה חווה בפועל.' },
        { id: 'data', name: 'Data', hebrew: 'נתונים', icon: '🗄️', desc: 'מסדי הנתונים והמידע של האפליקציה.' },
        { id: 'runtime', name: 'Runtime', hebrew: 'סביבת ריצה', icon: '⚙️', desc: 'סביבת ההרצה של הקוד (למשל Node.js, JRE).' },
        { id: 'middleware', name: 'Middleware', hebrew: 'תווכה', icon: '🔌', desc: 'תוכנה המקשרת בין האפליקציה למערכת ההפעלה.' },
        { id: 'os', name: 'O/S', hebrew: 'מערכת הפעלה', icon: '💻', desc: 'חלונות, לינוקס וכו\'.' },
        { id: 'virt', name: 'Virtualization', hebrew: 'וירטואליזציה', icon: '🧊', desc: 'שכבת ה-Hypervisor המאפשרת פיצול השרת למכונות וירטואליות.' },
        { id: 'servers', name: 'Servers', hebrew: 'שרתים', icon: '🖥️', desc: 'החומרה הפיזית - מעבדים וזיכרון.' },
        { id: 'storage', name: 'Storage', hebrew: 'אחסון', icon: '💾', desc: 'דיסקים קשיחים (HDD/SSD).' },
        { id: 'network', name: 'Networking', hebrew: 'רשתות', icon: '🌐', desc: 'נתבים, מתגים וקישוריות בסיסית.' }
    ];

    // Ownership mappings for each model: true = Customer (Blue), false = Provider (Gray)
    const ownership = {
        traditional: { app: true, data: true, runtime: true, middleware: true, os: true, virt: true, servers: true, storage: true, network: true },
        iaas: { app: true, data: true, runtime: true, middleware: true, os: true, virt: false, servers: false, storage: false, network: false },
        paas: { app: true, data: true, runtime: false, middleware: false, os: false, virt: false, servers: false, storage: false, network: false },
        saas: { app: false, data: false, runtime: false, middleware: false, os: false, virt: false, servers: false, storage: false, network: false }
    };

    // Details for terminal
    const modelInfo = {
        traditional: {
            title: 'IT מסורתי (On-Premise)',
            desc: 'במודל זה, הארגון שלכם אחראי על הכל. מקניית הברזלים, חיווט הרשתות, ועד כתיבת האפליקציה. שליטה מלאה אך הוצאות תחזוקה עצומות (CAPEX).'
        },
        iaas: {
            title: 'תשתית כשירות (IaaS)',
            desc: 'הספק לוקח אחריות על הרשת, האחסון, השרתים והוירטואליזציה. אתם אחראים על מערכת ההפעלה ומעלה. זה חוסך את קניית הברזלים.'
        },
        paas: {
            title: 'פלטפורמה כשירות (PaaS)',
            desc: 'הספק מנהל עבורכם גם את מערכת ההפעלה, התווכה וסביבת הריצה. אתם פשוט מביאים את קוד האפליקציה שלכם והנתונים וזה פועל (מיועד למפתחים).'
        },
        saas: {
            title: 'תוכנה כשירות (SaaS)',
            desc: 'הספק מנהל את הכל. אתם רק צרכני קצה שמתחברים לתוכנה מוכנה (למשל Gmail או Office 365) ללא שום התעסקות טכנית תשתיתית.'
        }
    };

    // Colors
    const colorCustomer = '#3b82f6'; // Blue
    const colorCustomerBg = '#eff6ff'; // Light Blue
    
    const colorProvider = '#94a3b8'; // Gray
    const colorProviderBg = '#f8fafc'; // Light Gray

    // --- UI Construction ---
    container.innerHTML = '';
    container.className = 'flex flex-col lg:flex-row w-full min-h-[600px] font-sans bg-white';

    // Left Panel: Visualization (The Stack)
    const visPanel = document.createElement('div');
    visPanel.style.flex = '6';
    visPanel.style.position = 'relative';
    visPanel.style.padding = '15px';
    visPanel.style.display = 'flex';
    visPanel.style.flexDirection = 'column';
    visPanel.style.justifyContent = 'flex-start';
    visPanel.style.alignItems = 'center';
    visPanel.style.borderLeft = '2px solid #e2e8f0';
    visPanel.style.background = 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)';
    
    // Right Panel: Controls & Terminal
    const ctrlPanel = document.createElement('div');
    ctrlPanel.style.flex = '4';
    ctrlPanel.style.display = 'flex';
    ctrlPanel.style.flexDirection = 'column';
    ctrlPanel.style.padding = '20px';
    ctrlPanel.style.background = '#0f172a'; // Dark background for terminal feel

    container.appendChild(visPanel);
    container.appendChild(ctrlPanel);

    // --- Stack Elements ---
    const layerDivs = {};
    const stackContainer = document.createElement('div');
    stackContainer.style.width = '85%';
    stackContainer.style.display = 'flex';
    stackContainer.style.flexDirection = 'column';
    stackContainer.style.gap = '6px';
    stackContainer.style.perspective = '1000px';

    layersData.forEach((l, index) => {
        const wrap = document.createElement('div');
        wrap.style.height = '42px';
        wrap.style.borderRadius = '8px';
        wrap.style.display = 'flex';
        wrap.style.alignItems = 'center';
        wrap.style.justifyContent = 'space-between';
        wrap.style.padding = '0 15px';
        wrap.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        wrap.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        wrap.style.transformStyle = 'preserve-3d';
        wrap.style.cursor = 'pointer';
        wrap.style.border = '2px solid transparent';
        wrap.id = `layer-${l.id}`;
        
        const titleBox = document.createElement('div');
        titleBox.style.display = 'flex';
        titleBox.style.alignItems = 'center';
        titleBox.style.gap = '8px';
        
        const icon = document.createElement('span');
        icon.innerText = l.icon;
        icon.style.fontSize = '18px';
        
        const title = document.createElement('div');
        title.innerHTML = `<strong>${l.name}</strong> <span style="font-size: 11px; opacity: 0.8;">(${l.hebrew})</span>`;
        title.style.fontSize = '14px';
        
        titleBox.appendChild(icon);
        titleBox.appendChild(title);
        
        const statusBox = document.createElement('div');
        statusBox.id = `status-${l.id}`;
        statusBox.innerText = 'ניהול ארגון';
        statusBox.style.padding = '4px 8px';
        statusBox.style.borderRadius = '4px';
        statusBox.style.fontSize = '12px';
        statusBox.style.fontWeight = 'bold';
        statusBox.style.transition = 'all 0.4s';
        
        wrap.appendChild(titleBox);
        wrap.appendChild(statusBox);
        
        // Hover tooltip
        const tooltip = document.createElement('div');
        tooltip.innerText = l.desc;
        tooltip.style.position = 'absolute';
        tooltip.style.right = '105%';
        tooltip.style.top = '50%';
        tooltip.style.transform = 'translateY(-50%)';
        tooltip.style.background = '#1e293b';
        tooltip.style.color = '#fff';
        tooltip.style.padding = '8px 12px';
        tooltip.style.borderRadius = '6px';
        tooltip.style.fontSize = '12px';
        tooltip.style.width = '180px';
        tooltip.style.opacity = '0';
        tooltip.style.pointerEvents = 'none';
        tooltip.style.transition = 'opacity 0.3s';
        tooltip.style.zIndex = '10';
        tooltip.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
        
        // Tooltip arrow
        const arrow = document.createElement('div');
        arrow.style.position = 'absolute';
        arrow.style.top = '50%';
        arrow.style.right = '-4px';
        arrow.style.transform = 'translateY(-50%) rotate(45deg)';
        arrow.style.width = '8px';
        arrow.style.height = '8px';
        arrow.style.background = '#1e293b';
        tooltip.appendChild(arrow);
        
        wrap.appendChild(tooltip);

        wrap.onmouseenter = () => { tooltip.style.opacity = '1'; };
        wrap.onmouseleave = () => { tooltip.style.opacity = '0'; };

        stackContainer.appendChild(wrap);
        layerDivs[l.id] = { wrap, statusBox, title };
    });

    visPanel.appendChild(stackContainer);
    
    // Ownership legend
    const legend = document.createElement('div');
    legend.style.marginTop = '15px';
    legend.style.display = 'flex';
    legend.style.flexWrap = 'wrap';
    legend.style.gap = '15px';
    legend.style.background = '#fff';
    legend.style.padding = '10px 15px';
    legend.style.borderRadius = '8px';
    legend.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
    legend.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 14px; height: 14px; background: ${colorCustomerBg}; border: 2px solid ${colorCustomer}; border-radius: 4px;"></div>
            <span style="font-size: 12px; font-weight: bold; color: #334155;">מנוהל על ידכם (הארגון)</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 14px; height: 14px; background: ${colorProviderBg}; border: 2px solid ${colorProvider}; border-radius: 4px;"></div>
            <span style="font-size: 12px; font-weight: bold; color: #334155;">מנוהל ע"י ספק הענן</span>
        </div>
    `;
    visPanel.appendChild(legend);

    // --- Controls Panel ---
    const ctrlTitle = document.createElement('h3');
    ctrlTitle.innerText = 'בחרו מודל פריסה:';
    ctrlTitle.style.borderBottom = '1px solid #334155';
    ctrlTitle.style.paddingBottom = '10px';
    ctrlTitle.style.marginBottom = '20px';
    ctrlTitle.style.color = '#fff';
    ctrlTitle.style.textAlign = 'right';
    ctrlPanel.appendChild(ctrlTitle);

    const btnGroup = document.createElement('div');
    btnGroup.style.display = 'grid';
    btnGroup.style.gridTemplateColumns = '1fr 1fr';
    btnGroup.style.gap = '10px';
    btnGroup.style.marginBottom = '20px';
    
    const btns = {};

    ['traditional', 'iaas', 'paas', 'saas'].forEach(m => {
        const btn = document.createElement('button');
        let text = '';
        if (m === 'traditional') text = 'IT מסורתי';
        if (m === 'iaas') text = 'IaaS';
        if (m === 'paas') text = 'PaaS';
        if (m === 'saas') text = 'SaaS';
        
        btn.innerText = text;
        btn.className = 'text-white font-bold py-3 px-4 rounded transition-colors';
        btn.style.background = '#334155';
        btn.style.border = '2px solid transparent';
        
        btn.onclick = () => {
            if (state.isAnimating) return;
            initAudio();
            playSound('click');
            setSimMode(m);
        };
        
        btn.onmouseover = () => { if(state.currentModel !== m) btn.style.background = '#475569'; };
        btn.onmouseout = () => { if(state.currentModel !== m) btn.style.background = '#334155'; };
        
        btnGroup.appendChild(btn);
        btns[m] = btn;
    });

    ctrlPanel.appendChild(btnGroup);

    // Terminal
    const termWrap = document.createElement('div');
    termWrap.style.flex = '1';
    termWrap.style.background = '#020617';
    termWrap.style.border = '1px solid #334155';
    termWrap.style.borderRadius = '5px';
    termWrap.style.padding = '15px';
    termWrap.style.overflowY = 'auto';
    termWrap.style.display = 'flex';
    termWrap.style.flexDirection = 'column';
    termWrap.style.textAlign = 'right';
    termWrap.style.color = '#22c55e'; // Matrix green text
    termWrap.style.fontFamily = 'monospace';

    const termContent = document.createElement('div');
    termWrap.appendChild(termContent);
    ctrlPanel.appendChild(termWrap);

    // --- Logic & Functions ---
    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function printLog(msg, type = 'info') {
        const line = document.createElement('div');
        line.style.marginBottom = '6px';
        line.style.fontSize = '14px';
        line.style.lineHeight = '1.4';
        
        const time = new Date().toLocaleTimeString('en-US', { hour12: false });
        let color = '#22c55e';
        let prefix = '>';
        
        if (type === 'title') { color = '#38bdf8'; prefix = '###'; line.style.fontWeight = 'bold'; line.style.marginTop = '10px'; }
        if (type === 'highlight') { color = '#facc15'; prefix = '==>'; }

        line.innerHTML = `<span style="color:#64748b; font-size:12px;">[${time}]</span> <span style="color:${color}">${prefix} ${msg}</span>`;
        
        // Typing effect
        termContent.appendChild(line);
        line.style.opacity = '0';
        
        let fadeIn = 0;
        const fadeInt = setInterval(() => {
            fadeIn += 0.2;
            line.style.opacity = fadeIn;
            if (fadeIn >= 1) clearInterval(fadeInt);
        }, 50);

        termWrap.scrollTop = termWrap.scrollHeight;
        playSound('typing');
        await delay(200);
    }

    async function setSimMode(model) {
        state.isAnimating = true;
        state.currentModel = model;
        
        // Update Buttons
        Object.keys(btns).forEach(k => {
            btns[k].style.background = '#334155';
            btns[k].style.borderColor = 'transparent';
        });
        btns[model].style.background = '#1d4ed8';
        btns[model].style.borderColor = '#60a5fa';

        // Clear Terminal
        termContent.innerHTML = '';
        
        await printLog(`מעבר למודל: ${modelInfo[model].title}`, 'title');
        await printLog(modelInfo[model].desc, 'info');

        let shiftOccurred = false;

        // Animate Layers one by one
        for (let i = layersData.length - 1; i >= 0; i--) {
            const l = layersData[i];
            const el = layerDivs[l.id];
            const isCustomer = ownership[model][l.id];
            
            const prevWasCustomer = el.wrap.dataset.isCustomer === 'true';
            el.wrap.dataset.isCustomer = isCustomer;

            if (prevWasCustomer !== isCustomer && prevWasCustomer !== undefined) {
                shiftOccurred = true;
            }

            if (isCustomer) {
                el.wrap.style.background = colorCustomerBg;
                el.wrap.style.borderColor = colorCustomer;
                el.title.style.color = '#1e3a8a';
                
                el.statusBox.innerText = 'בניהול הארגון';
                el.statusBox.style.background = colorCustomer;
                el.statusBox.style.color = '#fff';
                
                // Add pop effect
                el.wrap.style.transform = 'scale(1.02) translateZ(10px)';
                setTimeout(() => {
                    if (state.currentModel === model) el.wrap.style.transform = 'scale(1) translateZ(0)';
                }, 300);

            } else {
                el.wrap.style.background = colorProviderBg;
                el.wrap.style.borderColor = colorProvider;
                el.title.style.color = '#64748b';
                
                el.statusBox.innerText = 'בניהול הספק (ענן)';
                el.statusBox.style.background = colorProvider;
                el.statusBox.style.color = '#fff';
                
                // Push back effect
                el.wrap.style.transform = 'scale(0.98) translateZ(-10px)';
                setTimeout(() => {
                    if (state.currentModel === model) el.wrap.style.transform = 'scale(1) translateZ(0)';
                }, 300);
            }
            
            if (shiftOccurred && i % 2 === 0) playSound('shift');
            await delay(50); // Stagger animation
        }

        if (model === 'iaas') {
            await delay(500);
            await printLog('הספק מנהל את החומרה הפיזית והווירטואליזציה. אתם פטורים מקניית שרתים.', 'highlight');
        } else if (model === 'paas') {
            await delay(500);
            await printLog('הספק מתקין גם את מערכת ההפעלה, סביבת הריצה והשרת אינטרנט. נשאר רק לכתוב קוד!', 'highlight');
        } else if (model === 'saas') {
            await delay(500);
            await printLog('הספק עושה הכל! אין לכם שום גישה להגדרות תשתית. פשוט משתמשים באפליקציה.', 'highlight');
        }

        state.isAnimating = false;
    }

    // Initialization
    setSimMode('traditional');
});
