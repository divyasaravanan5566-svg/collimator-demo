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
