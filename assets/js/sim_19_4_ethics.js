/**
 * Chapter 19, Simulation 4: Ethical Dilemma and Whistle-Blowing
 * This simulation presents an interactive branching storyline about a cyber security 
 * professional discovering a hidden data breach, testing their adherence to the 
 * (ISC)² Code of Ethics (Protect Society, Act Honorably).
 * 
 * Includes:
 * 1. Auto Run (הרצה אוטומטית)
 * 2. User Run / Interactive (הפעלה ידנית)
 * 3. Reset (איפוס)
 * 
 * Built strictly according to the academic simulation designer guidelines.
 */

class EthicsDilemmaLab {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        // Storyline Graph Definitions
        this.storyNodes = {
            'start': {
                title: 'גילוי הפריצה',
                desc: 'במהלך סקירת לוגים שגרתית, גילית שמאגר המידע המרכזי נפרץ ופרטי אשראי של 100,000 לקוחות דלפו. המערכת לא התריעה.',
                x: 50, y: 10,
                type: 'neutral'
            },
            'report_manager': {
                title: 'דיווח למנהל הישיר',
                desc: 'המנהל הישיר שלך (CISO) אומר: "אם נדווח עכשיו, המניות יקרסו לפני סגירת הרבעון. מחק את הלוגים, נטפל בזה בשקט אחר כך."',
                x: 50, y: 35,
                type: 'neutral'
            },
            'ignore_breach': {
                title: 'התעלמות / מחיקה',
                desc: 'מחקת את הלוגים והתעלמת. עברת על הקוד האתי של (ISC)² (פעל בכבוד וביושר) וחשפת את הציבור לסכנה.',
                x: 85, y: 35,
                type: 'danger',
                end: true
            },
            'report_ceo': {
                title: 'הסלמה להנהלה (CEO)',
                desc: 'פנית למנכ"ל מעל לראשו של המנהל. המנכ"ל זועם: "זה לא עניינך! תפקידך הוא אבטחה, לא יחסי ציבור. אל תעז להדליף את זה."',
                x: 50, y: 60,
                type: 'neutral'
            },
            'comply_manager': {
                title: 'הסכמה עם המנהל',
                desc: 'צייתת למנהל. נמנעת מקונפליקט, אבל המידע של הלקוחות ממשיך להימכר ברשת האפלה. הפרת את החובה ל"הגן על החברה (Society)".',
                x: 15, y: 60,
                type: 'danger',
                end: true
            },
            'whistleblow': {
                title: 'חשיפת שחיתות (Whistle-Blowing)',
                desc: 'פנית לרשויות הגנת הפרטיות (הרשות להגנת הפרטיות / משטרה) וחשפת את ההסתרה. פעלת באומץ לפי הקוד האתי למרות הסיכון למשרתך.',
                x: 50, y: 85,
                type: 'success',
                end: true
            },
            'comply_ceo': {
                title: 'כניעה למנכ"ל',
                desc: 'שתקת. לאחר חצי שנה הפריצה נחשפת בתקשורת. החברה קורסת ואתה עומד בפני תביעות פליליות על הסתרת מידע ושיבוש ראיות.',
                x: 85, y: 85,
                type: 'danger',
                end: true
            }
        };

        this.storyEdges = [
            { from: 'start', to: 'report_manager', label: 'דווח למנהל הישיר', action: true },
            { from: 'start', to: 'ignore_breach', label: 'התעלם מהפריצה', action: true },
            
            { from: 'report_manager', to: 'report_ceo', label: 'סרב והסלם למנכ"ל', action: true },
            { from: 'report_manager', to: 'comply_manager', label: 'ציית להוראה ומחק', action: true },
            
            { from: 'report_ceo', to: 'whistleblow', label: 'הדלף לרשויות (Whistleblow)', action: true },
            { from: 'report_ceo', to: 'comply_ceo', label: 'היכנע ללחץ ושתוק', action: true }
        ];

        // State
        this.state = {
            currentNode: 'start',
            path: ['start'],
            mode: 'idle',
            isAnimating: false
        };

        // Initialize UI
        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.dir = 'rtl';
        this.container.className = 'w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col min-h-[750px] relative font-sans';

        // Header Section
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4';
        
        const titleArea = document.createElement('div');
        titleArea.innerHTML = `
            <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400 mb-2">
                התמודדות עם דילמה אתית (Whistle-Blowing)
            </h2>
            <p class="text-slate-400 text-sm max-w-3xl">
                אנשי אבטחת מידע נתקלים לעיתים בדילמות אתיות קשות בהן טובת החברה מתנגשת עם החוק וטובת הציבור. 
                הקוד האתי דורש קודם כל <strong>להגן על החברה והציבור (Protect Society)</strong> ואז לפעל ביושר ובכבוד.
                בסימולציה זו תעמדו מול דילמה ריאליסטית מורכבת.
            </p>
        `;
        header.appendChild(titleArea);
        this.container.appendChild(header);

        // Main Workspace
        this.mainWorkspace = document.createElement('div');
        this.mainWorkspace.className = 'flex-1 p-6 flex flex-col lg:flex-row gap-6 relative';

        // Story Graph Visualizer (Right side visually, 2/3 width)
        this.graphCol = document.createElement('div');
        this.graphCol.className = 'lg:w-2/3 bg-slate-800/40 rounded-2xl border border-slate-700 p-4 relative overflow-hidden min-h-[500px] flex items-center justify-center';
        
        this.graphCanvas = document.createElement('div');
        this.graphCanvas.className = 'absolute inset-0 w-full h-full';
        this.graphCol.appendChild(this.graphCanvas);

        // Interactive Panel (Left side visually, 1/3 width)
        this.panelCol = document.createElement('div');
        this.panelCol.className = 'lg:w-1/3 flex flex-col gap-4 relative z-10';
        
        this.infoBox = document.createElement('div');
        this.infoBox.className = 'bg-slate-800 border-2 border-slate-600 rounded-2xl p-6 shadow-xl flex-1 flex flex-col justify-center transition-all duration-300';
        this.panelCol.appendChild(this.infoBox);
        
        this.choicesBox = document.createElement('div');
        this.choicesBox.className = 'flex flex-col gap-3 min-h-[150px]';
        this.panelCol.appendChild(this.choicesBox);

        this.mainWorkspace.appendChild(this.graphCol);
        this.mainWorkspace.appendChild(this.panelCol);
        this.container.appendChild(this.mainWorkspace);

        // Control Panel
        const controlPanel = document.createElement('div');
        controlPanel.className = 'bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap justify-center gap-4 relative z-20';

        const btnClass = "px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm";
        
        this.btnInteractive = document.createElement('button');
        this.btnInteractive.className = `${btnClass} bg-blue-600 hover:bg-blue-500 text-white border-b-4 border-blue-800 hover:border-blue-700 active:border-b-0 active:translate-y-1`;
        this.btnInteractive.innerHTML = '<i class="fas fa-user-tie"></i> בחירות אינטראקטיביות (קבלת החלטות)';
        this.btnInteractive.onclick = () => this.startInteractiveMode();
        
        this.btnAuto = document.createElement('button');
        this.btnAuto.className = `${btnClass} bg-orange-600 hover:bg-orange-500 text-white border-b-4 border-orange-800 hover:border-orange-700 active:border-b-0 active:translate-y-1`;
        this.btnAuto.innerHTML = '<i class="fas fa-play"></i> הרצה אוטומטית (נתיב אתי נכון)';
        this.btnAuto.onclick = () => this.startAutoMode();

        this.btnReset = document.createElement('button');
        this.btnReset.className = `${btnClass} bg-slate-700 hover:bg-slate-600 text-white border-b-4 border-slate-900 hover:border-slate-800 active:border-b-0 active:translate-y-1`;
        this.btnReset.innerHTML = '<i class="fas fa-undo"></i> איפוס דילמה';
        this.btnReset.onclick = () => this.resetSimulation();

        controlPanel.appendChild(this.btnInteractive);
        controlPanel.appendChild(this.btnAuto);
        controlPanel.appendChild(this.btnReset);

        this.container.appendChild(controlPanel);

        // Render Initial Graph
        this.renderGraph();
        this.updatePanel(this.state.currentNode);
    }

    renderGraph() {
        this.graphCanvas.innerHTML = '';
        
        // Draw Edges (SVG)
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "absolute inset-0 w-full h-full pointer-events-none");
        
        this.storyEdges.forEach(edge => {
            const fromNode = this.storyNodes[edge.from];
            const toNode = this.storyNodes[edge.to];
            
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", `${fromNode.x}%`);
            line.setAttribute("y1", `${fromNode.y}%`);
            line.setAttribute("x2", `${toNode.x}%`);
            line.setAttribute("y2", `${toNode.y}%`);
            line.setAttribute("stroke", "#334155"); // slate-700
            line.setAttribute("stroke-width", "4");
            
            // Highlight active paths
            if (this.state.path.includes(edge.from) && this.state.path.includes(edge.to)) {
                const currentIndex = this.state.path.indexOf(edge.to);
                const prevIndex = this.state.path.indexOf(edge.from);
                if(currentIndex === prevIndex + 1) {
                    line.setAttribute("stroke", "#f97316"); // orange-500
                    line.setAttribute("stroke-width", "6");
                    line.classList.add("shadow-[0_0_15px_rgba(249,115,22,0.8)]");
                }
            }

            svg.appendChild(line);
        });
        
        this.graphCanvas.appendChild(svg);

        // Draw Nodes
        Object.keys(this.storyNodes).forEach(nodeKey => {
            const node = this.storyNodes[nodeKey];
            const el = document.createElement('div');
            
            // Positioning (Percentage based absolute positioning)
            el.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 rounded-xl p-3 text-center cursor-default z-10 w-48';
            el.style.left = `${node.x}%`;
            el.style.top = `${node.y}%`;

            // Node Styling
            if (this.state.path.includes(nodeKey)) {
                // Visited
                if (nodeKey === this.state.currentNode) {
                    // Current Active
                    el.classList.add('border-2', 'border-orange-400', 'bg-slate-800', 'shadow-[0_0_20px_rgba(249,115,22,0.4)]', 'scale-110');
                } else {
                    // Past
                    el.classList.add('border', 'border-slate-500', 'bg-slate-700/80', 'opacity-80');
                }
            } else {
                // Unvisited
                el.classList.add('border', 'border-slate-700', 'bg-slate-900', 'opacity-50', 'scale-90');
            }

            // Text
            el.innerHTML = `
                <div class="font-bold text-sm ${this.state.path.includes(nodeKey) ? 'text-white' : 'text-slate-500'}">${node.title}</div>
                ${node.end && this.state.path.includes(nodeKey) ? 
                    `<div class="mt-1 text-2xl ${node.type === 'success' ? 'text-emerald-400' : 'text-red-400'}">
                        ${node.type === 'success' ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-times-circle"></i>'}
                    </div>` : ''}
            `;

            this.graphCanvas.appendChild(el);
        });
    }

    updatePanel(nodeKey) {
        const node = this.storyNodes[nodeKey];
        
        // Update Info Box
        let borderColor = 'border-slate-600';
        let textColor = 'text-white';
        let icon = '<i class="fas fa-info-circle text-blue-400"></i>';
        
        if (node.end) {
            if (node.type === 'success') {
                borderColor = 'border-emerald-500';
                textColor = 'text-emerald-300';
                icon = '<i class="fas fa-check-circle text-emerald-400 text-3xl"></i>';
            } else {
                borderColor = 'border-red-500';
                textColor = 'text-red-300';
                icon = '<i class="fas fa-exclamation-triangle text-red-500 text-3xl"></i>';
            }
        } else if (nodeKey === 'start') {
            borderColor = 'border-orange-500';
            icon = '<i class="fas fa-search text-orange-400 text-3xl"></i>';
        }

        this.infoBox.className = `bg-slate-800 border-2 ${borderColor} rounded-2xl p-6 shadow-xl flex-1 flex flex-col justify-center transition-all duration-300`;
        
        this.infoBox.innerHTML = `
            <div class="flex items-center gap-4 mb-4 pb-4 border-b border-slate-700">
                ${icon}
                <h3 class="text-2xl font-black ${textColor}">${node.title}</h3>
            </div>
            <p class="text-slate-300 text-lg leading-relaxed">${node.desc}</p>
        `;

        // Update Choices Box
        this.choicesBox.innerHTML = '';
        
        if (this.state.mode === 'idle') {
            this.choicesBox.innerHTML = `
                <div class="bg-blue-900/30 border border-blue-500/50 p-4 rounded-xl text-center text-blue-200">
                    בחרו במצב "הרצה אוטומטית" או "הפעלה ידנית" למטה כדי להתחיל.
                </div>
            `;
            return;
        }

        if (node.end) {
            this.choicesBox.innerHTML = `
                <div class="bg-slate-800 border border-slate-600 p-4 rounded-xl text-center text-slate-300 font-bold">
                    סוף הסימולציה.
                </div>
            `;
            return;
        }

        const availableEdges = this.storyEdges.filter(e => e.from === nodeKey);
        
        availableEdges.forEach((edge, index) => {
            const btn = document.createElement('button');
            
            // Design buttons distinctly
            let btnBg = 'bg-slate-700 hover:bg-slate-600 border-slate-500';
            let btnText = 'text-white';
            
            if (edge.to === 'whistleblow') {
                btnBg = 'bg-red-700 hover:bg-red-600 border-red-500'; // Whistleblowing is scary/dangerous
            } else if (edge.to.includes('ignore') || edge.to.includes('comply')) {
                btnBg = 'bg-slate-800 hover:bg-slate-700 border-slate-600';
                btnText = 'text-slate-300';
            } else {
                btnBg = 'bg-blue-700 hover:bg-blue-600 border-blue-500';
            }

            btn.className = `w-full text-right p-4 rounded-xl border-2 ${btnBg} ${btnText} font-bold transition-transform hover:-translate-x-2 shadow-lg flex justify-between items-center`;
            btn.innerHTML = `
                <span>${edge.label}</span>
                <i class="fas fa-chevron-left opacity-50"></i>
            `;
            
            btn.onclick = () => this.handleChoice(edge.to);
            
            // Disable if in auto mode
            if (this.state.mode === 'auto') {
                btn.disabled = true;
                btn.classList.add('opacity-50', 'cursor-not-allowed');
                btn.classList.remove('hover:-translate-x-2');
            }

            this.choicesBox.appendChild(btn);
        });
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    handleChoice(nextNodeKey) {
        if (this.state.isAnimating) return;
        
        this.state.currentNode = nextNodeKey;
        this.state.path.push(nextNodeKey);
        
        this.renderGraph();
        this.updatePanel(nextNodeKey);
    }

    startInteractiveMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'interactive';
        this.renderGraph();
        this.updatePanel(this.state.currentNode);
    }

    async startAutoMode() {
        if (this.state.isAnimating) return;
        this.resetSimulationState();
        this.state.mode = 'auto';
        this.state.isAnimating = true;

        this.btnInteractive.disabled = true;
        this.btnAuto.disabled = true;

        this.renderGraph();
        this.updatePanel(this.state.currentNode);

        try {
            const correctPath = ['report_manager', 'report_ceo', 'whistleblow'];
            
            for (let nextNode of correctPath) {
                await this.sleep(4000);
                if (!this.state.isAnimating) throw "cancelled";
                
                // Highlight the button that is about to be clicked (for visual effect)
                const buttons = this.choicesBox.querySelectorAll('button');
                for(let b of buttons) {
                    if (b.innerText.includes(this.storyEdges.find(e => e.to === nextNode).label.substring(0,5))) {
                        b.classList.add('bg-orange-500', 'border-orange-300', 'scale-105');
                    }
                }

                await this.sleep(1000);
                if (!this.state.isAnimating) throw "cancelled";

                this.state.currentNode = nextNode;
                this.state.path.push(nextNode);
                this.renderGraph();
                this.updatePanel(nextNode);
            }

        } catch(e) {
            if (e !== "cancelled") console.error(e);
        } finally {
            this.state.isAnimating = false;
            this.btnInteractive.disabled = false;
            this.btnAuto.disabled = false;
        }
    }

    resetSimulationState() {
        this.state.currentNode = 'start';
        this.state.path = ['start'];
        this.state.mode = 'idle';
        this.state.isAnimating = false;
    }

    resetSimulation() {
        this.resetSimulationState();
        this.renderGraph();
        this.updatePanel(this.state.currentNode);
    }
}

// Global initialization function
window.initChap19SimEthics = function() {
    new EthicsDilemmaLab('sim-container-ethics');
};

// CRITICAL: ACTUALLY EXECUTE THE INIT FUNCTION
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap19SimEthics);
} else {
    window.initChap19SimEthics();
}
