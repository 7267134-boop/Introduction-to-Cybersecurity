// ----------------------------------------------------------------------
// Initialization & Intersection Observer (Lifecycle Fix)
// ----------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const sims = [
        { id: "sim-canvas-intro", class: SimIntro },
        { id: "sim-canvas-synflood", class: SimFlood },
        { id: "sim-canvas-ddos", class: SimDDoS },
        { id: "sim-canvas-app", class: SimApp },
        { id: "sim-canvas-reflection", class: SimReflection },
        { id: "sim-canvas-defense", class: SimDefense }
    ];

    sims.forEach(simConf => {
        const canvas = document.getElementById(simConf.id);
        if (!canvas) return;

        const container = canvas.parentElement;
        let simInstance = null;
        let isInitialized = false;

        const resizeCanvas = () => {
            const rect = container.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                canvas.width = rect.width;
                canvas.height = rect.height;
                if (simInstance) {
                    simInstance.resize(rect.width, rect.height);
                }
            }
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!isInitialized) {
                        resizeCanvas();
                        simInstance = new simConf.class(canvas);
                        simInstance.start();
                        isInitialized = true;
                    } else {
                        resizeCanvas();
                    }
                }
            });
        }, { threshold: 0.1 });

        observer.observe(container);
        window.addEventListener('resize', () => {
            if (isInitialized && container.getBoundingClientRect().width > 0) {
                resizeCanvas();
            }
        });
    });
});
