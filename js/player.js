export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.speed = 3.6;
    this.accel = 0.18;
    this.friction = 0.86;
    this.scale = 1;
    this.facing = 1; // 1 = right, -1 = left
    this.bobOffset = 0;
  }

  update(time, keys, bounds) {
    let inputX = 0;
    let inputY = 0;

    if (keys.has('ArrowLeft') || keys.has('KeyA')) inputX -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) inputX += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) inputY -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) inputY += 1;

    // Normalize diagonal movement
    if (inputX !== 0 && inputY !== 0) {
      const inv = 1 / Math.SQRT2;
      inputX *= inv;
      inputY *= inv;
    }

    if (inputX !== 0) {
      this.facing = inputX > 0 ? 1 : -1;
    }

    this.vx += inputX * this.speed * this.accel;
    this.vy += inputY * this.speed * this.accel;

    this.vx *= this.friction;
    this.vy *= this.friction;

    this.x += this.vx;
    this.y += this.vy;

    // Resolve collisions with solid objects
    if (bounds.colliders) {
      this.resolveCollisions(bounds.colliders);
    }

    // Keep player inside canvas bounds
    const marginX = 28;
    const minY = 46;
    const maxY = bounds.height - 52;

    if (this.x < marginX) {
      this.x = marginX;
      this.vx = 0;
    } else if (this.x > bounds.width - marginX) {
      this.x = bounds.width - marginX;
      this.vx = 0;
    }

    if (this.y < minY) {
      this.y = minY;
      this.vy = 0;
    } else if (this.y > maxY) {
      this.y = maxY;
      this.vy = 0;
    }

    // Gentle underwater hover/bobbing offset
    this.bobOffset = Math.sin(time * 2.2) * 5;
  }

  resolveCollisions(colliders) {
    const playerRadius = 18;

    for (const col of colliders) {
      if (col.type === 'circle') {
        const dx = this.x - col.x;
        const dy = this.y - col.y;
        const minDist = playerRadius + col.r;
        const distSq = dx * dx + dy * dy;

        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          this.x += nx * overlap;
          this.y += ny * overlap;

          // Dampen velocity into the obstacle
          const dot = this.vx * nx + this.vy * ny;
          if (dot < 0) {
            this.vx -= dot * nx;
            this.vy -= dot * ny;
          }
        }
      } else if (col.type === 'rect') {
        const closestX = Math.max(col.x, Math.min(this.x, col.x + col.w));
        const closestY = Math.max(col.y, Math.min(this.y, col.y + col.h));
        const dx = this.x - closestX;
        const dy = this.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < playerRadius * playerRadius && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = playerRadius - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          this.x += nx * overlap;
          this.y += ny * overlap;

          const dot = this.vx * nx + this.vy * ny;
          if (dot < 0) {
            this.vx -= dot * nx;
            this.vy -= dot * ny;
          }
        }
      }
    }
  }

  draw(ctx, time) {
    const finKick = Math.sin(time * 5.5) * 0.22;
    const armWave = Math.sin(time * 2.8) * 0.12;
    const glowPulse = 12 + Math.sin(time * 3) * 4;

    ctx.save();
    ctx.translate(this.x, this.y + this.bobOffset);
    ctx.scale(this.facing * this.scale, this.scale);

    // Subtle bioluminescent aura around diver
    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
    aura.addColorStop(0, 'rgba(114, 239, 221, 0.22)');
    aura.addColorStop(1, 'rgba(114, 239, 221, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    // Oxygen tank
    ctx.save();
    ctx.fillStyle = '#48bfe3';
    ctx.shadowColor = '#48bfe3';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(-18, -14, 10, 26, 5);
    ctx.fill();
    ctx.restore();

    // Legs & flippers (animated kick)
    ctx.save();
    ctx.translate(-4, 16);
    ctx.rotate(finKick);
    ctx.fillStyle = '#184e77';
    ctx.fillRect(-4, 0, 7, 16);
    ctx.fillStyle = '#ff6b9d';
    ctx.shadowColor = '#ff477e';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-4, 16);
    ctx.lineTo(-10, 28);
    ctx.lineTo(6, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(4, 16);
    ctx.rotate(-finKick);
    ctx.fillStyle = '#1e6091';
    ctx.fillRect(-3, 0, 7, 16);
    ctx.fillStyle = '#ff7eb6';
    ctx.shadowColor = '#ff477e';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-3, 16);
    ctx.lineTo(-7, 28);
    ctx.lineTo(9, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wetsuit torso
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#64dfdf';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 30, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing chest core
    ctx.save();
    ctx.fillStyle = '#72efdd';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = glowPulse;
    ctx.beginPath();
    ctx.arc(2, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Arm holding/reaching forward
    ctx.save();
    ctx.translate(6, -4);
    ctx.rotate(armWave);
    ctx.strokeStyle = '#1e6091';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 6);
    ctx.stroke();

    ctx.fillStyle = '#72efdd';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(15, 7, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Diving helmet
    ctx.fillStyle = '#16425b';
    ctx.strokeStyle = '#72efdd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -24, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing visor
    ctx.save();
    ctx.fillStyle = '#80ffdb';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = glowPulse;
    ctx.beginPath();
    ctx.ellipse(5, -24, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
