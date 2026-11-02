
// ==========================================================================
// UNIFIED 3-MODE STUDY SWITCHING ENGINE (DEEP / BASIC / FAST)
// ==========================================================================
let currentStudyMode = 'deep'; // 'deep' | 'basic' | 'fast'
let toastTimer = null;

function showModeToast(text) {
    const t = document.getElementById('mode-switch-toast');
    if (!t) return;
    t.textContent = text;
    t.classList.remove('opacity-0', 'translate-y-3');
    t.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        t.classList.remove('opacity-100', 'translate-y-0');
        t.classList.add('opacity-0', 'translate-y-3');
    }, 2400);
}

function setStudyMode(mode, silent) {
    if (mode === 'quick') mode = 'fast';
    if (!['deep', 'basic', 'fast'].includes(mode)) mode = 'deep';
    currentStudyMode = mode;
    window.currentStudyMode = mode;

    // 1. Update body classes & attributes
    document.body.classList.remove(
        'study-mode-deep', 'study-mode-basic', 'study-mode-fast',
        'mode-deep', 'mode-basic', 'mode-fast', 'mode-quick', 'fast-study-mode'
    );
    document.body.classList.add('study-mode-' + mode);
    document.body.classList.add('mode-' + mode);
    if (mode === 'fast') {
        document.body.classList.add('mode-quick', 'fast-study-mode');
    }
    document.body.setAttribute('data-study-mode', mode);
    document.body.setAttribute('data-mode', mode);

    // 2. Update the 3 sidebar mode buttons
    const btnDeep = document.getElementById('sidebar-mode-deep-btn');
    const btnBasic = document.getElementById('sidebar-mode-basic-btn');
    const btnFast = document.getElementById('sidebar-mode-fast-btn');
    const descEl = document.getElementById('sidebar-mode-desc');
    const statusIndicator = document.getElementById('study-mode-status-indicator');
    const part1Title = document.getElementById('sidebar-part-1-title');
    const part1Desc = document.getElementById('sidebar-part-1-desc');

    const inactiveCls = 'py-1.5 px-1.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1 text-emerald-950 hover:bg-white/70 cursor-pointer';
    const activeDeepCls = 'py-1.5 px-1.5 rounded-lg font-black transition-all flex items-center justify-center gap-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs cursor-pointer';
    const activeBasicCls = 'py-1.5 px-1.5 rounded-lg font-black transition-all flex items-center justify-center gap-1 bg-[#0f766e] text-white shadow-xs cursor-pointer';
    const activeFastCls = 'py-1.5 px-1.5 rounded-lg font-black transition-all flex items-center justify-center gap-1 bg-emerald-600 text-white shadow-xs cursor-pointer';

    if (btnDeep) {
        btnDeep.className = (mode === 'deep') ? activeDeepCls : inactiveCls;
        btnDeep.setAttribute('aria-pressed', mode === 'deep' ? 'true' : 'false');
    }
    if (btnBasic) {
        btnBasic.className = (mode === 'basic') ? activeBasicCls : inactiveCls;
        btnBasic.setAttribute('aria-pressed', mode === 'basic' ? 'true' : 'false');
    }
    if (btnFast) {
        btnFast.className = (mode === 'fast') ? activeFastCls : inactiveCls;
        btnFast.setAttribute('aria-pressed', mode === 'fast' ? 'true' : 'false');
    }

    if (mode === 'deep') {
        if (statusIndicator) statusIndicator.textContent = 'לימוד מעמיק';
        if (descEl) descEl.textContent = 'מצב מעמיק: הסברים ממוקדים למבחן, דוגמאות קוד, מקרי בוחן וכל המעבדות';
        if (part1Title) part1Title.textContent = 'יחידות הלימוד והמעבדות החיות';
        if (part1Desc) part1Desc.textContent = 'הסברים בהירים, אינפוגרפיקות מונפשות, סימולציות אינטראקטיביות ושאלות תרגול (❓)';
        if (!silent) showModeToast('📚 מצב לימוד מעמיק: הסבר מלא, מודלים מנטליים, מעבדות ושאלות');
    } else if (mode === 'basic') {
        if (statusIndicator) statusIndicator.textContent = 'לימוד בסיסי';
        if (descEl) descEl.textContent = 'מצב בסיסי: הסבר ממוקד ונעים לקריאה + תרשימים ומעבדות';
        if (part1Title) part1Title.textContent = 'יחידות הפרק – הסבר ממוקד (לימוד בסיסי)';
        if (part1Desc) part1Desc.textContent = 'כל חומר הפרק בצורה ישירה, רגועה ונקייה מעומס ויזואלי, לצד גישה למעבדות.';
        if (!silent) showModeToast('📖 מצב לימוד בסיסי: הסבר ישיר ורגוע לקריאה ללא עומס ויזואלי');
    } else if (mode === 'fast') {
        if (statusIndicator) statusIndicator.textContent = 'לימוד מהיר';
        if (descEl) descEl.textContent = 'מצב מהיר: סקירה מרוכזת ומהירה של כל מושגי הפרק + מעבדות';
        if (part1Title) part1Title.textContent = 'יחידות הפרק – סקירה מרוכזת (לימוד מהיר)';
        if (part1Desc) part1Desc.textContent = 'תמצית מהירה של כל הגדרות, מנגנוני התקיפה וההגנות בפרק.';
        if (!silent) showModeToast('⚡ מצב לימוד מהיר: סקירה מרוכזת ומהירה של כל חומר הפרק');
    }

    // 3. Persist in localStorage
    try {
        localStorage.setItem('ch6_study_mode', mode);
        localStorage.setItem('study_mode_preference', mode);
        localStorage.setItem('cyber_study_mode', mode);
    } catch (e) {}

    // 4. Re-typeset math if present
    try {
        const activeTab = document.querySelector('.tab-content.active');
        if (window.renderMathInElement && activeTab) {
            renderMathInElement(activeTab, {
                delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}],
                throwOnError: false
            });
        } else if (window.MathJax && window.MathJax.typesetPromise && activeTab) {
            window.MathJax.typesetPromise([activeTab]).catch(() => {});
        }
    } catch (e) {}
}

function toggleStudyMode() {
    const order = ['deep', 'basic', 'fast'];
    const next = order[(order.indexOf(currentStudyMode) + 1) % order.length];
    setStudyMode(next);
}

window.setStudyMode = setStudyMode;
window.toggleStudyMode = toggleStudyMode;
window.showModeToast = showModeToast;

// Default to deep mode on initial load (or restore saved 3-mode preference silently)
(function() {
    let initialMode = 'deep';
    try {
        const saved = localStorage.getItem('ch6_study_mode');
        if (saved === 'deep' || saved === 'basic' || saved === 'fast') {
            initialMode = saved;
        }
    } catch (e) {}
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setStudyMode(initialMode, true));
    } else {
        setStudyMode(initialMode, true);
    }
})();
