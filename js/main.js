import { Game } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);
  game.init();

  const mainMenu = document.getElementById('main-menu');
  const instructionsModal = document.getElementById('instructions-modal');
  const creditsModal = document.getElementById('credits-modal');
  const levelCompleteModal = document.getElementById('level-complete-modal');
  const completeSubtitle = document.getElementById('complete-subtitle');
  const completeTime = document.getElementById('complete-time');
  const btnNextLevel = document.getElementById('btn-next-level');
  const hudLevel = document.getElementById('hud-level');
  const hudTimer = document.getElementById('hud-timer');
  const hudStatus = document.getElementById('hud-status');

  let timerInterval = null;
  let remainingSeconds = 90;

  function formatTime(totalSeconds) {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function startTimer() {
    if (!timerInterval) {
      timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds -= 1;
          hudTimer.textContent = formatTime(remainingSeconds);
          if (remainingSeconds <= 15) {
            hudTimer.classList.add('status-blocked');
          } else {
            hudTimer.classList.remove('status-blocked');
          }
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          hudStatus.textContent = "Time's Up!";
          hudStatus.classList.remove('status-active', 'status-ready');
          hudStatus.classList.add('status-blocked');
        }
      }, 1000);
    }
  }

  const btnMute = document.getElementById('btn-mute');
  const volumeSlider = document.getElementById('volume-slider');

  btnMute.addEventListener('click', () => {
    const nextMuted = !game.sound.isMuted;
    game.sound.setMuted(nextMuted);
    btnMute.textContent = nextMuted ? '🔇' : '🔊';
  });

  volumeSlider.addEventListener('input', (e) => {
    game.sound.setVolume(parseFloat(e.target.value));
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    game.sound.startMusic();
    mainMenu.classList.add('hidden');
    hudStatus.textContent = 'Aligning Beams';
    hudStatus.classList.remove('status-ready');
    hudStatus.classList.add('status-active');
    startTimer();
  });

  window.addEventListener('levelComplete', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    const levelName = game.currentLevel === 1 ? 'Sunlit Shallows' : 'Deep Reef';
    completeSubtitle.textContent = `${levelName} Illuminated`;
    completeTime.textContent = `Time Remaining: ${formatTime(remainingSeconds)}`;
    btnNextLevel.style.display = game.currentLevel === 1 ? 'block' : 'none';
    levelCompleteModal.classList.remove('hidden');
  });

  btnNextLevel.addEventListener('click', () => {
    levelCompleteModal.classList.add('hidden');
    game.loadLevel(2);
    hudLevel.textContent = '2 · Deep Reef';
    remainingSeconds = 90;
    hudTimer.textContent = formatTime(remainingSeconds);
    hudTimer.classList.remove('status-blocked');
    hudStatus.textContent = 'Aligning Beams';
    hudStatus.classList.remove('status-ready');
    hudStatus.classList.add('status-active');
    startTimer();
  });

  document.getElementById('btn-replay').addEventListener('click', () => {
    window.location.reload();
  });

  document.getElementById('btn-instructions').addEventListener('click', () => {
    mainMenu.classList.add('hidden');
    instructionsModal.classList.remove('hidden');
  });

  document.getElementById('btn-credits').addEventListener('click', () => {
    mainMenu.classList.add('hidden');
    creditsModal.classList.remove('hidden');
  });

  document.querySelectorAll('.back-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close');
      document.getElementById(targetId).classList.add('hidden');
      mainMenu.classList.remove('hidden');
    });
  });
});
