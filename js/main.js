import { Game } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);
  game.init();

  const mainMenu = document.getElementById('main-menu');
  const instructionsModal = document.getElementById('instructions-modal');
  const creditsModal = document.getElementById('credits-modal');
  const levelCompleteModal = document.getElementById('level-complete-modal');
  const completeTime = document.getElementById('complete-time');
  const hudTimer = document.getElementById('hud-timer');
  const hudStatus = document.getElementById('hud-status');

  let timerInterval = null;
  let elapsedSeconds = 0;

  function formatTime(totalSeconds) {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function startTimer() {
    if (!timerInterval) {
      timerInterval = setInterval(() => {
        elapsedSeconds += 1;
        hudTimer.textContent = formatTime(elapsedSeconds);
      }, 1000);
    }
  }

  document.getElementById('btn-play').addEventListener('click', () => {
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
    completeTime.textContent = `Time: ${formatTime(elapsedSeconds)}`;
    levelCompleteModal.classList.remove('hidden');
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
