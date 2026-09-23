// Universal Math & Formula Auto-Renderer (MathJax 3 & KaTeX Engines)
// High-performance, debounced, zero-infinite-loop architecture

// 1. Ensure MathJax 3 is configured and loaded dynamically if not already present
(function initMathJaxEngine() {
    if (!window.MathJax) {
        window.MathJax = {
            tex: {
                inlineMath: [['$', '$'], ['\\(', '\\)']],
                displayMath: [['$$', '$$'], ['\\[', '\\]']],
                processEscapes: true,
                processEnvironments: true
            },
            options: {
                skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
            },
            startup: {
                ready: function() {
                    MathJax.startup.defaultReady();
                    if (typeof triggerMathRender === 'function') {
                        triggerMathRender();
                    }
                }
            }
        };
    }

    if (!document.getElementById('MathJax-script')) {
        const mjScript = document.createElement('script');
        mjScript.id = 'MathJax-script';
        mjScript.async = true;
        mjScript.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
        document.head.appendChild(mjScript);
    }
})();

// 2. Debounced and guarded Math Rendering function
let mathRenderTimeout = null;
let isRenderingMath = false;

function triggerMathRender(targetElement) {
    if (mathRenderTimeout) {
        clearTimeout(mathRenderTimeout);
    }

    mathRenderTimeout = setTimeout(function() {
        if (isRenderingMath) return;
        isRenderingMath = true;

        try {
            const el = targetElement || document.body;
            if (!el) {
                isRenderingMath = false;
                return;
            }

            // A. MathJax 3 Typeset
            if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
                try {
                    const targetArr = targetElement ? [targetElement] : [];
                    MathJax.typesetPromise(targetArr).catch(function() {}).finally(function() {
                        isRenderingMath = false;
                    });
                } catch(e) {
                    isRenderingMath = false;
                }
            } else {
                isRenderingMath = false;
            }

            // B. KaTeX Auto-Render Fallback
            if (typeof renderMathInElement === 'function') {
                try {
                    renderMathInElement(el, {
                        delimiters: [
                            {left: '$$', right: '$$', display: true},
                            {left: '$', right: '$', display: false},
                            {left: '\\(', right: '\\)', display: false},
                            {left: '\\[', right: '\\]', display: true}
                        ],
                        throwOnError: false,
                        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
                    });
                } catch(e) {}
            }
        } catch(err) {
            isRenderingMath = false;
        }
    }, 60);
}

window.triggerMathRender = triggerMathRender;

// Initial renders on DOM ready and load
document.addEventListener("DOMContentLoaded", function() {
    triggerMathRender();
    setTimeout(triggerMathRender, 300);
});

window.addEventListener("load", function() {
    triggerMathRender();
});

// Auto-trigger when switching tabs, opening accordions, or choosing options
document.addEventListener("click", function(e) {
    if (!e.target) return;
    if (e.target.closest('.nav-btn') || e.target.closest('details') || e.target.closest('.q-btn-hint')) {
        setTimeout(triggerMathRender, 80);
    }
});
