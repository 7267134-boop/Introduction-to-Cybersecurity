// Universal Math & Formula Auto-Renderer (KaTeX Engine)
function triggerMathRender() {
    if (typeof renderMathInElement === 'function') {
        renderMathInElement(document.body, {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false},
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false,
            ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
        });
    }
}

// Initial renders on DOM ready and load
document.addEventListener("DOMContentLoaded", function() {
    triggerMathRender();
    setTimeout(triggerMathRender, 200);
    setTimeout(triggerMathRender, 600);
    setTimeout(triggerMathRender, 1500);
});

window.addEventListener("load", triggerMathRender);

// Auto-trigger on tab switches and accordion toggles
document.addEventListener("click", function(e) {
    if (e.target && (e.target.closest('.nav-btn') || e.target.closest('button') || e.target.closest('details') || e.target.closest('a'))) {
        setTimeout(triggerMathRender, 40);
        setTimeout(triggerMathRender, 250);
    }
});
