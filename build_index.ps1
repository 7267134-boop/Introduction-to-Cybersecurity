# Read base64 string
$b64 = [System.IO.File]::ReadAllText("hero_b64.txt", [System.Text.Encoding]::UTF8).Trim()

$html = @"
<!DOCTYPE html>
<html lang="he" dir="rtl">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="ai-document-summary"
        content="דף הבית / אינדקס הקורס מבוא לאבטחת המרחב המקוון. כולל מפת ניווט ויזואלית אינטראקטיבית מבוססת מגן סייבר, כרטיסיות פרקים מלאות, קישורים למערכת תרגול שאלות אמריקאיות ולנספח א', עיצוב Glassmorphism מתקדם, תמיכה במצב לילה ומצב קריאה.">
    <title>מבוא לאבטחת המרחב המקוון - מפת הקורס</title>

    <!-- Google Font Heebo -->
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;700;800;900&display=swap"
        rel="stylesheet">

    <!-- Tailwind CSS & Lucide Icons -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>

    <!-- Tailwind Configuration -->
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        calmBg: '#f8fafc',
                        textMain: '#334155',
                        accentBlue: '#2563eb',
                        accentCyan: '#06b6d4',
                    },
                    fontFamily: {
                        sans: ['Heebo', 'sans-serif'],
                    },
                    animation: {
                        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
                        'float': 'float 6s ease-in-out infinite',
                        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
                    },
                    keyframes: {
                        fadeInUp: {
                            '0%': { opacity: '0', transform: 'translateY(20px)' },
                            '100%': { opacity: '1', transform: 'translateY(0)' },
                        },
                        float: {
                            '0%, 100%': { transform: 'translateY(0px)' },
                            '50%': { transform: 'translateY(-10px)' },
                        },
                        pulseGlow: {
                            '0%, 100%': { filter: 'drop-shadow(0 0 15px rgba(59, 130, 246, 0.25))' },
                            '50%': { filter: 'drop-shadow(0 0 28px rgba(59, 130, 246, 0.45))' },
                        }
                    }
                }
            }
        }
    </script>

    <style>
        body {
            background-color: #f8fafc;
            font-family: 'Heebo', sans-serif;
            position: relative;
            color: #334155;
            margin: 0;
            overflow-x: hidden;
        }

        /* Hero & Site Background Image via Base64 */
        body::before {
            content: "";
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: url('data:image/jpeg;base64,$b64');
            background-size: cover;
            background-position: center top;
            background-repeat: no-repeat;
            opacity: 0.18;
            z-index: -1;
            pointer-events: none;
        }

        /* Subtle grid pattern overlay */
        .cyber-grid {
            background-image: 
                radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.7) 0%, rgba(248, 250, 252, 0.85) 100%),
                linear-gradient(0deg, transparent 24%, rgba(59, 130, 246, 0.04) 25%, rgba(59, 130, 246, 0.04) 26%, transparent 27%, transparent 74%, rgba(59, 130, 246, 0.04) 75%, rgba(59, 130, 246, 0.04) 76%, transparent 77%, transparent),
                linear-gradient(90deg, transparent 24%, rgba(59, 130, 246, 0.04) 25%, rgba(59, 130, 246, 0.04) 26%, transparent 27%, transparent 74%, rgba(59, 130, 246, 0.04) 75%, rgba(59, 130, 246, 0.04) 76%, transparent 77%, transparent);
            background-size: 100% 100%, 48px 48px, 48px 48px;
        }

        /* Glassmorphism Classes */
        .glass-card {
            background: rgba(255, 255, 255, 0.55);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.65);
            box-shadow: 0 10px 30px 0 rgba(31, 38, 135, 0.07);
        }

        .glass-card-hover {
            transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .glass-card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px 0 rgba(37, 99, 235, 0.14);
            border-color: rgba(147, 197, 253, 0.8);
        }

        /* Silver Waves Animation */
        @keyframes silver-waves {
            0% { background-position: 200% center; }
            100% { background-position: -200% center; }
        }

        .silver-waves-bg {
            background: linear-gradient(105deg,
                    transparent 20%,
                    rgba(255, 255, 255, 0.4) 25%,
                    transparent 30%,
                    rgba(255, 255, 255, 0.8) 45%,
                    rgba(255, 255, 255, 0.4) 50%,
                    transparent 55%,
                    rgba(255, 255, 255, 0.3) 70%,
                    transparent 75%);
            background-size: 200% 100%;
            animation: silver-waves 3s linear infinite;
        }

        /* Spinning Rainbow Animation */
        @keyframes spin-rainbow {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .rainbow-spin-bg {
            position: absolute;
            inset: 0;
            border-radius: 50%;
            padding: 3px;
            background: conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #0000ff, #8000ff, #ff0000);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            animation: spin-rainbow 4s linear infinite;
            pointer-events: none;
            z-index: 0;
        }

        /* Shield Container & Nodes */
        .shield-container {
            position: relative;
            width: 100%;
            max-width: 680px;
            aspect-ratio: 1 / 1;
            margin: 0 auto;
        }

        .chapter-node {
            position: absolute;
            transform: translate(50%, -50%);
            width: 52px;
            height: 52px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
            border: 2.5px solid #3b82f6;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 1.25rem;
            color: #1d4ed8;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(59, 130, 246, 0.25);
            transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
            z-index: 30;
            text-decoration: none;
        }

        .chapter-node:hover, .chapter-node.active {
            background: #eff6ff;
            color: #1d4ed8;
            border-color: #2563eb;
            box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4), 0 0 0 6px rgba(59, 130, 246, 0.15);
            transform: translate(50%, -50%) scale(1.18);
        }

        .sword-link {
            position: absolute;
            transform: translate(50%, -50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 40;
            text-decoration: none;
            transition: all 0.3s ease;
        }

        .sword-badge {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border: 2px solid #fbbf24;
            color: #b45309;
            padding: 0.55rem 1.35rem;
            border-radius: 9999px;
            font-weight: 800;
            font-size: 0.95rem;
            white-space: nowrap;
            box-shadow: 0 4px 14px rgba(245, 158, 11, 0.2);
            transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .sword-link:hover .sword-badge {
            background: #fffbeb;
            color: #92400e;
            border-color: #d97706;
            box-shadow: 0 8px 25px rgba(245, 158, 11, 0.35), 0 0 0 4px rgba(245, 158, 11, 0.15);
            transform: scale(1.08);
        }

        .center-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 68%;
            text-align: center;
            z-index: 20;
            opacity: 1;
            transition: opacity 0.25s ease, transform 0.25s ease;
        }

        .center-content.fade-out {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.96);
        }

        .shield-svg, .swords-svg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
        }

        .shield-svg { z-index: 10; }
        .swords-svg { z-index: 0; }
    </style>

    <script src="theme-manager.js"></script>
</head>

<body class="cyber-grid min-h-screen flex flex-col">

    <!-- Floating Theme Toggle Button -->
    <button id="theme-toggle-btn" onclick="toggleTheme()" title="החלף ערכת נושא (רגיל -> כהה -> קריאה)"
        class="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 w-13 h-13 p-3 rounded-2xl flex items-center justify-center text-2xl shadow-lg transition-all duration-300 hover:scale-110 border border-slate-300/60 bg-white/40 backdrop-blur-md text-slate-800"
        style="box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);">
        ☀️
    </button>

    <!-- Top Left Glass Button for Other Courses -->
    <a href="https://all-the-courses.pages.dev/"
        class="absolute top-4 left-4 sm:top-6 sm:left-6 z-50 group block bg-transparent rounded-full p-[3px] transition-all duration-500 hover:shadow-2xl hover:shadow-sky-300/30 hover:-translate-y-1 hover:scale-105 w-32 h-32 sm:w-40 sm:h-40 overflow-hidden"
        title="מעבר לכל הקורסים">

        <!-- Spinning Rainbow Border -->
        <div class="rainbow-spin-bg"></div>

        <!-- Inner Glass Container -->
        <div
            class="bg-white/30 backdrop-blur-xl rounded-full w-full h-full relative z-10 flex flex-col items-center justify-center border border-white/40 hover:bg-white/40 transition-all duration-500 shadow-[0_8px_32px_rgba(255,255,255,0.05)] text-center p-2 overflow-hidden">
            <!-- Silver waves animation layer -->
            <div class="absolute inset-0 silver-waves-bg pointer-events-none z-0"></div>

            <div
                class="w-11 h-11 sm:w-14 sm:h-14 mb-1.5 sm:mb-2 rounded-full bg-white/40 flex items-center justify-center text-sky-700 group-hover:bg-gradient-to-br group-hover:from-sky-400 group-hover:to-indigo-500 group-hover:text-white transition-all duration-500 shadow-inner relative z-20">
                <i data-lucide="library" class="w-5 h-5 sm:w-7 sm:h-7"></i>
            </div>
            <span
                class="text-xs sm:text-sm font-extrabold text-slate-700 group-hover:text-sky-800 transition-colors leading-tight relative z-20">
                לקורסים<br>נוספים
            </span>
        </div>
    </a>

    <!-- Hero Section -->
    <header class="relative w-full flex flex-col items-center justify-center overflow-hidden z-30 pt-20 pb-8 px-4">
        <div class="relative z-10 text-center px-4 w-full flex flex-col items-center max-w-4xl">
            
            <!-- Main Title Glass Bubble -->
            <div
                class="glass-card rounded-3xl px-6 md:px-12 py-8 md:py-10 w-full mb-6 transition-all duration-300 hover:shadow-2xl animate-fade-in-up">
                
                <!-- Pill Badge (Interactive Trigger) -->
                <div id="course-badge"
                    class="inline-flex items-center gap-2 cursor-pointer mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-700 font-bold tracking-wider text-xs sm:text-sm border border-blue-500/20 shadow-sm transition-all duration-300 hover:bg-blue-600 hover:text-white hover:scale-105">
                    <span class="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                    ברוכים הבאים :) לחצו עלי לקבלת מידע על האתר
                </div>

                <!-- Course Title -->
                <h1 class="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-700 to-cyan-600">
                    מבוא לאבטחת המרחב המקוון
                </h1>

                <!-- Subtitle -->
                <p class="text-base md:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
                    ברוכים הבאים לאתר הקורס באבטחת סייבר. כאן תמצאו מפת נושאים חכמה, סיכומי עומק פדגוגיים, שאלות אמריקאיות אינטראקטיביות, מודלי הגנה ותרגול מקיף למבחן!
                </p>
            </div>

            <!-- "Why do we need this course?" Glass Accordion (Hidden by default, shown on click/hover) -->
            <div id="why-course-card"
                class="max-h-0 opacity-0 overflow-hidden w-full transition-all duration-500 ease-in-out">
                <div
                    class="glass-card rounded-2xl shadow-xl px-6 md:px-10 py-6 md:py-8 text-right border border-blue-200/50 mb-6">
                    <h3 class="text-lg md:text-xl font-bold text-slate-800 mb-3 flex items-center justify-start gap-2">
                        <span class="inline-block w-3 h-3 rounded-full bg-blue-600"></span>
                        אז למה צריך אתר לקורס? הסבר קצר על האתר:
                    </h3>
                    <p class="text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                        קורס <strong>מבוא לאבטחת המרחב המקוון</strong> הוא אחד הקורסים המרתקים, הפרקטיים והעשירים ביותר במדעי המחשב. הקורס מקיף קשת רחבה של נושאים קריטיים: מעקרונות יסוד ומשולש ה-CIA, דרך צפנים קלאסיים ומודרניים (AES, RSA, ECC), מנגנוני אימות מתקדמים (Kerberos, OTP), מודלי בקרת גישה (DAC, MAC, RBAC, BLP, Biba), הקשחת מערכות הפעלה, חולשות קוד ואבטחת יישומים (Buffer Overflow, ROP, SQLi, XSS), נוזקות ותולעים, ועד חומות אש (Firewalls) ופרוטוקולי רשת מאובטחים (IPsec, TLS).
                    </p>
                    <p class="text-sm md:text-base text-slate-600 leading-relaxed font-normal mt-3">
                        האתר נבנה בקפידה כדי לרכז את כל חומרי הקורס, להמחיש את המנגנונים בצורה חיה ואינטראקטיבית, ולאפשר לכם לתרגל ולבחון את עצמכם לקראת הבחינה. בהצלחה!
                    </p>
                </div>
            </div>

            <!-- Smooth Scroll Chevron Indicator -->
            <div class="mt-4 animate-bounce cursor-pointer" onclick="document.getElementById('shield-section').scrollIntoView({behavior: 'smooth'})" title="גלול למפת המגן">
                <i data-lucide="chevron-down" class="w-8 h-8 text-blue-600/80"></i>
            </div>
        </div>
    </header>

    <!-- Main Shield Map Section -->
    <section id="shield-section" class="relative w-full max-w-5xl mx-auto px-4 py-8 z-20">
        
        <!-- Header for Shield Section -->
        <div class="text-center mb-8">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-100 text-blue-800 font-bold text-xs tracking-wider mb-2">
                <i data-lucide="shield" class="w-3.5 h-3.5"></i>
                מפת הקורס האינטראקטיבית
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-800">
                מגן הסייבר - ניווט בין פרקי הקורס
            </h2>
            <p class="text-slate-600 text-sm sm:text-base max-w-xl mx-auto mt-1">
                רחפו מעל עמדות ההגנה (מספרי הפרקים) במגן או על חרבות ההכנה למטה כדי לחשוף את תוכן הפרק.
            </p>
        </div>

        <!-- The Shield Visual Container -->
        <div class="shield-container animate-float" id="main-container">
            
            <!-- Swords Layer -->
            <svg class="swords-svg" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <filter id="glow-sword" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>
                
                <!-- Sword 1 (Exam Prep - Handle bottom right) -->
                <g filter="url(#glow-sword)">
                    <line x1="120" y1="120" x2="460" y2="460" stroke="#cbd5e1" stroke-width="15" stroke-linecap="round"/>
                    <line x1="120" y1="120" x2="460" y2="460" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
                    <line x1="420" y1="500" x2="500" y2="420" stroke="#f59e0b" stroke-width="18" stroke-linecap="round"/>
                    <line x1="460" y1="460" x2="530" y2="530" stroke="#b45309" stroke-width="14" stroke-linecap="round"/>
                    <circle cx="530" cy="530" r="18" fill="#fbbf24" stroke="#b45309" stroke-width="4"/>
                </g>

                <!-- Sword 2 (Appendix A / Summary - Handle bottom left) -->
                <g filter="url(#glow-sword)">
                    <line x1="480" y1="120" x2="140" y2="460" stroke="#cbd5e1" stroke-width="15" stroke-linecap="round"/>
                    <line x1="480" y1="120" x2="140" y2="460" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
                    <line x1="100" y1="420" x2="180" y2="500" stroke="#06b6d4" stroke-width="18" stroke-linecap="round"/>
                    <line x1="140" y1="460" x2="70" y2="530" stroke="#0e7490" stroke-width="14" stroke-linecap="round"/>
                    <circle cx="70" cy="530" r="18" fill="#22d3ee" stroke="#0e7490" stroke-width="4"/>
                </g>
            </svg>

            <!-- Shield Layer -->
            <svg class="shield-svg" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                    <linearGradient id="shield-grad" x1="300" y1="50" x2="300" y2="550" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="rgba(255, 255, 255, 0.95)" />
                        <stop offset="50%" stop-color="rgba(239, 246, 255, 0.92)" />
                        <stop offset="100%" stop-color="rgba(219, 234, 254, 0.92)" />
                    </linearGradient>
                </defs>

                <!-- Main Shield Path -->
                <path d="M 300,50 Q 400,50 500,80 C 500,300 450,450 300,550 C 150,450 100,300 100,80 Q 200,50 300,50 Z" 
                      fill="url(#shield-grad)" 
                      stroke="#2563eb" 
                      stroke-width="4" 
                      filter="url(#soft-glow)" />
                      
                <!-- Inner decorative contour line -->
                <path d="M 300,70 Q 390,70 480,95 C 480,290 435,430 300,520 C 165,430 120,290 120,95 Q 210,70 300,70 Z" 
                      fill="none" 
                      stroke="rgba(59, 130, 246, 0.35)" 
                      stroke-width="2" />

                <!-- Tech Grid Lines in Shield Center -->
                <line x1="300" y1="100" x2="300" y2="500" stroke="rgba(59, 130, 246, 0.15)" stroke-width="1.5" stroke-dasharray="4 4" />
                <circle cx="300" cy="290" r="140" fill="none" stroke="rgba(59, 130, 246, 0.12)" stroke-width="1.5" />
            </svg>

            <!-- Central Content Display (Interactive Glass Hub) -->
            <div class="center-content" id="center-display">
                <!-- Pill Badge -->
                <div id="display-badge"
                    class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2 shadow-sm transition-all duration-300"
                    style="background: rgba(37, 99, 235, 0.12); color: #1d4ed8; border: 1px solid rgba(37, 99, 235, 0.2);">
                    <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                    <span id="badge-text">מגן הסייבר</span>
                </div>

                <!-- Title -->
                <h2 id="display-title" class="text-xl sm:text-2xl md:text-3xl font-black text-slate-800 mb-2 leading-tight transition-all duration-300">
                    מערך ההגנה והאבטחה
                </h2>

                <!-- Description Text -->
                <p id="display-text" class="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-[340px] md:max-w-[380px] mx-auto mb-4 font-normal transition-all duration-300">
                    ברוכים הבאים למפת הקורס האינטראקטיבית. רחפו מעל עמדות ההגנה (הפרקים) או חרבות המבחן כדי לצפות בפירוט הנושאים, או לחצו לכניסה ישירה לפרק.
                </p>

                <!-- Action Button -->
                <a id="display-action-btn" href="#chapters-grid"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105">
                    <span id="action-btn-text">לכל פרקי הקורס</span>
                    <i data-lucide="arrow-left" class="w-4 h-4"></i>
                </a>
            </div>

            <!-- Special Sword Links -->
            <!-- Sword 1 Link (Exam Prep - Handle at Bottom Right) -->
            <a href="quiz.html" class="sword-link group" style="left: 88%; top: 88%;" id="link-exam" title="תרגול שאלות אמריקאיות">
                <div class="sword-badge">
                    <i data-lucide="award" class="w-4 h-4 text-amber-500"></i>
                    <span>הכנה למבחן</span>
                </div>
            </a>

            <!-- Sword 2 Link (Appendix A - Handle at Bottom Left) -->
            <a href="appendix_a.html" class="sword-link group" style="left: 12%; top: 88%;" id="link-appendix" title="נספח א' - איומי רשת נוספים">
                <div class="sword-badge" style="border-color: #06b6d4; color: #0891b2;">
                    <i data-lucide="book-open" class="w-4 h-4 text-cyan-500"></i>
                    <span>נספח א'</span>
                </div>
            </a>

            <!-- Nodes injected dynamically via JavaScript -->
            <div id="nodes-container"></div>
        </div>
    </section>

    <!-- Detailed Chapter Cards Grid -->
    <section id="chapters-grid" class="relative w-full max-w-6xl mx-auto px-4 py-12 z-20 mt-6">
        
        <div class="text-center mb-10">
            <h3 class="text-2xl sm:text-3xl font-black text-slate-800 mb-2">
                גישה מהירה לפרקי הקורס ולחומרי הלמידה
            </h3>
            <p class="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
                לחיצה על כל אחד מהכרטיסים תוביל אתכם ישירות לסיכום המלא, השאלות והסימולציות של אותו הפרק.
            </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <!-- Chapter 1 -->
            <a href="chapter_1.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">פרק 1</span>
                        <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="shield-alert" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-blue-600 transition-colors mb-2">
                        סכנות ושיטות להגנה על נתונים
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        משולש ה-CIA, נכסים ואיומים, תוכנית אבטחה, ניהול יומנים (SIEM), והגנת הפרטיות ברשת (Tor, Crowds).
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-blue-600 mt-2">
                    <span>כניסה לפרק 1</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 2 -->
            <a href="chapter_2.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">פרק 2</span>
                        <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="key" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-indigo-600 transition-colors mb-2">
                        כלים קריפטוגרפיים
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        קרקהופס ושנון, צפנים קלאסיים, הצפנה סימטרית (AES, DES), א-סימטרית (RSA, DH, ECC), ופונקציות גיבוב.
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-indigo-600 mt-2">
                    <span>כניסה לפרק 2</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 3 -->
            <a href="chapter_3.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">פרק 3</span>
                        <div class="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="fingerprint" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-purple-600 transition-colors mb-2">
                        בקרת כניסה (אימות הזיהוי)
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        ממדי אימות, אחסון סיסמאות (shadow, SAM), הגנה מפני Rainbow Tables, סיסמאות חד-פעמיות וקרברוס.
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-purple-600 mt-2">
                    <span>כניסה לפרק 3</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 4 -->
            <a href="chapter_4.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-pink-100 text-pink-800">פרק 4</span>
                        <div class="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 group-hover:bg-pink-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="lock" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-pink-600 transition-colors mb-2">
                        בקרת גישה
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        מודל DAC (מטריצה, ACL, C-List), מודל RBAC, ומודלים פורמליים: מודל סודיות BLP, מודל שלמות ביבא וקלארק-ווילסון.
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-pink-600 mt-2">
                    <span>כניסה לפרק 4</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 5 -->
            <a href="chapter_5.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">פרק 5</span>
                        <div class="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="terminal" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-rose-600 transition-colors mb-2">
                        הגנה במערכות הפעלה
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        הגנת זיכרון ותהליכים, בקרת גישה בלינוקס (משתמשים, 9 ביטים, SetUID) ובקרת גישה ב-Windows (SRM, אסימונים).
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-rose-600 mt-2">
                    <span>כניסה לפרק 5</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 6 -->
            <a href="chapter_6.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800">פרק 6</span>
                        <div class="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="bug" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-orange-600 transition-colors mb-2">
                        פגיעות ומתקפות יישום
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        גלישת חוצץ (Buffer Overflow), מנגנוני הגנה (Canary, DEP, ASLR), שרשור ROP, הזרקות פקודה, SQLi ו-XSS.
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-orange-600 mt-2">
                    <span>כניסה לפרק 6</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 7 -->
            <a href="chapter_7.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">פרק 7</span>
                        <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-amber-600 transition-colors mb-2">
                        תוכנות זדוניות (Malware)
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        טרמינולוגיה, וירוסים ותולעים, טכניקות התחמקות (חמקן, פולימורפי), שיטות אנטי-וירוס וארגזי חול (Sandboxing).
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-amber-600 mt-2">
                    <span>כניסה לפרק 7</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>

            <!-- Chapter 8 -->
            <a href="chapter_8.html" class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">פרק 8</span>
                        <div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                            <i data-lucide="network" class="w-5 h-5"></i>
                        </div>
                    </div>
                    <h4 class="text-lg font-black text-slate-800 group-hover:text-emerald-600 transition-colors mb-2">
                        הגנה ברשתות ובאינטרנט
                    </h4>
                    <p class="text-xs text-slate-600 leading-relaxed mb-4">
                        מתקפות מניעת שירות (DoS/DDoS), מערכות גילוי חדירות (IDS/IPS), חומות אש (Firewalls), ופרוטוקולי IPsec ו-TLS.
                    </p>
                </div>
                <div class="flex items-center text-xs font-bold text-emerald-600 mt-2">
                    <span>כניסה לפרק 8</span>
                    <i data-lucide="arrow-left" class="w-3.5 h-3.5 mr-1 transform transition-transform group-hover:-translate-x-1"></i>
                </div>
            </a>
        </div>

        <!-- Extra Modules Banner (Quiz + Appendix) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            
            <!-- Quiz Card -->
            <a href="quiz.html" class="glass-card glass-card-hover rounded-3xl p-8 border-2 border-amber-300/40 relative overflow-hidden group flex flex-col justify-between">
                <div class="relative z-10">
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs mb-3">
                        <i data-lucide="award" class="w-4 h-4 text-amber-600"></i>
                        תרגול מבחנים
                    </div>
                    <h3 class="text-2xl font-black text-slate-800 group-hover:text-amber-700 transition-colors mb-2">
                        מאגר שאלות אמריקאיות ותרגול למבחן
                    </h3>
                    <p class="text-sm text-slate-600 leading-relaxed mb-6 max-w-md">
                        שאלות חזרה אינטראקטיביות בכל פרקי הקורס עם רמזים, פתרונות מלאים ומעקב התקדמות לבחינה.
                    </p>
                </div>
                <div class="relative z-10 flex items-center font-bold text-sm text-amber-700">
                    <span>התחל תרגול שאלות</span>
                    <i data-lucide="arrow-left" class="w-4 h-4 mr-2 transform transition-transform group-hover:-translate-x-2"></i>
                </div>
            </a>

            <!-- Appendix Card -->
            <a href="appendix_a.html" class="glass-card glass-card-hover rounded-3xl p-8 border-2 border-cyan-300/40 relative overflow-hidden group flex flex-col justify-between">
                <div class="relative z-10">
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 text-cyan-900 font-extrabold text-xs mb-3">
                        <i data-lucide="book-marked" class="w-4 h-4 text-cyan-600"></i>
                        נספח א'
                    </div>
                    <h3 class="text-2xl font-black text-slate-800 group-hover:text-cyan-700 transition-colors mb-2">
                        איומי רשת נוספים ושיטות התגוננות
                    </h3>
                    <p class="text-sm text-slate-600 leading-relaxed mb-6 max-w-md">
                        חומר העשרה ותרחישי תקיפה מתקדמים ברשתות מחשבים להרחבת הידע והבנה הוליסטית של אבטחת מידע.
                    </p>
                </div>
                <div class="relative z-10 flex items-center font-bold text-sm text-cyan-700">
                    <span>מעבר לנספח א'</span>
                    <i data-lucide="arrow-left" class="w-4 h-4 mr-2 transform transition-transform group-hover:-translate-x-2"></i>
                </div>
            </a>
        </div>
    </section>

    <!-- Footer Section -->
    <footer class="bg-transparent pb-10 relative z-30 mt-auto pt-10">
        <div class="container mx-auto px-4 flex flex-col items-center">

            <h4 class="text-center text-slate-500 font-extrabold text-xs uppercase tracking-widest mb-4">
                קישורים מהירים ויצירת קשר
            </h4>

            <!-- Social / Network Glass Buttons -->
            <div class="flex justify-center items-center gap-5 mb-8">
                <!-- LinkedIn -->
                <a href="https://linkedin.com/in/yair-kurtzman-382417247" target="_blank" title="LinkedIn"
                    class="group w-12 h-12 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-sm border border-white/50 hover:border-sky-400 hover:bg-sky-500/20 hover:shadow-lg hover:-translate-y-1.5 hover:scale-105 transition-all duration-300 text-slate-600">
                    <svg class="w-5 h-5 group-hover:text-sky-600 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                        <path fill-rule="evenodd"
                            d="M12.51 8.796v1.697a3.738 3.738 0 0 1 3.288-1.684c3.455 0 4.202 2.16 4.202 4.97V19.5h-3.2v-5.072c0-1.21-.244-2.766-2.128-2.766-1.827 0-2.139 1.317-2.139 2.676V19.5h-3.19V8.796h3.168ZM7.2 6.106a1.61 1.61 0 0 1-1.61 1.61h-.022A1.61 1.61 0 0 1 3.96 6.106a1.61 1.61 0 1 1 3.24 0ZM7.18 19.5H4V8.796h3.18V19.5Z"
                            clip-rule="evenodd" />
                    </svg>
                </a>

                <!-- GitHub -->
                <a href="https://github.com/7267134-boop" target="_blank" title="GitHub"
                    class="group w-12 h-12 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-sm border border-white/50 hover:border-slate-800 hover:bg-slate-800/20 hover:shadow-lg hover:-translate-y-1.5 hover:scale-105 transition-all duration-300 text-slate-600">
                    <svg class="w-5 h-5 group-hover:text-slate-800 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                        <path fill-rule="evenodd"
                            d="M12.006 2a9.847 9.847 0 0 0-6.484 2.44 10.32 10.32 0 0 0-3.393 6.17 10.48 10.48 0 0 0 1.317 6.955 10.045 10.045 0 0 0 5.4 4.418c.504.095.683-.223.683-.494 0-.245-.01-1.052-.014-1.908-2.78.62-3.366-1.21-3.366-1.21a2.711 2.711 0 0 0-1.11-1.5c-.907-.637.07-.621.07-.621.995.076 1.52 1.05 1.52 1.05a2.12 2.12 0 0 0 2.895.845 2.146 2.146 0 0 1 .637-1.378c-2.22-.26-4.554-1.144-4.554-5.06a3.94 3.94 0 0 1 1.04-2.72 3.73 3.73 0 0 1 .1-2.68s.84-.277 2.75 1.05a9.42 9.42 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05a3.73 3.73 0 0 1 .1 2.68 3.94 3.94 0 0 1 1.04 2.72c0 3.926-2.338 4.8-4.564 5.05.334.298.63.882.63 1.776 0 1.282-.012 2.316-.012 2.632 0 .274.177.595.688.491a10.046 10.046 0 0 0 5.394-4.42A10.48 10.48 0 0 0 22 10.606a10.318 10.318 0 0 0-3.4-6.166A9.845 9.845 0 0 0 12.006 2Z"
                            clip-rule="evenodd" />
                    </svg>
                </a>

                <!-- WhatsApp -->
                <a href="https://wa.me/972586736525" target="_blank" title="WhatsApp"
                    class="group w-12 h-12 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-sm border border-white/50 hover:border-green-400 hover:bg-green-500/20 hover:shadow-lg hover:-translate-y-1.5 hover:scale-105 transition-all duration-300 text-slate-600">
                    <svg class="w-5 h-5 group-hover:text-green-600 transition-colors" fill="currentColor" viewBox="0 0 448 512">
                        <path
                            d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                    </svg>
                </a>
            </div>

            <!-- Author & Academic Notice -->
            <div class="max-w-2xl text-center px-4">
                <p class="text-slate-600 text-sm md:text-base leading-relaxed mb-3 font-semibold">
                    למידה פוריה ובהצלחה רבה בבחינה! <br>
                    האתר נועד לסייע בהבנה הוליסטית של עקרונות אבטחת הסייבר.
                </p>
                <div class="w-16 h-1 bg-blue-400/30 mx-auto rounded-full mb-3"></div>
                <p class="text-slate-500 text-xs">
                    © כל הזכויות על חומרי הלימוד והבחינות שמורות לאוניברסיטה הפתוחה. האתר מיועד לשימושם הלימודי של הסטודנטים בקורס.
                </p>
            </div>
        </div>
    </footer>

    <!-- Interactive Shield & Hub Script -->
    <script>
        // Chapter & Content Data
        const contentData = {
            default: {
                badge: "מגן הסייבר",
                badgeColor: "#2563eb",
                title: "מערך ההגנה והאבטחה",
                desc: "ברוכים הבאים למפת הקורס האינטראקטיבית. רחפו מעל עמדות ההגנה (הפרקים) או חרבות המבחן כדי לצפות בפירוט הנושאים, או לחצו לכניסה ישירה לפרק.",
                link: "#chapters-grid",
                linkText: "לכל פרקי הקורס"
            },
            chapters: [
                {
                    id: 1,
                    num: "1",
                    title: "סכנות ושיטות להגנה על נתונים",
                    badge: "פרק 1: יסודות האבטחה",
                    badgeColor: "#0284c7",
                    desc: "משולש ה-CIA (סודיות, שלמות, זמינות), מודל הנכסים והאיומים, שיטות הגנה וניהול (SIEM, יומנים), והגנת הפרטיות ברשת (Tor, Crowds, P3P).",
                    link: "chapter_1.html"
                },
                {
                    id: 2,
                    num: "2",
                    title: "כלים קריפטוגרפיים",
                    badge: "פרק 2: קריפטוגרפיה",
                    badgeColor: "#4f46e5",
                    desc: "עקרונות קרקהופס ושנון, צפנים קלאסיים, הצפנה סימטרית (DES, 3DES, AES), מצבי פעולה (ECB, CBC), הצפנה א-סימטרית (RSA, Diffie-Hellman), ופונקציות גיבוב/חתימה דיגיטלית.",
                    link: "chapter_2.html"
                },
                {
                    id: 3,
                    num: "3",
                    title: "בקרת כניסה (אימות הזיהוי)",
                    badge: "פרק 3: אימות זיהוי",
                    badgeColor: "#7c3aed",
                    desc: "ארבעת ממדי האימות (MFA), אחסון סיסמאות (shadow, SAM, NTLM), שיטות Salt & Pepper, סיסמאות חד-פעמיות (OTP/Lamport), ופרוטוקולי Needham-Schroeder וקרברוס (Kerberos).",
                    link: "chapter_3.html"
                },
                {
                    id: 4,
                    num: "4",
                    title: "בקרת גישה",
                    badge: "פרק 4: בקרת גישה",
                    badgeColor: "#db2777",
                    desc: "רכיבי מודל ההגנה (Subject, Object), מודל DAC (מטריצת גישה, ACL, C-List), מודל RBAC (תפקידים והפרדת סמכויות), ומודלים פורמליים: BLP (סודיות), ביבא (שלמות), וקלארק-ווילסון.",
                    link: "chapter_4.html"
                },
                {
                    id: 5,
                    num: "5",
                    title: "הגנה במערכות הפעלה",
                    badge: "פרק 5: הגנת OS",
                    badgeColor: "#e11d48",
                    desc: "מנגנוני הגנת יסוד (זיכרון, תהליכים, קבצים), בקרת גישה בלינוקס (משתמשים, 9 ביטים, SetUID/SetGID), ובקרת גישה ב-Windows (SRM, LSA, אסימון אבטחה, DACL/SACL).",
                    link: "chapter_5.html"
                },
                {
                    id: 6,
                    num: "6",
                    title: "פגיעות ומתקפות יישום",
                    badge: "פרק 6: חולשות יישומים",
                    badgeColor: "#ea580c",
                    desc: "גלישת חוצץ (Buffer Overflow) ומנגנוני הגנה (Canary, DEP/NX, ASLR), עקיפת DEP באמצעות ROP, החדרת פקודות מערכת, הזרקות SQL (SQLi), ומתקפות XSS (Stored / Reflected).",
                    link: "chapter_6.html"
                },
                {
                    id: 7,
                    num: "7",
                    title: "תוכנות זדוניות (Malware)",
                    badge: "פרק 7: נוזקות",
                    badgeColor: "#d97706",
                    desc: "מנגנוני פעולה של וירוסים ותולעים, טכניקות התחמקות (חמקן, פולימורפי), שיטות אנטי-וירוס (חתימות, בדיקת שלמות), וארגזי חול (Sandboxing).",
                    link: "chapter_7.html"
                },
                {
                    id: 8,
                    num: "8",
                    title: "הגנה ברשתות ובאינטרנט",
                    badge: "פרק 8: אבטחת רשת",
                    badgeColor: "#059669",
                    desc: "מתקפות מניעת שירות (DoS/DDoS, SYN Flood), מערכות גילוי חדירות (IDS/IPS - HIDS מול NIDS), חומות אש (Firewalls - Stateless, Stateful, WAF), ופרוטוקולים מאובטחים (IPsec, SSL/TLS).",
                    link: "chapter_8.html"
                }
            ],
            exam: {
                badge: "הכנה למבחן",
                badgeColor: "#d97706",
                title: "מאגר שאלות אמריקאיות ותרגול למבחן",
                desc: "מערכת תרגול שאלות אינטראקטיבית עם משוב מיידי, רמזים, הסברים מפורטים ומעקב ביצועים להצלחה מרבית בבחינה.",
                link: "quiz.html",
                linkText: "למערכת התרגול"
            },
            appendix: {
                badge: "נספח א'",
                badgeColor: "#0891b2",
                title: "נספח א': איומי רשת נוספים",
                desc: "הרחבה מעמיקה על מגוון איומי סייבר מתקדמים, תרחישי תקיפה מורכבים ברשתות וטכניקות התגוננות משלימות.",
                link: "appendix_a.html",
                linkText: "לקריאת נספח א'"
            }
        };

        // Node Positions around the shield edge [% from Left, % from Top]
        // Symmetrical 4-on-Right and 4-on-Left
        const nodePositions = [
            [82, 17],  // Chapter 1: Top Right Edge
            [85, 38],  // Chapter 2: Upper Right Curve
            [78, 60],  // Chapter 3: Mid-Lower Right Curve
            [64, 79],  // Chapter 4: Lower Right Slope
            [36, 79],  // Chapter 5: Lower Left Slope
            [22, 60],  // Chapter 6: Mid-Lower Left Curve
            [15, 38],  // Chapter 7: Upper Left Curve
            [18, 17]   // Chapter 8: Top Left Edge
        ];

        document.addEventListener('DOMContentLoaded', () => {
            // Initialize Lucide Icons
            if (window.lucide) {
                lucide.createIcons();
            }

            const container = document.getElementById('nodes-container');
            const displayTitle = document.getElementById('display-title');
            const displayText = document.getElementById('display-text');
            const displayBadge = document.getElementById('display-badge');
            const badgeText = document.getElementById('badge-text');
            const actionBtn = document.getElementById('display-action-btn');
            const actionBtnText = document.getElementById('action-btn-text');
            const centerDisplay = document.getElementById('center-display');
            let debounceTimer;

            // Function to smoothly update the central glass display
            function updateCenter(item) {
                centerDisplay.classList.add('fade-out');

                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    displayTitle.textContent = item.title;
                    displayText.textContent = item.desc;
                    badgeText.textContent = item.badge;
                    actionBtn.href = item.link;
                    actionBtnText.textContent = item.linkText || ("כניסה לפרק " + (item.num || ""));
                    
                    if (item.badgeColor) {
                        displayBadge.style.backgroundColor = item.badgeColor + '1a';
                        displayBadge.style.color = item.badgeColor;
                        displayBadge.style.borderColor = item.badgeColor + '40';
                        actionBtn.style.backgroundColor = item.badgeColor;
                    }

                    centerDisplay.classList.remove('fade-out');
                    if (window.lucide) lucide.createIcons();
                }, 130);
            }

            // Generate the 8 Chapter Nodes dynamically
            contentData.chapters.forEach((chapter, index) => {
                const pos = nodePositions[index];
                const nodeLink = document.createElement('a');
                nodeLink.href = chapter.link;
                nodeLink.className = 'chapter-node';
                nodeLink.style.left = pos[0] + '%';
                nodeLink.style.top = pos[1] + '%';
                nodeLink.textContent = chapter.num;
                nodeLink.style.borderColor = chapter.badgeColor;
                nodeLink.style.color = chapter.badgeColor;
                nodeLink.title = chapter.title;

                // Hover & Interaction
                nodeLink.addEventListener('mouseenter', () => {
                    updateCenter(chapter);
                    nodeLink.classList.add('active');
                });

                nodeLink.addEventListener('mouseleave', () => {
                    updateCenter(contentData.default);
                    nodeLink.classList.remove('active');
                });

                container.appendChild(nodeLink);
            });

            // Sword Interactions
            const linkExam = document.getElementById('link-exam');
            const linkAppendix = document.getElementById('link-appendix');

            if (linkExam) {
                linkExam.addEventListener('mouseenter', () => updateCenter(contentData.exam));
                linkExam.addEventListener('mouseleave', () => updateCenter(contentData.default));
            }

            if (linkAppendix) {
                linkAppendix.addEventListener('mouseenter', () => updateCenter(contentData.appendix));
                linkAppendix.addEventListener('mouseleave', () => updateCenter(contentData.default));
            }

            // Accordion Hover & Click Logic for Course Explanation Badge
            const badge = document.getElementById('course-badge');
            const card = document.getElementById('why-course-card');
            if (badge && card) {
                badge.addEventListener('mouseenter', () => {
                    card.classList.remove('max-h-0', 'opacity-0');
                    card.classList.add('max-h-[600px]', 'opacity-100');
                });
                badge.addEventListener('mouseleave', () => {
                    card.classList.remove('max-h-[600px]', 'opacity-100');
                    card.classList.add('max-h-0', 'opacity-0');
                });
                badge.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isHidden = card.classList.contains('max-h-0');
                    if (isHidden) {
                        card.classList.remove('max-h-0', 'opacity-0');
                        card.classList.add('max-h-[600px]', 'opacity-100');
                    } else {
                        card.classList.remove('max-h-[600px]', 'opacity-100');
                        card.classList.add('max-h-0', 'opacity-0');
                    }
                });
            }
        });
    </script>
</body>

</html>
"@

[System.IO.File]::WriteAllText("index.html", $html, [System.Text.Encoding]::UTF8)
Write-Output "index.html created successfully! File size: $((Get-Item index.html).Length) bytes"
