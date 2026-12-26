import { Mirror, RotatingBlock, LightReflector } from './puzzleObjects.js';

export class BeamTracer {
  constructor(maxBounces = 8, maxDistance = 1200) {
    this.maxBounces = maxBounces;
    this.maxDistance = maxDistance;
  }

  trace(collimator, puzzleObjects, worldWidth, worldHeight, barriers = []) {
    const segments = [];
    let ox = collimator.x + Math.cos(collimator.angle) * 28;
    let oy = collimator.y + Math.sin(collimator.angle) * 28;
    let dx = Math.cos(collimator.angle);
    let dy = Math.sin(collimator.angle);
    let lastHitObj = collimator;

    for (let bounce = 0; bounce < this.maxBounces; bounce++) {
      let closestT = this.maxDistance;
      let hitPoint = null;
      let hitObj = null;
      let nextDir = null;

      // Check intersection with world bounds
      const boundT = this.intersectWorldBounds(ox, oy, dx, dy, worldWidth, worldHeight);
      if (boundT !== null && boundT < closestT) {
        closestT = boundT;
      }

      // Check intersection with tide barriers (opaque blockers)
      for (const barrier of barriers) {
        for (const seg of barrier.getBlockingSegments()) {
          const hit = this.intersectSegment(ox, oy, dx, dy, seg.x1, seg.y1, seg.x2, seg.y2);
          if (hit && hit.t < closestT) {
            closestT = hit.t;
            hitPoint = { x: hit.x, y: hit.y };
            hitObj = barrier;
            nextDir = null;
          }
        }
      }

      // Check intersection with puzzle objects
      for (const obj of puzzleObjects) {
        if (obj === lastHitObj || obj === collimator) continue;

        if (obj instanceof Mirror) {
          const hit = this.intersectMirror(ox, oy, dx, dy, obj);
          if (hit && hit.t < closestT) {
            closestT = hit.t;
            hitPoint = { x: hit.x, y: hit.y };
            hitObj = obj;
            nextDir = hit.reflectDir;
          }
        } else if (obj instanceof LightReflector || obj instanceof RotatingBlock) {
          const hit = this.intersectCircle(ox, oy, dx, dy, obj.x, obj.y, 20);
          if (hit && hit.t < closestT) {
            closestT = hit.t;
            hitPoint = { x: obj.x, y: obj.y };
            hitObj = obj;
            nextDir = {
              x: Math.cos(obj.angle),
              y: Math.sin(obj.angle)
            };
          }
        }
      }

      const endX = hitPoint ? hitPoint.x : ox + dx * closestT;
      const endY = hitPoint ? hitPoint.y : oy + dy * closestT;

      segments.push({
        x1: ox,
        y1: oy,
        x2: endX,
        y2: endY,
        hasHit: Boolean(hitPoint)
      });

      if (!hitPoint || !nextDir) {
        break;
      }

      ox = endX + nextDir.x * 2;
      oy = endY + nextDir.y * 2;
      dx = nextDir.x;
      dy = nextDir.y;
      lastHitObj = hitObj;
    }

    return segments;
  }

  intersectMirror(ox, oy, dx, dy, mirror) {
    const halfLen = mirror.length / 2;
    const tx = Math.cos(mirror.angle);
    const ty = Math.sin(mirror.angle);

    const x1 = mirror.x - tx * halfLen;
    const y1 = mirror.y - ty * halfLen;
    const x2 = mirror.x + tx * halfLen;
    const y2 = mirror.y + ty * halfLen;

    const sx = x2 - x1;
    const sy = y2 - y1;

    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;

    const qpx = x1 - ox;
    const qpy = y1 - oy;

    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t > 1 && u >= 0 && u <= 1) {
      let nx = -ty;
      let ny = tx;
      if (dx * nx + dy * ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const dot = dx * nx + dy * ny;
      const rx = dx - 2 * dot * nx;
      const ry = dy - 2 * dot * ny;
      const len = Math.hypot(rx, ry) || 1;

      return {
        t,
        x: ox + dx * t,
        y: oy + dy * t,
        reflectDir: { x: rx / len, y: ry / len }
      };
    }

    return null;
  }

  intersectSegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;

    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t > 1 && u >= 0 && u <= 1) {
      return { t, x: ox + dx * t, y: oy + dy * t };
    }
    return null;
  }

  intersectCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    const t = t1 > 1 ? t1 : t2 > 1 ? t2 : null;
    if (t === null) return null;

    return { t };
  }

  intersectWorldBounds(ox, oy, dx, dy, w, h) {
    let minT = Infinity;
    if (dx > 1e-6) minT = Math.min(minT, (w - ox) / dx);
    if (dx < -1e-6) minT = Math.min(minT, -ox / dx);
    if (dy > 1e-6) minT = Math.min(minT, (h - oy) / dy);
    if (dy < -1e-6) minT = Math.min(minT, -oy / dy);
    return minT === Infinity ? null : Math.max(0, minT);
  }

  isTargetHit(segments, target) {
    const rSq = target.radius * target.radius;
    for (const seg of segments) {
      const vx = seg.x2 - seg.x1;
      const vy = seg.y2 - seg.y1;
      const wx = target.x - seg.x1;
      const wy = target.y - seg.y1;
      const lenSq = vx * vx + vy * vy;
      const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
      const closestX = seg.x1 + t * vx;
      const closestY = seg.y1 + t * vy;
      const dx = target.x - closestX;
      const dy = target.y - closestY;
      if (dx * dx + dy * dy <= rSq) {
        return true;
      }
    }
    return false;
  }

  draw(ctx, segments, time) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 5);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const seg of segments) {
      // Outer bioluminescent aura
      ctx.strokeStyle = `rgba(72, 191, 227, ${0.24 * pulse})`;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Mid cyan beam
      ctx.strokeStyle = `rgba(114, 239, 221, ${0.65 * pulse})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Bright inner core
      ctx.strokeStyle = `rgba(235, 255, 252, ${0.95 * pulse})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Parallel collimated outer rays
      const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1) || 1;
      const nx = -(seg.y2 - seg.y1) / len * 5;
      const ny = (seg.x2 - seg.x1) / len * 5;
      ctx.strokeStyle = `rgba(128, 255, 219, ${0.55 * pulse})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(seg.x1 + nx, seg.y1 + ny);
      ctx.lineTo(seg.x2 + nx, seg.y2 + ny);
      ctx.moveTo(seg.x1 - nx, seg.y1 - ny);
      ctx.lineTo(seg.x2 - nx, seg.y2 - ny);
      ctx.stroke();

      // Traveling light motes along the beam
      for (let i = 0; i < 3; i++) {
        const t = (time * 0.55 + i * 0.33) % 1;
        const mx = seg.x1 + (seg.x2 - seg.x1) * t;
        const my = seg.y1 + (seg.y2 - seg.y1) * t;
        ctx.fillStyle = 'rgba(235, 255, 252, 0.85)';
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing impact flare at reflection/hit points
      if (seg.hasHit) {
        ctx.fillStyle = '#e0fffa';
        ctx.shadowColor = '#72efdd';
        ctx.shadowBlur = 18 * pulse;
        ctx.beginPath();
        ctx.arc(seg.x2, seg.y2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    ctx.restore();
  }
}
