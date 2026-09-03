/**
 * Deep Simulation: TCP/IP Model (DoD) vs OSI
 * Module: sim_4_2_tcpip.js
 */

const TCPIPSimConfig = {
    containerId: 'deep-sim-tcpip-container',
    version: '1.0.0'
};

const INLINE_STYLES_TCPIP = `
    .tcpip-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .model-col { display: flex; flex-direction: column-reverse; gap: 8px; width: 100%; max-width: 200px; }
    
    .model-box { border: 1px solid #334155; border-radius: 6px; padding: 1rem; display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: bold; position: relative; transition: all 0.3s; text-align: center; }
    
    .osi-box { background: rgba(30,41,59,0.5); border-left: 4px solid #64748b; }
    .tcpip-box { background: rgba(15,23,42,0.8); border-right: 4px solid #3b82f6; box-shadow: 0 4px 6px rgba(0,0,0,0.3); }
    
    .mapping-line { position: absolute; height: 2px; background: #475569; z-index: 0; left: 100%; top: 50%; transform-origin: left center; width: 0; transition: width 0.5s ease-out; }
    .mapping-line.active { background: #3b82f6; box-shadow: 0 0 10px #3b82f6; width: 120px; }
    
    .proto-badge { background: #1e293b; border: 1px solid #475569; font-size: 0.7rem; padding: 2px 6px; border-radius: 4px; margin: 2px; display: inline-block; font-family: monospace; }
`;

class DeepTCPIPSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_TCPIP;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="tcpip-root rounded-3xl shadow-2xl border border-slate-700 flex flex-col p-6">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-network-wired text-blue-500"></i> מודל TCP/IP (המודל המעשי)</h2>
                <p class="text-slate-400 mb-6 text-sm">מודל ה-OSI הוא תיאורטי ונועד להוראה. בפועל, רשת האינטרנט עובדת לפי מודל TCP/IP (מודל משרד ההגנה האמריקאי - DoD), אשר מאחד את שבע השכבות של OSI לארבע שכבות פרקטיות בלבד.</p>

                <div class="flex-1 bg-slate-900 border border-slate-700 rounded-2xl p-8 relative flex justify-center gap-32">
                    
                    <!-- Left: OSI -->
                    <div class="flex flex-col items-center z-10">
                        <h3 class="text-slate-400 font-bold mb-4 border-b border-slate-600 pb-2">מודל OSI (7 שכבות)</h3>
                        <div class="model-col" id="col-osi">
                            <div class="model-box osi-box h-[60px]" style="border-left-color: #64748b" id="osi-1">
                                <span>1. Physical</span>
                                <div class="mapping-line" id="line-1"></div>
                            </div>
                            <div class="model-box osi-box h-[60px]" style="border-left-color: #f59e0b" id="osi-2">
                                <span>2. Data Link</span>
                                <div class="mapping-line" id="line-2"></div>
                            </div>
                            <div class="model-box osi-box h-[80px]" style="border-left-color: #10b981" id="osi-3">
                                <span>3. Network</span>
                                <div class="mapping-line" id="line-3"></div>
                            </div>
                            <div class="model-box osi-box h-[80px]" style="border-left-color: #3b82f6" id="osi-4">
                                <span>4. Transport</span>
                                <div class="mapping-line" id="line-4"></div>
                            </div>
                            <div class="model-box osi-box h-[50px]" style="border-left-color: #d946ef" id="osi-5">
                                <span>5. Session</span>
                                <div class="mapping-line" id="line-5"></div>
                            </div>
                            <div class="model-box osi-box h-[50px]" style="border-left-color: #a855f7" id="osi-6">
                                <span>6. Presentation</span>
                                <div class="mapping-line" id="line-6"></div>
                            </div>
                            <div class="model-box osi-box h-[50px]" style="border-left-color: #8b5cf6" id="osi-7">
                                <span>7. Application</span>
                                <div class="mapping-line" id="line-7"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: TCP/IP -->
                    <div class="flex flex-col items-center z-10">
                        <h3 class="text-blue-400 font-bold mb-4 border-b border-blue-800 pb-2">מודל TCP/IP (4 שכבות)</h3>
                        <div class="model-col" id="col-tcpip">
                            
                            <!-- Network Access -->
                            <div class="model-box tcpip-box h-[128px] justify-center cursor-pointer hover:bg-slate-800" data-target="net-access" id="tcp-1">
                                <span class="text-blue-300">1. Network Access</span>
                                <div class="mt-2">
                                    <span class="proto-badge">Ethernet</span>
                                    <span class="proto-badge">MAC</span>
                                    <span class="proto-badge">Wi-Fi</span>
                                </div>
                            </div>
                            
                            <!-- Internet -->
                            <div class="model-box tcpip-box h-[80px] justify-center cursor-pointer hover:bg-slate-800" data-target="internet" id="tcp-2">
                                <span class="text-emerald-400">2. Internet</span>
                                <div class="mt-2">
                                    <span class="proto-badge">IPv4/v6</span>
                                    <span class="proto-badge">ICMP</span>
                                </div>
                            </div>

                            <!-- Transport -->
                            <div class="model-box tcpip-box h-[80px] justify-center cursor-pointer hover:bg-slate-800" data-target="transport" id="tcp-3">
                                <span class="text-purple-400">3. Transport</span>
                                <div class="mt-2">
                                    <span class="proto-badge">TCP</span>
                                    <span class="proto-badge">UDP</span>
                                </div>
                            </div>

                            <!-- Application -->
                            <div class="model-box tcpip-box h-[166px] justify-center cursor-pointer hover:bg-slate-800" data-target="app" id="tcp-4">
                                <span class="text-rose-400">4. Application</span>
                                <div class="mt-2 text-center w-full max-w-[150px]">
                                    <span class="proto-badge">HTTP/S</span>
                                    <span class="proto-badge">DNS</span>
                                    <span class="proto-badge">FTP</span>
                                    <span class="proto-badge">SMTP</span>
                                    <span class="proto-badge">SSH</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    <!-- Info Panel (Absolute) -->
                    <div class="absolute left-8 top-1/2 -translate-y-1/2 w-64 bg-slate-800 border border-slate-600 rounded-xl p-4 shadow-2xl opacity-0 transition-opacity pointer-events-none" id="tcpip-info-panel">
                        <h4 class="font-bold text-white mb-2 pb-1 border-b border-slate-600" id="info-title">Title</h4>
                        <p class="text-sm text-slate-300" id="info-desc">Desc</p>
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        const resetLines = () => {
            document.querySelectorAll('.mapping-line').forEach(l => {
                l.classList.remove('active');
                l.style.transform = 'rotate(0deg)';
                l.style.width = '0';
            });
            document.querySelectorAll('.osi-box').forEach(b => {
                b.style.opacity = '0.3';
                b.style.transform = 'scale(0.95)';
            });
        };

        const getAngle = (l1, l2) => {
            const rect1 = l1.getBoundingClientRect();
            const rect2 = l2.getBoundingClientRect();
            const x1 = rect1.right;
            const y1 = rect1.top + rect1.height / 2;
            const x2 = rect2.left;
            const y2 = rect2.top + rect2.height / 2;
            
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            
            return { dist, angle };
        };

        const activateMapping = (osiIndexes, tcpNode, title, desc) => {
            resetLines();
            
            const tNode = document.getElementById(tcpNode);
            
            osiIndexes.forEach(idx => {
                const oNode = document.getElementById(`osi-${idx}`);
                const line = document.getElementById(`line-${idx}`);
                
                oNode.style.opacity = '1';
                oNode.style.transform = 'scale(1.05)';
                
                const {dist, angle} = getAngle(oNode, tNode);
                
                line.style.width = `${dist}px`;
                line.style.transform = `rotate(${angle}deg)`;
                line.classList.add('active');
            });

            // Show Info
            const info = document.getElementById('tcpip-info-panel');
            document.getElementById('info-title').innerText = title;
            document.getElementById('info-desc').innerText = desc;
            info.classList.remove('opacity-0');
        };

        // Network Access
        document.getElementById('tcp-1').addEventListener('mouseenter', () => {
            activateMapping([1, 2], 'tcp-1', 'Network Access', 'במודל TCP/IP, אין צורך להפריד בין הכבל הפיזי (L1) לאופן השליחה של מסגרות MAC (L2) כיוון שהם קשורים קשר הדוק לטכנולוגיית התשתית (למשל כרטיס רשת שמטפל בשניהם).');
        });
        
        // Internet
        document.getElementById('tcp-2').addEventListener('mouseenter', () => {
            activateMapping([3], 'tcp-2', 'Internet', 'מקבילה ישירה לשכבת הרשת ב-OSI. אחראית לניתוב פאקטות בין רשתות (IP Routing) דרך נתבים. זוהי השכבה החשובה ביותר במודל שמאפשרת לאינטרנט כולו לעבוד.');
        });

        // Transport
        document.getElementById('tcp-3').addEventListener('mouseenter', () => {
            activateMapping([4], 'tcp-3', 'Transport', 'מקבילה ישירה. מספקת אמינות, סדר והעברה נכונה של הנתונים בעזרת TCP (מבוסס קשר, מוודא הגעה) או UDP (זורק לרשת ללא וידוא הגעה כמו בסטרימינג).');
        });

        // Application
        document.getElementById('tcp-4').addEventListener('mouseenter', () => {
            activateMapping([5, 6, 7], 'tcp-4', 'Application', 'מודל TCP/IP מאחד את שכבות הייצוג, השיחה והאפליקציה לשכבה אחת גדולה. הסיבה: לרוב, תוכנה בודדת (כמו דפדפן) אחראית גם לנהל את השיחה, גם להצפין (TLS), וגם לפרש את ה-HTTP.');
        });

        // Clear on mouse leave from the whole container
        document.getElementById('col-tcpip').addEventListener('mouseleave', () => {
            resetLines();
            document.querySelectorAll('.osi-box').forEach(b => {
                b.style.opacity = '1';
                b.style.transform = 'scale(1)';
            });
            document.getElementById('tcpip-info-panel').classList.add('opacity-0');
        });
    }
}

window.DeepTCPIPSimulator = DeepTCPIPSimulator;
