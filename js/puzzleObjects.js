export class PuzzleObject {
  constructor(x, y, angle = 0) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.targetAngle = angle;
    this.radius = 28;
    this.isHighlighted = false;
  }

  rotate(step = Math.PI / 4) {
    this.targetAngle += step;
  }

  update() {
    // Smoothly interpolate toward targetAngle
    this.angle += (this.targetAngle - this.angle) * 0.18;
  }

  containsPoint(wx, wy) {
    const dx = wx - this.x;
    const dy = wy - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }

  getNormal() {
    return {
      x: Math.cos(this.angle),
      y: Math.sin(this.angle)
    };
  }
}

export class Mirror extends PuzzleObject {
  constructor(x, y, angle = Math.PI / 4) {
    super(x, y, angle);
    this.length = 46;
  }

  draw(ctx, time) {
    const glow = this.isHighlighted ? 20 : 10 + Math.sin(time * 2.5) * 3;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.isHighlighted) {
      ctx.strokeStyle = 'rgba(114, 239, 221, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Coral backing
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-this.length / 2, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    // Reflective glowing face
    ctx.strokeStyle = '#80ffdb';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = glow;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-this.length / 2 + 4, -5);
    ctx.lineTo(this.length / 2 - 4, -5);
    ctx.stroke();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}



export class RotatingBlock extends PuzzleObject {
  constructor(x, y, angle = 0) {
    super(x, y, angle);
    this.size = 38;
  }

  draw(ctx, time) {
    const glow = this.isHighlighted ? 18 : 8 + Math.sin(time * 2) * 3;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.isHighlighted) {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stone/coral block body
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#64dfdf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-this.size / 2, -this.size / 2, this.size, this.size, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing directional channel
    ctx.strokeStyle = '#ffd166';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = glow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-this.size / 2 + 6, 0);
    ctx.lineTo(this.size / 2 - 6, 0);
    ctx.moveTo(4, -7);
    ctx.lineTo(this.size / 2 - 6, 0);
    ctx.lineTo(4, 7);
    ctx.stroke();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}



export class LightReflector extends PuzzleObject {
  constructor(x, y, angle = 0) {
    super(x, y, angle);
  }

  draw(ctx, time) {
    const glow = this.isHighlighted ? 22 : 12 + Math.sin(time * 3) * 4;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.isHighlighted) {
      ctx.strokeStyle = 'rgba(255, 126, 182, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crystal diamond prism
    ctx.fillStyle = 'rgba(255, 126, 182, 0.25)';
    ctx.strokeStyle = '#ff7eb6';
    ctx.shadowColor = '#ff477e';
    ctx.shadowBlur = glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(22, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner core
    ctx.fillStyle = '#ffe5ec';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}



export class Collimator extends PuzzleObject {
  constructor(x, y, angle = 0) {
    super(x, y, angle);
    this.radius = 34;
    this.beamLength = 950;
  }

  aimAt(wx, wy) {
    this.targetAngle = Math.atan2(wy - this.y, wx - this.x);
  }

  adjustAngle(delta) {
    this.targetAngle += delta;
  }

  update() {
    // Shortest-angle smooth interpolation
    let diff = this.targetAngle - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.angle += diff * 0.2;
  }

  drawBeam(ctx, time) {
    const dirX = Math.cos(this.angle);
    const dirY = Math.sin(this.angle);
    const startX = this.x + dirX * 28;
    const startY = this.y + dirY * 28;
    const endX = startX + dirX * this.beamLength;
    const endY = startY + dirY * this.beamLength;

    const pulse = 0.85 + 0.15 * Math.sin(time * 5);

    ctx.save();
    ctx.lineCap = 'round';

    // Wide outer bioluminescent aura
    const auraGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    auraGrad.addColorStop(0, `rgba(72, 191, 227, ${0.28 * pulse})`);
    auraGrad.addColorStop(0.65, `rgba(72, 191, 227, ${0.1 * pulse})`);
    auraGrad.addColorStop(1, 'rgba(72, 191, 227, 0)');
    ctx.strokeStyle = auraGrad;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Mid focused cyan beam
    const midGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    midGrad.addColorStop(0, `rgba(114, 239, 221, ${0.65 * pulse})`);
    midGrad.addColorStop(0.75, `rgba(100, 223, 223, ${0.28 * pulse})`);
    midGrad.addColorStop(1, 'rgba(100, 223, 223, 0)');
    ctx.strokeStyle = midGrad;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Razor-sharp inner beam core
    const coreGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    coreGrad.addColorStop(0, `rgba(235, 255, 252, ${0.98 * pulse})`);
    coreGrad.addColorStop(0.85, `rgba(128, 255, 219, ${0.55 * pulse})`);
    coreGrad.addColorStop(1, 'rgba(128, 255, 219, 0)');
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Traveling light motes along the focused beam
    for (let i = 0; i < 5; i++) {
      const t = ((time * 0.45 + i * 0.2) % 1);
      const mx = startX + (endX - startX) * t;
      const my = startY + (endY - startY) * t;
      ctx.fillStyle = `rgba(235, 255, 252, ${(1 - t) * 0.85})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  draw(ctx, time) {
    const glow = this.isHighlighted ? 26 : 16 + Math.sin(time * 3) * 4;
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer adjustable calibration ring
    ctx.strokeStyle = this.isHighlighted ? 'rgba(128, 255, 219, 0.7)' : 'rgba(100, 223, 223, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(this.angle);

    // Collimator base housing
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#64dfdf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -16, 36, 32, 8);
    ctx.fill();
    ctx.stroke();

    // Focusing nozzle
    ctx.fillStyle = '#184e77';
    ctx.beginPath();
    ctx.moveTo(14, -12);
    ctx.lineTo(28, -6);
    ctx.lineTo(28, 6);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing emitter core & aperture lens
    ctx.fillStyle = '#80ffdb';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(-2, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0fffa';
    ctx.beginPath();
    ctx.ellipse(27, 0, 3, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}



export class TargetAperture {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 22;
    this.isLit = false;
    this.activation = 0; // 0 to 1 smooth transition
  }

  update(isLit) {
    this.isLit = isLit;
    const target = isLit ? 1 : 0;
    this.activation += (target - this.activation) * 0.12;
  }

  draw(ctx, time) {
    const pulse = 0.8 + 0.2 * Math.sin(time * 3.5);
    const activeGlow = 12 + this.activation * 22;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Expanding success ripple when lit
    if (this.activation > 0.05) {
      const ripple = (time * 0.8) % 1;
      ctx.strokeStyle = `rgba(128, 255, 219, ${(1 - ripple) * 0.65 * this.activation})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + ripple * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer aperture ring
    ctx.strokeStyle = this.isLit ? '#80ffdb' : '#48bfe3';
    ctx.shadowColor = this.isLit ? '#72efdd' : '#48bfe3';
    ctx.shadowBlur = activeGlow * pulse;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner aperture petals
    ctx.fillStyle = this.isLit
      ? `rgba(128, 255, 219, ${0.35 + 0.35 * this.activation})`
      : 'rgba(15, 60, 92, 0.75)';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius - 5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing center crystal
    ctx.fillStyle = this.isLit ? '#ffffff' : '#64dfdf';
    ctx.beginPath();
    ctx.arc(0, 0, 6 + this.activation * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}



export class TideBarrier {
  constructor(x, y, height = 140, speed = 0.9, phase = 0) {
    this.x = x;
    this.y = y;
    this.height = height;
    this.width = 16;
    this.speed = speed;
    this.phase = phase;
    this.openAmount = 0; // 0 = closed, 1 = open
  }

  update(time) {
    // Smoothly oscillate between closed (0) and open (1)
    this.openAmount = 0.5 + 0.5 * Math.sin(time * this.speed + this.phase);
  }

  getBlockingSegments() {
    // When openAmount >= 0.85, the gap is wide enough for the beam to pass
    const halfH = this.height / 2;
    const gap = this.openAmount * (halfH - 8);
    if (gap >= halfH - 10) return [];

    return [
      { x1: this.x, y1: this.y - halfH, x2: this.x, y2: this.y - gap },
      { x1: this.x, y1: this.y + gap, x2: this.x, y2: this.y + halfH }
    ];
  }

  draw(ctx, time) {
    const halfH = this.height / 2;
    const gap = this.openAmount * (halfH - 8);
    const bladeLen = halfH - gap;
    const pulse = 0.75 + 0.25 * Math.sin(time * 4 + this.phase);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Top & bottom anchor pylons
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-12, -halfH - 10, 24, 14, 4);
    ctx.roundRect(-12, halfH - 4, 24, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Top and bottom sliding tide blades
    if (bladeLen > 2) {
      ctx.fillStyle = 'rgba(24, 78, 119, 0.9)';
      ctx.strokeStyle = '#ff7eb6';
      ctx.shadowColor = '#ff477e';
      ctx.shadowBlur = 10 * pulse;
      ctx.lineWidth = 2;

      // Top blade
      ctx.beginPath();
      ctx.roundRect(-this.width / 2, -halfH, this.width, bladeLen, 4);
      ctx.fill();
      ctx.stroke();

      // Bottom blade
      ctx.beginPath();
      ctx.roundRect(-this.width / 2, gap, this.width, bladeLen, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}


export class CrystalPayload {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.isCarried = false;
    this.isHighlighted = false;
    this.scale = 1;
    this.targetScale = 1;
    this.radius = 24;
  }

  toggleCarry() {
    this.isCarried = !this.isCarried;
    this.targetScale = this.isCarried ? 0.8 : 1;
  }

  update(time, player) {
    if (this.isCarried) {
      const targetX = player.x + player.facing * 20;
      const targetY = player.y + player.bobOffset - 4;
      this.x += (targetX - this.x) * 0.22;
      this.y += (targetY - this.y) * 0.22;
    } else {
      const dx = this.x - player.x;
      const dy = this.y - player.y;
      this.isHighlighted = dx * dx + dy * dy < 85 * 85;
    }

    this.scale += (this.targetScale - this.scale) * 0.15;
  }

  draw(ctx, time) {
    const floatY = this.isCarried ? 0 : Math.sin(time * 2.6) * 6;
    const pulse = 0.8 + 0.2 * Math.sin(time * 4);
    const glow = (this.isHighlighted || this.isCarried ? 24 : 14) * pulse;

    ctx.save();
    ctx.translate(this.x, this.y + floatY);
    ctx.rotate(Math.sin(time * 1.6) * 0.12);
    ctx.scale(this.scale, this.scale);

    if (this.isHighlighted && !this.isCarried) {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer crystal glow
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = glow;
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright facet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

export class TiltingBeam {
  constructor(x, y, length = 150) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.tiltAngle = 0;
    this.angularVelocity = 0;
    this.maxTilt = 0.45;
  }

  update(time, player, crystal) {
    // Subtle ocean current torque
    let torque = Math.sin(time * 0.9) * 0.0008;

    // Player weight shifts beam when hovering near it
    const dxP = player.x - this.x;
    const dyP = player.y - this.y;
    if (Math.abs(dxP) < this.length / 2 && Math.abs(dyP) < 42) {
      torque += (dxP / (this.length / 2)) * 0.0022;
    }

    // Crystal weight when resting on the beam
    if (crystal && !crystal.isCarried && crystal.onBeam) {
      const dxC = crystal.x - this.x;
      torque += (dxC / (this.length / 2)) * 0.0018;
    }

    // Spring restoring force toward level
    torque -= this.tiltAngle * 0.015;

    this.angularVelocity = (this.angularVelocity + torque) * 0.92;
    this.tiltAngle = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltAngle + this.angularVelocity));
  }

  isBalanced() {
    return Math.abs(this.tiltAngle) < 0.35;
  }

  draw(ctx, time) {
    const half = this.length / 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Fulcrum coral base
    ctx.fillStyle = '#0f3c5c';
    ctx.strokeStyle = '#48bfe3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, 0);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting shelf beam
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = '#184e77';
    ctx.strokeStyle = this.isBalanced() ? '#72efdd' : '#ff6b9d';
    ctx.shadowColor = this.isBalanced() ? '#72efdd' : '#ff477e';
    ctx.shadowBlur = 10 * pulse;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -6, this.length, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}