import { Player } from './player.js';
import { Mirror, RotatingBlock, LightReflector, Collimator, TargetAperture, TideBarrier, CrystalPayload, TiltingBeam } from './puzzleObjects.js';
import { BeamTracer } from './beamTracer.js';
import { SoundManager } from './audio.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.worldWidth = 1200;
    this.worldHeight = 800;
    this.time = 0;

    this.bubbles = this.createBubbles(36);
    this.particles = this.createParticles(60);
    this.rocks = this.createRocks();
    this.seaPlants = this.createSeaPlants();
    this.corals = this.createCoralScene();
    this.glowingObjects = this.createGlowingObjects();
    this.currentLevel = 1;
    this.levelCompleted = false;
    this.transitionAlpha = 0;
    this.sound = new SoundManager();
    this.loadLevel(1);
    this.beamTracer = new BeamTracer(8, 1200);
    this.beamSegments = [];
    this.player = new Player(180, this.worldHeight * 0.55);
    this.camera = {
      x: 0,
      y: Math.max(0, this.player.y - this.height / 2),
      smoothness: 0.08
    };
    this.keys = new Set();
    this.bindInput();
  }

  bindInput() {
    this.isAimingCollimator = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyR'].includes(e.code)) {
        e.preventDefault();
        this.keys.add(e.code);
      }
      if (e.code === 'KeyE' || e.code === 'Space') {
        e.preventDefault();
        this.rotateNearestPuzzleObject();
      }
      if (e.code === 'KeyF') {
        e.preventDefault();
        this.handleCrystalInteraction();
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const wx = (e.clientX - rect.left) * scaleX + this.camera.x;
      const wy = (e.clientY - rect.top) * scaleY + this.camera.y;

      if (this.collimator.containsPoint(wx, wy)) {
        this.isAimingCollimator = true;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isAimingCollimator) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const wx = (e.clientX - rect.left) * scaleX + this.camera.x;
      const wy = (e.clientY - rect.top) * scaleY + this.camera.y;
      this.collimator.aimAt(wx, wy);
    });

    window.addEventListener('mouseup', () => {
      this.isAimingCollimator = false;
    });

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const wx = (e.clientX - rect.left) * scaleX + this.camera.x;
      const wy = (e.clientY - rect.top) * scaleY + this.camera.y;

      for (const obj of this.puzzleObjects) {
        if (obj !== this.collimator && obj.containsPoint(wx, wy)) {
          obj.rotate();
          this.sound.playRotate();
          break;
        }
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

  createRocks() {
    return [
      { x: 110, y: this.worldHeight - 24, rx: 46, ry: 22, color: '#0b2d42' },
      { x: 380, y: this.worldHeight - 22, rx: 62, ry: 26, color: '#092538' },
      { x: 640, y: this.worldHeight - 20, rx: 48, ry: 20, color: '#0b2d42' },
      { x: 830, y: this.worldHeight - 25, rx: 70, ry: 28, color: '#082032' },
      { x: 1090, y: this.worldHeight - 22, rx: 52, ry: 24, color: '#0b2d42' }
    ];
  }

  createSeaPlants() {
    return [
      { x: 45, y: this.worldHeight - 26, height: 115, blades: 3, color: '#1b998b', phase: 0.3 },
      { x: 255, y: this.worldHeight - 28, height: 95, blades: 2, color: '#2ec4b6', phase: 1.4 },
      { x: 465, y: this.worldHeight - 24, height: 130, blades: 3, color: '#1b998b', phase: 2.1 },
      { x: 785, y: this.worldHeight - 26, height: 110, blades: 3, color: '#2ec4b6', phase: 0.9 },
      { x: 965, y: this.worldHeight - 24, height: 125, blades: 2, color: '#1b998b', phase: 1.8 },
      { x: 1170, y: this.worldHeight - 28, height: 100, blades: 3, color: '#2ec4b6', phase: 2.7 }
    ];
  }

  createGlowingObjects() {
    return [
      { type: 'crystal', x: 390, y: this.worldHeight - 44, size: 16, color: '#80ffdb', phase: 0.4 },
      { type: 'pearl', x: 645, y: this.worldHeight - 36, size: 9, color: '#ffd166', phase: 1.6 },
      { type: 'crystal', x: 840, y: this.worldHeight - 48, size: 18, color: '#ff7eb6', phase: 2.2 },
      { type: 'orb', x: 510, y: 260, size: 12, color: '#72efdd', phase: 0.7 },
      { type: 'orb', x: 940, y: 310, size: 14, color: '#c77dff', phase: 1.9 }
    ];
  }

  loadLevel(levelNumber) {
    this.currentLevel = levelNumber;
    this.levelCompleted = false;
    this.transitionAlpha = 1;

    if (this.player) {
      this.player.x = 180;
      this.player.y = this.worldHeight * 0.55;
      this.player.vx = 0;
      this.player.vy = 0;
    }

    this.tiltingBeam = new TiltingBeam(270, 495, 140);

    if (levelNumber === 1) {
      this.collimator = new Collimator(180, 320, 0);
      this.puzzleObjects = [
        this.collimator,
        new Mirror(460, 320, 0)
      ];
      this.barriers = [];
      this.targets = [new TargetAperture(460, 500)];
      this.crystal = new CrystalPayload(270, 470);
    } else if (levelNumber === 2) {
      this.collimator = new Collimator(160, 280, 0);
      this.puzzleObjects = [
        this.collimator,
        new Mirror(500, 280, 0),
        new RotatingBlock(500, 480, -Math.PI / 2),
        new Mirror(860, 480, 0)
      ];
      this.barriers = [
        new TideBarrier(340, 280, 140, 0.85, 0),
        new TideBarrier(680, 480, 130, 0.7, 1.8)
      ];
      this.targets = [new TargetAperture(860, 240)];
      this.crystal = new CrystalPayload(240, 480);
    } else if (levelNumber === 3) {
      this.collimator = new Collimator(150, 220, 0);
      this.puzzleObjects = [
        this.collimator,
        new Mirror(420, 220, 0),
        new Mirror(420, 480, 0),
        new LightReflector(700, 480, 0)
      ];
      this.barriers = [
        new TideBarrier(560, 480, 120, 0.8, 0)
      ];
      this.targets = [new TargetAperture(920, 260)];
      this.crystal = new CrystalPayload(280, 480);
    } else if (levelNumber === 4) {
      this.collimator = new Collimator(140, 520, 0);
      this.puzzleObjects = [
        this.collimator,
        new Mirror(460, 520, 0),
        new Mirror(460, 200, 0),
        new RotatingBlock(760, 200, 0),
        new Mirror(760, 500, 0)
      ];
      this.barriers = [
        new TideBarrier(300, 520, 130, 0.95, 0.5),
        new TideBarrier(610, 200, 120, 0.75, 2.0)
      ];
      this.targets = [new TargetAperture(1020, 500)];
      this.crystal = new CrystalPayload(320, 240);
    } else {
      this.collimator = new Collimator(140, 360, 0);
      this.puzzleObjects = [
        this.collimator,
        new Mirror(420, 360, 0),
        new Mirror(420, 180, 0),
        new RotatingBlock(780, 180, 0),
        new Mirror(780, 520, 0)
      ];
      this.barriers = [
        new TideBarrier(280, 360, 140, 0.9, 0),
        new TideBarrier(600, 180, 120, 0.8, 1.5)
      ];
      this.targets = [
        new TargetAperture(420, 260),
        new TargetAperture(1040, 520)
      ];
      this.crystal = new CrystalPayload(580, 480);
    }
  }

  handleCrystalInteraction() {
    if (this.crystal.isCarried) {
      this.crystal.toggleCarry();
      this.sound.playPickup();
      return;
    }
    const dx = this.crystal.x - this.player.x;
    const dy = this.crystal.y - this.player.y;
    if (dx * dx + dy * dy < 85 * 85) {
      this.crystal.toggleCarry();
      this.sound.playPickup();
    }
  }

  rotateNearestPuzzleObject() {
    let nearest = null;
    let minDistSq = 95 * 95;
    for (const obj of this.puzzleObjects) {
      const dx = obj.x - this.player.x;
      const dy = obj.y - this.player.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistSq) {
        minDistSq = distSq;
        nearest = obj;
      }
    }
    if (nearest) {
      nearest.rotate();
      this.sound.playRotate();
    }
  }

  createCoralScene() {
    return [
      { type: 'branch', x: 75, y: this.worldHeight - 22, scale: 1.05, color: '#ff6b9d', glow: '#ff477e', phase: 0.2 },
      { type: 'mound', x: 185, y: this.worldHeight - 18, scale: 0.9, color: '#ffb703', glow: '#fb8500', phase: 1.1 },
      { type: 'fan', x: 310, y: this.worldHeight - 20, scale: 1.1, color: '#72efdd', glow: '#48bfe3', phase: 2.3 },
      { type: 'branch', x: 560, y: this.worldHeight - 24, scale: 1.15, color: '#c77dff', glow: '#9d4edd', phase: 0.8 },
      { type: 'mound', x: 720, y: this.worldHeight - 16, scale: 1.0, color: '#ff7eb6', glow: '#ff4d6d', phase: 1.9 },
      { type: 'fan', x: 890, y: this.worldHeight - 22, scale: 1.0, color: '#64dfdf', glow: '#00f5d4', phase: 2.8 },
      { type: 'branch', x: 1050, y: this.worldHeight - 22, scale: 1.1, color: '#ff6b9d', glow: '#ff477e', phase: 1.4 },
      { type: 'mound', x: 1140, y: this.worldHeight - 18, scale: 0.95, color: '#ffb703', glow: '#fb8500', phase: 2.5 }
    ];
  }

  animate(timestamp) {
    this.time = timestamp * 0.001;
    this.update();
    this.render();
    requestAnimationFrame((t) => this.animate(t));
  }

  getSolidColliders() {
    const colliders = [];

    for (const rock of this.rocks) {
      colliders.push({
        type: 'circle',
        x: rock.x,
        y: rock.y - rock.ry * 0.25,
        r: Math.min(rock.rx, rock.ry) * 0.9
      });
    }

    for (const obj of this.puzzleObjects) {
      colliders.push({
        type: 'circle',
        x: obj.x,
        y: obj.y,
        r: 22
      });
    }

    for (const barrier of this.barriers) {
      for (const seg of barrier.getBlockingSegments()) {
        colliders.push({
          type: 'rect',
          x: barrier.x - barrier.width / 2,
          y: seg.y1,
          w: barrier.width,
          h: seg.y2 - seg.y1
        });
      }
    }

    return colliders;
  }

  update() {
    for (const barrier of this.barriers) {
      barrier.update(this.time);
    }

    this.player.update(this.time, this.keys, {
      width: this.worldWidth,
      height: this.worldHeight,
      colliders: this.getSolidColliders()
    });

    if (Math.hypot(this.player.vx, this.player.vy) > 0.8) {
      this.sound.playMove();
    }

    this.updateCamera();

    if (this.keys.has('KeyQ')) this.collimator.adjustAngle(-0.04);
    if (this.keys.has('KeyR')) this.collimator.adjustAngle(0.04);

    for (const obj of this.puzzleObjects) {
      const dx = obj.x - this.player.x;
      const dy = obj.y - this.player.y;
      obj.isHighlighted = dx * dx + dy * dy < 95 * 95;
      obj.update();
    }

    this.crystal.update(this.time, this.player);
    if (this.tiltingBeam) {
      this.tiltingBeam.update(this.time, this.player, this.crystal);
      if (!this.crystal.isCarried && Math.abs(this.crystal.x - this.tiltingBeam.x) < this.tiltingBeam.length / 2 && Math.abs(this.crystal.y - this.tiltingBeam.y) < 40) {
        this.crystal.onBeam = true;
        this.crystal.y = this.tiltingBeam.y - 20 + Math.sin(this.tiltingBeam.tiltAngle) * (this.crystal.x - this.tiltingBeam.x);
      } else {
        this.crystal.onBeam = false;
      }
    }

    this.beamSegments = this.beamTracer.trace(
      this.collimator,
      this.puzzleObjects,
      this.worldWidth,
      this.worldHeight,
      this.barriers
    );

    let litCount = 0;
    for (const target of this.targets) {
      const wasLit = target.isLit;
      const hit = this.beamTracer.isTargetHit(this.beamSegments, target);
      target.update(hit);
      if (hit && !wasLit) {
        this.sound.playBeamActivate();
      }
      if (hit) litCount += 1;
    }
    const allLit = this.targets.length > 0 && litCount === this.targets.length;

    const hudTargets = document.getElementById('hud-targets');
    if (hudTargets) {
      hudTargets.textContent = `${litCount} / ${this.targets.length}`;
    }

    const hudCrystal = document.getElementById('hud-crystal');
    if (hudCrystal && this.crystal) {
      hudCrystal.textContent = this.crystal.isCarried ? 'Carrying' : 'Available';
    }

    const blockedByBarrier = this.isBeamBlockedByBarrier();
    const hudStatus = document.getElementById('hud-status');
    if (hudStatus && !this.levelCompleted) {
      hudStatus.classList.remove('status-ready', 'status-active', 'status-blocked');
      if (allLit) {
        this.levelCompleted = true;
        this.sound.playLevelComplete();
        hudStatus.textContent = 'Reef Illuminated!';
        hudStatus.classList.add('status-ready');
        window.dispatchEvent(new CustomEvent('levelComplete'));
      } else if (blockedByBarrier) {
        hudStatus.textContent = 'Blocked by Tide Barrier';
        hudStatus.classList.add('status-blocked');
      } else {
        hudStatus.textContent = 'Aligning Beams';
        hudStatus.classList.add('status-active');
      }
    }

    for (const b of this.bubbles) {
      b.y -= b.speed;
      b.x += Math.sin(this.time * 1.5 + b.wobbleOffset) * 0.25;
      if (b.y < -10) {
        b.y = this.worldHeight + 10;
        b.x = Math.random() * this.worldWidth;
      }
    }

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = this.worldWidth;
      if (p.x > this.worldWidth) p.x = 0;
      if (p.y < 0) p.y = this.worldHeight - 60;
      if (p.y > this.worldHeight - 60) p.y = 0;
    }

    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - 0.03);
    }
  }

  isBeamBlockedByBarrier() {
    if (this.barriers.length === 0 || this.beamSegments.length === 0) return false;
    const lastSeg = this.beamSegments[this.beamSegments.length - 1];
    if (!lastSeg.hasHit) return false;

    for (const barrier of this.barriers) {
      if (Math.abs(lastSeg.x2 - barrier.x) < 4) {
        return true;
      }
    }
    return false;
  }

  updateCamera() {
    const targetX = this.player.x - this.width / 2;
    const targetY = this.player.y - this.height / 2;

    const maxCamX = Math.max(0, this.worldWidth - this.width);
    const maxCamY = Math.max(0, this.worldHeight - this.height);

    const clampedTargetX = Math.max(0, Math.min(maxCamX, targetX));
    const clampedTargetY = Math.max(0, Math.min(maxCamY, targetY));

    this.camera.x += (clampedTargetX - this.camera.x) * this.camera.smoothness;
    this.camera.y += (clampedTargetY - this.camera.y) * this.camera.smoothness;

    // Snap sub-pixel jitter when very close to target
    if (Math.abs(clampedTargetX - this.camera.x) < 0.05) this.camera.x = clampedTargetX;
    if (Math.abs(clampedTargetY - this.camera.y) < 0.05) this.camera.y = clampedTargetY;
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this.drawOceanBackground(ctx);
    this.drawLightRays(ctx);

    ctx.save();
    ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));
    this.drawParticles(ctx);
    this.drawSeabed(ctx);
    this.drawRocks(ctx);
    this.drawSeaPlants(ctx);
    this.drawCorals(ctx);
    this.drawGlowingObjects(ctx);
    this.beamTracer.draw(ctx, this.beamSegments, this.time);
    if (this.tiltingBeam) {
      this.tiltingBeam.draw(ctx, this.time);
    }
    for (const barrier of this.barriers) {
      barrier.draw(ctx, this.time);
    }
    for (const target of this.targets) {
      target.draw(ctx, this.time);
    }
    for (const obj of this.puzzleObjects) {
      obj.draw(ctx, this.time);
    }
    this.player.draw(ctx, this.time);
    this.crystal.draw(ctx, this.time);
    this.drawBubbles(ctx);
    ctx.restore();

    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(2, 13, 23, ${this.transitionAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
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
    ctx.moveTo(0, this.worldHeight);
    ctx.lineTo(0, this.worldHeight - 68);
    ctx.quadraticCurveTo(280, this.worldHeight - 95, 560, this.worldHeight - 58);
    ctx.quadraticCurveTo(880, this.worldHeight - 30, this.worldWidth, this.worldHeight - 72);
    ctx.lineTo(this.worldWidth, this.worldHeight);
    ctx.closePath();
    ctx.fill();

    // Foreground sandy floor
    const sandGrad = ctx.createLinearGradient(0, this.worldHeight - 50, 0, this.worldHeight);
    sandGrad.addColorStop(0, '#072a40');
    sandGrad.addColorStop(1, '#02101c');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, this.worldHeight);
    ctx.lineTo(0, this.worldHeight - 34);
    ctx.quadraticCurveTo(320, this.worldHeight - 52, 630, this.worldHeight - 28);
    ctx.quadraticCurveTo(940, this.worldHeight - 10, this.worldWidth, this.worldHeight - 36);
    ctx.lineTo(this.worldWidth, this.worldHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawRocks(ctx) {
    ctx.save();
    for (const rock of this.rocks) {
      ctx.fillStyle = rock.color;
      ctx.beginPath();
      ctx.ellipse(rock.x, rock.y, rock.rx, rock.ry, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(114, 239, 221, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rock.x, rock.y, rock.rx * 0.88, rock.ry * 0.85, 0, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSeaPlants(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const plant of this.seaPlants) {
      for (let i = 0; i < plant.blades; i++) {
        const offsetX = (i - (plant.blades - 1) / 2) * 12;
        const h = plant.height * (1 - i * 0.12);
        const sway = Math.sin(this.time * 1.4 + plant.phase + i * 0.6) * 16;

        ctx.strokeStyle = plant.color;
        ctx.lineWidth = 6 - i * 0.8;
        ctx.beginPath();
        ctx.moveTo(plant.x + offsetX, plant.y);
        ctx.quadraticCurveTo(
          plant.x + offsetX + sway * 0.5,
          plant.y - h * 0.5,
          plant.x + offsetX + sway,
          plant.y - h
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawGlowingObjects(ctx) {
    for (const obj of this.glowingObjects) {
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 2.4 + obj.phase);
      ctx.save();
      ctx.shadowColor = obj.color;
      ctx.shadowBlur = 16 * pulse;
      ctx.fillStyle = obj.color;

      if (obj.type === 'crystal') {
        ctx.translate(obj.x, obj.y);
        ctx.beginPath();
        ctx.moveTo(0, -obj.size);
        ctx.lineTo(obj.size * 0.55, 0);
        ctx.lineTo(0, obj.size * 0.45);
        ctx.lineTo(-obj.size * 0.55, 0);
        ctx.closePath();
        ctx.fill();
      } else if (obj.type === 'pearl') {
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, obj.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (obj.type === 'orb') {
        const floatY = obj.y + Math.sin(this.time * 1.5 + obj.phase) * 10;
        ctx.globalAlpha = 0.85 * pulse;
        ctx.beginPath();
        ctx.arc(obj.x, floatY, obj.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawCorals(ctx) {
    for (const coral of this.corals) {
      const glowPulse = 14 + Math.sin(this.time * 1.8 + coral.phase) * 6;
      const sway = Math.sin(this.time * 1.1 + coral.phase) * 0.04;
      ctx.save();
      ctx.translate(coral.x, coral.y);
      ctx.rotate(sway);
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
