/**
 * Deep Simulation: OSI 7 Layers Model (Encapsulation)
 * Module: sim_4_1_osi.js
 */

const OSISimConfig = {
    containerId: 'deep-sim-osi-container',
    version: '1.0.0'
};

const INLINE_STYLES_OSI = `
    .osi-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 700px; }
    
    .osi-stack { display: flex; flex-direction: column-reverse; gap: 4px; width: 250px; }
    
    .osi-layer { background: #1e293b; border: 1px solid #334155; border-radius: 4px; padding: 0.5rem; display: flex; align-items: center; justify-content: space-between; font-weight: bold; font-size: 0.9rem; transition: all 0.3s; position: relative; cursor: pointer; }
    .osi-layer:hover { background: #334155; transform: translateX(-5px); }
    .osi-layer.active { border-color: #3b82f6; box-shadow: 0 0 15px rgba(59,130,246,0.3); background: #1e3a8a; }
    
    .osi-num { background: #0f172a; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; color: #94a3b8; }
    
    .packet-view { display: flex; align-items: center; justify-content: flex-end; gap: 2px; height: 60px; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px; border: 1px dashed #475569; overflow: hidden; width: 100%; direction: ltr; }
    .packet-chunk { display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: monospace; font-size: 0.7rem; font-weight: bold; border-radius: 4px; border: 1px solid rgba(255,255,255,0.2); color: white; padding: 2px 5px; height: 100%; animation: popIn 0.3s ease-out; position: relative; }
    
    @keyframes popIn { 0% { transform: scale(0); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
    
    .p-payload { background: #ec4899; min-width: 150px; }
    .p-l7 { background: #8b5cf6; }
    .p-l6 { background: #a855f7; }
    .p-l5 { background: #d946ef; }
    .p-l4 { background: #3b82f6; }
    .p-l3 { background: #10b981; }
    .p-l2 { background: #f59e0b; }
    .p-l2-fcs { background: #ea580c; }
    .p-l1 { background: #64748b; letter-spacing: 2px; }
`;

class DeepOSISimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        
        this.layers = [
            { num: 1, name: 'Physical (פיזית)', color: '#64748b', desc: 'העברת ביטים חשמליים/אופטיים על גבי הכבל (0 ו-1).', pdu: 'Bit', proto: 'Ethernet Cable, Fiber, Wi-Fi' },
            { num: 2, name: 'Data Link (ערוץ נתונים)', color: '#f59e0b', desc: 'תקשורת בתוך אותה רשת מקומית (LAN) מבוססת כתובות MAC. מוודא אמינות פיזית.', pdu: 'Frame', proto: 'Ethernet (MAC), ARP, Switch' },
            { num: 3, name: 'Network (רשת)', color: '#10b981', desc: 'ניתוב (Routing) מידע בין רשתות שונות מבוסס כתובות IP.', pdu: 'Packet', proto: 'IPv4, IPv6, ICMP, Router' },
            { num: 4, name: 'Transport (תעבורה)', color: '#3b82f6', desc: 'אמינות קצה-לקצה. מחלק נתונים למקטעים מבוסס Port.', pdu: 'Segment / Datagram', proto: 'TCP (אמין), UDP (מהיר)' },
            { num: 5, name: 'Session (שיחה)', color: '#d946ef', desc: 'ניהול השיחה בין אפליקציות (הקמה, תחזוקה, ניתוק).', pdu: 'Data', proto: 'NetBIOS, PPTP' },
            { num: 6, name: 'Presentation (ייצוג)', color: '#a855f7', desc: 'הצפנה (SSL/TLS), דחיסה ותרגום פורמטים (ASCII/JPEG).', pdu: 'Data', proto: 'SSL/TLS, JPEG, ASCII' },
            { num: 7, name: 'Application (אפליקציה)', color: '#8b5cf6', desc: 'ממשק התקשורת של התוכנה עצמה מול הרשת.', pdu: 'Data', proto: 'HTTP, HTTPS, FTP, DNS, SMTP' }
        ];

        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_OSI;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        let layersHtml = '';
        this.layers.forEach(l => {
            layersHtml += `
                <div class="osi-layer border-l-4" style="border-left-color: ${l.color}" data-layer="${l.num}">
                    <div class="osi-num">${l.num}</div>
                    <div class="text-right flex-1 ml-4 mr-2">${l.name}</div>
                </div>
            `;
        });

        this.container.innerHTML = `
            <div class="osi-root rounded-3xl shadow-2xl border border-slate-700 flex flex-col p-6">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-layer-group text-blue-500"></i> מודל שבע השכבות (OSI Model)</h2>
                <p class="text-slate-400 mb-6 text-sm">מודל קונספטואלי לתקשורת מחשבים. נתונים יורדים משכבה 7 ל-1 אצל השולח (הכמסה - Encapsulation) ועולים מ-1 ל-7 אצל המקבל (Decapsulation).</p>

                <div class="flex flex-col lg:flex-row gap-8 flex-1">
                    
                    <!-- Left: Sender Stack -->
                    <div class="flex flex-col items-center">
                        <div class="text-blue-400 font-bold mb-2"><i class="fas fa-desktop"></i> מחשב שולח</div>
                        <div class="osi-stack" id="stack-sender">
                            ${layersHtml}
                        </div>
                    </div>

                    <!-- Middle: Data Flow -->
                    <div class="flex-1 flex flex-col gap-4 min-w-[300px]">
                        
                        <div class="bg-slate-800 border border-slate-600 rounded-xl p-4 min-h-[150px] transition-all" id="layer-info-box">
                            <h3 class="text-xl font-bold text-slate-300 mb-2">לחץ על שכבה או על הפעל אנימציה</h3>
                            <p class="text-sm text-slate-400">המודל עוזר בפתרון תקלות. אם אין פינג (L3), אין טעם לבדוק את הדפדפן (L7).</p>
                        </div>

                        <div class="bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col justify-center gap-2">
                            <div class="text-xs text-slate-400 font-bold mb-1">הכמסת נתונים (Encapsulation) בזמן אמת:</div>
                            <div class="packet-view" id="packet-visualizer">
                                <div class="packet-chunk p-payload">USER DATA (HTTP)</div>
                            </div>
                        </div>

                        <button class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-600/30 mt-auto" id="btn-anim-osi">
                            <i class="fas fa-play"></i> התחל אנימציית העברת נתונים
                        </button>
                    </div>

                    <!-- Right: Receiver Stack -->
                    <div class="flex flex-col items-center">
                        <div class="text-emerald-400 font-bold mb-2"><i class="fas fa-server"></i> שרת יעד</div>
                        <div class="osi-stack opacity-50 grayscale" id="stack-receiver">
                            ${layersHtml}
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        document.querySelectorAll('#stack-sender .osi-layer').forEach(el => {
            el.addEventListener('click', (e) => {
                this.showLayerInfo(e.currentTarget.dataset.layer);
            });
        });
        
        document.getElementById('btn-anim-osi').addEventListener('click', (e) => {
            if(e.currentTarget.disabled) return;
            e.currentTarget.disabled = true;
            this.runAnimation();
        });
    }

    showLayerInfo(numStr) {
        const num = parseInt(numStr);
        const l = this.layers.find(x => x.num === num);
        if(!l) return;

        // Reset active states
        document.querySelectorAll('.osi-layer').forEach(el => el.classList.remove('active'));
        
        // Set active on sender side for demo
        const sEl = document.querySelector(`#stack-sender .osi-layer[data-layer="${num}"]`);
        if(sEl) sEl.classList.add('active');

        const box = document.getElementById('layer-info-box');
        box.style.borderColor = l.color;
        
        box.innerHTML = `
            <div class="flex items-center gap-2 mb-2">
                <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shadow-lg" style="background: ${l.color}">${l.num}</div>
                <h3 class="text-xl font-bold text-white" style="color: ${l.color}">${l.name}</h3>
            </div>
            <p class="text-sm text-slate-300 mb-3">${l.desc}</p>
            <div class="grid grid-cols-2 gap-4 text-xs">
                <div class="bg-slate-900 p-2 rounded border border-slate-700">
                    <span class="text-slate-500 block mb-1">יחידת מידע (PDU):</span>
                    <strong class="text-white">${l.pdu}</strong>
                </div>
                <div class="bg-slate-900 p-2 rounded border border-slate-700">
                    <span class="text-slate-500 block mb-1">פרוטוקולים נפוצים:</span>
                    <strong class="text-white">${l.proto}</strong>
                </div>
            </div>
        `;
    }

    async runAnimation() {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const pkt = document.getElementById('packet-visualizer');
        const box = document.getElementById('layer-info-box');
        const btn = document.getElementById('btn-anim-osi');
        
        const rStack = document.getElementById('stack-receiver');
        const sStack = document.getElementById('stack-sender');

        // Reset
        pkt.innerHTML = '<div class="packet-chunk p-payload">USER DATA</div>';
        rStack.classList.add('opacity-50', 'grayscale');
        
        // --- SENDER (Encapsulation) L7 down to L1 ---
        box.innerHTML = `<h3 class="text-xl font-bold text-blue-400">תהליך Encapsulation (שולח)</h3><p class="text-sm text-slate-400">נתונים יורדים משכבה 7 למטה. כל שכבה מוסיפה 'ראש' (Header) משלה, כמו מעטפה בתוך מעטפה.</p>`;
        
        for(let i=7; i>=1; i--) {
            this.showLayerInfo(i);
            
            if(i === 7 || i === 6 || i === 5) {
                // Application/Presentation/Session mostly manipulate the payload
                pkt.innerHTML = `<div class="packet-chunk p-l${i}">L${i} HDR</div>` + pkt.innerHTML;
            } else if (i === 4) {
                pkt.innerHTML = `<div class="packet-chunk p-l4">TCP HDR<br><span class="text-[8px] font-normal">Ports</span></div>` + pkt.innerHTML;
            } else if (i === 3) {
                pkt.innerHTML = `<div class="packet-chunk p-l3">IP HDR<br><span class="text-[8px] font-normal">IP Addr</span></div>` + pkt.innerHTML;
            } else if (i === 2) {
                // L2 adds Header AND Trailer (FCS)
                pkt.innerHTML = `<div class="packet-chunk p-l2">ETH HDR<br><span class="text-[8px] font-normal">MAC Addr</span></div>` + pkt.innerHTML;
                pkt.innerHTML += `<div class="packet-chunk p-l2-fcs">FCS<br><span class="text-[8px] font-normal">Trailer</span></div>`;
            } else if (i === 1) {
                pkt.innerHTML = `<div class="packet-chunk p-l1 w-full text-[10px]">0101100101010111...</div>`;
            }
            await sleep(1000);
        }

        // --- NETWORK TRANSMISSION ---
        box.innerHTML = `<h3 class="text-xl font-bold text-yellow-400">שידור פיזי</h3><p class="text-sm text-slate-400">הביטים עוברים בכבל רשת (נחושת) או סיב אופטי מצד לצד.</p>`;
        pkt.style.justifyContent = 'flex-start'; // simulate moving across
        await sleep(1500);
        pkt.style.justifyContent = 'flex-end'; // reset for receiver
        
        // --- RECEIVER (Decapsulation) L1 up to L7 ---
        sStack.classList.add('opacity-50', 'grayscale');
        rStack.classList.remove('opacity-50', 'grayscale');
        
        box.innerHTML = `<h3 class="text-xl font-bold text-emerald-400">תהליך Decapsulation (יעד)</h3><p class="text-sm text-slate-400">השרת המקבל מעלה את הנתונים משכבה 1 למעלה. כל שכבה קוראת את ה-Header הרלוונטי לה ומסירה אותו, עד שהאפליקציה מקבלת את התוכן הנקי.</p>`;
        await sleep(1500);

        // Restore L2 view
        pkt.innerHTML = `
            <div class="packet-chunk p-l2">ETH HDR<br><span class="text-[8px] font-normal">MAC Addr</span></div>
            <div class="packet-chunk p-l3">IP HDR<br><span class="text-[8px] font-normal">IP Addr</span></div>
            <div class="packet-chunk p-l4">TCP HDR<br><span class="text-[8px] font-normal">Ports</span></div>
            <div class="packet-chunk p-l5">L5 HDR</div>
            <div class="packet-chunk p-l6">L6 HDR</div>
            <div class="packet-chunk p-l7">L7 HDR</div>
            <div class="packet-chunk p-payload">USER DATA</div>
            <div class="packet-chunk p-l2-fcs">FCS<br><span class="text-[8px] font-normal">Trailer</span></div>
        `;

        for(let i=1; i<=7; i++) {
            // Set active on receiver stack
            document.querySelectorAll('.osi-layer').forEach(el => el.classList.remove('active'));
            const rEl = document.querySelector(`#stack-receiver .osi-layer[data-layer="${i}"]`);
            if(rEl) rEl.classList.add('active');

            if(i === 1) {
                // we already showed bits turning into frames above
            } else if (i === 2) {
                pkt.querySelector('.p-l2').remove();
                pkt.querySelector('.p-l2-fcs').remove();
            } else if (i >= 3) {
                pkt.querySelector(`.p-l${i}`).remove();
            }
            await sleep(1000);
        }

        box.innerHTML = `<h3 class="text-xl font-bold text-emerald-400">המידע הגיע ליעד בהצלחה!</h3><p class="text-sm text-slate-400">אפליקציית השרת יכולה כעת להציג את הבקשה.</p>`;
        pkt.innerHTML = '<div class="packet-chunk p-payload scale-110 !border-emerald-400">USER DATA RECEIVED</div>';
        
        sStack.classList.remove('opacity-50', 'grayscale'); // restore all
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-undo"></i> הפעל שוב';
    }
}

window.DeepOSISimulator = DeepOSISimulator;
