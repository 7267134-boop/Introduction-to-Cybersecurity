/**
 * Simulation 13.4: IoT Architecture - Edge vs Fog vs Cloud
 * Demonstrates the bandwidth, latency, and real-time response benefits of Fog Computing.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sim-container-13-4');
    if (!container) return;

    // --- State ---
    const state = {
        fogEnabled: false,
        emergencyActive: false,
        packets: [],
        metrics: {
            bandwidth: 0,
            cloudLoad: 0,
            latency: 0,
            eventsHandled: 0
        },
        audioContext: null,
        simulationActive: true
    };

    // --- Audio ---
    function initAudio() {
        if (!state.audioContext) {
            try {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {}
        }
    }
    
    function playSound(type) {
        if (!state.audioContext) return;
        if (state.audioContext.state === 'suspended') state.audioContext.resume();
        const osc = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        osc.connect(gain);
        gain.connect(state.audioContext.destination);

        if (type === 'click') {
            osc.frequency.setValueAtTime(600, state.audioContext.currentTime);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, state.audioContext.currentTime + 0.1);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.1);
        } else if (type === 'siren') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(400, state.audioContext.currentTime);
            osc.frequency.linearRampToValueAtTime(800, state.audioContext.currentTime + 0.5);
            osc.frequency.linearRampToValueAtTime(400, state.audioContext.currentTime + 1.0);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 1.0);
            osc.start();
            osc.stop(state.audioContext.currentTime + 1.0);
        } else if (type === 'success') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, state.audioContext.currentTime);
            osc.frequency.setValueAtTime(800, state.audioContext.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, state.audioContext.currentTime + 0.3);
            osc.start();
            osc.stop(state.audioContext.currentTime + 0.3);
        }
    }

    // --- Layout Construction ---
    container.innerHTML = '';
    container.className = 'flex flex-col lg:flex-row w-full min-h-[600px] font-sans relative bg-slate-900 text-slate-50';

    // Left Panel: Visualization
    const visPanel = document.createElement('div');
    visPanel.style.flex = '2';
    visPanel.style.position = 'relative';
    visPanel.style.overflow = 'hidden';
    visPanel.style.borderRight = '2px solid #334155';
    
    // Canvas for particles
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '5';
    visPanel.appendChild(canvas);

    // Nodes DOM elements
    const cloudNode = document.createElement('div');
    cloudNode.className = 'sim-node';
    cloudNode.innerHTML = '☁️<br>Cloud Data Center';
    Object.assign(cloudNode.style, {
        position: 'absolute',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '150px',
        height: '80px',
        background: 'rgba(59, 130, 246, 0.2)',
        border: '2px solid #3b82f6',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        zIndex: '10',
        fontWeight: 'bold',
        color: '#93c5fd'
    });
    visPanel.appendChild(cloudNode);

    const fogNode = document.createElement('div');
    fogNode.className = 'sim-node';
    fogNode.innerHTML = '🌫️<br>Fog Gateway (Local)';
    Object.assign(fogNode.style, {
        position: 'absolute',
        top: '250px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '150px',
        height: '80px',
        background: 'rgba(99, 102, 241, 0.2)',
        border: '2px dashed #6366f1',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        zIndex: '10',
        fontWeight: 'bold',
        color: '#a5b4fc',
        opacity: '0.3', // default off
        transition: 'all 0.5s'
    });
    visPanel.appendChild(fogNode);

    const edgeNodes = [];
    for(let i=0; i<4; i++) {
        const edge = document.createElement('div');
        edge.className = 'sim-node';
        edge.innerHTML = '📷<br>Camera ' + (i+1);
        Object.assign(edge.style, {
            position: 'absolute',
            bottom: '40px',
            left: `${20 + (i * 20)}%`, // Distribute horizontally
            width: '80px',
            height: '60px',
            background: 'rgba(34, 197, 94, 0.2)',
            border: '2px solid #22c55e',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            fontSize: '12px',
            zIndex: '10',
            fontWeight: 'bold',
            color: '#86efac',
            boxShadow: '0 0 10px rgba(34, 197, 94, 0.2)'
        });
        visPanel.appendChild(edge);
        edgeNodes.push(edge);
    }

    // Emergency alert overlay
    const alertOverlay = document.createElement('div');
    Object.assign(alertOverlay.style, {
        position: 'absolute',
        top: '150px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(239, 68, 68, 0.9)',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        fontWeight: 'bold',
        fontSize: '18px',
        zIndex: '20',
        opacity: '0',
        pointerEvents: 'none',
        transition: 'opacity 0.2s',
        boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)'
    });
    visPanel.appendChild(alertOverlay);


    // Right Panel: Controls & Metrics
    const controlPanel = document.createElement('div');
    controlPanel.style.flex = '1';
    controlPanel.style.padding = '20px';
    controlPanel.style.display = 'flex';
    controlPanel.style.flexDirection = 'column';
    controlPanel.style.gap = '20px';
    controlPanel.style.background = '#1e293b';

    const cTitle = document.createElement('h3');
    cTitle.innerText = 'לוח בקרה - עיר חכמה';
    cTitle.style.margin = '0 0 10px 0';
    cTitle.style.color = '#e2e8f0';
    controlPanel.appendChild(cTitle);

    // Fog Toggle
    const fogToggleWrap = document.createElement('div');
    fogToggleWrap.style.display = 'flex';
    fogToggleWrap.style.justifyContent = 'space-between';
    fogToggleWrap.style.alignItems = 'center';
    fogToggleWrap.style.background = '#334155';
    fogToggleWrap.style.padding = '15px';
    fogToggleWrap.style.borderRadius = '8px';

    const fogLabel = document.createElement('div');
    fogLabel.innerHTML = '<strong>שכבת ערפל (Fog)</strong><br><span style="font-size:11px; color:#94a3b8;">הפעלת רכזות עיבוד מקומיות</span>';
    
    const fogBtn = document.createElement('button');
    fogBtn.innerText = 'כבוי';
    fogBtn.style.padding = '8px 16px';
    fogBtn.style.borderRadius = '20px';
    fogBtn.style.border = 'none';
    fogBtn.style.background = '#ef4444';
    fogBtn.style.color = '#fff';
    fogBtn.style.fontWeight = 'bold';
    fogBtn.style.cursor = 'pointer';

    fogBtn.onclick = () => {
        initAudio();
        playSound('click');
        state.fogEnabled = !state.fogEnabled;
        fogBtn.innerText = state.fogEnabled ? 'פעיל' : 'כבוי';
        fogBtn.style.background = state.fogEnabled ? '#22c55e' : '#ef4444';
        
        fogNode.style.opacity = state.fogEnabled ? '1' : '0.3';
        fogNode.style.border = state.fogEnabled ? '2px solid #6366f1' : '2px dashed #6366f1';
        fogNode.style.boxShadow = state.fogEnabled ? '0 0 15px rgba(99, 102, 241, 0.4)' : 'none';
        
        // Reset metrics on switch for clarity
        state.metrics.bandwidth = 0;
        state.metrics.cloudLoad = 0;
    };
    
    fogToggleWrap.appendChild(fogLabel);
    fogToggleWrap.appendChild(fogBtn);
    controlPanel.appendChild(fogToggleWrap);

    // Emergency Button
    const emBtn = document.createElement('button');
    emBtn.innerHTML = '🚨 הדמיית אירוע חירום (תאונה)';
    emBtn.style.padding = '15px';
    emBtn.style.background = '#ef4444';
    emBtn.style.color = '#fff';
    emBtn.style.border = 'none';
    emBtn.style.borderRadius = '8px';
    emBtn.style.fontWeight = 'bold';
    emBtn.style.cursor = 'pointer';
    emBtn.style.boxShadow = '0 4px 6px rgba(239, 68, 68, 0.3)';
    emBtn.onclick = () => {
        if(state.emergencyActive) return;
        initAudio();
        playSound('siren');
        triggerEmergency();
    };
    controlPanel.appendChild(emBtn);

    // Metrics Display
    const metricsBox = document.createElement('div');
    metricsBox.style.background = '#0f172a';
    metricsBox.style.border = '1px solid #334155';
    metricsBox.style.borderRadius = '8px';
    metricsBox.style.padding = '15px';
    metricsBox.style.marginTop = 'auto';
    metricsBox.style.display = 'flex';
    metricsBox.style.flexDirection = 'column';
    metricsBox.style.gap = '10px';

    const mTitle = document.createElement('h4');
    mTitle.innerText = 'מדדי רשת בזמן אמת';
    mTitle.style.margin = '0 0 5px 0';
    mTitle.style.color = '#94a3b8';
    mTitle.style.borderBottom = '1px solid #334155';
    mTitle.style.paddingBottom = '5px';
    metricsBox.appendChild(mTitle);

    function createMetricRow(label, unit) {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        
        const lbl = document.createElement('span');
        lbl.innerText = label;
        lbl.style.color = '#cbd5e1';
        
        const val = document.createElement('span');
        val.innerText = '0 ' + unit;
        val.style.fontWeight = 'bold';
        val.style.color = '#38bdf8';
        val.style.fontFamily = 'monospace';
        
        row.appendChild(lbl);
        row.appendChild(val);
        metricsBox.appendChild(row);
        return val;
    }

    const valBW = createMetricRow('תעבורה יוצאת לאינטרנט (WAN):', 'MB/s');
    const valLoad = createMetricRow('עומס עיבוד בענן המרכזי:', '%');
    const valLat = createMetricRow('השהיה בתגובה (Latency):', 'ms');

    controlPanel.appendChild(metricsBox);
    container.appendChild(visPanel);
    container.appendChild(controlPanel);

    // --- Animation System ---
    let ctx = null;
    let animationFrameId = null;
    let lastTime = 0;

    function resizeCanvas() {
        canvas.width = visPanel.clientWidth;
        canvas.height = visPanel.clientHeight;
        ctx = canvas.getContext('2d');
    }
    window.addEventListener('resize', resizeCanvas);
    setTimeout(resizeCanvas, 100);

    // Packet generator
    let packetTimer = 0;
    let fogBuffer = 0;

    function triggerEmergency() {
        state.emergencyActive = true;
        emBtn.style.opacity = '0.5';
        emBtn.style.pointerEvents = 'none';
        
        // Target is Edge 2
        const edgeRect = edgeNodes[1].getBoundingClientRect();
        const visRect = visPanel.getBoundingClientRect();
        
        const startX = edgeRect.left - visRect.left + edgeRect.width / 2;
        const startY = edgeRect.top - visRect.top;

        // Emergency packet
        state.packets.push({
            x: startX,
            y: startY,
            startX: startX,
            startY: startY,
            targetNode: state.fogEnabled ? fogNode : cloudNode,
            progress: 0,
            speed: 0.04, // Fast
            type: 'emergency',
            color: '#ef4444',
            size: 6
        });
    }

    function createDataPacket() {
        if(!state.simulationActive) return;
        
        // Pick random edge node
        const edgeIdx = Math.floor(Math.random() * edgeNodes.length);
        const edgeRect = edgeNodes[edgeIdx].getBoundingClientRect();
        const visRect = visPanel.getBoundingClientRect();
        
        const startX = edgeRect.left - visRect.left + edgeRect.width / 2;
        const startY = edgeRect.top - visRect.top;

        state.packets.push({
            x: startX,
            y: startY,
            startX: startX,
            startY: startY,
            targetNode: state.fogEnabled ? fogNode : cloudNode,
            progress: 0,
            speed: state.fogEnabled ? 0.03 : 0.015, // Faster to fog
            type: 'raw',
            color: '#22c55e',
            size: 3
        });
    }

    function createFogToCloudPacket() {
        const fogRect = fogNode.getBoundingClientRect();
        const visRect = visPanel.getBoundingClientRect();
        
        const startX = fogRect.left - visRect.left + fogRect.width / 2;
        const startY = fogRect.top - visRect.top;

        state.packets.push({
            x: startX,
            y: startY,
            startX: startX,
            startY: startY,
            targetNode: cloudNode,
            progress: 0,
            speed: 0.015,
            type: 'distilled',
            color: '#8b5cf6', // purple for distilled
            size: 5
        });
    }

    function createResponsePacket(sourceNode, targetEdgeIdx) {
        const srcRect = sourceNode.getBoundingClientRect();
        const edgeRect = edgeNodes[targetEdgeIdx].getBoundingClientRect();
        const visRect = visPanel.getBoundingClientRect();
        
        const startX = srcRect.left - visRect.left + srcRect.width / 2;
        const startY = srcRect.top - visRect.top + srcRect.height;
        const targetX = edgeRect.left - visRect.left + edgeRect.width / 2;
        const targetY = edgeRect.top - visRect.top;

        state.packets.push({
            x: startX,
            y: startY,
            startX: startX,
            startY: startY,
            targetX: targetX,
            targetY: targetY,
            progress: 0,
            speed: sourceNode === fogNode ? 0.06 : 0.02, // very fast from fog
            type: 'response',
            color: '#fbbf24',
            size: 6
        });
    }

    function update(dt) {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Generate packets
        packetTimer += dt;
        if (packetTimer > 150) { // Every 150ms generate a packet
            packetTimer = 0;
            createDataPacket();
        }

        // Draw connections (faint lines)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        const visRect = visPanel.getBoundingClientRect();
        const cloudRect = cloudNode.getBoundingClientRect();
        const fogRect = fogNode.getBoundingClientRect();
        const cX = cloudRect.left - visRect.left + cloudRect.width/2;
        const cY = cloudRect.top - visRect.top + cloudRect.height/2;
        const fX = fogRect.left - visRect.left + fogRect.width/2;
        const fY = fogRect.top - visRect.top + fogRect.height/2;

        edgeNodes.forEach(edge => {
            const eRect = edge.getBoundingClientRect();
            const eX = eRect.left - visRect.left + eRect.width/2;
            const eY = eRect.top - visRect.top + eRect.height/2;
            
            ctx.beginPath();
            ctx.moveTo(eX, eY);
            if (state.fogEnabled) {
                ctx.lineTo(fX, fY);
                ctx.lineTo(cX, cY);
            } else {
                ctx.lineTo(cX, cY);
            }
            ctx.stroke();
        });

        // Update and draw packets
        for (let i = state.packets.length - 1; i >= 0; i--) {
            let p = state.packets[i];
            p.progress += p.speed;

            let targetX, targetY;

            if (p.targetNode) {
                const targetRect = p.targetNode.getBoundingClientRect();
                targetX = targetRect.left - visRect.left + targetRect.width / 2;
                targetY = targetRect.top - visRect.top + targetRect.height / 2;
            } else {
                targetX = p.targetX;
                targetY = p.targetY;
            }

            p.x = p.startX + (targetX - p.startX) * p.progress;
            p.y = p.startY + (targetY - p.startY) * p.progress;

            // Draw
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            if (p.type === 'emergency' || p.type === 'response') {
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();
                // Glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
            } else {
                ctx.shadowBlur = 0;
            }

            // Packet reached destination
            if (p.progress >= 1) {
                if (p.type === 'raw') {
                    if (p.targetNode === cloudNode) {
                        state.metrics.bandwidth += 0.5;
                        state.metrics.cloudLoad += 0.2;
                    } else if (p.targetNode === fogNode) {
                        fogBuffer++;
                        if (fogBuffer >= 5) { // Compress 5 packets into 1
                            fogBuffer = 0;
                            createFogToCloudPacket();
                        }
                    }
                } else if (p.type === 'distilled') {
                    state.metrics.bandwidth += 0.1;
                    state.metrics.cloudLoad += 0.05;
                } else if (p.type === 'emergency') {
                    alertOverlay.innerText = `אירוע זוהה ב${p.targetNode === fogNode ? 'ערפל' : 'ענן'}! מחשב תגובה...`;
                    alertOverlay.style.opacity = '1';
                    
                    setTimeout(() => {
                        createResponsePacket(p.targetNode, 1);
                    }, p.targetNode === fogNode ? 100 : 1000); // Fog reacts 10x faster
                } else if (p.type === 'response') {
                    playSound('success');
                    alertOverlay.innerText = 'הפעולה התבצעה! (סגירת נתיב)';
                    setTimeout(() => {
                        alertOverlay.style.opacity = '0';
                        state.emergencyActive = false;
                        emBtn.style.opacity = '1';
                        emBtn.style.pointerEvents = 'auto';
                    }, 2000);
                }
                
                state.packets.splice(i, 1);
            }
        }
        ctx.shadowBlur = 0;

        // Smooth metrics decay
        if (state.metrics.bandwidth > 0) state.metrics.bandwidth -= 0.01;
        if (state.metrics.cloudLoad > 0) state.metrics.cloudLoad -= 0.02;

        // Update UI
        valBW.innerText = state.metrics.bandwidth.toFixed(1) + ' MB/s';
        valLoad.innerText = Math.min(100, state.metrics.cloudLoad).toFixed(1) + '%';
        
        if (state.fogEnabled) {
            valBW.style.color = '#22c55e'; // Good
            valLoad.style.color = '#22c55e';
            valLat.innerText = '15 ms';
            valLat.style.color = '#22c55e';
        } else {
            valBW.style.color = state.metrics.bandwidth > 20 ? '#ef4444' : '#fbbf24';
            valLoad.style.color = state.metrics.cloudLoad > 80 ? '#ef4444' : '#fbbf24';
            valLat.innerText = '250 ms';
            valLat.style.color = '#ef4444';
        }
    }

    function loop(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const dt = timestamp - lastTime;
        lastTime = timestamp;
        
        update(dt);
        animationFrameId = requestAnimationFrame(loop);
    }
    
    animationFrameId = requestAnimationFrame(loop);

    // Cleanup on container removal (if navigating away)
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.removedNodes) {
                mutation.removedNodes.forEach((node) => {
                    if (node === container || container.contains(node)) {
                        state.simulationActive = false;
                        cancelAnimationFrame(animationFrameId);
                    }
                });
            }
        });
    });
    observer.observe(document.body, { childList: true, subtree: true });
});
