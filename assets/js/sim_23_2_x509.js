(function() {
    window.initX509Sim = function() {
        const container = document.getElementById('sim_container_23_2_x509');
        if (!container) return;
        container.innerHTML = ''; // Clear

        const uiHtml = `
            <style>
                .x509-node {
                    position: absolute;
                    border-radius: 12px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.4);
                    z-index: 10;
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255,255,255,0.15);
                    text-align: center;
                    padding: 10px;
                    transition: all 0.3s;
                }
                
                .crl-block {
                    position: absolute;
                    background: rgba(239, 68, 68, 0.9); /* red-500 */
                    color: white;
                    padding: 10px;
                    border-radius: 8px;
                    font-family: monospace;
                    font-size: 10px;
                    box-shadow: 0 10px 25px rgba(239, 68, 68, 0.5);
                    opacity: 0;
                    z-index: 20;
                    transform: translateX(-50%);
                    width: 150px;
                    overflow: hidden;
                }

                .ocsp-packet {
                    position: absolute;
                    background: rgba(16, 185, 129, 0.9); /* emerald-500 */
                    color: white;
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 12px;
                    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.4);
                    opacity: 0;
                    z-index: 20;
                    transform: translate(-50%, -50%);
                    white-space: nowrap;
                }

                .x509-log {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 120px;
                    background: #0f172a;
                    border-top: 1px solid #334155;
                    padding: 10px 15px;
                    overflow-y: auto;
                    font-family: monospace;
                    font-size: 13px;
                    color: #cbd5e1;
                    z-index: 5;
                }

                .speed-meter {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    background: rgba(30, 41, 59, 0.8);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    padding: 15px;
                    width: 200px;
                    z-index: 30;
                }

                .action-btns {
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    z-index: 30;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                .btn-crl {
                    background: rgba(239, 68, 68, 0.2);
                    border: 1px solid rgba(239, 68, 68, 0.5);
                    color: white;
                    padding: 10px 15px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: bold;
                }
                .btn-crl:hover { background: rgba(239, 68, 68, 0.4); }

                .btn-ocsp {
                    background: rgba(16, 185, 129, 0.2);
                    border: 1px solid rgba(16, 185, 129, 0.5);
                    color: white;
                    padding: 10px 15px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: bold;
                }
                .btn-ocsp:hover { background: rgba(16, 185, 129, 0.4); }

                .download-bar {
                    height: 8px;
                    background: rgba(255,255,255,0.1);
                    border-radius: 4px;
                    overflow: hidden;
                    margin-top: 5px;
                }
                .download-fill {
                    height: 100%;
                    width: 0%;
                    transition: width 0.1s linear;
                }
            </style>

            <div class="absolute inset-0 bg-slate-900 overflow-hidden">
                <div id="x509-client" class="x509-node bg-slate-800" style="width: 120px; height: 100px; bottom: 35%; left: 20%; transform: translateX(-50%);">
                    <i class="fas fa-laptop text-3xl text-blue-400 mb-2"></i>
                    <span class="font-bold text-white text-sm">Browser</span>
                </div>

                <div id="x509-ca" class="x509-node bg-slate-800" style="width: 140px; height: 120px; top: 15%; left: 80%; transform: translateX(-50%);">
                    <i class="fas fa-server text-4xl text-amber-400 mb-2"></i>
                    <span class="font-bold text-white text-sm">CA Server</span>
                    <span class="text-[10px] text-slate-400">Hosts CRL & OCSP</span>
                </div>

                <div class="action-btns">
                    <button class="btn-crl" onclick="runCRL()"><i class="fas fa-download mr-2"></i> הורד CRL (הישן)</button>
                    <button class="btn-ocsp" onclick="runOCSP()"><i class="fas fa-bolt mr-2"></i> שאל OCSP (החדש)</button>
                </div>

                <div class="speed-meter">
                    <div class="text-xs text-slate-400 mb-1 font-bold">זמן טעינה (Latency)</div>
                    <div id="time-display" class="text-3xl font-mono text-white mb-3">0.0s</div>
                    
                    <div class="text-xs text-slate-400 mb-1 font-bold">רוחב פס מבוזבז</div>
                    <div id="bw-display" class="text-xl font-mono text-red-400">0 MB</div>
                </div>

                <div id="x509-log" class="x509-log" dir="ltr" style="direction: ltr;">
                    > System ready. Choose a revocation check method.<br>
                </div>
            </div>
        `;
        
        container.innerHTML = uiHtml;

        const client = document.getElementById('x509-client');
        const ca = document.getElementById('x509-ca');
        const log = document.getElementById('x509-log');
        const timeDisplay = document.getElementById('time-display');
        const bwDisplay = document.getElementById('bw-display');
        let isRunning = false;

        function logMsg(msg, color='#cbd5e1') {
            const time = new Date().toLocaleTimeString();
            log.innerHTML += '<div style="color: ' + color + '">[' + time + '] ' + msg + '</div>';
            log.scrollTop = log.scrollHeight;
        }

        window.runCRL = async function() {
            if(isRunning) return;
            isRunning = true;
            timeDisplay.innerText = "0.0s";
            timeDisplay.className = "text-3xl font-mono text-white mb-3";
            bwDisplay.innerText = "0 MB";
            
            logMsg("Browser: Found Certificate. Need to verify revocation status.", "#93c5fd");
            logMsg("Browser: Initiating full CRL download (Certificate Revocation List).", "#fca5a5");
            
            const rectClient = client.getBoundingClientRect();
            const rectCa = ca.getBoundingClientRect();
            const contRect = container.getBoundingClientRect();
            
            // Create a huge block dropping down
            const crlBlock = document.createElement('div');
            crlBlock.className = 'crl-block';
            crlBlock.innerHTML = "REVOKED: 0x1A2...<br>REVOKED: 0x1A3...<br>REVOKED: 0x1B0...<br>... 500,000 more ...";
            crlBlock.style.left = (rectCa.left - contRect.left + rectCa.width/2) + 'px';
            crlBlock.style.top = (rectCa.top - contRect.top + rectCa.height) + 'px';
            container.appendChild(crlBlock);

            // Animate down slowly
            crlBlock.style.transition = "all 4s linear";
            
            // Reflow
            crlBlock.offsetHeight;
            
            crlBlock.style.opacity = '1';
            crlBlock.style.top = (rectClient.top - contRect.top - 50) + 'px';
            crlBlock.style.left = (rectClient.left - contRect.left + rectClient.width/2) + 'px';
            
            let t = 0;
            const timer = setInterval(() => {
                t += 0.1;
                timeDisplay.innerText = t.toFixed(1) + "s";
                bwDisplay.innerText = Math.floor(t * 15) + " MB";
            }, 100);

            setTimeout(() => {
                clearInterval(timer);
                timeDisplay.className = "text-3xl font-mono text-red-500 mb-3";
                logMsg("Browser: CRL Downloaded. Parsing 60MB of data...", "#fca5a5");
                setTimeout(() => {
                    logMsg("Browser: Parsing complete. Certificate is valid.", "#86efac");
                    crlBlock.style.opacity = '0';
                    setTimeout(() => { crlBlock.remove(); isRunning = false; }, 300);
                }, 1000);
            }, 4000);
        };

        window.runOCSP = async function() {
            if(isRunning) return;
            isRunning = true;
            timeDisplay.innerText = "0.0s";
            timeDisplay.className = "text-3xl font-mono text-white mb-3";
            bwDisplay.innerText = "0 MB";

            logMsg("Browser: Found Certificate. Need to verify revocation status.", "#93c5fd");
            logMsg("Browser: Sending tiny OCSP Request for SN: 123456.", "#6ee7b7");

            const rectClient = client.getBoundingClientRect();
            const rectCa = ca.getBoundingClientRect();
            const contRect = container.getBoundingClientRect();

            const cx = rectClient.left - contRect.left + rectClient.width/2;
            const cy = rectClient.top - contRect.top + rectClient.height/2;
            const cax = rectCa.left - contRect.left + rectCa.width/2;
            const cay = rectCa.top - contRect.top + rectCa.height/2;

            // Send packet
            const pkt = document.createElement('div');
            pkt.className = 'ocsp-packet';
            pkt.innerHTML = '<i class="fas fa-question-circle"></i> Is SN:123456 Valid?';
            pkt.style.left = cx + 'px';
            pkt.style.top = cy + 'px';
            container.appendChild(pkt);

            pkt.offsetHeight;
            pkt.style.transition = "all 0.4s ease-in-out";
            pkt.style.opacity = '1';
            pkt.style.left = cax + 'px';
            pkt.style.top = cay + 'px';

            let t = 0;
            const timer = setInterval(() => {
                t += 0.1;
                timeDisplay.innerText = t.toFixed(1) + "s";
            }, 100);

            setTimeout(() => {
                pkt.style.background = 'rgba(59, 130, 246, 0.9)'; // blue
                pkt.innerHTML = '<i class="fas fa-check"></i> Good';
                pkt.style.left = cx + 'px';
                pkt.style.top = cy + 'px';
                
                logMsg("CA: Queried database. Sending OCSP Response: Good.", "#6ee7b7");

                setTimeout(() => {
                    clearInterval(timer);
                    timeDisplay.className = "text-3xl font-mono text-emerald-400 mb-3";
                    bwDisplay.innerText = "2 KB";
                    logMsg("Browser: Certificate is valid. Proceeding immediately.", "#86efac");
                    pkt.style.opacity = '0';
                    setTimeout(() => { pkt.remove(); isRunning = false; }, 300);
                }, 400);
            }, 450);
        };
    };

    if(document.readyState === 'complete') {
        window.initX509Sim();
    } else {
        window.addEventListener('load', window.initX509Sim);
    }
})();
