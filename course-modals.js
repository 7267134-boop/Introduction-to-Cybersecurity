/**
 * ==============================================================================
 * course-modals.js — מנוע ההדרכה והפצת הקורס
 * מבוא לאבטחת המרחב המקוון (20940 / 20609) • האוניברסיטה הפתוחה
 * ==============================================================================
 * 1. חלון מדריך ומפת האתר (מוצג אוטומטית בכניסה ראשונה אי-פעם לעמוד הראשי בלבד)
 * 2. חלון שיתוף ומאגר הקורסים (מוצג בעמוד הראשי בלבד החל מ-24 שעות לאחר כניסה ראשונה וכל 5 ימים)
 * מנוהל במלואו באמצעות localStorage ללא איסוף מידע וללא שרת.
 * ==============================================================================
 */

(function () {
    'use strict';

    if (window.__CYBER_MODALS_INITIALIZED__) return;
    window.__CYBER_MODALS_INITIALIZED__ = true;

    const COURSE_URL = 'https://introduction-to-cybersecurity.pages.dev/';
    const PORTAL_URL = 'https://all-the-courses.pages.dev/';

    const STORAGE_KEYS = {
        FIRST_VISIT: 'cyber_modal_first_seen_ts',
        WELCOME_SHOWN: 'cyber_welcome_modal_shown',
        SHARE_LAST_SHOWN: 'cyber_last_share_popup_ts'
    };

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const FIVE_DAYS_MS = 5 * ONE_DAY_MS;

    let activeWelcomeEscHandler = null;
    let activeShareEscHandler = null;

    function isMainPage() {
        try {
            const pathname = (window.location.pathname || '').toLowerCase().replace(/\\/g, '/');
            if (pathname === '' || pathname === '/' || pathname.endsWith('/')) return true;
            const segments = pathname.split('/').filter(Boolean);
            if (segments.length === 0) return true;
            const lastSegment = segments[segments.length - 1];
            return lastSegment === 'index.html' || lastSegment === 'index.htm' || lastSegment === 'index';
        } catch (e) {
            return false;
        }
    }

    function isStorageAvailable() {
        try {
            const testKey = '__cyber_ls_test__';
            localStorage.setItem(testKey, '1');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function injectStyles() {
        if (document.getElementById('cyber-modals-styles')) return;

        const styleEl = document.createElement('style');
        styleEl.id = 'cyber-modals-styles';
        styleEl.textContent = `
            @keyframes cyberFadeInBackdrop {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes cyberScaleInModal {
                from { opacity: 0; transform: scale(0.94) translateY(16px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes cyberToastSlide {
                from { opacity: 0; transform: translate(-50%, -20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }

            .cyber-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.72);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                opacity: 0;
                animation: cyberFadeInBackdrop 0.25s ease-out forwards;
                font-family: 'Heebo', 'Rubik', system-ui, -apple-system, sans-serif;
                direction: rtl;
                text-align: right;
                box-sizing: border-box;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }
            .cyber-backdrop * {
                box-sizing: border-box;
            }

            .cyber-modal-card {
                position: relative;
                width: 100%;
                background: #ffffff;
                color: #0f172a;
                border: 1.5px solid #fecaca;
                border-radius: 22px;
                box-shadow: 0 24px 54px -12px rgba(15, 23, 42, 0.42), 0 0 28px rgba(185, 28, 28, 0.22);
                display: flex;
                flex-direction: column;
                max-height: 88vh;
                opacity: 0;
                animation: cyberScaleInModal 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                overflow: hidden;
            }
            .cyber-modal-card.welcome-size {
                max-width: 800px;
            }
            .cyber-modal-card.share-size {
                max-width: 560px;
            }

            .cyber-close-btn {
                position: absolute;
                top: 14px;
                left: 14px;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                color: #334155;
                font-size: 17px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                z-index: 10;
            }
            .cyber-close-btn:hover {
                background: #ef4444;
                color: #ffffff;
                border-color: #ef4444;
                transform: rotate(90deg);
            }

            .cyber-header {
                padding: 20px 26px 14px 56px;
                border-bottom: 1px solid #fecaca;
                background: linear-gradient(180deg, #fef2f2 0%, #ffffff 100%);
                position: relative;
                flex-shrink: 0;
            }
            .cyber-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 12px;
                border-radius: 9999px;
                font-size: 12.5px;
                font-weight: 800;
                background: #fef2f2;
                color: #991b1b;
                border: 1px solid #fecaca;
                margin-bottom: 8px;
            }
            .cyber-title {
                margin: 0 0 4px 0;
                font-size: 20px;
                font-weight: 900;
                color: #991b1b;
                line-height: 1.3;
            }
            .cyber-subtitle {
                margin: 0;
                font-size: 13.5px;
                color: #475569;
                line-height: 1.45;
            }

            .cyber-body {
                padding: 18px 26px;
                overflow-y: auto;
                -webkit-overflow-scrolling: touch;
                flex-grow: 1;
            }

            .cyber-guide-card {
                background: linear-gradient(135deg, #fef2f2 0%, #ffffff 100%);
                border: 1px solid #fecaca;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 16px;
            }
            .cyber-guide-title {
                font-size: 14.5px;
                font-weight: 800;
                color: #991b1b;
                margin-bottom: 4px;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .cyber-guide-text {
                font-size: 13.5px;
                color: #334155;
                line-height: 1.55;
                margin: 0;
            }

            .cyber-acc-container {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 10px;
            }
            .cyber-acc-item {
                border: 1.5px solid #e2e8f0;
                background: #ffffff;
                border-radius: 14px;
                transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
                overflow: hidden;
                flex-shrink: 0;
            }
            .cyber-acc-item:hover {
                border-color: #fecaca;
                background: #fef2f2;
                box-shadow: 0 4px 14px rgba(185, 28, 28, 0.16);
            }
            .cyber-acc-item.open {
                border-color: #b91c1c;
                box-shadow: 0 4px 18px rgba(185, 28, 28, 0.18);
                background: #ffffff;
            }
            .cyber-acc-header {
                width: 100%;
                background: none;
                border: none;
                padding: 13px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                text-align: right;
                gap: 12px;
                font-family: inherit;
            }
            .cyber-acc-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
                min-width: 0;
            }
            .cyber-acc-icon {
                font-size: 20px;
                width: 38px;
                height: 38px;
                border-radius: 10px;
                background: #fef2f2;
                border: 1px solid #fecaca;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .cyber-acc-header-text {
                flex: 1;
                min-width: 0;
            }
            .cyber-acc-name {
                font-size: 14.5px;
                font-weight: 800;
                color: #0f172a;
                line-height: 1.35;
                margin-bottom: 2px;
            }
            .cyber-acc-item.open .cyber-acc-name {
                color: #991b1b;
            }
            .cyber-acc-snippet {
                font-size: 12.5px;
                color: #64748b;
                line-height: 1.4;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .cyber-acc-chevron {
                font-size: 12px;
                color: #94a3b8;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.25s ease, color 0.2s ease, background 0.2s ease;
                flex-shrink: 0;
            }
            .cyber-acc-item.open .cyber-acc-chevron {
                transform: rotate(180deg);
                color: #b91c1c;
                background: #fef2f2;
            }

            .cyber-acc-content {
                display: none;
                padding: 0 18px 16px 18px;
                animation: cyberFadeInBackdrop 0.2s ease-out forwards;
            }
            .cyber-acc-item.open .cyber-acc-content {
                display: block;
            }
            .cyber-acc-desc {
                font-size: 13.5px;
                color: #0f172a;
                line-height: 1.65;
                padding-top: 12px;
                border-top: 1px dashed #fecaca;
            }
            .cyber-acc-desc code {
                background: #f1f5f9;
                padding: 1px 5px;
                border-radius: 5px;
                font-size: 12px;
                color: #0f172a;
                direction: ltr;
                unicode-bidi: isolate;
            }
            .cyber-acc-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin: 12px 0 8px 0;
            }
            .cyber-tag {
                font-size: 11.5px;
                font-weight: 700;
                background: #fef2f2;
                color: #991b1b;
                border: 1px solid #fecaca;
                padding: 2px 10px;
                border-radius: 9999px;
            }
            .cyber-acc-action-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-size: 12.5px;
                font-weight: 800;
                color: #ffffff;
                background: #b91c1c;
                padding: 7px 14px;
                border-radius: 9px;
                text-decoration: none;
                margin-top: 6px;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .cyber-acc-action-btn:hover {
                background: #991b1b;
                transform: translateX(-2px);
            }

            .cyber-footer {
                padding: 14px 26px;
                border-top: 1px solid #e2e8f0;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }
            .cyber-footer-notice {
                font-size: 12.5px;
                color: #475569;
                font-weight: 600;
                line-height: 1.45;
                flex: 1;
                min-width: 200px;
            }
            .cyber-btn-row {
                display: flex;
                gap: 8px;
                align-items: center;
            }
            .cyber-btn-primary {
                background: #b91c1c;
                color: #ffffff;
                border: none;
                padding: 8px 18px;
                border-radius: 10px;
                font-size: 13.5px;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .cyber-btn-primary:hover {
                background: #991b1b;
                transform: translateY(-1px);
            }
            .cyber-btn-secondary {
                background: #ffffff;
                border: 1.5px solid #cbd5e1;
                color: #334155;
                padding: 8px 14px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: all 0.15s ease;
            }
            .cyber-btn-secondary:hover {
                background: #f1f5f9;
                border-color: #94a3b8;
            }
            .cyber-btn-success {
                background: #10b981 !important;
                border-color: #10b981 !important;
                color: #ffffff !important;
            }

            .cyber-share-box {
                background: #fef2f2;
                border: 1.5px solid #fecaca;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 14px;
            }
            .cyber-share-text {
                margin: 0;
                font-size: 13.5px;
                color: #1e293b;
                line-height: 1.6;
                font-weight: 600;
            }
            .cyber-share-hub-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                padding: 14px 16px;
                background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                border: 1.5px solid #bbf7d0;
                border-radius: 14px;
                flex-wrap: wrap;
            }
            .cyber-hub-btn {
                padding: 8px 16px;
                background: #16a34a;
                color: #ffffff;
                text-decoration: none;
                border-radius: 10px;
                font-weight: 800;
                font-size: 13px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
                white-space: nowrap;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .cyber-hub-btn:hover {
                background: #15803d;
                transform: translateY(-1px);
            }

            .cyber-toast {
                position: fixed;
                top: 24px;
                left: 50%;
                transform: translateX(-50%);
                background: #0f172a;
                color: #ffffff;
                padding: 11px 22px;
                border-radius: 9999px;
                font-size: 13.5px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
                border: 1px solid #b91c1c;
                z-index: 100000;
                animation: cyberToastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            @media (max-width: 640px) {
                .cyber-header {
                    padding: 18px 18px 12px 52px;
                }
                .cyber-title {
                    font-size: 17.5px;
                }
                .cyber-body {
                    padding: 14px 16px;
                }
                .cyber-footer {
                    padding: 12px 16px 16px 16px;
                }
                .cyber-btn-row {
                    flex-direction: column;
                    width: 100%;
                }
                .cyber-btn-primary, .cyber-btn-secondary {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(styleEl);
    }

    function showToast(message, emoji) {
        const existing = document.querySelector('.cyber-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'cyber-toast no-invert';
        toast.innerHTML = `<span>${emoji || '✅'}</span><span>${message}</span>`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3000);
    }

    function copyCourseLink(btnElement) {
        const handleSuccess = () => {
            showToast('הקישור הועתק ללוח: ' + COURSE_URL, '📋');
            if (btnElement) {
                const origHtml = btnElement.innerHTML;
                btnElement.classList.add('cyber-btn-success');
                btnElement.innerHTML = '<span>✓</span><span>הקישור הועתק!</span>';
                setTimeout(() => {
                    btnElement.classList.remove('cyber-btn-success');
                    btnElement.innerHTML = origHtml;
                }, 2200);
            }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(COURSE_URL).then(handleSuccess).catch(() => {
                fallbackCopy(COURSE_URL, handleSuccess);
            });
        } else {
            fallbackCopy(COURSE_URL, handleSuccess);
        }
    }

    function fallbackCopy(text, callback) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            if (callback) callback();
        } catch (e) {
            showToast('הקישור הישיר: ' + text, '🔗');
        }
        document.body.removeChild(textArea);
    }

    function removeWelcomeModal() {
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const existing = document.getElementById('cyber-welcome-backdrop');
        if (existing) existing.remove();
    }

    function removeShareModal() {
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const existing = document.getElementById('cyber-share-backdrop');
        if (existing) existing.remove();
    }

    function createWelcomeModal() {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}

        injectStyles();
        removeWelcomeModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'cyber-welcome-backdrop';
        backdrop.className = 'cyber-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="cyber-modal-card welcome-size" role="dialog" aria-modal="true" aria-labelledby="cyber-welcome-title">
                <button type="button" class="cyber-close-btn" id="cyber-welcome-close-x" aria-label="סגור חלון">✕</button>

                <div class="cyber-header">
                    <div class="cyber-badge">
                        <span>🛡️</span>
                        <span>מדריך התמצאות ולמידה בקורס</span>
                    </div>
                    <h2 class="cyber-title" id="cyber-welcome-title">מבוא לאבטחת המרחב המקוון (20940 / 20609)</h2>
                    <p class="cyber-subtitle">מפת האתר העדכנית: פרקי הלימוד, סימולציות אינטראקטיביות, תרגול ומאגרי בחינות</p>
                </div>

                <div class="cyber-body">
                    <div class="cyber-guide-card">
                        <div class="cyber-guide-title">
                            <span>🧭</span>
                            <span>ברוכים הבאים! איך מפיקים את המקסימום מהאתר:</span>
                        </div>
                        <p class="cyber-guide-text">
                            כל אחד מ-5 הכלים והמרכזים מטה סגור ומסודר לנוחיותכם. לחצו על כל סעיף כדי לפתוח פירוט מלא ולקפוץ ישר לחלק הרלוונטי באתר:
                        </p>
                    </div>

                    <div class="cyber-acc-container">
                        <!-- פריט 1 (סגור בהתחלה) -->
                        <div class="cyber-acc-item" id="cyber-acc-1">
                            <button type="button" class="cyber-acc-header" onclick="window.__cyberToggleAcc(1)">
                                <div class="cyber-acc-header-left">
                                    <div class="cyber-acc-icon">📚</div>
                                    <div class="cyber-acc-header-text">
                                        <div class="cyber-acc-name">1. יחידה 0, 8 פרקי הלימוד ו-3 מצבי הלימוד</div>
                                        <div class="cyber-acc-snippet">פרק מבוא (0.html) + 8 פרקי הקורס עם 3 מצבי לימוד (מעמיק/בסיסי/מהיר), Flashcards ומצגות PDF</div>
                                    </div>
                                </div>
                                <div class="cyber-acc-chevron">▼</div>
                            </button>
                            <div class="cyber-acc-content">
                                <div class="cyber-acc-desc">
                                    מסלול לימוד מסודר מיחידת המבוא <a href="0.html" style="color: #b91c1c; font-weight: 700; text-decoration: underline;">0.html</a> ועד <strong>8 פרקי הליבה</strong> (<code>chapter_1.html</code> עד <code>chapter_8.html</code>):
                (1) סכנות ושיטות להגנה על נתונים (משולש CIA, עקרונות OECD, פרטיות, חוק ואתיקה), (2) כלים קריפטוגרפיים, (3) בקרת כניסה ואימות זיהוי, (4) בקרת גישה ומודלים, (5) הגנה במערכות הפעלה, (6) פגיעויות וכתיבת קוד בטוח (Buffer Overflow, SQLi, XSS), (7) תוכנות זדוניות (כולל Stuxnet), ו-(8) הגנה ברשתות תקשורת ובאינטרנט.
                <div style="background: #fef2f2; border: 1.5px solid #fecaca; border-radius: 12px; padding: 10px 14px; margin-top: 8px;">
                    <strong style="color: #991b1b; font-size: 13px; display: block; margin-bottom: 4px;">🎚️ 3 מצבי הלימוד + כרטיסיות שינון (Flashcards) ומצגות PDF בכל פרק:</strong>
                    <span style="font-size: 12.5px; color: #1e293b;"><strong>📚 מעמיק</strong> • <strong>📖 בסיסי</strong> • <strong>⚡ מהיר</strong> — לצד מילון מושגים, כרטיסיות זיכרון ומצגת סיכום PDF לכל פרק.</span>
                </div>
                                </div>
                                <div class="cyber-acc-tags">
                                    <span class="cyber-tag">יחידה 0 + 8 פרקים</span>
                                    <span class="cyber-tag">3 מצבי לימוד</span>
                                    <span class="cyber-tag">Flashcards ומצגות PDF</span>
                                </div>
                                <a href="chapter_1.html" class="cyber-acc-action-btn">
                                    <span>כניסה לפרק 1: משולש CIA והגנה</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 2 (סגור בהתחלה) -->
                        <div class="cyber-acc-item" id="cyber-acc-2">
                            <button type="button" class="cyber-acc-header" onclick="window.__cyberToggleAcc(2)">
                                <div class="cyber-acc-header-left">
                                    <div class="cyber-acc-icon">🌊</div>
                                    <div class="cyber-acc-header-text">
                                        <div class="cyber-acc-name">2. עשרות סימולטורים ומעבדות אבטחה חיות</div>
                                        <div class="cyber-acc-snippet">משולש CIA, הצפנה ו-RSA, מודלי בקרת גישה, מחסנית Buffer Overflow, SQLi/XSS ו-Stuxnet</div>
                                    </div>
                                </div>
                                <div class="cyber-acc-chevron">▼</div>
                            </button>
                            <div class="cyber-acc-content">
                                <div class="cyber-acc-desc">
                                    סימולציות אינטראקטיביות המשולבות בתוך הפרקים להמחשת תקיפות והגנות בזמן אמת:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>🎯 מה מודגם בקורס:</strong> איזון משולש ה-CIA, מתקפות פסיביות מול אקטיביות, הצפנת בלוקים ו-RSA, מודלי בקרת גישה (BLP/Biba), מבנה המחסנית ב-Buffer Overflow, הזרקות SQL ו-XSS, כרונולוגיית תולעת Stuxnet והגנת רשתות.</li>
                    <li><strong>💡 איך לתרגל:</strong> שנו קלטים, הריצו שלבי תקיפה והגנה וראו איך כשלים מתהווים בזיכרון וברשת.</li>
                </ul>
                                </div>
                                <div class="cyber-acc-tags">
                                    <span class="cyber-tag">עשרות סימולציות ומעבדות</span>
                                    <span class="cyber-tag">Buffer Overflow ו-RSA</span>
                                    <span class="cyber-tag">SQLi / XSS / Stuxnet</span>
                                </div>
                                <a href="chapter_1.html" class="cyber-acc-action-btn">
                                    <span>למעבדות בפרק הראשון</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 3 (סגור בהתחלה) -->
                        <div class="cyber-acc-item" id="cyber-acc-3">
                            <button type="button" class="cyber-acc-header" onclick="window.__cyberToggleAcc(3)">
                                <div class="cyber-acc-header-left">
                                    <div class="cyber-acc-icon">🎯</div>
                                    <div class="cyber-acc-header-text">
                                        <div class="cyber-acc-name">3. תרגול שאלות ❓, אמריקאיות וניתוח מסיחים</div>
                                        <div class="cyber-acc-snippet">שאלות ❓ בסרגל הצד של כל פרק, רב-ברירה עם משוב מיידי ופתרון תלת-שלבי</div>
                                    </div>
                                </div>
                                <div class="cyber-acc-chevron">▼</div>
                            </button>
                            <div class="cyber-acc-content">
                                <div class="cyber-acc-desc">
                                    תרגול אקטיבי לבניית דיוק והנמקה ברמת בחינה:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>❓ שאלות הכוונה בסרגל הצד:</strong> לצד תתי-הסעיפים מופיע כפתור ❓ לשליפה פעילה של עקרונות והבדלים.</li>
                    <li><strong>🧠 אמריקאיות וניתוח מסיחים:</strong> משוב מיידי ופירוט מדוע כל מסיח שגוי או מבלבל.</li>
                    <li><strong>🎚️ פתרון תלת-שלבי במאגר הבחינות:</strong> מודל מנטלי, תשובה פורמלית מבוססת מחברות 95–100 והרחבה לעומק.</li>
                </ul>
                                </div>
                                <div class="cyber-acc-tags">
                                    <span class="cyber-tag">שאלות ❓</span>
                                    <span class="cyber-tag">ניתוח מסיחים</span>
                                    <span class="cyber-tag">פתרון תלת-שלבי</span>
                                </div>
                                <a href="chapter_1.html" class="cyber-acc-action-btn">
                                    <span>לתרגול בפרקים</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 4 (סגור בהתחלה) -->
                        <div class="cyber-acc-item" id="cyber-acc-4">
                            <button type="button" class="cyber-acc-header" onclick="window.__cyberToggleAcc(4)">
                                <div class="cyber-acc-header-left">
                                    <div class="cyber-acc-icon">📑</div>
                                    <div class="cyber-acc-header-text">
                                        <div class="cyber-acc-name">4. מאגר 28 הבחינות, מקבצי השאלות ו-Google Drive</div>
                                        <div class="cyber-acc-snippet">28 בחינות ומקבצי תרגול (2013ב–2025א + מבחנים מדורגים), מחברות 94–99 ו-55 קישורי דרייב</div>
                                    </div>
                                </div>
                                <div class="cyber-acc-chevron">▼</div>
                            </button>
                            <div class="cyber-acc-content">
                                <div class="cyber-acc-desc">
                                    מרכז ההכנה לבחינה בקורס 20940 / 20609:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 28 בחינות ומקבצי תרגול:</strong> מועדי אמת מסמסטרים 2013ב–2025א, מבחני תרגול מדורגים (רמה קלה, בינונית וקשה) ומאגרי שאלות מורחבים לפי חטיבות הקורס.</li>
                    <li><strong>📁 55 קישורי Google Drive ומצב מיקוד:</strong> שאלונים רשמיים, מחברות בחינה אמיתיות (94–99), קישור לקובץ המאגר הרשמי (123 עמ׳) בדרייב, ותרגול במצב מיקוד נקי עם פתרון תלת-שלבי.</li>
                </ul>
                                </div>
                                <div class="cyber-acc-tags">
                                    <span class="cyber-tag">28 בחינות ומקבצים</span>
                                    <span class="cyber-tag">מחברות 94–99</span>
                                    <span class="cyber-tag">55 קישורי Google Drive</span>
                                </div>
                                <a href="exams.html" class="cyber-acc-action-btn">
                                    <span>מאגר 28 הבחינות והדרייב</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 5 (סגור בהתחלה) -->
                        <div class="cyber-acc-item" id="cyber-acc-5">
                            <button type="button" class="cyber-acc-header" onclick="window.__cyberToggleAcc(5)">
                                <div class="cyber-acc-header-left">
                                    <div class="cyber-acc-icon">📝</div>
                                    <div class="cyber-acc-header-text">
                                        <div class="cyber-acc-name">5. סיכום הקורס, ספר הקורס (27 פרקים) ועוזר AI</div>
                                        <div class="cyber-acc-snippet">מחברת סיכום דיגיטלית ל-8 הפרקים (summary.html), גישה לספר הקורס מהבית ועוזר AI</div>
                                    </div>
                                </div>
                                <div class="cyber-acc-chevron">▼</div>
                            </button>
                            <div class="cyber-acc-content">
                                <div class="cyber-acc-desc">
                                    חומרי הסיכום והעיון המורחבים באתר:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 <a href="summary.html" style="color: #b91c1c; font-weight: 700; text-decoration: underline;">סיכום הקורס המקיף (summary.html)</a>:</strong> מחברת סיכום דיגיטלית עם מרקרים פסטליים וטבלאות השוואה לכל 8 הפרקים.</li>
                    <li><strong>📖 ספר הקורס (27 פרקים):</strong> נגיש ישירות מכפתורי הניווט בדף הבית להעמקה מורחבת בנושאי הליבה.</li>
                    <li><strong>🤖 עוזר AI מובנה:</strong> מלווה אתכם בכל עמוד באתר למענה מהיר על חולשות, פרוטוקולים ומקרי בוחן.</li>
                </ul>
                                </div>
                                <div class="cyber-acc-tags">
                                    <span class="cyber-tag">סיכום 8 הפרקים</span>
                                    <span class="cyber-tag">גישה לספר (27 פרקים)</span>
                                    <span class="cyber-tag">עוזר AI מובנה</span>
                                </div>
                                <a href="summary.html" class="cyber-acc-action-btn">
                                    <span>לסיכום הקורס המקיף</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="cyber-footer">
                    <div class="cyber-footer-notice">
                        💬 מכירים חברים שלומדים את הקורס? נשמח שתשתפו אותם בקישור הישיר לאתר.
                    </div>
                    <div class="cyber-btn-row">
                        <button type="button" class="cyber-btn-secondary" id="cyber-welcome-copy-btn">
                            📋 העתקת קישור לאתר
                        </button>
                        <button type="button" class="cyber-btn-primary" id="cyber-welcome-start-btn">
                            🚀 הבנתי, בואו נתחיל
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('cyber-welcome-close-x');
        const startBtn = document.getElementById('cyber-welcome-start-btn');
        const copyBtn = document.getElementById('cyber-welcome-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseWelcomeModal);
        if (startBtn) startBtn.addEventListener('click', window.closeCourseWelcomeModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseWelcomeModal();
        });

        activeWelcomeEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseWelcomeModal();
        };
        document.addEventListener('keydown', activeWelcomeEscHandler);
    }

    function createShareModal() {
        injectStyles();
        removeShareModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'cyber-share-backdrop';
        backdrop.className = 'cyber-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="cyber-modal-card share-size" role="dialog" aria-modal="true" aria-labelledby="cyber-share-title">
                <button type="button" class="cyber-close-btn" id="cyber-share-close-x" aria-label="סגור חלון">✕</button>

                <div class="cyber-header">
                    <div class="cyber-badge">
                        <span>💙</span>
                        <span>לומדים ונהנים? עוזרים גם לחברים!</span>
                    </div>
                    <h2 class="cyber-title" id="cyber-share-title">נהנים מהלימוד באבטחת המרחב המקוון? שתפו והמליצו! 😊</h2>
                    <p class="cyber-subtitle">שיתוף קורס מבוא לאבטחת המרחב המקוון (20940) ומאגר הקורסים החינמי</p>
                </div>

                <div class="cyber-body">
                    <div class="cyber-share-box">
                        <p class="cyber-share-text">מאגר הקורסים והסיכומים שלנו מתעדכן באופן שוטף לרווחת הסטודנטים. אם האתר עוזר לכם להבין קריפטוגרפיה, בקרת גישה, Buffer Overflow, פגיעויות Web ו-Stuxnet — נשמח שתשתפו את הקישור הישיר עם חברים!</p>
                    </div>

                    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 12px 14px; margin-bottom: 14px;">
                        <label for="cyber-share-link-input" style="display: block; font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">
                            📋 קישור ישיר לאתר (נטו קישור):
                        </label>
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input id="cyber-share-link-input" type="text" readonly value="https://introduction-to-cybersecurity.pages.dev/"
                                style="flex: 1; padding: 9px 12px; border: 1.5px solid #94a3b8; border-radius: 8px; font-size: 12.5px; background: #f8fafc; color: #0f172a; direction: ltr; text-align: left; font-family: monospace; font-weight: 600; outline: none;">
                            <button type="button" class="cyber-btn-primary" id="cyber-share-copy-btn" style="padding: 9px 15px; font-size: 13px; white-space: nowrap;">
                                <span>📋</span>
                                <span>העתק קישור</span>
                            </button>
                        </div>
                    </div>

                    <div class="cyber-share-hub-card">
                        <div style="flex: 1; min-width: 210px;">
                            <h4 style="margin: 0; font-size: 14px; font-weight: 800; color: #166534;">
                                🌐 מחפשים קורסים נוספים במדעי המחשב ומתמטיקה?
                            </h4>
                            <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #15803d; line-height: 1.45;">
                                כל 11 הקורסים בפורטל הראשי: מתמטיקה (אינפי 1–2, ליניארית 1–2), שפות תכנות, OOP, מודלים חישוביים, בינה מלאכותית, מערכות הפעלה, רשתות וסייבר!
                            </p>
                        </div>
                        <a href="https://all-the-courses.pages.dev/" target="_blank" rel="noopener noreferrer" class="cyber-hub-btn">
                            <span>למאגר הקורסים הראשי</span>
                            <span>←</span>
                        </a>
                    </div>
                </div>

                <div class="cyber-footer">
                    <div class="cyber-footer-notice">
                        הכל פתוח וחינמי לחלוטין לטובת כל הסטודנטים באוניברסיטה הפתוחה.
                    </div>
                    <div class="cyber-btn-row">
                        <button type="button" class="cyber-btn-secondary" id="cyber-share-dismiss-btn">
                            סגור חלון
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('cyber-share-close-x');
        const dismissBtn = document.getElementById('cyber-share-dismiss-btn');
        const copyBtn = document.getElementById('cyber-share-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseShareModal);
        if (dismissBtn) dismissBtn.addEventListener('click', window.closeCourseShareModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                const input = document.getElementById('cyber-share-link-input');
                if (input) {
                    input.select();
                    if (input.setSelectionRange) input.setSelectionRange(0, 99999);
                }
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseShareModal();
        });

        activeShareEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseShareModal();
        };
        document.addEventListener('keydown', activeShareEscHandler);
    }

    window.__cyberToggleAcc = function (index) {
        const item = document.getElementById(`cyber-acc-${index}`);
        if (!item) return;
        const isOpen = item.classList.contains('open');

        document.querySelectorAll('.cyber-acc-item').forEach(el => {
            if (el !== item) el.classList.remove('open');
        });

        if (isOpen) {
            item.classList.remove('open');
        } else {
            item.classList.add('open');
        }
    };

    window.showCourseWelcomeModal = function () {
        createWelcomeModal();
    };

    window.closeCourseWelcomeModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const backdrop = document.getElementById('cyber-welcome-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };

    window.showCourseShareModal = function () {
        createShareModal();
    };

    window.closeCourseShareModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const backdrop = document.getElementById('cyber-share-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };


    function isChromeExtPopupBlocking() {
        try {
            if (window.__chromeExtPopupShownThisLoad === true) return true;
            const extEl = document.getElementById('modal-chrome-extension');
            return !!(extEl && !extEl.classList.contains('hidden'));
        } catch (e) {
            return false;
        }
    }

    function evaluateTriggers() {
        try {
            if (!isMainPage()) return;
            if (!isStorageAvailable()) return;

            const now = Date.now();
            let firstVisitTs = parseInt(localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) || '0', 10);
            if (!firstVisitTs || isNaN(firstVisitTs)) {
                firstVisitTs = now;
                localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, firstVisitTs.toString());
            }

            // מניעת התנגשות: אם הודעת תוסף ה-Chrome מוצגת/מתוכננת בכניסה זו, דחה את המודאל לכניסה הבאה
            if (isChromeExtPopupBlocking()) return;

            const welcomeShown = localStorage.getItem(STORAGE_KEYS.WELCOME_SHOWN) === 'true';

            // תרחיש 1: כניסה ראשונה אי-פעם לעמוד הראשי של האתר בלבד
            if (!welcomeShown) {
                window.__courseModalScheduledThisLoad = true;
                setTimeout(() => {
                    if (isChromeExtPopupBlocking()) return;
                    try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
                    createWelcomeModal();
                }, 800);
                return;
            }

            // תרחיש 2: משתמש חוזר (לאחר 24 שעות ומחזורי כל 5 ימים) - בעמוד הראשי בלבד
            const timeSinceFirstVisit = now - firstVisitTs;
            const lastShareTs = parseInt(localStorage.getItem(STORAGE_KEYS.SHARE_LAST_SHOWN) || '0', 10);

            if (timeSinceFirstVisit >= ONE_DAY_MS) {
                const timeSinceLastShare = now - lastShareTs;
                if (!lastShareTs || isNaN(lastShareTs) || timeSinceLastShare >= FIVE_DAYS_MS) {
                    window.__courseModalScheduledThisLoad = true;
                    setTimeout(() => {
                        if (isChromeExtPopupBlocking()) return;
                        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
                        createShareModal();
                    }, 1200);
                }
            }
        } catch (e) {
            console.error('[cyberModals] Error evaluating triggers:', e);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', evaluateTriggers);
    } else {
        evaluateTriggers();
    }
})();
