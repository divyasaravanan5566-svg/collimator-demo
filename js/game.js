import { Player } from './player.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.time = 0;

    this.bubbles = this.createBubbles(28);
    this.particles = this.createParticles(45);
    this.corals = this.createCoralScene();
    this.player = new Player(140, this.height * 0.52);
    this.keys = new Set();
    this.bindInput();
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        this.keys.add(e.code);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  init() {
    this.animate(0);
  }

  createBubbles(count) {
    const bubbles = [];
    for (let i = 0; i < count; i++) {
      bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 4,
        speed: 0.35 + Math.random() * 0.75,
        wobbleOffset: Math.random() * Math.PI * 2,
        alpha: 0.15 + Math.random() * 0.35
      });
    }
    return bubbles;
  }

  createParticles(count) {
    const colors = ['#72efdd', '#ff7eb6', '#ffd166', '#48bfe3'];
    const particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height - 60),
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    return particles;
  }

  createCoralScene() {
    return [
      { type: 'branch', x: 75, y: this.height - 22, scale: 1.05, color: '#ff6b9d', glow: '#ff477e', phase: 0.2 },
      { type: 'mound', x: 155, y: this.height - 18, scale: 0.9, color: '#ffb703', glow: '#fb8500', phase: 1.1 },
      { type: 'fan', x: 240, y: this.height - 20, scale: 1.1, color: '#72efdd', glow: '#48bfe3', phase: 2.3 },
      { type: 'branch', x: 560, y: this.height - 24, scale: 1.15, color: '#c77dff', glow: '#9d4edd', phase: 0.8 },
      { type: 'mound', x: 650, y: this.height - 16, scale: 1.0, color: '#ff7eb6', glow: '#ff4d6d', phase: 1.9 },
      { type: 'fan', x: 730, y: this.height - 22, scale: 1.0, color: '#64dfdf', glow: '#00f5d4', phase: 2.8 }
    ];
  }

  animate(timestamp) {
    this.time = timestamp * 0.001;
    this.update();
    this.render();
    requestAnimationFrame((t) => this.animate(t));
  }

  update() {
    this.player.update(this.time, this.keys, {
      width: this.width,
      height: this.height
    });

    for (const b of this.bubbles) {
      b.y -= b.speed;
      b.x += Math.sin(this.time * 1.5 + b.wobbleOffset) * 0.25;
      if (b.y < -10) {
        b.y = this.height + 10;
        b.x = Math.random() * this.width;
      }
    }

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height - 60;
      if (p.y > this.height - 60) p.y = 0;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this.drawOceanBackground(ctx);
    this.drawLightRays(ctx);
    this.drawParticles(ctx);
    this.drawSeabed(ctx);
    this.drawCorals(ctx);
    this.player.draw(ctx, this.time);
    this.drawBubbles(ctx);
  }

  drawOceanBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, '#0d4c73');
    grad.addColorStop(0.35, '#072f4a');
    grad.addColorStop(0.75, '#041a2b');
    grad.addColorStop(1, '#020d17');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawLightRays(ctx) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(this.time * 0.4 + i * 1.3) * 28;
      const startX = 110 + i * 185 + sway;
      const rayGrad = ctx.createLinearGradient(startX, 0, startX + 90, this.height * 0.85);
      rayGrad.addColorStop(0, 'rgba(114, 239, 221, 0.12)');
      rayGrad.addColorStop(0.6, 'rgba(72, 191, 227, 0.04)');
      rayGrad.addColorStop(1, 'rgba(72, 191, 227, 0)');

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(startX - 35, 0);
      ctx.lineTo(startX + 45, 0);
      ctx.lineTo(startX + 165, this.height * 0.85);
      ctx.lineTo(startX + 15, this.height * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const pulse = 0.45 + 0.55 * Math.sin(this.time * 2 + p.phase);
      ctx.globalAlpha = pulse * 0.75;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSeabed(ctx) {
    ctx.save();
    // Distant reef silhouette
    ctx.fillStyle = '#031524';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, this.height - 68);
    ctx.quadraticCurveTo(180, this.height - 95, 360, this.height - 58);
    ctx.quadraticCurveTo(560, this.height - 30, 800, this.height - 72);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();

    // Foreground sandy floor
    const sandGrad = ctx.createLinearGradient(0, this.height - 50, 0, this.height);
    sandGrad.addColorStop(0, '#072a40');
    sandGrad.addColorStop(1, '#02101c');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, this.height - 34);
    ctx.quadraticCurveTo(220, this.height - 52, 430, this.height - 28);
    ctx.quadraticCurveTo(640, this.height - 10, 800, this.height - 36);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawCorals(ctx) {
    for (const coral of this.corals) {
      const glowPulse = 14 + Math.sin(this.time * 1.8 + coral.phase) * 6;
      ctx.save();
      ctx.translate(coral.x, coral.y);
      ctx.scale(coral.scale, coral.scale);
      ctx.shadowColor = coral.glow;
      ctx.shadowBlur = glowPulse;

      if (coral.type === 'branch') {
        this.drawBranchCoral(ctx, coral.color);
      } else if (coral.type === 'mound') {
        this.drawMoundCoral(ctx, coral.color);
      } else if (coral.type === 'fan') {
        this.drawFanCoral(ctx, coral.color);
      }

      ctx.restore();
    }
  }

  drawBranchCoral(ctx, color) {
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const branches = [
      { x1: 0, y1: 0, x2: -6, y2: -45, w: 9 },
      { x1: -6, y1: -45, x2: -24, y2: -78, w: 6 },
      { x1: -6, y1: -45, x2: 10, y2: -84, w: 6 },
      { x1: -15, y1: -62, x2: -34, y2: -58, w: 4.5 },
      { x1: 2, y1: -28, x2: 24, y2: -52, w: 6.5 },
      { x1: 24, y1: -52, x2: 34, y2: -76, w: 4.5 }
    ];

    for (const b of branches) {
      ctx.lineWidth = b.w;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
  }

  drawMoundCoral(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 32, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-8, -8, 12, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -6, 10, Math.PI * 1.2, Math.PI * 1.9);
    ctx.stroke();
  }

  drawFanCoral(ctx, color) {
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    const rays = [-0.65, -0.35, -0.1, 0.15, 0.4, 0.65];
    for (const angle of rays) {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        Math.sin(angle) * 24,
        -35,
        Math.sin(angle) * 44,
        -68 + Math.abs(angle) * 14
      );
      ctx.stroke();
    }
  }

  drawBubbles(ctx) {
    ctx.save();
    for (const b of this.bubbles) {
      ctx.strokeStyle = `rgba(190, 245, 255, ${b.alpha})`;
      ctx.fillStyle = `rgba(190, 245, 255, ${b.alpha * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
