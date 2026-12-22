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

export class Collimator extends PuzzleObject {
  constructor(x, y, angle = 0) {
    super(x, y, angle);
    this.radius = 32;
    this.beamLength = 900;
  }

  drawBeam(ctx, time) {
    const dirX = Math.cos(this.angle);
    const dirY = Math.sin(this.angle);
    const startX = this.x + dirX * 26;
    const startY = this.y + dirY * 26;
    const endX = startX + dirX * this.beamLength;
    const endY = startY + dirY * this.beamLength;

    const pulse = 0.85 + 0.15 * Math.sin(time * 5);

    ctx.save();
    ctx.lineCap = 'round';

    // Outer bioluminescent glow
    const grad = ctx.createLinearGradient(startX, startY, endX, endY);
    grad.addColorStop(0, `rgba(114, 239, 221, ${0.55 * pulse})`);
    grad.addColorStop(0.7, `rgba(72, 191, 227, ${0.25 * pulse})`);
    grad.addColorStop(1, 'rgba(72, 191, 227, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Focused inner beam core
    const coreGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    coreGrad.addColorStop(0, `rgba(224, 255, 250, ${0.95 * pulse})`);
    coreGrad.addColorStop(0.8, `rgba(128, 255, 219, ${0.5 * pulse})`);
    coreGrad.addColorStop(1, 'rgba(128, 255, 219, 0)');

    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.restore();
  }

  draw(ctx, time) {
    const glow = this.isHighlighted ? 24 : 14 + Math.sin(time * 3) * 4;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.isHighlighted) {
      ctx.strokeStyle = 'rgba(128, 255, 219, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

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
    ctx.lineTo(26, -7);
    ctx.lineTo(26, 7);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing emitter lens
    ctx.fillStyle = '#80ffdb';
    ctx.shadowColor = '#72efdd';
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(-2, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0fffa';
    ctx.beginPath();
    ctx.ellipse(25, 0, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
