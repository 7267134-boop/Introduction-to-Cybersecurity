/**
 * Simulation 15.3: IT Security Plan (Gantt Chart)
 * 
 * Demonstrates the process of building and executing an IT Security Plan
 * using an animated Gantt chart. Shows dependencies between tasks (Management -> Tech -> Ops).
 */

class SecurityPlanSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // State
        this.state = {
            isPlaying: false,
            currentWeek: 0,
            tasks: [
                { id: 't1', name: 'מיפוי וניתוח סיכונים', category: 'אסטרטגיה', owner: 'CISO', startWeek: 1, duration: 2, status: 'pending', dependencies: [] },
                { id: 't2', name: 'אישור הנהלה לתקציב', category: 'ניהולי', owner: 'הנהלה', startWeek: 3, duration: 1, status: 'pending', dependencies: ['t1'] },
                { id: 't3', name: 'כתיבת נהלים ומדיניות', category: 'ניהולי', owner: 'צוות GRC', startWeek: 4, duration: 2, status: 'pending', dependencies: ['t2'] },
                { id: 't4', name: 'רכש והתקנת חומת אש', category: 'טכני', owner: 'צוות רשתות', startWeek: 6, duration: 3, status: 'pending', dependencies: ['t2'] },
                { id: 't5', name: 'הגדרת רולים וסיסמאות', category: 'טכני', owner: 'מנהל סיסטם', startWeek: 6, duration: 2, status: 'pending', dependencies: ['t3'] }, // depends on policy
                { id: 't6', name: 'הדרכת עובדים (פישינג)', category: 'תפעולי', owner: 'משאבי אנוש', startWeek: 9, duration: 2, status: 'pending', dependencies: ['t3', 't4'] },
                { id: 't7', name: 'ביקורת ומבדק חדירה', category: 'הערכה', owner: 'צוות תקיפה (Red)', startWeek: 11, duration: 2, status: 'pending', dependencies: ['t4', 't5', 't6'] }
            ]
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full min-h-[500px] font-sans relative bg-slate-900 text-slate-200 border border-slate-700 rounded-2xl overflow-hidden flex flex-col';
        this.container.dir = 'rtl';

        // Header and Controls
        const header = document.createElement('div');
        header.className = 'p-5 bg-slate-950 border-b border-slate-800 flex justify-between items-center z-10 relative shadow-lg';
        header.innerHTML = `
            <div>
                <h3 class="text-xl font-bold text-white flex items-center">
                    <i class="fa-solid fa-timeline text-blue-500 mr-2 ml-2"></i>
                    תוכנית יישום אבטחה (Gantt)
                </h3>
                <p class="text-xs text-slate-400 mt-1">צפה בתלות שבין בקרות ניהוליות, טכניות ותפעוליות.</p>
            </div>
            <div class="flex gap-3">
                <button id="btn-build-${this.containerId}" class="bg-blue-600 hover:bg-blue-500 text-white py-2 px-6 rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/50 flex items-center gap-2">
                    <i class="fa-solid fa-play"></i> בנה תוכנית אבטחה
                </button>
                <button id="btn-reset-${this.containerId}" class="bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-xl font-bold text-sm transition-all hidden">
                    <i class="fa-solid fa-rotate-right"></i>
                </button>
            </div>
        `;

        // Gantt Chart Area
        this.ganttArea = document.createElement('div');
        this.ganttArea.className = 'flex-1 p-6 overflow-x-auto relative flex flex-col';
        
        // Time Axis
        const timeAxis = document.createElement('div');
        timeAxis.className = 'flex border-b border-slate-700 pb-2 mb-4 ml-4 sticky top-0 bg-slate-900 z-10 min-w-max';
        // 12 weeks
        let axisHtml = '<div class="w-48 shrink-0 font-bold text-slate-500 text-sm">משימה / אחראי</div>';
        for(let i=1; i<=12; i++) {
            axisHtml += `<div class="w-16 shrink-0 text-center text-xs font-bold text-slate-500 border-l border-slate-800">שבוע ${i}</div>`;
        }
        timeAxis.innerHTML = axisHtml;
        
        // Tasks Container
        this.tasksContainer = document.createElement('div');
        this.tasksContainer.className = 'flex flex-col gap-3 min-w-max relative';
        
        this.ganttArea.appendChild(timeAxis);
        this.ganttArea.appendChild(this.tasksContainer);

        // Status Footer
        this.statusFooter = document.createElement('div');
        this.statusFooter.className = 'bg-slate-950 border-t border-slate-800 p-3 text-sm text-slate-400 flex justify-between items-center';
        this.statusFooter.innerHTML = `
            <div id="plan-status">מוכן להתחלה. מחכה לאישור פרויקט.</div>
            <div class="flex gap-4 text-xs font-bold">
                <span class="text-indigo-400"><i class="fa-solid fa-circle text-[8px] align-middle"></i> ניהולי</span>
                <span class="text-purple-400"><i class="fa-solid fa-circle text-[8px] align-middle"></i> טכני</span>
                <span class="text-orange-400"><i class="fa-solid fa-circle text-[8px] align-middle"></i> תפעולי</span>
            </div>
        `;

        this.container.appendChild(header);
        this.container.appendChild(this.ganttArea);
        this.container.appendChild(this.statusFooter);

        this.btnBuild = this.container.querySelector(`#btn-build-${this.containerId}`);
        this.btnReset = this.container.querySelector(`#btn-reset-${this.containerId}`);
        this.statusText = this.container.querySelector('#plan-status');

        this.btnBuild.addEventListener('click', () => this.startSimulation());
        this.btnReset.addEventListener('click', () => this.resetSimulation());

        this.renderTasks();
    }

    renderTasks() {
        this.tasksContainer.innerHTML = '';
        
        // Add current time indicator line
        this.timeLine = document.createElement('div');
        this.timeLine.className = 'absolute top-0 bottom-0 w-0.5 bg-blue-500 z-0 transition-all duration-1000 opacity-0 shadow-[0_0_10px_rgba(59,130,246,0.8)]';
        this.timeLine.style.right = '12rem'; // Start after the label column (w-48)
        this.tasksContainer.appendChild(this.timeLine);

        this.state.tasks.forEach((task, index) => {
            const row = document.createElement('div');
            row.className = 'flex items-center group relative z-10';
            
            // Labels
            const labelCol = document.createElement('div');
            labelCol.className = 'w-48 shrink-0 pr-2 border-l border-slate-800';
            
            let catColor = 'text-slate-400';
            if(task.category === 'ניהולי' || task.category === 'אסטרטגיה') catColor = 'text-indigo-400';
            if(task.category === 'טכני') catColor = 'text-purple-400';
            if(task.category === 'תפעולי') catColor = 'text-orange-400';

            labelCol.innerHTML = `
                <div class="font-bold text-sm text-slate-300 truncate">${task.name}</div>
                <div class="text-[10px] ${catColor} flex items-center gap-1">
                    <i class="fa-solid fa-user-gear"></i> ${task.owner} | ${task.category}
                </div>
            `;

            // Bar Area
            const barArea = document.createElement('div');
            barArea.className = 'flex-1 flex relative h-10 items-center';
            
            // Create grid background for alignment
            for(let i=1; i<=12; i++) {
                const gridCell = document.createElement('div');
                gridCell.className = 'w-16 shrink-0 h-full border-l border-slate-800/30';
                barArea.appendChild(gridCell);
            }

            // The actual bar
            const bar = document.createElement('div');
            bar.id = `bar-${task.id}`;
            const offset = (task.startWeek - 1) * 4; // 4rem (w-16) per week
            const width = task.duration * 4;
            
            let bgClass = 'bg-slate-700'; // pending
            
            bar.className = `absolute h-6 rounded-lg shadow-sm transition-all duration-500 overflow-hidden flex items-center justify-center text-[10px] font-bold text-white/0 select-none`;
            bar.style.right = `${offset}rem`;
            bar.style.width = `0rem`; // Starts at 0 width for animation
            bar.style.opacity = '0';
            bar.dataset.targetWidth = `${width}rem`;

            barArea.appendChild(bar);
            row.appendChild(labelCol);
            row.appendChild(barArea);

            this.tasksContainer.appendChild(row);
        });
    }

    async startSimulation() {
        if (this.state.isPlaying) return;
        this.state.isPlaying = true;
        this.btnBuild.disabled = true;
        this.btnBuild.classList.add('opacity-50', 'cursor-not-allowed');
        this.btnBuild.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> הפרויקט רץ...`;
        this.btnReset.classList.add('hidden');
        
        this.timeLine.style.opacity = '1';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));

        // Iterate through weeks 1 to 12
        for (let week = 1; week <= 12; week++) {
            if (!this.state.isPlaying) break;
            
            this.state.currentWeek = week;
            
            // Move timeline
            const timelinePos = 12 + (week * 4); // 12rem (w-48 label) + week * 4rem
            this.timeLine.style.right = `${timelinePos}rem`;
            this.statusText.innerHTML = `<strong class="text-blue-400">שבוע ${week}:</strong> מבצע משימות...`;

            // Process tasks
            for (let task of this.state.tasks) {
                const bar = this.container.querySelector(`#bar-${task.id}`);
                
                // Start task
                if (task.startWeek === week && task.status === 'pending') {
                    // Check dependencies
                    const depsMet = task.dependencies.every(depId => {
                        return this.state.tasks.find(t => t.id === depId).status === 'completed';
                    });

                    if (depsMet) {
                        task.status = 'in_progress';
                        bar.style.opacity = '1';
                        // Determine color
                        let colorClass = 'bg-blue-600';
                        if(task.category === 'ניהולי' || task.category === 'אסטרטגיה') colorClass = 'bg-indigo-600';
                        if(task.category === 'טכני') colorClass = 'bg-purple-600';
                        if(task.category === 'תפעולי') colorClass = 'bg-orange-600';
                        
                        bar.className = `absolute h-6 rounded-lg shadow-sm transition-all duration-1000 ease-linear overflow-hidden flex items-center justify-center text-[10px] font-bold text-white select-none ${colorClass}`;
                        
                        // Start growing
                        bar.style.width = '4rem'; // 1 week width
                        bar.innerHTML = 'בתהליך...';
                        
                        // Dependency flash effect if has dependencies
                        if(task.dependencies.length > 0) {
                            bar.classList.add('animate-pulse');
                        }
                    } else {
                        this.statusText.innerHTML = `<strong class="text-rose-400">עיכוב!</strong> המשימה "${task.name}" ממתינה לסיום משימות קודמות.`;
                        await sleep(1500); // Pause to show block
                    }
                }
                
                // Progress task
                else if (task.status === 'in_progress') {
                    const elapsed = week - task.startWeek + 1;
                    if (elapsed <= task.duration) {
                        bar.style.width = `${elapsed * 4}rem`;
                    }
                    
                    // Complete task
                    if (elapsed === task.duration) {
                        task.status = 'completed';
                        bar.classList.remove('animate-pulse');
                        bar.innerHTML = '<i class="fa-solid fa-check"></i>';
                        bar.classList.add('shadow-[0_0_10px_rgba(255,255,255,0.3)]');
                    }
                }
            }

            await sleep(1200); // Wait a bit before next week
        }

        if (this.state.isPlaying) {
            this.statusText.innerHTML = `<strong class="text-emerald-400"><i class="fa-solid fa-check-circle"></i> הפרויקט הושלם בהצלחה.</strong> כל הבקרות יושמו על פי התוכנית.`;
            this.btnBuild.innerHTML = `<i class="fa-solid fa-check"></i> הושלם`;
            this.btnReset.classList.remove('hidden');
        }
    }

    resetSimulation() {
        this.state.isPlaying = false;
        this.state.currentWeek = 0;
        this.state.tasks.forEach(t => t.status = 'pending');
        
        this.btnBuild.disabled = false;
        this.btnBuild.classList.remove('opacity-50', 'cursor-not-allowed');
        this.btnBuild.innerHTML = `<i class="fa-solid fa-play"></i> בנה תוכנית אבטחה`;
        this.btnReset.classList.add('hidden');
        this.statusText.innerHTML = `מוכן להתחלה. מחכה לאישור פרויקט.`;
        
        this.renderTasks();
    }
}

// Safe Initialization Pattern
window.initChap15Sim3 = function() {
    new SecurityPlanSim('sim-container-15-3');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim3);
} else {
    window.initChap15Sim3();
}
