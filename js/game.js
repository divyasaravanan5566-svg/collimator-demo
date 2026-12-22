export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  init() {
    // Placeholder for game initialization
    this.ctx.fillStyle = '#0b2538';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
