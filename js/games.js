/* ============================================
   ARCADE GAMES — Fullscreen Portal
   Neon Racer, Snake, Memory
   ============================================ */
(function() {
    'use strict';

    // ---- Web Audio Sound FX Synthesizer ----
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playSound(type) {
        try {
            initAudio();
            if (!audioCtx) return;

            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            const now = audioCtx.currentTime;

            if (type === 'score') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
                gainNode.gain.setValueAtTime(0.08, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            } else if (type === 'crash') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, now);
                osc.frequency.linearRampToValueAtTime(40, now + 0.4);
                gainNode.gain.setValueAtTime(0.2, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
            } else if (type === 'eat') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
                gainNode.gain.setValueAtTime(0.1, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
                osc.start(now);
                osc.stop(now + 0.12);
            } else if (type === 'flip') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(300, now);
                gainNode.gain.setValueAtTime(0.05, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.03);
                osc.start(now);
                osc.stop(now + 0.03);
            } else if (type === 'match') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(660, now);
                osc.frequency.setValueAtTime(880, now + 0.08);
                gainNode.gain.setValueAtTime(0.08, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start(now);
                osc.stop(now + 0.2);
            } else if (type === 'win') {
                const notes = [523.25, 659.25, 783.99, 1046.50];
                notes.forEach((freq, idx) => {
                    const oscNote = audioCtx.createOscillator();
                    const gainNote = audioCtx.createGain();
                    oscNote.connect(gainNote);
                    gainNote.connect(audioCtx.destination);
                    oscNote.type = 'sine';
                    oscNote.frequency.setValueAtTime(freq, now + idx * 0.1);
                    gainNote.gain.setValueAtTime(0.08, now + idx * 0.1);
                    gainNote.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.25);
                    oscNote.start(now + idx * 0.1);
                    oscNote.stop(now + idx * 0.1 + 0.25);
                });
            }
        } catch (e) {
            console.warn('AudioContext failed:', e);
        }
    }

    // ---- Portal Open/Close ----
    const portal = document.getElementById('gamePortal');
    const portalClose = document.getElementById('portalClose');

    document.querySelectorAll('.arcade-card').forEach(card => {
        card.addEventListener('click', () => {
            const game = card.dataset.launch;
            openPortal(game);
        });
    });

    portalClose.addEventListener('click', closePortal);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && portal.classList.contains('open')) closePortal();
    });

    function openPortal(game) {
        portal.classList.add('open');
        document.body.style.overflow = 'hidden';
        switchGame(game);
        // Resize canvases after portal is visible
        setTimeout(() => { resizeRacer(); resizeSnake(); }, 50);
    }

    function closePortal() {
        portal.classList.remove('open');
        document.body.style.overflow = '';
        // Stop any running games
        rRunning = false;
        if (sInterval) clearInterval(sInterval);
        sRunning = false;
    }

    // ---- Tab Switching inside Portal ----
    const gpTabs = document.querySelectorAll('.gp-tab');
    const gpGames = document.querySelectorAll('.gp-game');

    function switchGame(game) {
        gpTabs.forEach(t => t.classList.toggle('active', t.dataset.game === game));
        gpGames.forEach(g => g.classList.toggle('active', g.id === 'gp-' + game));
        setTimeout(() => { resizeRacer(); resizeSnake(); }, 30);
    }

    gpTabs.forEach(tab => {
        tab.addEventListener('click', () => switchGame(tab.dataset.game));
    });

    // ================================================
    // GAME 1: NEON RACER
    // ================================================
    const racerCanvas = document.getElementById('racerCanvas');
    const rctx = racerCanvas.getContext('2d');
    const racerOverlay = document.getElementById('racer-overlay');
    const racerStartBtn = document.getElementById('racer-start');
    const scoreEl = document.getElementById('racer-score');
    const speedEl = document.getElementById('racer-speed');
    const bestEl = document.getElementById('racer-best');

    let rW = 400, rH = 520;

    function resizeRacer() {
        const wrap = racerCanvas.parentElement;
        if (!wrap) return;
        const wrapRect = wrap.getBoundingClientRect();
        const availH = wrapRect.height || (window.innerHeight - 120);
        const availW = wrapRect.width || 400;

        // Canvas logical size
        const ratio = 400 / 520;
        let drawH = Math.min(availH, 520);
        let drawW = drawH * ratio;
        if (drawW > availW) { drawW = availW; drawH = drawW / ratio; }

        racerCanvas.width = 400;
        racerCanvas.height = 520;
        racerCanvas.style.width = Math.floor(drawW) + 'px';
        racerCanvas.style.height = Math.floor(drawH) + 'px';
        rW = 400; rH = 520;
    }

    window.addEventListener('resize', () => { resizeRacer(); resizeSnake(); });

    const LANES = [80, 160, 240, 320];
    const CAR_W = 36, CAR_H = 60;
    let player = { lane: 1, x: LANES[1], y: 0 };
    let enemies = [];
    let roadLines = [];
    let rScore = 0, rSpeed = 1, rBest = parseInt(localStorage.getItem('racerBest') || '0');
    let rRunning = false, rAnimId;
    let particles = [];

    bestEl.textContent = rBest;

    function initRoad() {
        roadLines = [];
        for (let i = 0; i < 15; i++) {
            roadLines.push({ y: i * 40 });
        }
    }

    function spawnEnemy() {
        const lane = Math.floor(Math.random() * 4);
        const colors = ['#ff3366', '#ff9933', '#33ccff', '#ffcc00', '#cc66ff'];
        enemies.push({
            lane, x: LANES[lane], y: -CAR_H,
            color: colors[Math.floor(Math.random() * colors.length)],
            w: 32, h: 54
        });
    }

    function drawCar(ctx, x, y, w, h, color, isPlayer) {
        ctx.shadowColor = color;
        ctx.shadowBlur = isPlayer ? 18 : 8;
        ctx.fillStyle = color;
        const r = 6;
        ctx.beginPath();
        ctx.moveTo(x - w/2 + r, y - h/2);
        ctx.lineTo(x + w/2 - r, y - h/2);
        ctx.quadraticCurveTo(x + w/2, y - h/2, x + w/2, y - h/2 + r);
        ctx.lineTo(x + w/2, y + h/2 - r);
        ctx.quadraticCurveTo(x + w/2, y + h/2, x + w/2 - r, y + h/2);
        ctx.lineTo(x - w/2 + r, y + h/2);
        ctx.quadraticCurveTo(x - w/2, y + h/2, x - w/2, y + h/2 - r);
        ctx.lineTo(x - w/2, y - h/2 + r);
        ctx.quadraticCurveTo(x - w/2, y - h/2, x - w/2 + r, y - h/2);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        // Windshield
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(x - w/2 + 5, y - h/2 + 8, w - 10, 14);
        if (isPlayer) {
            ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; ctx.fillStyle = '#fff';
            ctx.fillRect(x - w/2 + 3, y - h/2 - 3, 6, 4);
            ctx.fillRect(x + w/2 - 9, y - h/2 - 3, 6, 4);
            ctx.shadowBlur = 0;
        }
    }

    function racerLoop() {
        if (!rRunning) return;
        rctx.fillStyle = '#0a0a12';
        rctx.fillRect(0, 0, rW, rH);

        // Road edges
        rctx.strokeStyle = 'rgba(108,99,255,0.3)'; rctx.lineWidth = 3;
        rctx.beginPath(); rctx.moveTo(40, 0); rctx.lineTo(40, rH); rctx.stroke();
        rctx.beginPath(); rctx.moveTo(360, 0); rctx.lineTo(360, rH); rctx.stroke();

        // Road lines
        const spd = 3 + rSpeed * 1.5;
        rctx.setLineDash([18, 22]);
        rctx.strokeStyle = 'rgba(255,255,255,0.07)'; rctx.lineWidth = 2;
        for (let rl of roadLines) {
            rl.y += spd;
            if (rl.y > rH + 40) rl.y -= 15 * 40;
            [120, 200, 280].forEach(lx => {
                rctx.beginPath(); rctx.moveTo(lx, rl.y); rctx.lineTo(lx, rl.y + 18); rctx.stroke();
            });
        }
        rctx.setLineDash([]);

        // Enemies
        if (Math.random() < 0.014 + rSpeed * 0.003) spawnEnemy();
        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            e.y += spd; e.x = LANES[e.lane];
            drawCar(rctx, e.x, e.y, e.w, e.h, e.color, false);
            if (e.y > rH + 80) { enemies.splice(i, 1); rScore++; playSound('score'); }
        }

        // Player
        player.x += (LANES[player.lane] - player.x) * 0.18;
        player.y = rH - 75;
        drawCar(rctx, player.x, player.y, CAR_W, CAR_H, '#6c63ff', true);

        // Trail
        if (Math.random() < 0.4) {
            particles.push({
                x: player.x + (Math.random()-0.5)*10,
                y: player.y + CAR_H/2,
                vx: (Math.random()-0.5)*1, vy: 2 + Math.random()*2,
                life: 0.6, color: '#6c63ff'
            });
        }

        // Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx; p.y += p.vy; p.life -= 0.03;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            rctx.globalAlpha = p.life;
            rctx.shadowColor = p.color; rctx.shadowBlur = 6;
            rctx.fillStyle = p.color;
            rctx.fillRect(p.x - 2, p.y - 2, 4, 4);
            rctx.shadowBlur = 0; rctx.globalAlpha = 1;
        }

        // Collision
        for (const e of enemies) {
            if (Math.abs(player.x - e.x) < (CAR_W + e.w) / 2 - 6 &&
                Math.abs(player.y - e.y) < (CAR_H + e.h) / 2 - 6) {
                racerGameOver(); return;
            }
        }

        rSpeed = 1 + Math.floor(rScore / 8);
        scoreEl.textContent = rScore;
        speedEl.textContent = rSpeed;
        rAnimId = requestAnimationFrame(racerLoop);
    }

    function racerGameOver() {
        rRunning = false;
        playSound('crash');
        if (rScore > rBest) { rBest = rScore; localStorage.setItem('racerBest', rBest); bestEl.textContent = rBest; }
        racerOverlay.classList.remove('hidden');
        racerOverlay.querySelector('h3').textContent = '💥 Crashed!';
        racerOverlay.querySelector('p').innerHTML = `Score: <strong>${rScore}</strong> · Best: <strong>${rBest}</strong><br>Try again?`;
        racerStartBtn.textContent = 'Play Again';
    }

    function startRacer() {
        rScore = 0; rSpeed = 1; enemies = []; particles = [];
        player.lane = 1; player.x = LANES[1];
        initRoad(); resizeRacer();
        racerOverlay.classList.add('hidden');
        rRunning = true;
        scoreEl.textContent = '0'; speedEl.textContent = '1';
        racerLoop();
    }

    racerStartBtn.addEventListener('click', startRacer);

    // Racer controls
    document.addEventListener('keydown', e => {
        if (!rRunning) return;
        if ((e.key === 'ArrowLeft' || e.key === 'a') && player.lane > 0) player.lane--;
        if ((e.key === 'ArrowRight' || e.key === 'd') && player.lane < 3) player.lane++;
    });

    let touchStartX = 0;
    racerCanvas.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    racerCanvas.addEventListener('touchend', e => {
        if (!rRunning) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (dx > 30 && player.lane < 3) player.lane++;
        else if (dx < -30 && player.lane > 0) player.lane--;
    });

    // ================================================
    // GAME 2: NEON SNAKE
    // ================================================
    const snakeCanvas = document.getElementById('snakeCanvas');
    const sctx = snakeCanvas.getContext('2d');
    const snakeOverlay = document.getElementById('snake-overlay');
    const snakeStartBtn = document.getElementById('snake-start');

    const GRID = 20, COLS = 20, ROWS = 20;
    let snake, snakeDir, snakeFood, sScore, sBest, sRunning = false, sInterval;
    sBest = parseInt(localStorage.getItem('snakeBest') || '0');
    document.getElementById('snake-best').textContent = sBest;

    function resizeSnake() {
        const wrap = snakeCanvas.parentElement;
        if (!wrap) return;
        const rect = wrap.getBoundingClientRect();
        const maxSize = Math.min(rect.width, rect.height, window.innerHeight - 140, 500);
        snakeCanvas.width = 400; snakeCanvas.height = 400;
        snakeCanvas.style.width = Math.floor(maxSize) + 'px';
        snakeCanvas.style.height = Math.floor(maxSize) + 'px';
    }

    function placeFood() {
        let pos;
        do { pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
        while (snake.some(s => s.x === pos.x && s.y === pos.y));
        return pos;
    }

    function startSnake() {
        snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
        snakeDir = { x: 1, y: 0 }; snakeFood = placeFood();
        sScore = 0; sRunning = true;
        snakeOverlay.classList.add('hidden');
        document.getElementById('snake-score').textContent = '0';
        document.getElementById('snake-length').textContent = '3';
        resizeSnake();
        if (sInterval) clearInterval(sInterval);
        sInterval = setInterval(snakeTick, 110);
    }

    function snakeTick() {
        if (!sRunning) return;
        const head = { x: snake[0].x + snakeDir.x, y: snake[0].y + snakeDir.y };
        if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
            snake.some(s => s.x === head.x && s.y === head.y)) { snakeGameOver(); return; }
        snake.unshift(head);
        if (head.x === snakeFood.x && head.y === snakeFood.y) { sScore += 10; snakeFood = placeFood(); playSound('eat'); }
        else snake.pop();
        document.getElementById('snake-score').textContent = sScore;
        document.getElementById('snake-length').textContent = snake.length;
        drawSnake();
    }

    function drawSnake() {
        sctx.fillStyle = '#0a0a12'; sctx.fillRect(0, 0, 400, 400);
        // Grid
        sctx.strokeStyle = 'rgba(255,255,255,0.03)'; sctx.lineWidth = 0.5;
        for (let i = 0; i <= COLS; i++) { sctx.beginPath(); sctx.moveTo(i*GRID,0); sctx.lineTo(i*GRID,400); sctx.stroke(); }
        for (let i = 0; i <= ROWS; i++) { sctx.beginPath(); sctx.moveTo(0,i*GRID); sctx.lineTo(400,i*GRID); sctx.stroke(); }
        // Food
        sctx.shadowColor = '#ff3366'; sctx.shadowBlur = 15; sctx.fillStyle = '#ff3366';
        sctx.beginPath(); sctx.arc(snakeFood.x*GRID+GRID/2, snakeFood.y*GRID+GRID/2, GRID/2-2, 0, Math.PI*2); sctx.fill();
        sctx.shadowBlur = 0;
        // Snake body
        snake.forEach((s, i) => {
            const t = i / snake.length;
            const color = `rgb(${Math.round(108-t*50)},${Math.round(99+t*113)},${Math.round(255-t*85)})`;
            sctx.shadowColor = color; sctx.shadowBlur = i === 0 ? 14 : 6; sctx.fillStyle = color;
            const pad = i === 0 ? 1 : 2;
            sctx.beginPath(); sctx.roundRect(s.x*GRID+pad, s.y*GRID+pad, GRID-pad*2, GRID-pad*2, 4); sctx.fill();
        });
        sctx.shadowBlur = 0;
    }

    function snakeGameOver() {
        sRunning = false; clearInterval(sInterval);
        playSound('crash');
        if (sScore > sBest) { sBest = sScore; localStorage.setItem('snakeBest', sBest); document.getElementById('snake-best').textContent = sBest; }
        snakeOverlay.classList.remove('hidden');
        snakeOverlay.querySelector('h3').textContent = '💀 Game Over!';
        snakeOverlay.querySelector('p').innerHTML = `Score: <strong>${sScore}</strong> · Best: <strong>${sBest}</strong>`;
        snakeStartBtn.textContent = 'Play Again';
    }

    snakeStartBtn.addEventListener('click', startSnake);

    document.addEventListener('keydown', e => {
        if (!sRunning) return;
        const map = { ArrowUp:{x:0,y:-1}, w:{x:0,y:-1}, ArrowDown:{x:0,y:1}, s:{x:0,y:1},
                      ArrowLeft:{x:-1,y:0}, a:{x:-1,y:0}, ArrowRight:{x:1,y:0}, d:{x:1,y:0} };
        const dir = map[e.key];
        if (dir && !(dir.x === -snakeDir.x && dir.y === -snakeDir.y)) snakeDir = dir;
    });

    let sTouchStart = null;
    snakeCanvas.addEventListener('touchstart', e => { sTouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    snakeCanvas.addEventListener('touchend', e => {
        if (!sTouchStart || !sRunning) return;
        const dx = e.changedTouches[0].clientX - sTouchStart.x;
        const dy = e.changedTouches[0].clientY - sTouchStart.y;
        if (Math.abs(dx) > Math.abs(dy)) {
            const dir = dx > 0 ? {x:1,y:0} : {x:-1,y:0};
            if (dir.x !== -snakeDir.x) snakeDir = dir;
        } else {
            const dir = dy > 0 ? {x:0,y:1} : {x:0,y:-1};
            if (dir.y !== -snakeDir.y) snakeDir = dir;
        }
    });

    // ================================================
    // GAME 3: MEMORY MATCH
    // ================================================
    const memoryBoard = document.getElementById('memoryBoard');
    const memoryOverlay = document.getElementById('memory-overlay');
    const memoryStartBtn = document.getElementById('memory-start');

    const EMOJIS = ['🚀','⚡','🎯','💎','🔥','🌊','🎨','🧩'];
    let memCards, memFlipped, memMatched, memMoves, memTimer, memTime, memLocked;

    function startMemory() {
        memFlipped = []; memMatched = 0; memMoves = 0; memTime = 0; memLocked = false;
        memCards = [...EMOJIS, ...EMOJIS].sort(() => Math.random() - 0.5);
        memoryOverlay.classList.add('hidden');
        document.getElementById('memory-moves').textContent = '0';
        document.getElementById('memory-pairs').textContent = '0/8';
        document.getElementById('memory-time').textContent = '0s';
        if (memTimer) clearInterval(memTimer);
        memTimer = setInterval(() => { memTime++; document.getElementById('memory-time').textContent = memTime + 's'; }, 1000);
        renderMemory();
    }

    function renderMemory() {
        memoryBoard.innerHTML = '';
        memCards.forEach((emoji, i) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.innerHTML = `<div class="memory-card-inner"><div class="memory-card-front"></div><div class="memory-card-back">${emoji}</div></div>`;
            card.addEventListener('click', () => flipCard(card, i));
            memoryBoard.appendChild(card);
        });
    }

    function flipCard(card, idx) {
        if (memLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        card.classList.add('flipped');
        playSound('flip');
        memFlipped.push({ card, idx });
        if (memFlipped.length === 2) {
            memMoves++; document.getElementById('memory-moves').textContent = memMoves;
            memLocked = true;
            const [a, b] = memFlipped;
            if (memCards[a.idx] === memCards[b.idx]) {
                a.card.classList.add('matched'); b.card.classList.add('matched');
                memMatched++; document.getElementById('memory-pairs').textContent = memMatched + '/8';
                playSound('match');
                memFlipped = []; memLocked = false;
                if (memMatched === 8) memoryWin();
            } else {
                setTimeout(() => { a.card.classList.remove('flipped'); b.card.classList.remove('flipped'); memFlipped = []; memLocked = false; }, 800);
            }
        }
    }

    function memoryWin() {
        clearInterval(memTimer);
        playSound('win');
        setTimeout(() => {
            memoryOverlay.classList.remove('hidden');
            memoryOverlay.querySelector('h3').textContent = '🎉 You Win!';
            memoryOverlay.querySelector('p').innerHTML = `Completed in <strong>${memMoves} moves</strong> and <strong>${memTime}s</strong>!`;
            memoryStartBtn.textContent = 'Play Again';
        }, 500);
    }

    memoryStartBtn.addEventListener('click', startMemory);

    // Init canvases
    initRoad();
    racerCanvas.width = 400; racerCanvas.height = 520;
    rctx.fillStyle = '#0a0a12'; rctx.fillRect(0, 0, 400, 520);
    snakeCanvas.width = 400; snakeCanvas.height = 400;
    sctx.fillStyle = '#0a0a12'; sctx.fillRect(0, 0, 400, 400);

})();
