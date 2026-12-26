import { Game } from './game.js';
import { ProgressManager } from './progress.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);
  const progress = new ProgressManager();
  game.init();

  const LEVEL_NAMES = {
    1: 'Sunlit Shallows',
    2: 'Deep Reef',
    3: 'Coral Labyrinth',
    4: 'Abyssal Trench',
    5: 'Bioluminescent Core'
  };

  const mainMenu = document.getElementById('main-menu');
  const progressModal = document.getElementById('progress-modal');
  const progressContent = document.getElementById('progress-content');
  const levelSelectModal = document.getElementById('level-select-modal');
  const levelList = document.getElementById('level-list');
  const instructionsModal = document.getElementById('instructions-modal');
  const creditsModal = document.getElementById('credits-modal');
  const levelCompleteModal = document.getElementById('level-complete-modal');
  const completeTitle = document.getElementById('complete-title');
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

  function startLevel(levelNum) {
    game.sound.startMusic();
    game.loadLevel(levelNum);
    hudLevel.textContent = `${levelNum} · ${LEVEL_NAMES[levelNum]}`;
    remainingSeconds = 90;
    hudTimer.textContent = formatTime(remainingSeconds);
    hudTimer.classList.remove('status-blocked');
    hudStatus.textContent = 'Aligning Beams';
    hudStatus.classList.remove('status-ready');
    hudStatus.classList.add('status-active');
    startTimer();
  }

  document.getElementById('btn-play').addEventListener('click', () => {
    mainMenu.classList.add('hidden');
    startLevel(1);
  });

  document.getElementById('btn-levels').addEventListener('click', () => {
    const summary = progress.getSummary();
    levelList.innerHTML = '';

    for (let lvl = 1; lvl <= 5; lvl++) {
      const unlocked = lvl === 1 || summary.completedLevels.includes(lvl - 1);
      const btn = document.createElement('button');
      btn.className = `menu-btn level-btn${unlocked ? '' : ' locked'}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `<span>${lvl}. ${LEVEL_NAMES[lvl]}</span><span>${unlocked ? 'Play' : '🔒'}</span>`;
      if (unlocked) {
        btn.addEventListener('click', () => {
          levelSelectModal.classList.add('hidden');
          startLevel(lvl);
        });
      }
      levelList.appendChild(btn);
    }

    mainMenu.classList.add('hidden');
    levelSelectModal.classList.remove('hidden');
  });

  window.addEventListener('levelComplete', () => {
    if (remainingSeconds <= 0) return;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    const elapsed = 90 - remainingSeconds;
    progress.recordLevelComplete(game.currentLevel, elapsed);
    const levelName = LEVEL_NAMES[game.currentLevel] || `Level ${game.currentLevel}`;
    const isFinal = game.currentLevel >= 5;
    completeTitle.textContent = isFinal ? 'Final Victory!' : 'Level Complete!';
    completeSubtitle.textContent = isFinal ? 'Ocean Restored! All 5 Levels Complete' : `${levelName} Illuminated`;
    completeTime.textContent = `Time Remaining: ${formatTime(remainingSeconds)}`;
    btnNextLevel.style.display = isFinal ? 'none' : 'block';
    levelCompleteModal.classList.remove('hidden');
  });

  btnNextLevel.addEventListener('click', () => {
    levelCompleteModal.classList.add('hidden');
    const nextLevel = Math.min(5, game.currentLevel + 1);
    startLevel(nextLevel);
  });

  document.getElementById('btn-replay').addEventListener('click', () => {
    window.location.reload();
  });

  document.getElementById('btn-progress').addEventListener('click', () => {
    const summary = progress.getSummary();
    const levelsText = summary.completedLevels.length
      ? summary.completedLevels.map((lvl) => `Level ${lvl} (Best: ${formatTime(summary.bestTimes[lvl] ?? 0)})`).join('<br>')
      : 'No levels completed yet.';
    const achievementsText = summary.achievements.length
      ? summary.achievements.join(', ')
      : 'None unlocked yet.';

    progressContent.innerHTML = `
      <strong>Completed Levels</strong><br>${levelsText}<br><br>
      <strong>Achievements</strong><br>${achievementsText}
    `;
    mainMenu.classList.add('hidden');
    progressModal.classList.remove('hidden');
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
