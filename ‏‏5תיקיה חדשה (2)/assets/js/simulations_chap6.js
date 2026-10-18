/**
 * Chapter 6: Malware and Threat Environment Simulations
 */

// === From sim_tab1_intro.js ===
/**
 * Advanced Interactive Malware & APT Lifecycle Simulator (Tab 1)
 * Demonstrates Malware Classification, APT Attack Stages, and Propagation Vectors.
 */
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("sim-container-tab-intro");
    if (!container) return;

    // --- State & Constants ---
    const STATE = {
        activeStage: 0, // 0: Recon/Phishing, 1: Compromise, 2: C2 Setup, 3: Lateral Movement, 4: Exfiltration
        isRunning: false,
        speed: 1,
        logs: [],
        nodes: [
            { id: 'attacker', label: 'שרת התוקף (APT)', type: 'attacker', x: 80, y: 180, status: 'active' },
            { id: 'target_user', label: 'מחשב עובד (HR)', type: 'victim', x: 260, y: 100, status: 'safe' },
            { id: 'internal_router', label: 'נתב פנימי', type: 'router', x: 440, y: 180, status: 'safe' },
            { id: 'sysadmin', label: 'שרת מנהל (Admin)', type: 'victim', x: 620, y: 100, status: 'safe' },
            { id: 'vault', label: 'מסד נתונים סודי', type: 'target', x: 780, y: 180, status: 'safe' }
        ],
        packets: [],
        classificationMode: 'propagation',
        selectedVector: 'infection'
    };

    const APT_STAGES = [
        {
            title: "1. הנדסה חברתית ופישינג ממוקד (Spear-Phishing)",
            desc: "התוקף משגר אימייל מתחזה ומתוחכם עם קובץ מורעל לעובד במחלקת משאבי אנוש.",
            action: "שלח מייל מורעל",
            icon: "fa-envelope-open-text",
            color: "text-amber-400"
        },
        {
            title: "2. דריסת רגל ראשונית (Initial Compromise)",
            desc: "העובד פותח את הקובץ. הקוד מתבסס בזיכרון המחשב ללא רעש ומתחיל לפעול.",
            action: "הפעל נוזקה ראשונית",
            icon: "fa-user-ninja",
            color: "text-rose-400"
        },
        {
            title: "3. ערוץ שליטה ובקרה (C&C Beaconing)",
            desc: "המחשב הנגוע מוציא תקשורת מוצפנת ומסווה לשרת התוקף לקבלת פקודות.",
            action: "פתח ערוץ C&C",
            icon: "fa-satellite-dish",
            color: "text-purple-400"
        },
        {
            title: "4. תנועה רוחבית (Lateral Movement)",
            desc: "התוקף עובר ממחשב העובד אל שרת המנהל תוך גניבת מפתחות הרשאה (Credentials).",
            action: "בצע תנועה רוחבית",
            icon: "fa-network-wired",
            color: "text-blue-400"
        },
        {
            title: "5. חילוץ מידע סודי (Data Exfiltration)",
            desc: "שרטוטים ונתונים רגישים נארזים ומוברחים החוצה במנות קטנות אל שרת התוקף.",
            action: "חלץ מידע סודי",
            icon: "fa-file-export",
            color: "text-emerald-400"
        }
    ];

    // --- DOM Injection ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 text-slate-200 font-sans">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-slate-800 pb-4">
                <div>
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-shield-cat text-amber-500"></i>
                        מעבדת ניתוח איומים: מתקפות APT וסיווג נוזקות
                    </h3>
                    <p class="text-slate-400 text-sm mt-1">הדמיה אינטראקטיבית של שלבי מתקפת מדינה (APT) ומטריצת סיווג האיומים.</p>
                </div>
                
                <div class="flex items-center gap-3 mt-4 md:mt-0 bg-slate-800 p-2 rounded-xl">
                    <button id="apt-btn-reset" class="bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-2 text-sm transition">
                        <i class="fas fa-redo"></i> איפוס
                    </button>
                    <button id="apt-btn-next" class="bg-amber-600 hover:bg-amber-500 text-white rounded-lg px-6 py-2 font-bold shadow-lg shadow-amber-900/50 transition flex items-center gap-2">
                        <span id="apt-next-text">התחל שלב 1</span> <i class="fas fa-arrow-left"></i>
                    </button>
                </div>
            </div>

            <!-- Tab Mode Switcher -->
            <div class="flex border-b border-slate-800 mb-6 gap-4">
                <button id="tab-btn-apt" class="pb-3 px-4 font-bold text-amber-400 border-b-2 border-amber-500 transition flex items-center gap-2">
                    <i class="fas fa-project-diagram"></i> סימולטור מתקפת APT
                </button>
                <button id="tab-btn-matrix" class="pb-3 px-4 font-bold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition flex items-center gap-2">
                    <i class="fas fa-th-large"></i> מטריצת סיווג (Propagation vs Payload)
                </button>
            </div>

            <!-- VIEW 1: APT Simulator -->
            <div id="view-apt" class="space-y-6">
                <!-- Progress Stepper -->
                <div class="grid grid-cols-5 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    ${APT_STAGES.map((s, idx) => `
                        <div id="step-pill-${idx}" class="p-2 rounded-xl text-center border transition-all ${idx === 0 ? 'bg-amber-500/20 border-amber-500 text-white' : 'bg-slate-900/50 border-slate-800 text-slate-500'}">
                            <div class="text-xs font-bold uppercase">שלב ${idx + 1}</div>
                            <div class="text-[11px] truncate hidden sm:block mt-1">${s.title.split('(')[0]}</div>
                        </div>
                    `).join('')}
                </div>

                <!-- Main Visualization Canvas & Info -->
                <div class="grid lg:grid-cols-3 gap-6">
                    <!-- Network Canvas -->
                    <div class="lg:col-span-2 relative bg-slate-950 rounded-2xl border border-slate-800 p-4 h-[320px] overflow-hidden">
                        <canvas id="apt-canvas" class="w-full h-full block"></canvas>
                        
                        <!-- Status Badge -->
                        <div class="absolute top-4 right-4 bg-slate-900/90 backdrop-blur border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-mono text-amber-400 flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                            <span id="apt-status-label">ממתין לתחילת המתקפה</span>
                        </div>
                    </div>

                    <!-- Stage Description & Logs -->
                    <div class="flex flex-col gap-4">
                        <div class="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex-grow">
                            <h4 id="stage-title" class="font-bold text-lg text-white mb-2 flex items-center gap-2">
                                <i class="fas ${APT_STAGES[0].icon} ${APT_STAGES[0].color}"></i>
                                ${APT_STAGES[0].title}
                            </h4>
                            <p id="stage-desc" class="text-sm text-slate-300 leading-relaxed">
                                ${APT_STAGES[0].desc}
                            </p>
                        </div>

                        <!-- Console Log -->
                        <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-slate-400 h-[140px] flex flex-col">
                            <div class="text-slate-500 font-bold mb-2 pb-1 border-b border-slate-800 flex items-center justify-between">
                                <span>טרמינל ניטור רשת (SIEM Log)</span>
                                <span class="text-[10px] text-slate-600">LIVE FEED</span>
                            </div>
                            <div id="apt-log" class="flex-grow overflow-y-auto space-y-1 text-[11px]">
                                <div class="text-slate-600">[SYSTEM] המערכת מוכנה לסימולציה...</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- VIEW 2: Classification Matrix -->
            <div id="view-matrix" class="hidden space-y-6">
                <div class="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                    <h4 class="text-lg font-bold text-white mb-4">חיתוך סיווג: מנגנון הפצה מול מטען ייעוד (Henchman & Hunt 2004)</h4>
                    <div class="grid md:grid-cols-2 gap-6">
                        <div class="bg-slate-900 p-5 rounded-xl border border-slate-800">
                            <h5 class="text-amber-400 font-bold mb-3 flex items-center gap-2">
                                <i class="fas fa-network-wired"></i> 1. מנגנוני הפצה (Propagation Vector)
                            </h5>
                            <div class="space-y-3 text-sm">
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">הדבקה (Infection):</strong> קוד טפילי המוזרק לקובץ קיים (וירוס).
                                </div>
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">ניצול פגיעויות (Exploit):</strong> פריצה אוטונומית דרך חורי אבטחה (תולעת).
                                </div>
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">הנדסה חברתית (Social Eng.):</strong> הונאת המשתמש להרצת הקוד (טרויאני).
                                </div>
                            </div>
                        </div>

                        <div class="bg-slate-900 p-5 rounded-xl border border-slate-800">
                            <h5 class="text-rose-400 font-bold mb-3 flex items-center gap-2">
                                <i class="fas fa-bomb"></i> 2. מטעני ייעוד (Payload Types)
                            </h5>
                            <div class="space-y-3 text-sm">
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">השחתה וכופר:</strong> מחיקה או הצפנת קבצים (CIH, Ransomware).
                                </div>
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">ריגול וגניבה:</strong> לוגרים, מיירטי סיסמאות (Spyware, Keyloggers).
                                </div>
                                <div class="p-3 bg-slate-950 rounded-lg border border-slate-800">
                                    <strong class="text-white block">גיוס לבוטנט:</strong> הפיכת המחשב לזומבי (Bot / Zombie).
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // --- Canvas & Animation Logic ---
    const canvas = document.getElementById("apt-canvas");
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
        if (!canvas.parentElement) return;
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function log(msg, type = "info") {
        const logBox = document.getElementById("apt-log");
        if (!logBox) return;
        const colorClass = type === "alert" ? "text-rose-400 font-bold" : type === "success" ? "text-emerald-400" : type === "warning" ? "text-amber-400" : "text-slate-300";
        const timeStr = new Date().toLocaleTimeString('he-IL', { hour12: false });
        logBox.innerHTML += `<div class="${colorClass}">[${timeStr}] ${msg}</div>`;
        logBox.scrollTop = logBox.scrollHeight;
    }

    function updateNodes() {
        const w = canvas.width;
        const h = canvas.height;
        STATE.nodes[0].x = w * 0.12; STATE.nodes[0].y = h * 0.5;
        STATE.nodes[1].x = w * 0.32; STATE.nodes[1].y = h * 0.3;
        STATE.nodes[2].x = w * 0.52; STATE.nodes[2].y = h * 0.5;
        STATE.nodes[3].x = w * 0.72; STATE.nodes[3].y = h * 0.3;
        STATE.nodes[4].x = w * 0.88; STATE.nodes[4].y = h * 0.5;
    }

    function render() {
        resizeCanvas();
        updateNodes();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw connections
        ctx.lineWidth = 2;
        for (let i = 0; i < STATE.nodes.length - 1; i++) {
            const n1 = STATE.nodes[i];
            const n2 = STATE.nodes[i + 1];
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.strokeStyle = n1.status === 'infected' && n2.status === 'infected' ? 'rgba(244, 63, 94, 0.6)' : 'rgba(51, 65, 85, 0.4)';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw Nodes
        STATE.nodes.forEach(n => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
            if (n.type === 'attacker') {
                ctx.fillStyle = '#1e1b4b';
                ctx.strokeStyle = '#6366f1';
            } else if (n.status === 'infected') {
                ctx.fillStyle = '#4c0519';
                ctx.strokeStyle = '#f43f5e';
            } else {
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#334155';
            }
            ctx.lineWidth = 3;
            ctx.fill();
            ctx.stroke();

            // Label
            ctx.fillStyle = n.status === 'infected' ? '#f43f5e' : '#94a3b8';
            ctx.font = 'bold 12px Heebo, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.label, n.x, n.y + 38);
        });

        // Animate Packets
        for (let i = STATE.packets.length - 1; i >= 0; i--) {
            const p = STATE.packets[i];
            p.progress += 0.02 * STATE.speed;
            const curX = p.from.x + (p.to.x - p.from.x) * p.progress;
            const curY = p.from.y + (p.to.y - p.from.y) * p.progress;

            ctx.beginPath();
            ctx.arc(curX, curY, 6, 0, Math.PI * 2);
            ctx.fillStyle = p.color || '#f59e0b';
            ctx.fill();

            if (p.progress >= 1) {
                p.onComplete && p.onComplete();
                STATE.packets.splice(i, 1);
            }
        }

        requestAnimationFrame(render);
    }

    // --- Controls & Step Logic ---
    function updateUI() {
        const stage = APT_STAGES[STATE.activeStage];
        document.getElementById("stage-title").innerHTML = `<i class="fas ${stage.icon} ${stage.color}"></i> ${stage.title}`;
        document.getElementById("stage-desc").innerText = stage.desc;
        document.getElementById("apt-next-text").innerText = stage.action;
        document.getElementById("apt-status-label").innerText = `שלב ${STATE.activeStage + 1} מתוך 5`;

        for (let i = 0; i < 5; i++) {
            const pill = document.getElementById(`step-pill-${i}`);
            if (i === STATE.activeStage) {
                pill.className = "p-2 rounded-xl text-center border transition-all bg-amber-500/20 border-amber-500 text-white";
            } else if (i < STATE.activeStage) {
                pill.className = "p-2 rounded-xl text-center border transition-all bg-emerald-500/10 border-emerald-500/40 text-emerald-400";
            } else {
                pill.className = "p-2 rounded-xl text-center border transition-all bg-slate-900/50 border-slate-800 text-slate-500";
            }
        }
    }

    function advanceStage() {
        if (STATE.activeStage === 0) {
            log("שיגור אימייל Spear-Phishing לעבר מחשב HR...", "warning");
            STATE.packets.push({
                from: STATE.nodes[0],
                to: STATE.nodes[1],
                color: "#f59e0b",
                progress: 0,
                onComplete: () => {
                    STATE.nodes[1].status = "infected";
                    log("העובד פתח את הקובץ. נוצרה דריסת רגל ראשונית!", "alert");
                    STATE.activeStage = 1;
                    updateUI();
                }
            });
        } else if (STATE.activeStage === 1) {
            log("התקנת ערוץ תקשורת סמוי (C&C Beaconing)...", "warning");
            STATE.packets.push({
                from: STATE.nodes[1],
                to: STATE.nodes[0],
                color: "#a855f7",
                progress: 0,
                onComplete: () => {
                    log("ערוץ C&C מוצפן פעיל! התוקף מחזיק בשליטה מרחוק.", "success");
                    STATE.activeStage = 2;
                    updateUI();
                }
            });
        } else if (STATE.activeStage === 2) {
            log("ביצוע תנועה רוחבית (Lateral Movement) לעבר שרת המנהל...", "warning");
            STATE.packets.push({
                from: STATE.nodes[1],
                to: STATE.nodes[2],
                color: "#3b82f6",
                progress: 0,
                onComplete: () => {
                    STATE.nodes[2].status = "infected";
                    STATE.packets.push({
                        from: STATE.nodes[2],
                        to: STATE.nodes[3],
                        color: "#3b82f6",
                        progress: 0,
                        onComplete: () => {
                            STATE.nodes[3].status = "infected";
                            log("שרת המנהל נפרץ! ניצול הרשאות אדמין.", "alert");
                            STATE.activeStage = 3;
                            updateUI();
                        }
                    });
                }
            });
        } else if (STATE.activeStage === 3) {
            log("חדירה למסד הנתונים הסודי וחילוץ מידע...", "warning");
            STATE.packets.push({
                from: STATE.nodes[3],
                to: STATE.nodes[4],
                color: "#10b981",
                progress: 0,
                onComplete: () => {
                    STATE.nodes[4].status = "infected";
                    STATE.packets.push({
                        from: STATE.nodes[4],
                        to: STATE.nodes[0],
                        color: "#10b981",
                        progress: 0,
                        onComplete: () => {
                            log("המתקפה הושלמה בהצלחה! מידע סודי חולץ החוצה.", "alert");
                            STATE.activeStage = 4;
                            updateUI();
                        }
                    });
                }
            });
        } else {
            resetSim();
        }
    }

    function resetSim() {
        STATE.activeStage = 0;
        STATE.nodes.forEach((n, idx) => n.status = idx === 0 ? 'active' : 'safe');
        STATE.packets = [];
        log("הסימולציה אופסה.", "info");
        updateUI();
    }

    // Event Listeners
    document.getElementById("apt-btn-next").addEventListener("click", advanceStage);
    document.getElementById("apt-btn-reset").addEventListener("click", resetSim);

    document.getElementById("tab-btn-apt").addEventListener("click", () => {
        document.getElementById("view-apt").classList.remove("hidden");
        document.getElementById("view-matrix").classList.add("hidden");
        document.getElementById("tab-btn-apt").className = "pb-3 px-4 font-bold text-amber-400 border-b-2 border-amber-500 transition flex items-center gap-2";
        document.getElementById("tab-btn-matrix").className = "pb-3 px-4 font-bold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition flex items-center gap-2";
    });

    document.getElementById("tab-btn-matrix").addEventListener("click", () => {
        document.getElementById("view-matrix").classList.remove("hidden");
        document.getElementById("view-apt").classList.add("hidden");
        document.getElementById("tab-btn-matrix").className = "pb-3 px-4 font-bold text-amber-400 border-b-2 border-amber-500 transition flex items-center gap-2";
        document.getElementById("tab-btn-apt").className = "pb-3 px-4 font-bold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition flex items-center gap-2";
    });

    // Start
    updateUI();
    requestAnimationFrame(render);
});


// === From sim_tab3_worms.js ===
/**
 * Advanced Interactive Worm Propagation Simulator
 * Demonstrates the S-Curve (Logistic Growth) of computer worms.
 */
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("sim-container-tab-worms");
    if (!container) return;

    // --- State & Constants ---
    const STATE = {
        SUSCEPTIBLE: 0,
        INFECTED: 1,
        SCANNING: 2
    };

    const CONFIG = {
        gridCols: 30,
        gridRows: 20,
        totalNodes: 600, // 30x20
        nodeRadius: 4,
        scanRadius: 8,
        baseScanDelay: 300, // ms per scan attempt per infected node
        speedMultiplier: 1,
        strategy: 'random', // 'random', 'local'
        isRunning: false,
        time: 0,
        infectedCount: 0
    };

    let nodes = [];
    let scans = [];
    let history = []; // for the chart
    let lastTick = 0;
    let animationId = null;

    // --- DOM Setup ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 text-slate-200">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-slate-800 pb-4">
                <div>
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-virus text-rose-500"></i>
                        סימולטור התפשטות תולעים (S-Curve)
                    </h3>
                    <p class="text-slate-400 text-sm mt-1">צפו כיצד מודל אפידמיולוגי מתממש ברשת: משלב ההדבקה האיטי לגידול המעריכי.</p>
                </div>
                
                <div class="flex items-center gap-3 mt-4 md:mt-0 bg-slate-800 p-2 rounded-xl">
                    <select id="worm-strategy" class="bg-slate-700 border-none text-white text-sm rounded-lg py-2 px-3 focus:ring-2 focus:ring-rose-500 cursor-pointer">
                        <option value="random">סריקה אקראית (Random)</option>
                        <option value="local">סריקה טופולוגית (Local Subnet)</option>
                    </select>
                    <button id="worm-speed" class="bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-2 text-sm transition font-bold">1x</button>
                    <button id="worm-reset" class="bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-2 text-sm transition">
                        <i class="fas fa-redo"></i>
                    </button>
                    <button id="worm-play" class="bg-rose-600 hover:bg-rose-500 text-white rounded-lg px-6 py-2 font-bold shadow-lg shadow-rose-900/50 transition flex items-center gap-2">
                        <i class="fas fa-play"></i> התחל התפשטות
                    </button>
                </div>
            </div>

            <div class="grid lg:grid-cols-3 gap-6">
                <div class="lg:col-span-2 relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden" style="aspect-ratio: 16/9;">
                    <canvas id="worm-network-canvas" class="w-full h-full block"></canvas>
                    
                    <!-- Analytics Overlay -->
                    <div class="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md border border-slate-700 p-4 rounded-xl pointer-events-none">
                        <div class="text-xs text-slate-400 mb-1 uppercase tracking-widest">מחשבים מודבקים</div>
                        <div class="text-3xl font-mono font-bold text-rose-500" id="worm-infected-count">0</div>
                        <div class="text-xs text-slate-500 mt-1">מתוך ${CONFIG.totalNodes} מחשבים פגיעים</div>
                    </div>
                </div>

                <div class="flex flex-col gap-6">
                    <div class="bg-slate-950 rounded-2xl border border-slate-800 p-4 flex-grow flex flex-col">
                        <h4 class="text-sm font-bold text-white mb-2 uppercase tracking-widest">עקומת הגידול (S-Curve)</h4>
                        <div class="flex-grow relative h-48 w-full">
                            <canvas id="worm-chart-canvas" class="w-full h-full block absolute inset-0"></canvas>
                        </div>
                    </div>

                    <div class="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                        <h4 class="text-white font-bold mb-3 flex items-center gap-2">
                            <i class="fas fa-info-circle text-blue-400"></i> ניתוח השלב הנוכחי
                        </h4>
                        <div id="worm-phase-desc" class="text-sm text-slate-300 leading-relaxed min-h-[80px]">
                            לחצו על "התחל" כדי ליצור חולה אפס (Patient Zero) ולצפות בטבעת ההדבקה.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const netCanvas = document.getElementById("worm-network-canvas");
    const netCtx = netCanvas.getContext("2d", { alpha: false });
    const chartCanvas = document.getElementById("worm-chart-canvas");
    const chartCtx = chartCanvas.getContext("2d");
    
    const uiCount = document.getElementById("worm-infected-count");
    const uiPhase = document.getElementById("worm-phase-desc");
    const btnPlay = document.getElementById("worm-play");
    const btnReset = document.getElementById("worm-reset");
    const btnSpeed = document.getElementById("worm-speed");
    const selStrategy = document.getElementById("worm-strategy");

    // --- Initialization ---
    function init() {
        resizeCanvases();
        CONFIG.isRunning = false;
        CONFIG.time = 0;
        CONFIG.infectedCount = 0;
        scans = [];
        history = [{ t: 0, count: 0 }];
        
        btnPlay.innerHTML = '<i class="fas fa-play"></i> התחל התפשטות';
        btnPlay.classList.replace('bg-orange-500', 'bg-rose-600');
        btnPlay.classList.replace('hover:bg-orange-400', 'hover:bg-rose-500');
        uiCount.innerText = "0";
        uiPhase.innerHTML = "לחצו על 'התחל' כדי ליצור חולה אפס ולצפות במודל הגידול.";
        
        generateNodes();
        drawNetwork();
        drawChart();
    }

    function resizeCanvases() {
        const dpr = window.devicePixelRatio || 1;
        
        const netRect = netCanvas.parentElement.getBoundingClientRect();
        netCanvas.width = netRect.width * dpr;
        netCanvas.height = netRect.height * dpr;
        netCtx.scale(dpr, dpr);
        netCanvas.style.width = `${netRect.width}px`;
        netCanvas.style.height = `${netRect.height}px`;

        const chartRect = chartCanvas.parentElement.getBoundingClientRect();
        chartCanvas.width = chartRect.width * dpr;
        chartCanvas.height = chartRect.height * dpr;
        chartCtx.scale(dpr, dpr);
        chartCanvas.style.width = `${chartRect.width}px`;
        chartCanvas.style.height = `${chartRect.height}px`;
    }

    function generateNodes() {
        nodes = [];
        const w = parseFloat(netCanvas.style.width);
        const h = parseFloat(netCanvas.style.height);
        
        const marginX = 20;
        const marginY = 20;
        const usableW = w - marginX * 2;
        const usableH = h - marginY * 2;
        
        const cellW = usableW / CONFIG.gridCols;
        const cellH = usableH / CONFIG.gridRows;

        for (let r = 0; r < CONFIG.gridRows; r++) {
            for (let c = 0; c < CONFIG.gridCols; c++) {
                // Add some organic jitter to grid
                const jx = (Math.random() - 0.5) * (cellW * 0.6);
                const jy = (Math.random() - 0.5) * (cellH * 0.6);
                
                nodes.push({
                    id: r * CONFIG.gridCols + c,
                    r: r,
                    c: c,
                    x: marginX + c * cellW + cellW/2 + jx,
                    y: marginY + r * cellH + cellH/2 + jy,
                    state: STATE.SUSCEPTIBLE,
                    lastScanTime: 0,
                    scanTargetX: 0,
                    scanTargetY: 0,
                    scanProgress: 0
                });
            }
        }
    }

    // --- Core Logic ---
    function startSimulation() {
        if (netCanvas.width === 0) {
            resizeCanvases();
            generateNodes();
            drawNetwork();
            drawChart();
        }
        
        if (!CONFIG.isRunning && CONFIG.infectedCount === 0) {
            // Infect patient zero (center node)
            const centerIdx = Math.floor(CONFIG.gridRows/2) * CONFIG.gridCols + Math.floor(CONFIG.gridCols/2);
            infectNode(nodes[centerIdx]);
        }
        
        CONFIG.isRunning = !CONFIG.isRunning;
        
        if (CONFIG.isRunning) {
            btnPlay.innerHTML = '<i class="fas fa-pause"></i> השהה';
            btnPlay.classList.replace('bg-rose-600', 'bg-orange-500');
            btnPlay.classList.replace('hover:bg-rose-500', 'hover:bg-orange-400');
            lastTick = performance.now();
            if (!animationId) loop(lastTick);
        } else {
            btnPlay.innerHTML = '<i class="fas fa-play"></i> המשך';
            btnPlay.classList.replace('bg-orange-500', 'bg-rose-600');
            btnPlay.classList.replace('hover:bg-orange-400', 'hover:bg-rose-500');
        }
    }

    function infectNode(node) {
        if (node.state === STATE.SUSCEPTIBLE) {
            node.state = STATE.INFECTED;
            node.lastScanTime = CONFIG.time + Math.random() * CONFIG.baseScanDelay;
            CONFIG.infectedCount++;
            uiCount.innerText = CONFIG.infectedCount;
            
            // Spawn a visual ripple
            scans.push({
                type: 'ripple',
                x: node.x,
                y: node.y,
                progress: 0,
                max: 30
            });
        }
    }

    function updateLogic(dt) {
        const scaledDt = dt * CONFIG.speedMultiplier;
        CONFIG.time += scaledDt;
        
        // Update historical chart data (sample every ~100ms)
        const lastHist = history[history.length-1];
        if (CONFIG.time - lastHist.t > 100) {
            history.push({ t: CONFIG.time, count: CONFIG.infectedCount });
            updatePhaseUI();
        }

        // Process infected nodes scanning
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            
            if (node.state === STATE.INFECTED) {
                if (CONFIG.time > node.lastScanTime + (CONFIG.baseScanDelay / CONFIG.speedMultiplier)) {
                    // Ready to scan again!
                    performScan(node);
                    node.lastScanTime = CONFIG.time + Math.random() * (CONFIG.baseScanDelay / CONFIG.speedMultiplier) * 0.2; // Add jitter
                }
            }
        }

        // Update active scan animations
        for (let i = scans.length - 1; i >= 0; i--) {
            scans[i].progress += scaledDt * 0.15;
            if (scans[i].type === 'ripple' && scans[i].progress > scans[i].max) {
                scans.splice(i, 1);
            } else if (scans[i].type === 'ray' && scans[i].progress > 1) {
                scans.splice(i, 1);
            }
        }
    }

    function performScan(sourceNode) {
        let targetNode = null;
        
        if (CONFIG.strategy === 'random') {
            // Randomly select any node in the network
            const targetIdx = Math.floor(Math.random() * nodes.length);
            targetNode = nodes[targetIdx];
        } else {
            // Local Subnet: strongly prefer nearby nodes
            const maxDist = 4;
            const rTarget = sourceNode.r + Math.floor((Math.random() - 0.5) * maxDist * 2);
            const cTarget = sourceNode.c + Math.floor((Math.random() - 0.5) * maxDist * 2);
            
            // Wrap around or clamp
            let tr = Math.max(0, Math.min(CONFIG.gridRows - 1, rTarget));
            let tc = Math.max(0, Math.min(CONFIG.gridCols - 1, cTarget));
            
            // 10% chance to jump globally (simulating routing outside subnet)
            if (Math.random() < 0.1) {
                tr = Math.floor(Math.random() * CONFIG.gridRows);
                tc = Math.floor(Math.random() * CONFIG.gridCols);
            }
            
            targetNode = nodes[tr * CONFIG.gridCols + tc];
        }

        if (targetNode) {
            // Visualize the scan ray
            scans.push({
                type: 'ray',
                sx: sourceNode.x,
                sy: sourceNode.y,
                tx: targetNode.x,
                ty: targetNode.y,
                progress: 0,
                hit: (targetNode.state === STATE.SUSCEPTIBLE),
                target: targetNode
            });
            
            // Actual infection happens immediately logically, but visual catches up
            if (targetNode.state === STATE.SUSCEPTIBLE) {
                infectNode(targetNode);
            }
        }
    }

    function updatePhaseUI() {
        const pct = CONFIG.infectedCount / CONFIG.totalNodes;
        
        if (pct === 1) {
            uiPhase.innerHTML = "<strong class='text-rose-400'>המגפה הושלמה.</strong> הרשת כולה נגועה. התולעת ממשיכה לסרוק אך 'מבזבזת' 100% ממשאביה על מטרות שכבר נדבקו, מה שגורם לעומס קריטי ברשת (Denial of Service).";
            if (CONFIG.isRunning) startSimulation(); // Auto pause at end
            return;
        }

        if (pct < 0.1) {
            uiPhase.innerHTML = "<strong class='text-indigo-400'>שלב א' (התחלה איטית):</strong> התולעת מחפשת מטרות, הגידול איטי אך מעריכי. זה הזמן לאתר ולחסום אותה לפני נקודת האל-חזור.";
        } else if (pct < 0.85) {
            uiPhase.innerHTML = "<strong class='text-rose-500'>שלב ב' (גידול ליניארי אגרסיבי):</strong> כל מחשב שנדבק הופך לתוקף בעצמו וסורק במקביל. כמות ההדבקות מרקיעה שחקים, מערכות קורסות מהעומס האדיר.";
        } else {
            uiPhase.innerHTML = "<strong class='text-orange-400'>שלב ג' (דעיכה / סיום איטי):</strong> מרבית המחשבים כבר נדבקו. התולעת מתקשה למצוא מחשבים 'בריאים' חדשים ומבזבזת זמן איתור יקר. העקומה מתייצבת (פלאטו).";
        }
    }

    // --- Rendering ---
    function drawNetwork() {
        const w = parseFloat(netCanvas.style.width);
        const h = parseFloat(netCanvas.style.height);
        
        // Background
        netCtx.fillStyle = "#020617"; // slate-950
        netCtx.fillRect(0, 0, w, h);

        // Draw connections (faint background grid)
        /* Optional: Too messy for random graph? 
        netCtx.strokeStyle = "rgba(51, 65, 85, 0.2)";
        netCtx.lineWidth = 1;
        netCtx.beginPath();
        // ... (skipped for organic look)
        */

        // Draw Scans (Rays & Ripples)
        for (const scan of scans) {
            if (scan.type === 'ripple') {
                netCtx.beginPath();
                netCtx.arc(scan.x, scan.y, scan.progress, 0, Math.PI * 2);
                netCtx.strokeStyle = `rgba(244, 63, 94, ${1 - (scan.progress/scan.max)})`; // rose-500
                netCtx.lineWidth = 2;
                netCtx.stroke();
            } else if (scan.type === 'ray') {
                // Ray tracing
                const currentX = scan.sx + (scan.tx - scan.sx) * scan.progress;
                const currentY = scan.sy + (scan.ty - scan.sy) * scan.progress;
                
                netCtx.beginPath();
                netCtx.moveTo(scan.sx, scan.sy);
                netCtx.lineTo(currentX, currentY);
                
                // Color depends on success
                if (scan.hit) {
                    netCtx.strokeStyle = `rgba(244, 63, 94, ${0.8 * (1-scan.progress)})`; // Red if successful hit
                } else {
                    netCtx.strokeStyle = `rgba(56, 189, 248, ${0.3 * (1-scan.progress)})`; // Blue if wasted scan
                }
                
                netCtx.lineWidth = 1;
                netCtx.stroke();
                
                // Draw head
                netCtx.beginPath();
                netCtx.arc(currentX, currentY, 2, 0, Math.PI*2);
                netCtx.fillStyle = scan.hit ? "#f43f5e" : "#38bdf8";
                netCtx.fill();
            }
        }

        // Draw Nodes
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            
            netCtx.beginPath();
            netCtx.arc(node.x, node.y, CONFIG.nodeRadius, 0, Math.PI * 2);
            
            if (node.state === STATE.INFECTED) {
                // Glow effect for infected
                netCtx.shadowBlur = 8;
                netCtx.shadowColor = "#f43f5e";
                netCtx.fillStyle = "#f43f5e"; // rose-500
            } else {
                netCtx.shadowBlur = 0;
                netCtx.fillStyle = "#334155"; // slate-700
            }
            
            netCtx.fill();
        }
        
        // Reset shadow
        netCtx.shadowBlur = 0;
    }

    function drawChart() {
        const w = parseFloat(chartCanvas.style.width);
        const h = parseFloat(chartCanvas.style.height);
        
        chartCtx.clearRect(0, 0, w, h);
        
        // Grid lines
        chartCtx.strokeStyle = "#1e293b"; // slate-800
        chartCtx.lineWidth = 1;
        chartCtx.beginPath();
        for(let i=1; i<4; i++) {
            const y = h - (i * h / 4);
            chartCtx.moveTo(0, y);
            chartCtx.lineTo(w, y);
        }
        chartCtx.stroke();

        if (history.length < 2) return;

        // Find max time for X scaling (minimum 5000ms view)
        const maxTime = Math.max(5000, history[history.length - 1].t);
        const maxCount = CONFIG.totalNodes;

        // Draw the S-Curve Line
        chartCtx.beginPath();
        chartCtx.strokeStyle = "#f43f5e"; // rose-500
        chartCtx.lineWidth = 3;
        
        for (let i = 0; i < history.length; i++) {
            const pt = history[i];
            const px = (pt.t / maxTime) * w;
            const py = h - (pt.count / maxCount) * h;
            
            if (i === 0) chartCtx.moveTo(px, py);
            else chartCtx.lineTo(px, py);
        }
        
        chartCtx.stroke();
        
        // Fill area under curve
        chartCtx.lineTo((history[history.length-1].t / maxTime) * w, h);
        chartCtx.lineTo(0, h);
        chartCtx.fillStyle = "rgba(244, 63, 94, 0.1)";
        chartCtx.fill();
    }

    // --- Main Loop ---
    function loop(timestamp) {
        if (!CONFIG.isRunning && scans.length === 0) {
            animationId = null;
            return;
        }
        
        const dt = timestamp - lastTick;
        lastTick = timestamp;

        if (CONFIG.isRunning) {
            updateLogic(dt);
        } else {
            // Keep fading out rays/ripples even when paused
            updateLogic(0); 
        }
        
        drawNetwork();
        drawChart();
        
        animationId = requestAnimationFrame(loop);
    }

    // --- Event Listeners ---
    btnPlay.addEventListener("click", startSimulation);
    
    btnReset.addEventListener("click", () => {
        init();
    });

    btnSpeed.addEventListener("click", () => {
        if (CONFIG.speedMultiplier === 1) {
            CONFIG.speedMultiplier = 2;
            btnSpeed.innerText = "2x";
        } else if (CONFIG.speedMultiplier === 2) {
            CONFIG.speedMultiplier = 4;
            btnSpeed.innerText = "4x";
        } else {
            CONFIG.speedMultiplier = 1;
            btnSpeed.innerText = "1x";
        }
    });

    selStrategy.addEventListener("change", (e) => {
        CONFIG.strategy = e.target.value;
        init(); // Auto reset on strategy change to show clear difference
    });

    // Resize handler
    window.addEventListener("resize", () => {
        resizeCanvases();
        drawNetwork();
        drawChart();
    });

    // Initial setup
    setTimeout(init, 100);
});


// === From sim_tab4_defense.js ===
/**
 * Interactive Cyber Defense Architecture Simulator
 * Demonstrates the 4 Generations of Antivirus & Perimeter Defenses.
 */
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("sim-container-tab-defense");
    if (!container) return;

    // --- State & Config ---
    const CONFIG = {
        w: 900,
        h: 500,
        fps: 60,
        lanCenter: { x: 750, y: 250 },
        lanRadius: 100,
        perimeterX: 550,
        spawnX: 50,
        spawnIntervalMin: 1000,
        spawnIntervalMax: 2000
    };

    const STATE = {
        defenseLevel: 1, // 1: Signatures, 2: Heuristics, 3: Activity Traps, 4: EDR + Perimeter
        threats: [], // Array of active threats
        particles: [], // For explosions/intercepts
        isRunning: false,
        time: 0,
        lastSpawn: 0,
        stats: {
            blocked: 0,
            breached: 0
        }
    };

    const THREAT_TYPES = [
        { id: 'known_virus', name: 'וירוס מוכר', color: '#f43f5e', speed: 2, canEvadeSignatures: false, canEvadeHeuristics: false, isNetworkCoordinated: false },
        { id: 'polymorphic', name: 'וירוס פולימורפי', color: '#d946ef', speed: 2.5, canEvadeSignatures: true, canEvadeHeuristics: false, isNetworkCoordinated: false },
        { id: 'zero_day', name: 'Zero-Day / התנהגות זדונית', color: '#ef4444', speed: 3, canEvadeSignatures: true, canEvadeHeuristics: true, isNetworkCoordinated: false },
        { id: 'botnet_cc', name: 'תעבורת בוטנט (C&C)', color: '#8b5cf6', speed: 4, canEvadeSignatures: true, canEvadeHeuristics: true, isNetworkCoordinated: true }
    ];

    let animationId = null;
    let lastTick = 0;

    // --- DOM Setup ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 text-slate-200">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-slate-800 pb-4">
                <div>
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-shield-alt text-emerald-500"></i>
                        סימולטור מערכות הגנה (Defense in Depth)
                    </h3>
                    <p class="text-slate-400 text-sm mt-1">שדרגו את רמת ההגנה וצפו כיצד שכבות האבטחה מתמודדות עם איומים שונים בזמן אמת.</p>
                </div>
                
                <div class="flex items-center gap-3 mt-4 md:mt-0">
                    <button id="def-btn-play" class="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-6 py-2 font-bold shadow-lg shadow-emerald-900/50 transition flex items-center gap-2">
                        <i class="fas fa-play"></i> התחל מתקפה
                    </button>
                </div>
            </div>

            <div class="grid lg:grid-cols-4 gap-6">
                <!-- Controls Sidebar -->
                <div class="lg:col-span-1 flex flex-col gap-4">
                    <div class="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                        <h4 class="font-bold text-white mb-4 text-center border-b border-slate-700 pb-2">רמת הגנה נוכחית</h4>
                        
                        <div class="space-y-3">
                            <button class="def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between" data-level="1">
                                <div>
                                    <div class="font-bold text-sm">דור 1: חתימות</div>
                                    <div class="text-xs opacity-70">חוסם רק איומים מוכרים</div>
                                </div>
                                <i class="fas fa-check-circle text-xl hidden icon-active"></i>
                            </button>
                            <button class="def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between" data-level="2">
                                <div>
                                    <div class="font-bold text-sm">דור 2: יוריסטיקה</div>
                                    <div class="text-xs opacity-70">מזהה מוטציות (פולימורפי)</div>
                                </div>
                                <i class="fas fa-check-circle text-xl hidden icon-active"></i>
                            </button>
                            <button class="def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between" data-level="3">
                                <div>
                                    <div class="font-bold text-sm">דור 3: ניטור התנהגות</div>
                                    <div class="text-xs opacity-70">חוסם Zero-Days</div>
                                </div>
                                <i class="fas fa-check-circle text-xl hidden icon-active"></i>
                            </button>
                            <button class="def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between" data-level="4">
                                <div>
                                    <div class="font-bold text-sm">דור 4: מעטפת רשת</div>
                                    <div class="text-xs opacity-70">חוסם תקשורת בוטנט (C&C)</div>
                                </div>
                                <i class="fas fa-check-circle text-xl hidden icon-active"></i>
                            </button>
                        </div>
                    </div>

                    <div class="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mt-auto">
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-slate-400 text-sm">נחסמו:</span>
                            <span id="def-stat-blocked" class="text-emerald-400 font-bold text-xl font-mono">0</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-slate-400 text-sm">חדרו למערכת:</span>
                            <span id="def-stat-breached" class="text-rose-500 font-bold text-xl font-mono">0</span>
                        </div>
                    </div>
                </div>

                <!-- Simulation Canvas -->
                <div class="lg:col-span-3 relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden" style="aspect-ratio: 16/9;">
                    <canvas id="def-canvas" class="w-full h-full block"></canvas>
                    
                    <!-- Overlay Legend -->
                    <div class="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-md border border-slate-700 p-3 rounded-xl pointer-events-none flex gap-4 text-xs">
                        <div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-rose-500 inline-block"></span> וירוס מוכר</div>
                        <div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-fuchsia-500 inline-block"></span> פולימורפי</div>
                        <div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Zero-Day</div>
                        <div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-purple-500 inline-block"></span> C&C (בוטנט)</div>
                    </div>
                </div>
            </div>
            
            <div id="def-explain-box" class="mt-6 bg-slate-800/50 border border-slate-700 rounded-xl p-5 text-sm text-slate-300 leading-relaxed transition-all">
                בחרו רמת הגנה כדי לראות את ההסבר.
            </div>
        </div>
    `;

    const canvas = document.getElementById("def-canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    
    const uiBlocked = document.getElementById("def-stat-blocked");
    const uiBreached = document.getElementById("def-stat-breached");
    const btnPlay = document.getElementById("def-btn-play");
    const levelBtns = document.querySelectorAll(".def-level-btn");
    const explainBox = document.getElementById("def-explain-box");

    const explanations = {
        1: "<strong class='text-blue-400'>דור 1 (חתימות):</strong> המערכת מבצעת סריקה פשוטה בכניסה למחשב הקצה. היא מחפשת התאמה מדויקת למאגר החתימות שלה. וירוסים פולימורפיים (המשנים את קודם) או חדשים לגמרי (Zero-Day) יצליחו לחמוק פנימה בקלות.",
        2: "<strong class='text-indigo-400'>דור 2 (יוריסטיקה וגיבוב):</strong> המערכת מנתחת את האיומים בצורה חכמה יותר. היא מזהה מבנים חשודים ובודקת את שלמות הקבצים, ולכן מצליחה לעצור נוזקות פולימורפיות שניסו להסוות את עצמן. איומי Zero-Day התנהגותיים עדיין מצליחים לעבור.",
        3: "<strong class='text-purple-400'>דור 3 (מלכודות פעילות):</strong> שכבת הגנה עמוקה בתוך המחשב. המערכת מנטרת בזמן אמת את <strong>התנהגות</strong> התוכנות. אם תוכנה מנסה לבצע פעולה זדונית (כמו מחיקת קבצי מערכת) – היא נחסמת מיד, גם אם מעולם לא נראתה קודם לכן (Zero-Day).",
        4: "<strong class='text-emerald-400'>דור 4 (הגנה היקפית מקיפה - EDR + Perimeter):</strong> ארכיטקטורה מודרנית ושלמה. בנוסף לכל ההגנות בתחנת הקצה, ישנה חומת אש חכמה במעטפת הרשת (Perimeter). חומה זו מזהה וחוסמת תעבורה נכנסת ויוצאת של בוטנטים המנסים לתקשר עם שרתי השליטה והבקרה (C&C) שלהם."
    };

    // --- Initialization ---
    function init() {
        resizeCanvas();
        setDefenseLevel(1);
        
        btnPlay.addEventListener("click", () => {
            if (canvas.width === 0) {
                resizeCanvas();
                draw();
            }
            
            STATE.isRunning = !STATE.isRunning;
            if (STATE.isRunning) {
                btnPlay.innerHTML = '<i class="fas fa-pause"></i> השהה סימולציה';
                btnPlay.classList.replace('bg-emerald-600', 'bg-orange-500');
                btnPlay.classList.replace('hover:bg-emerald-500', 'hover:bg-orange-400');
                lastTick = performance.now();
                if (!animationId) loop(lastTick);
            } else {
                btnPlay.innerHTML = '<i class="fas fa-play"></i> המשך מתקפה';
                btnPlay.classList.replace('bg-orange-500', 'bg-emerald-600');
                btnPlay.classList.replace('hover:bg-orange-400', 'hover:bg-emerald-500');
            }
        });

        levelBtns.forEach(btn => {
            btn.addEventListener("click", (e) => {
                const level = parseInt(e.currentTarget.getAttribute("data-level"));
                setDefenseLevel(level);
            });
        });

        window.addEventListener("resize", resizeCanvas);
        
        // Draw initial state
        draw();
    }

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        
        // Logical resolution
        CONFIG.w = 1000;
        CONFIG.h = 562.5; // 16:9
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(canvas.width / CONFIG.w, canvas.height / CONFIG.h);
        
        // Update logical coords
        CONFIG.lanCenter = { x: 800, y: CONFIG.h/2 };
        CONFIG.perimeterX = 550;
    }

    function setDefenseLevel(level) {
        STATE.defenseLevel = level;
        
        levelBtns.forEach(btn => {
            const btnLevel = parseInt(btn.getAttribute("data-level"));
            const icon = btn.querySelector('.icon-active');
            
            if (btnLevel === level) {
                btn.className = "def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between border-emerald-500 bg-emerald-900/30 text-emerald-400";
                icon.classList.remove('hidden');
            } else {
                btn.className = "def-level-btn w-full text-right px-4 py-3 rounded-lg border-2 transition-all flex items-center justify-between border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700";
                icon.classList.add('hidden');
            }
        });
        
        explainBox.innerHTML = explanations[level];
    }

    // --- Logic ---
    function spawnThreat() {
        // Pick a random threat type
        const type = THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)];
        
        STATE.threats.push({
            x: CONFIG.spawnX,
            y: CONFIG.h/2 + (Math.random() - 0.5) * 300,
            targetX: CONFIG.lanCenter.x + (Math.random() - 0.5) * (CONFIG.lanRadius),
            targetY: CONFIG.lanCenter.y + (Math.random() - 0.5) * (CONFIG.lanRadius),
            type: type,
            status: 'incoming', // incoming, intercepted, breached
            radius: 8,
            id: Math.random().toString(36).substr(2, 9)
        });
    }

    function update(dt) {
        STATE.time += dt;
        
        // Spawn
        if (STATE.time > STATE.lastSpawn) {
            spawnThreat();
            STATE.lastSpawn = STATE.time + CONFIG.spawnIntervalMin + Math.random() * (CONFIG.spawnIntervalMax - CONFIG.spawnIntervalMin);
        }

        // Move threats
        for (let i = STATE.threats.length - 1; i >= 0; i--) {
            const t = STATE.threats[i];
            
            if (t.status === 'intercepted') {
                t.radius -= dt * 0.05;
                if (t.radius <= 0) STATE.threats.splice(i, 1);
                continue;
            }

            // Move towards target
            const dx = t.targetX - t.x;
            const dy = t.targetY - t.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < t.type.speed) {
                // Reached target
                if (t.status !== 'breached') {
                    t.status = 'breached';
                    STATE.stats.breached++;
                    uiBreached.innerText = STATE.stats.breached;
                    createExplosion(t.x, t.y, '#ef4444');
                }
                STATE.threats.splice(i, 1);
                continue;
            }

            const vx = (dx / dist) * t.type.speed;
            const vy = (dy / dist) * t.type.speed;
            
            const prevX = t.x;
            t.x += vx;
            t.y += vy;

            // --- Collision & Defense Logic ---
            
            // 1. Perimeter Defense (Level 4)
            if (prevX <= CONFIG.perimeterX && t.x > CONFIG.perimeterX) {
                if (STATE.defenseLevel >= 4 && t.type.isNetworkCoordinated) {
                    intercept(t, "Perimeter Firewall (Layer 4)");
                    continue;
                }
            }

            // 2. Endpoint Perimeter (Entering LAN area)
            const distToCenter = Math.sqrt(Math.pow(t.x - CONFIG.lanCenter.x, 2) + Math.pow(t.y - CONFIG.lanCenter.y, 2));
            const prevDistToCenter = Math.sqrt(Math.pow(prevX - CONFIG.lanCenter.x, 2) + Math.pow(t.y - CONFIG.lanCenter.y, 2));
            
            if (prevDistToCenter > CONFIG.lanRadius + 20 && distToCenter <= CONFIG.lanRadius + 20) {
                // Threat has reached the endpoint scanner
                let blocked = false;
                
                // Gen 1: Signatures
                if (STATE.defenseLevel >= 1 && !t.type.canEvadeSignatures) blocked = true;
                
                // Gen 2: Heuristics
                if (STATE.defenseLevel >= 2 && !t.type.canEvadeHeuristics) blocked = true;
                
                if (blocked) {
                    intercept(t, "Endpoint Scanner");
                    continue;
                }
            }

            // 3. Inner System Behavior (Level 3 - Activity Traps)
            // Happens right before hitting the core
            if (distToCenter <= 30 && prevDistToCenter > 30) {
                if (STATE.defenseLevel >= 3 && !t.type.isNetworkCoordinated) {
                    // Level 3 stops Zero-Days that evaded static scanning
                    intercept(t, "Activity Monitor (Gen 3)");
                    continue;
                }
            }
        }

        // Update particles
        for (let i = STATE.particles.length - 1; i >= 0; i--) {
            const p = STATE.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= dt * 0.05;
            if (p.life <= 0) STATE.particles.splice(i, 1);
        }
    }

    function intercept(threat, mechanism) {
        threat.status = 'intercepted';
        STATE.stats.blocked++;
        uiBlocked.innerText = STATE.stats.blocked;
        createExplosion(threat.x, threat.y, '#10b981'); // emerald
        
        // Spawn text particle
        STATE.particles.push({
            text: `נחסם!`,
            x: threat.x,
            y: threat.y - 15,
            vx: 0,
            vy: -0.5,
            life: 60,
            color: '#10b981',
            isText: true
        });
    }

    function createExplosion(x, y, color) {
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            STATE.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Math.random() * 20 + 20,
                color: color,
                isText: false
            });
        }
    }

    // --- Rendering ---
    function draw() {
        // Background
        ctx.fillStyle = "#020617"; // slate-950
        ctx.fillRect(0, 0, CONFIG.w, CONFIG.h);

        // Draw Internet (Left)
        ctx.fillStyle = "#0f172a"; // slate-900
        ctx.fillRect(0, 0, 200, CONFIG.h);
        ctx.font = "bold 24px system-ui";
        ctx.fillStyle = "#334155";
        ctx.textAlign = "center";
        ctx.fillText("האינטרנט", 100, 40);

        // Draw Perimeter Line
        ctx.beginPath();
        ctx.moveTo(CONFIG.perimeterX, 0);
        ctx.lineTo(CONFIG.perimeterX, CONFIG.h);
        
        if (STATE.defenseLevel >= 4) {
            // Active Firewall
            ctx.strokeStyle = "#10b981"; // emerald
            ctx.lineWidth = 4;
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#10b981";
            ctx.stroke();
            
            // Grid pattern on firewall
            ctx.beginPath();
            for (let y = 0; y < CONFIG.h; y+= 20) {
                ctx.moveTo(CONFIG.perimeterX - 5, y);
                ctx.lineTo(CONFIG.perimeterX + 5, y + 10);
            }
            ctx.strokeStyle = "rgba(16, 185, 129, 0.5)";
            ctx.lineWidth = 2;
            ctx.stroke();
        } else {
            // Disabled Firewall
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);
            ctx.shadowBlur = 0;
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = STATE.defenseLevel >= 4 ? "#10b981" : "#475569";
        ctx.font = "14px system-ui";
        ctx.fillText("מעטפת הרשת (Perimeter)", CONFIG.perimeterX, 30);

        // Draw Endpoint (LAN)
        ctx.beginPath();
        ctx.arc(CONFIG.lanCenter.x, CONFIG.lanCenter.y, CONFIG.lanRadius + 30, 0, Math.PI*2);
        
        if (STATE.defenseLevel >= 1) {
            // Endpoint Scanner active
            ctx.strokeStyle = "#3b82f6"; // blue
            ctx.lineWidth = STATE.defenseLevel >= 2 ? 4 : 2; // Thicker for Gen 2
            if (STATE.defenseLevel >= 2) {
                ctx.setLineDash([15, 5]); // Dashed pattern for Heuristics
            }
            ctx.stroke();
            ctx.setLineDash([]);
        } else {
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // Inner Core (Gen 3)
        ctx.beginPath();
        ctx.arc(CONFIG.lanCenter.x, CONFIG.lanCenter.y, 40, 0, Math.PI*2);
        if (STATE.defenseLevel >= 3) {
            ctx.fillStyle = "rgba(168, 85, 247, 0.1)"; // purple
            ctx.fill();
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        // Server Icon at center
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(CONFIG.lanCenter.x - 20, CONFIG.lanCenter.y - 30, 40, 60);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(CONFIG.lanCenter.x - 15, CONFIG.lanCenter.y - 20, 30, 5);
        ctx.fillRect(CONFIG.lanCenter.x - 15, CONFIG.lanCenter.y - 5, 30, 5);
        ctx.fillRect(CONFIG.lanCenter.x - 15, CONFIG.lanCenter.y + 10, 30, 5);
        
        ctx.fillStyle = "#94a3b8";
        ctx.font = "16px system-ui";
        ctx.fillText("תחנת הקצה (Endpoint)", CONFIG.lanCenter.x, CONFIG.lanCenter.y + 70);

        // Draw Threats
        for (const t of STATE.threats) {
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.radius, 0, Math.PI*2);
            ctx.fillStyle = t.type.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = t.type.color;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // Trail
            if (t.status !== 'intercepted') {
                ctx.beginPath();
                ctx.moveTo(t.x, t.y);
                ctx.lineTo(t.x - 20, t.y);
                const grad = ctx.createLinearGradient(t.x, t.y, t.x-20, t.y);
                grad.addColorStop(0, t.type.color);
                grad.addColorStop(1, "transparent");
                ctx.strokeStyle = grad;
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        }

        // Draw Particles
        for (const p of STATE.particles) {
            ctx.globalAlpha = Math.max(0, p.life / 60);
            if (p.isText) {
                ctx.fillStyle = p.color;
                ctx.font = "bold 14px system-ui";
                ctx.fillText(p.text, p.x, p.y);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
                ctx.fillStyle = p.color;
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1.0;
    }

    // --- Main Loop ---
    function loop(timestamp) {
        if (!STATE.isRunning && STATE.threats.length === 0 && STATE.particles.length === 0) {
            animationId = null;
            return;
        }
        
        const dt = Math.min(timestamp - lastTick, 50); // Cap dt
        lastTick = timestamp;

        if (STATE.isRunning) {
            update(dt);
        } else {
            // Keep fading particles
            update(0);
        }
        
        draw();
        
        animationId = requestAnimationFrame(loop);
    }

    // Delay init slightly to ensure fonts/layout ready
    setTimeout(init, 100);
});




// === From sim_tab2_viruses.js ===
/**
 * Advanced Interactive Virus Lifecycle & Metamorphic Concealment Simulator (Tab 2)
 * Demonstrates the 4 Lifecycle phases (Dormant, Propagation, Triggering, Execution)
 * and Concealment Methods (Encrypted, Polymorphic, Metamorphic Code Mutations).
 */
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("sim-container-tab-viruses");
    if (!container) return;

    // --- State & Config ---
    const STATE = {
        phase: 0, // 0: Dormant, 1: Propagation, 2: Triggering, 3: Execution
        concealmentMode: 'encrypted', // 'encrypted', 'polymorphic', 'metamorphic'
        key: 0xA5,
        files: [
            { name: 'app.exe', infected: false, size: '2.4 MB' },
            { name: 'calc.exe', infected: false, size: '850 KB' },
            { name: 'document.docm', infected: false, size: '1.2 MB' },
            { name: 'system32.dll', infected: false, size: '4.1 MB' }
        ],
        logs: []
    };

    const PHASES = [
        { name: '1. השלב הרדום (Dormant)', desc: 'הוירוס שוכב בשקט בזיכרון, אינו מבצע שום משימה וממתין לטריגר.', color: 'text-slate-400', icon: 'fa-bed' },
        { name: '2. שלב ההפצה (Propagation)', desc: 'הוירוס מזריק את הקוד שלו לתוך קבצי הרצה לגיטימיים במערכת.', color: 'text-indigo-400', icon: 'fa-project-diagram' },
        { name: '3. שלב ההדק (Triggering)', desc: 'תאריך היעד הגיע או שהמשתמש לחץ על הקובץ. השעון המעורר צלצל!', color: 'text-amber-400', icon: 'fa-bomb' },
        { name: '4. שלב הביצוע (Execution)', desc: 'הוירוס מפעיל את מטען הייעוד (Payload) ומשחית/מצפין קבצים.', color: 'text-rose-400', icon: 'fa-skull' }
    ];

    const MUTATIONS = {
        encrypted: {
            title: 'וירוס מוצפן (Encrypted Virus)',
            desc: 'גוף הקוד מוצפן במפתח משתנה, אך פונקציית הפענחן (Decryptor) בראש הקובץ נשארת קבועה. האנטי-וירוס תופס אותה לפי חתימת הפענחן!',
            codeSnippet: (key) => `
<span class="text-amber-400">// Decryptor Header (FIXED SIGNATURE)</span>
MOV ESI, OFFSET Payload
MOV ECX, PayloadLen
XOR BYTE PTR [ESI], 0x${key.toString(16).toUpperCase()}

<span class="text-slate-500">// Encrypted Payload Body (GIBBERISH)</span>
0x8F 0xA2 0x4B 0x99 0x1C 0xEE...
            `
        },
        polymorphic: {
            title: 'וירוס פולימורפי (Polymorphic Virus)',
            desc: 'מנוע המוטציות משנה גם את מפתח ההצפנה וגם את קוד הפענחן עצמו בכל העתקה. האנטי-וירוס חייב להריץ את הקובץ ב-Sandbox כדי לפענח אותו!',
            codeSnippet: (key) => `
<span class="text-purple-400">// Mutation Decryptor (DYNAMIC INSTRUCTIONS)</span>
${key % 2 === 0 ? 'LEA ESI, [EBX + 0x10]' : 'MOV ESI, EDI'}
${key % 3 === 0 ? 'SUB ECX, -100' : 'MOV ECX, 0x64'}
${key % 2 === 0 ? `XOR BYTE PTR [ESI], 0x${key.toString(16).toUpperCase()}` : `ADD BYTE PTR [ESI], 0x${(key+5).toString(16).toUpperCase()}`}

<span class="text-slate-500">// Encrypted Body</span>
0x3D 0x90 0xFA 0x11 0xBC 0x77...
            `
        },
        metamorphic: {
            title: 'וירוס מטמורפי (Metamorphic Virus)',
            desc: 'הפסגה של הסוואת נוזקות: הקוד אינו מוצפן כלל! הוירוס משכתב את כל המבנה הלוגי של עצמו באמצעות פקודות נרדפות והחדרת קוד זבל (Junk Code).',
            codeSnippet: (key) => `
<span class="text-rose-400">// Completely Rewritten Logic (NO ENCRYPTION)</span>
${key % 2 === 0 ? 'SUB EAX, EAX   // Zero out EAX' : 'MOV EAX, 0      // Zero out EAX'}
NOP             // Junk Code Insertion
${key % 2 === 0 ? 'ADD EBX, ECX' : 'SUB EBX, -ECX   // Equivalent Math'}
CALL StealthHook
            `
        }
    };

    // --- DOM Injection ---
    container.innerHTML = `
        <div class="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 text-slate-200 font-sans mt-8">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-slate-800 pb-4">
                <div>
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-virus-slash text-rose-500"></i>
                        סימולטור מחזור חיים ומנוע מוטציות של וירוסים
                    </h3>
                    <p class="text-slate-400 text-sm mt-1">עקבו אחר 4 שלבי הוירוס ובחנו כיצד טכנולוגיות הסוואה (פולימורפיזם/מטמורפיזם) חומקות מסורקי אנטי-וירוס.</p>
                </div>

                <div class="flex items-center gap-3 mt-4 md:mt-0 bg-slate-800 p-2 rounded-xl">
                    <button id="v-btn-reset" class="bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-2 text-sm transition">
                        <i class="fas fa-redo"></i> איפוס
                    </button>
                    <button id="v-btn-next" class="bg-rose-600 hover:bg-rose-500 text-white rounded-lg px-6 py-2 font-bold shadow-lg shadow-rose-900/50 transition flex items-center gap-2">
                        <span id="v-next-text">עבור לשלב הבא</span> <i class="fas fa-arrow-left"></i>
                    </button>
                </div>
            </div>

            <!-- Top Grid: Lifecycle & Concealment Engine -->
            <div class="grid lg:grid-cols-2 gap-6">
                <!-- Lifecycle Phase Control -->
                <div class="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <h4 class="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <i class="fas fa-spinner text-rose-400"></i> מחזור החיים (4 Phases)
                    </h4>

                    <div class="grid grid-cols-2 gap-3">
                        ${PHASES.map((p, idx) => `
                            <div id="v-phase-card-${idx}" class="p-4 rounded-xl border transition-all ${idx === 0 ? 'bg-rose-500/10 border-rose-500 text-white' : 'bg-slate-900/40 border-slate-800 text-slate-500'}">
                                <div class="flex items-center gap-2 font-bold text-sm mb-1">
                                    <i class="fas ${p.icon} ${p.color}"></i>
                                    <span>${p.name}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div id="v-phase-desc-box" class="bg-slate-900 p-4 rounded-xl border border-slate-800 text-sm text-slate-300 min-h-[70px]">
                        ${PHASES[0].desc}
                    </div>

                    <!-- Target Files Status -->
                    <div class="mt-4">
                        <div class="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">קבצי מערכת יעד להדבקה</div>
                        <div class="grid grid-cols-2 gap-2">
                            ${STATE.files.map((f, idx) => `
                                <div id="v-file-${idx}" class="p-2.5 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                                    <span class="font-mono text-slate-300"><i class="fas fa-file-code text-slate-500 ml-1"></i> ${f.name}</span>
                                    <span id="v-file-status-${idx}" class="px-2 py-0.5 rounded font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">נקי</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Concealment Engine Inspector -->
                <div class="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                    <div>
                        <div class="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                            <h4 class="text-base font-bold text-white flex items-center gap-2">
                                <i class="fas fa-code text-purple-400"></i> מנוע מוטציות והסוואה
                            </h4>

                            <!-- Mode Selector -->
                            <select id="v-concealment-select" class="bg-slate-800 border border-slate-700 text-white text-xs rounded-lg py-1.5 px-3 focus:ring-2 focus:ring-purple-500 cursor-pointer font-bold">
                                <option value="encrypted">מוצפן (Encrypted)</option>
                                <option value="polymorphic">פולימורפי (Polymorphic)</option>
                                <option value="metamorphic">מטמורפי (Metamorphic)</option>
                            </select>
                        </div>

                        <div class="text-sm font-bold text-purple-300 mb-1" id="v-mutation-title">
                            ${MUTATIONS.encrypted.title}
                        </div>
                        <p class="text-xs text-slate-400 mb-4 leading-relaxed" id="v-mutation-desc">
                            ${MUTATIONS.encrypted.desc}
                        </p>

                        <!-- Code Viewer Window -->
                        <div class="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto h-[140px] leading-relaxed" id="v-code-viewer">
                            ${MUTATIONS.encrypted.codeSnippet(STATE.key)}
                        </div>
                    </div>

                    <button id="v-btn-mutate" class="w-full bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-700/50 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2">
                        <i class="fas fa-random"></i> מחזור מוטציה חדש (Mutate Bytecode)
                    </button>
                </div>
            </div>
        </div>
    `;

    // --- Logic ---
    function updateUI() {
        const p = PHASES[STATE.phase];
        document.getElementById("v-phase-desc-box").innerText = p.desc;
        document.getElementById("v-next-text").innerText = STATE.phase === 3 ? "איפוס סימולציה" : "עבור לשלב הבא";

        for (let i = 0; i < 4; i++) {
            const card = document.getElementById(`v-phase-card-${i}`);
            if (i === STATE.phase) {
                card.className = "p-4 rounded-xl border transition-all bg-rose-500/10 border-rose-500 text-white shadow-lg shadow-rose-950/40";
            } else {
                card.className = "p-4 rounded-xl border transition-all bg-slate-900/40 border-slate-800 text-slate-500";
            }
        }

        // Infection files
        STATE.files.forEach((f, idx) => {
            const badge = document.getElementById(`v-file-status-${idx}`);
            if (f.infected) {
                badge.className = "px-2 py-0.5 rounded font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse";
                badge.innerText = "נגוע!";
            } else {
                badge.className = "px-2 py-0.5 rounded font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                badge.innerText = "נקי";
            }
        });
    }

    function advancePhase() {
        if (STATE.phase === 0) {
            STATE.phase = 1;
            STATE.files[0].infected = true;
            STATE.files[1].infected = true;
        } else if (STATE.phase === 1) {
            STATE.phase = 2;
        } else if (STATE.phase === 2) {
            STATE.phase = 3;
            STATE.files.forEach(f => f.infected = true);
        } else {
            resetSim();
            return;
        }
        updateUI();
    }

    function resetSim() {
        STATE.phase = 0;
        STATE.files.forEach(f => f.infected = false);
        updateUI();
    }

    function updateMutationView() {
        const mode = STATE.concealmentMode;
        const mut = MUTATIONS[mode];
        document.getElementById("v-mutation-title").innerText = mut.title;
        document.getElementById("v-mutation-desc").innerText = mut.desc;
        document.getElementById("v-code-viewer").innerHTML = mut.codeSnippet(STATE.key);
    }

    // Handlers
    document.getElementById("v-btn-next").addEventListener("click", advancePhase);
    document.getElementById("v-btn-reset").addEventListener("click", resetSim);

    document.getElementById("v-concealment-select").addEventListener("change", (e) => {
        STATE.concealmentMode = e.target.value;
        updateMutationView();
    });

    document.getElementById("v-btn-mutate").addEventListener("click", () => {
        STATE.key = (STATE.key + 0x13) % 0xFF;
        updateMutationView();
    });

    // Start
    updateUI();
    updateMutationView();
});

