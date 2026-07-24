<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Liquid Trail</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #a6fffb;
      --text: #2d2d3a;
      --accent: #f48eff;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body, html {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--bg);
      font-family: 'Inter', sans-serif;
      color: var(--text);
    }

    #canvas-container {
      position: fixed;
      inset: 0;
      z-index: 1;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .ui {
      position: fixed;
      z-index: 10;
      pointer-events: none;
      width: 100%;
      height: 100%;
    }

    .nav {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 40px;
      pointer-events: auto;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .nav-logo {
      width: 36px;
      height: 36px;
      border: 1.5px solid rgba(45,45,58,0.35);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.3s;
      cursor: pointer;
    }

    .nav-logo:hover { border-color: var(--accent); }

    .nav-logo svg {
      width: 16px;
      height: 16px;
      opacity: 0.6;
    }

    .nav-right {
      display: flex;
      gap: 28px;
    }

    .nav-right a {
      text-decoration: none;
      color: var(--text);
      font-size: 15px;
      font-weight: 400;
      opacity: 0.85;
      transition: opacity 0.3s;
      position: relative;
    }

    .nav-right a::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 0;
      height: 1.5px;
      background: var(--accent);
      transition: width 0.3s ease;
    }

    .nav-right a:hover { opacity: 1; }
    .nav-right a:hover::after { width: 100%; }

    .hero {
      position: absolute;
      bottom: 80px;
      left: 40px;
      pointer-events: none;
    }

    .hero-label {
      font-family: 'Brush Script MT', 'Segoe Script', cursive;
      font-size: 22px;
      color: var(--text);
      opacity: 0.7;
      margin-bottom: 8px;
      transform: rotate(-2deg);
      display: inline-block;
    }

    .hero h1 {
      font-size: 72px;
      font-weight: 300;
      line-height: 1.05;
      letter-spacing: -2px;
      color: var(--text);
    }

    .hero h1 span {
      display: block;
      font-family: 'Brush Script MT', 'Segoe Script', cursive;
      font-size: 64px;
      font-weight: 400;
      margin-left: 60px;
      margin-top: -8px;
      opacity: 0.9;
    }

    .deco-shape {
      position: absolute;
      bottom: -40px;
      right: -20px;
      width: 380px;
      height: 220px;
      pointer-events: none;
      z-index: 5;
    }

    .deco-shape svg {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 4px 20px rgba(124,58,237,0.08));
    }

    .cursor-ring {
      position: fixed;
      width: 40px;
      height: 40px;
      border: 1.5px solid rgba(255,255,255,0.6);
      border-radius: 50%;
      pointer-events: none;
      z-index: 100;
      transform: translate(-50%, -50%);
      transition: transform 0.08s ease-out, opacity 0.3s;
      mix-blend-mode: overlay;
    }

    .cursor-ring::before,
    .cursor-ring::after {
      content: '';
      position: absolute;
      background: rgba(255,255,255,0.8);
      border-radius: 1px;
    }

    .cursor-ring::before {
      width: 8px;
      height: 2px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .cursor-ring::after {
      width: 2px;
      height: 8px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .cursor-ring.hidden { opacity: 0; }

    .scroll-hint {
      position: absolute;
      right: 40px;
      bottom: 50%;
      transform: translateY(50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      opacity: 0.4;
    }

    .scroll-hint span {
      writing-mode: vertical-rl;
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .scroll-hint .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.3; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.3); }
    }
  </style>
<base target="_blank">
</head>
<body>
  <div class="ui">
    <nav class="nav">
      <div class="nav-left">
        <div class="nav-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
      </div>
      <div class="nav-right">
        <a href="#">Agency</a>
        <a href="#">Labs</a>
        <a href="#">Contact</a>
      </div>
    </nav>

    <div class="hero">
      <div class="hero-label">Storytelling</div>
      <h1>the power<br><span>of</span> digital</h1>
    </div>

    <div class="deco-shape">
      <svg viewBox="0 0 400 250" fill="white" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 200 C 20 180, 0 140, 30 110 C 60 80, 120 90, 150 70 C 180 50, 220 30, 280 40 C 340 50, 380 90, 390 140 C 400 190, 360 230, 300 240 C 240 250, 180 230, 120 220 C 80 210, 60 205, 50 200Z" opacity="0.95"/>
        <path d="M120 180 C 100 160, 90 130, 110 110 C 130 90, 170 100, 200 85 C 230 70, 270 60, 310 75 C 350 90, 370 130, 360 170 C 350 210, 300 220, 250 215 C 200 210, 160 200, 120 180Z" opacity="0.7"/>
      </svg>
    </div>

    <div class="scroll-hint">
      <span>Scroll</span>
      <div class="dot"></div>
    </div>
  </div>

  <div id="canvas-container">
    <canvas id="liquidCanvas"></canvas>
  </div>

  <div class="cursor-ring" id="cursorRing"></div>

  <script>
    const canvas = document.getElementById('liquidCanvas');
    const ctx = canvas.getContext('2d');
    const cursorRing = document.getElementById('cursorRing');

    let width, height;
    let mouse = { x: -1000, y: -1000, vx: 0, vy: 0 };
    let lastMouse = { x: -1000, y: -1000 };
    let isMouseMoving = false;
    let mouseTimeout;

    const particles = [];
    const maxParticles = 300;

    const flowParticles = [];
    const maxFlowParticles = 80;

    const colors = [
      { r: 139, g: 92,  b: 246 },
      { r: 124, g: 58,  b: 237 },
      { r: 99,  g: 102, b: 241 },
      { r: 67,  g: 56,  b: 202 },
      { r: 192, g: 132, b: 252 },
      { r: 236, g: 72,  b: 153 },
      { r: 244, g: 114, b: 182 },
      { r: 56,  g: 189, b: 248 },
      { r: 96,  g: 165, b: 250 },
      { r: 167, g: 139, b: 250 },
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    document.addEventListener('mousemove', (e) => {
      mouse.vx = e.clientX - lastMouse.x;
      mouse.vy = e.clientY - lastMouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      lastMouse.x = e.clientX;
      lastMouse.y = e.clientY;
      isMouseMoving = true;

      cursorRing.style.left = e.clientX + 'px';
      cursorRing.style.top = e.clientY + 'px';
      cursorRing.classList.remove('hidden');

      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        isMouseMoving = false;
        mouse.vx = 0;
        mouse.vy = 0;
      }, 100);
    });

    document.addEventListener('mouseleave', () => {
      cursorRing.classList.add('hidden');
    });

    class LiquidParticle {
      constructor(x, y, vx, vy, size, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = size;
        this.baseSize = size;
        this.color = color;
        this.life = 1;
        this.decay = 0.008 + Math.random() * 0.012;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.1;
        this.distortion = Math.random() * 0.5 + 0.5;
      }

      update() {
        this.life -= this.decay;
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.96;
        this.vy *= 0.96;
        this.angle += this.spin;
        this.size = this.baseSize * this.life;
        this.vx += (Math.random() - 0.5) * 0.3;
        this.vy += (Math.random() - 0.5) * 0.3;
      }

      draw(ctx) {
        if (this.life <= 0) return;
        const a = this.life;
        const c = this.color;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.scale(this.distortion + Math.sin(this.angle * 3) * 0.2, 1);

        ctx.beginPath();
        const s = this.size;
        ctx.moveTo(s * 0.9, 0);
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const r = s * (0.7 + Math.sin(angle * 3 + this.angle) * 0.3);
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2);
        gradient.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${a * 0.9})`);
        gradient.addColorStop(0.5, `rgba(${c.r},${c.g},${c.b},${a * 0.3})`);
        gradient.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.restore();
      }
    }

    class FlowParticle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 80 + 40;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.life = Math.random() * 0.5 + 0.3;
        this.maxLife = this.life;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.02;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.angle += this.spin;
        this.vx += Math.sin(this.y * 0.003 + Date.now() * 0.0005) * 0.01;
        this.vy += Math.cos(this.x * 0.003 + Date.now() * 0.0005) * 0.01;
        this.vx *= 0.99;
        this.vy *= 0.99;
        this.life -= 0.002;
        if (this.life <= 0 || this.x < -100 || this.x > width + 100 || this.y < -100 || this.y > height + 100) {
          this.reset();
        }
      }

      draw(ctx) {
        const a = (this.life / this.maxLife) * 0.15;
        const c = this.color;
        const s = this.size;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.6, 0, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
        gradient.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${a})`);
        gradient.addColorStop(0.6, `rgba(${c.r},${c.g},${c.b},${a * 0.3})`);
        gradient.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < maxFlowParticles; i++) {
      flowParticles.push(new FlowParticle());
    }

    let spawnAccumulator = 0;
    function spawnTrail() {
      const speed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
      const spawnCount = Math.min(Math.floor(speed * 0.3) + 1, 4);
      for (let i = 0; i < spawnCount; i++) {
        if (particles.length >= maxParticles) particles.shift();
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 25 + 15;
        const spread = 15;
        const px = mouse.x + (Math.random() - 0.5) * spread;
        const py = mouse.y + (Math.random() - 0.5) * spread;
        const pvx = mouse.vx * 0.15 + (Math.random() - 0.5) * 2;
        const pvy = mouse.vy * 0.15 + (Math.random() - 0.5) * 2;
        particles.push(new LiquidParticle(px, py, pvx, pvy, size, color));
      }
    }

    let idleTime = 0;
    function spawnAmbient() {
      idleTime++;
      if (idleTime > 60 && Math.random() < 0.1) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 40 + 20;
        const px = Math.random() * width;
        const py = Math.random() * height;
        particles.push(new LiquidParticle(px, py, 0, 0, size, color));
      }
      if (isMouseMoving) idleTime = 0;
    }

    function animate() {
      ctx.fillStyle = 'rgba(232, 224, 240, 0.15)';
      ctx.fillRect(0, 0, width, height);

      flowParticles.forEach(p => { p.update(); p.draw(ctx); });

      if (isMouseMoving) {
        spawnAccumulator++;
        if (spawnAccumulator > 1) { spawnTrail(); spawnAccumulator = 0; }
      }
      spawnAmbient();

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw(ctx);
        if (p.life <= 0) particles.splice(i, 1);
      }

      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 80 && p1.life > 0.3 && p2.life > 0.3) {
            const alpha = (1 - dist / 80) * 0.15 * Math.min(p1.life, p2.life);
            const c1 = p1.color;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.quadraticCurveTo(
              (p1.x + p2.x) / 2 + (Math.random() - 0.5) * 10,
              (p1.y + p2.y) / 2 + (Math.random() - 0.5) * 10,
              p2.x, p2.y
            );
            ctx.strokeStyle = `rgba(${c1.r},${c1.g},${c1.b},${alpha})`;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';

      requestAnimationFrame(animate);
    }

    animate();
  </script>
</body>
</html>