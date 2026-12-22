import { Game } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);
  game.init();

  const mainMenu = document.getElementById('main-menu');
  const instructionsModal = document.getElementById('instructions-modal');
  const creditsModal = document.getElementById('credits-modal');

  document.getElementById('btn-play').addEventListener('click', () => {
    mainMenu.classList.add('hidden');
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
