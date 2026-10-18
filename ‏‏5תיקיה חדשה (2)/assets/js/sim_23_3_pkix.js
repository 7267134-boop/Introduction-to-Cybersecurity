(function() {
    window.initPKIXSim = function() {
        const container = document.getElementById('sim_container_23_3_pkix');
        if (!container) return;
        container.innerHTML = '';

        const uiHtml = `
            <style>
                .pkix-node {
                    position: absolute;
                    border-radius: 12px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.4);
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    z-index: 10;
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255,255,255,0.15);
                    text-align: center;
                    padding: 10px;
                }
                .pkix-node.active-node {
                    box-shadow: 0 0 35px rgba(52, 211, 153, 0.6);
                    border-color: rgba(16, 185, 129, 1);
                    transform: scale(1.1);
                }
                
                .pkix-packet {
                    position: absolute;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                    z-index: 20;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    color: #1e293b;
                    font-weight: bold;
                    opacity: 0;
                    transform: translate(-50%, -50%);
                    padding: 4px 10px;
                    white-space: nowrap;
                }
                
                .pkix-line {
                    stroke: rgba(255,255,255,0.1);
                    stroke-width: 2;
                    fill: none;
                    stroke-dasharray: 5 5;
                    transition: stroke 0.3s;
                }
                .pkix-line.active-line {
                    stroke: rgba(52, 211, 153, 0.8);
                    animation: march 1s linear infinite;
                    stroke-width: 3;
                }
                @keyframes march {
                    to { stroke-dashoffset: -10; }
                }

                .pkix-control-panel {
                    position: absolute;
                    left: 20px;
                    top: 20px;
                    width: 220px;
                    background: rgba(15, 23, 42, 0.85);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    padding: 15px;
                    z-index: 30;
                }

                .pkix-btn {
                    width: 100%;
                    padding: 10px;
                    margin-bottom: 8px;
                    border-radius: 8px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    color: white;
                    font-size: 13px;
                    cursor: pointer;
                    transition: all 0.2s;
                    text-align: right;
                }
                .pkix-btn:hover {
                    background: rgba(59, 130, 246, 0.3);
                    border-color: rgba(59, 130, 246, 0.5);
                }
                .pkix-btn i { width: 20px; text-align: center; margin-left: 8px; }

                .pkix-log {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 150px;
                    background: #0f172a;
                    border-top: 1px solid #334155;
                    padding: 15px;
                    overflow-y: auto;
                    font-family: monospace;
                    font-size: 13px;
                    color: #cbd5e1;
                    z-index: 5;
                }
                
                .repo-db {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 4px;
                    margin-top: 10px;
                    width: 100%;
                }
                .repo-item {
                    background: rgba(0,0,0,0.3);
                    font-size: 9px;
                    padding: 2px;
                    border-radius: 3px;
                    color: #a7f3d0;
                }
            </style>

            <div class="absolute inset-0 overflow-hidden bg-slate-900">
                <svg id="pkix-svg" class="absolute inset-0 w-full h-full pointer-events-none" style="z-index: 1;"></svg>
                
                <!-- Nodes -->
                <div id="pkix-ee" class="pkix-node bg-slate-800" style="width: 130px; height: 110px; bottom: 30%; left: 20%; transform: translateX(-50%);">
                    <i class="fas fa-desktop text-3xl text-blue-400 mb-2"></i>
                    <span class="font-bold text-white text-sm">End Entity</span>
                    <span class="text-[10px] text-slate-400">User / Server</span>
                </div>
                
                <div id="pkix-ra" class="pkix-node bg-slate-800" style="width: 130px; height: 110px; bottom: 30%; left: 50%; transform: translateX(-50%);">
                    <i class="fas fa-id-card-alt text-3xl text-teal-400 mb-2"></i>
                    <span class="font-bold text-white text-sm">RA</span>
                    <span class="text-[10px] text-slate-400">Registration Auth</span>
                </div>
                
                <div id="pkix-ca" class="pkix-node bg-slate-800" style="width: 130px; height: 110px; bottom: 30%; left: 80%; transform: translateX(-50%);">
                    <i class="fas fa-certificate text-3xl text-amber-400 mb-2"></i>
                    <span class="font-bold text-white text-sm">CA</span>
                    <span class="text-[10px] text-slate-400">Certificate Auth</span>
                </div>

                <div id="pkix-repo" class="pkix-node bg-slate-800" style="width: 200px; height: 130px; top: 15%; left: 50%; transform: translateX(-50%);">
                    <i class="fas fa-database text-3xl text-purple-400 mb-1"></i>
                    <span class="font-bold text-white text-sm">Repository</span>
                    <div id="repo-content" class="repo-db">
                        <div class="repo-item text-center col-span-2 text-slate-500">Empty</div>
                    </div>
                </div>

                <!-- Control Panel -->
                <div class="pkix-control-panel">
                    <div class="text-xs text-slate-400 mb-3 font-bold uppercase tracking-wider">פעולות ניהול מודל PKIX</div>
                    <button class="pkix-btn" onclick="pkixAction('register')"><i class="fas fa-user-plus text-blue-400"></i> רישום (Registration)</button>
                    <button class="pkix-btn" onclick="pkixAction('certify')"><i class="fas fa-file-signature text-amber-400"></i> הסמכה (Certification)</button>
                    <button class="pkix-btn" onclick="pkixAction('publish')"><i class="fas fa-upload text-purple-400"></i> פרסום (Publish to Repo)</button>
                    <button class="pkix-btn" onclick="pkixAction('revoke')"><i class="fas fa-ban text-red-400"></i> ביטול (Revocation)</button>
                </div>

                <!-- Log -->
                <div id="pkix-log" class="pkix-log" dir="ltr" style="direction: ltr;">
                    > PKIX Environment Initialized.<br>
                </div>
            </div>
        `;

        container.innerHTML = uiHtml;

        const svg = document.getElementById('pkix-svg');
        const nodes = {
            ee: document.getElementById('pkix-ee'),
            ra: document.getElementById('pkix-ra'),
            ca: document.getElementById('pkix-ca'),
            repo: document.getElementById('pkix-repo')
        };
        const log = document.getElementById('pkix-log');
        const repoContent = document.getElementById('repo-content');

        const paths = {};
        function addPath(id, n1, n2) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "line");
            path.id = `pkix-path-${id}`;
            path.setAttribute("class", "pkix-line");
            svg.appendChild(path);
            paths[id] = { elem: path, n1: nodes[n1], n2: nodes[n2] };
        }

        addPath('ee-ra', 'ee', 'ra');
        addPath('ra-ca', 'ra', 'ca');
        addPath('ca-repo', 'ca', 'repo');
        addPath('ee-repo', 'ee', 'repo');
        addPath('ee-ca', 'ee', 'ca'); // For revocation if direct

        function updatePaths() {
            const rect = container.getBoundingClientRect();
            for(let k in paths) {
                const p = paths[k];
                const r1 = p.n1.getBoundingClientRect();
                const r2 = p.n2.getBoundingClientRect();
                p.elem.setAttribute('x1', r1.left - rect.left + r1.width/2);
                p.elem.setAttribute('y1', r1.top - rect.top + r1.height/2);
                p.elem.setAttribute('x2', r2.left - rect.left + r2.width/2);
                p.elem.setAttribute('y2', r2.top - rect.top + r2.height/2);
            }
        }
        window.addEventListener('resize', updatePaths);
        setTimeout(updatePaths, 100);

        function logMsg(msg, color='#cbd5e1') {
            const time = new Date().toLocaleTimeString();
            log.innerHTML += '<div style="color: ' + color + '">[' + time + '] ' + msg + '</div>';
            log.scrollTop = log.scrollHeight;
        }

        function animPacket(pathId, direction, text, color, duration=1500) {
            return new Promise(resolve => {
                const p = paths[pathId];
                const rect = container.getBoundingClientRect();
                const r1 = p.n1.getBoundingClientRect();
                const r2 = p.n2.getBoundingClientRect();
                
                const x1 = r1.left - rect.left + r1.width/2;
                const y1 = r1.top - rect.top + r1.height/2;
                const x2 = r2.left - rect.left + r2.width/2;
                const y2 = r2.top - rect.top + r2.height/2;

                const startX = direction === 'forward' ? x1 : x2;
                const startY = direction === 'forward' ? y1 : y2;
                const endX = direction === 'forward' ? x2 : x1;
                const endY = direction === 'forward' ? y2 : y1;

                const pkt = document.createElement('div');
                pkt.className = 'pkix-packet';
                pkt.style.borderLeft = '4px solid ' + color;
                pkt.innerHTML = text;
                pkt.style.left = startX + 'px';
                pkt.style.top = startY + 'px';
                container.appendChild(pkt);
                
                p.elem.classList.add('active-line');
                
                pkt.offsetHeight; // trigger reflow
                pkt.style.transition = 'all ' + duration + 'ms ease-in-out';
                pkt.style.opacity = '1';
                pkt.style.left = endX + 'px';
                pkt.style.top = endY + 'px';
                
                setTimeout(() => {
                    pkt.style.opacity = '0';
                    setTimeout(() => {
                        pkt.remove();
                        p.elem.classList.remove('active-line');
                        resolve();
                    }, 300);
                }, duration);
            });
        }

        let certId = 1000;
        let isBusy = false;

        window.pkixAction = async function(action) {
            if(isBusy) return;
            isBusy = true;
            
            Object.values(nodes).forEach(n => n.classList.remove('active-node'));

            if(action === 'register') {
                logMsg("End Entity: Initiating Registration Request (Proof of Identity).");
                nodes.ee.classList.add('active-node');
                await animPacket('ee-ra', 'forward', '<i class="fas fa-id-card mr-1"></i> Identity Docs', '#3b82f6', 1200);
                nodes.ee.classList.remove('active-node');
                nodes.ra.classList.add('active-node');
                logMsg("RA: Verifying physical identity and credentials...", "#a7f3d0");
                setTimeout(async () => {
                    logMsg("RA: Identity verified. Forwarding approval to CA.", "#a7f3d0");
                    await animPacket('ra-ca', 'forward', '<i class="fas fa-check mr-1"></i> RA Approval', '#10b981', 1200);
                    nodes.ra.classList.remove('active-node');
                    isBusy = false;
                }, 1000);
            }
            else if(action === 'certify') {
                nodes.ca.classList.add('active-node');
                certId++;
                logMsg('CA: Received RA approval. Generating X.509 Certificate [SN:' + certId + '].');
                logMsg("CA: Signing certificate with CA Private Key.", "#fcd34d");
                setTimeout(async () => {
                    await animPacket('ra-ca', 'backward', '<i class="fas fa-certificate mr-1"></i> Cert SN:' + certId, '#f59e0b', 1000);
                    nodes.ca.classList.remove('active-node');
                    nodes.ra.classList.add('active-node');
                    await animPacket('ee-ra', 'backward', '<i class="fas fa-certificate mr-1"></i> Cert SN:' + certId, '#f59e0b', 1000);
                    nodes.ra.classList.remove('active-node');
                    logMsg('End Entity: Successfully received and installed Certificate SN:' + certId + '.', "#a7f3d0");
                    isBusy = false;
                }, 1000);
            }
            else if(action === 'publish') {
                nodes.ca.classList.add('active-node');
                logMsg("CA: Publishing new certificates to public Repository (LDAP).");
                await animPacket('ca-repo', 'forward', '<i class="fas fa-upload mr-1"></i> Publish Certs', '#a855f7', 1200);
                nodes.ca.classList.remove('active-node');
                nodes.repo.classList.add('active-node');
                
                if (repoContent.innerHTML.includes('Empty')) repoContent.innerHTML = '';
                repoContent.innerHTML += '<div class="repo-item border-l-2 border-emerald-500">Cert SN:' + certId + '</div>';
                
                logMsg("Repository: Updated public directory.", "#c084fc");
                setTimeout(() => { nodes.repo.classList.remove('active-node'); isBusy = false; }, 800);
            }
            else if(action === 'revoke') {
                nodes.ee.classList.add('active-node');
                logMsg('End Entity: Private key compromised! Requesting Revocation for SN:' + certId + '.', "#fca5a5");
                await animPacket('ee-ca', 'forward', '<i class="fas fa-ban mr-1"></i> Revoke SN:' + certId, '#ef4444', 1500);
                nodes.ee.classList.remove('active-node');
                
                nodes.ca.classList.add('active-node');
                logMsg('CA: Revoking Certificate SN:' + certId + '.', "#fca5a5");
                logMsg("CA: Generating updated CRL (Certificate Revocation List).", "#fca5a5");
                await animPacket('ca-repo', 'forward', '<i class="fas fa-list-alt mr-1"></i> Update CRL', '#ef4444', 1200);
                nodes.ca.classList.remove('active-node');
                
                nodes.repo.classList.add('active-node');
                if (repoContent.innerHTML.includes('Empty')) repoContent.innerHTML = '';
                repoContent.innerHTML += '<div class="repo-item border-l-2 border-red-500">CRL: SN:' + certId + '</div>';
                
                logMsg("Repository: CRL updated. Certificate is now officially revoked.", "#fca5a5");
                setTimeout(() => { nodes.repo.classList.remove('active-node'); isBusy = false; }, 800);
            }
        };
    };
    
    if(document.readyState === 'complete') {
        window.initPKIXSim();
    } else {
        window.addEventListener('load', window.initPKIXSim);
    }
})();
