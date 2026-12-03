// main.js — bootstrap for SERPENT SPELL.
// Wires the game to the page: keyboard and mouse input, the step timer, the
// render loop, and a small debug hook (window.__serpent) the screenshot
// scripts use to drive the game. No game rules live here.

import { Game, PHASES, STEP_MS } from './game.js';
import { buildShell, render } from './render.js';
import * as audio from './audio.js';

const handles = buildShell(document.getElementById('app'));
const game = new Game();
let stepTimer = null;
let lastFrame = performance.now();

/** Start (or restart) the step timer that moves the serpent. */
function armStepTimer() {
  clearInterval(stepTimer);
  stepTimer = setInterval(() => {
    if (game.phase !== PHASES.PLAYING) return;
    game.step();
  }, STEP_MS);
}

/** The render loop: paint the current snapshot every animation frame. */
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  game.tick(dt);
  render(handles, game.snapshot());
  requestAnimationFrame(frame);
}

/** Begin a new game from the menu or the end screen. */
function startGame() {
  audio.unlockAudio();
  game.start();
  armStepTimer();
}

/** Steer toward a board cell the player clicked: turn in the direction that
 *  closes the gap, preferring the axis with the bigger distance. */
function steerToward(x, y) {
  if (game.phase !== PHASES.PLAYING) return;
  const head = game.serpent.head;
  const dx = x - head.x;
  const dy = y - head.y;
  if (dx === 0 && dy === 0) return;
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (!game.steer(Math.sign(dx), 0)) game.steer(0, Math.sign(dy));
  } else if (!game.steer(0, Math.sign(dy))) {
    game.steer(Math.sign(dx), 0);
  }
}

// ---- input: keyboard -------------------------------------------------------

const KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

window.addEventListener('keydown', (event) => {
  audio.unlockAudio();
  if (event.code === 'Enter' || event.code === 'Space') {
    if (game.phase === PHASES.MENU || game.phase === PHASES.OVER) {
      event.preventDefault();
      startGame();
    } else if (game.phase === PHASES.PAUSED) {
      game.togglePause();
    }
    return;
  }
  if (event.code === 'KeyP') {
    game.togglePause();
    return;
  }
  if (event.code === 'KeyM') {
    const muted = audio.toggleMute();
    handles.muteBtn.textContent = muted ? '🔇 MUTED' : '🔊 SOUND ON';
    return;
  }
  const dir = KEYS[event.code];
  if (dir) {
    event.preventDefault();
    game.steer(dir[0], dir[1]);
  }
});

// ---- input: mouse ----------------------------------------------------------

handles.board.addEventListener('click', (event) => {
  audio.unlockAudio();
  const cell = event.target.closest('.cell');
  if (!cell) return;
  steerToward(Number(cell.dataset.x), Number(cell.dataset.y));
});

const PAD_DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
handles.pad.addEventListener('click', (event) => {
  audio.unlockAudio();
  const button = event.target.closest('button[data-dir]');
  if (!button) return;
  const dir = PAD_DIRS[button.dataset.dir];
  if (dir) game.steer(dir[0], dir[1]);
});

handles.startBtn.addEventListener('click', startGame);
handles.resumeBtn.addEventListener('click', () => game.togglePause());
handles.againBtn.addEventListener('click', startGame);
handles.muteBtn.addEventListener('click', () => {
  audio.unlockAudio();
  const muted = audio.toggleMute();
  handles.muteBtn.textContent = muted ? '🔇 MUTED' : '🔊 SOUND ON';
});

// ---- go --------------------------------------------------------------------

render(handles, game.snapshot());
requestAnimationFrame(frame);

/**
 * Debug hook for the screenshot and probe scripts: real game state plus a
 * few helpers that drive the game through its own rules (complete the current
 * word through the scoring path, or end the game). Not part of the game UI.
 */
window.__serpent = {
  get state() {
    return game.phase;
  },
  get score() {
    return game.score;
  },
  get wordIndex() {
    return game.wordIndex;
  },
  get letterIndex() {
    return game.letterIndex;
  },
  get nextLetter() {
    return game.nextLetter;
  },
  get timeLeft() {
    return game.timeLeft;
  },
  get head() {
    return { ...game.serpent.head };
  },
  get direction() {
    return { ...game.serpent.direction };
  },
  get tiles() {
    return game.board.tiles();
  },
  start: () => startGame(),
  steer: (dx, dy) => game.steer(dx, dy),
  /** Eat the next letter the honest way: steer-free, through the rules.
   *  Completes exactly one word, then stops. */
  completeWord() {
    if (game.phase !== PHASES.PLAYING) return;
    const targetWord = game.wordIndex;
    while (game.phase === PHASES.PLAYING && game.wordIndex === targetWord && game.word && game.letterIndex < game.word.word.length) {
      const head = game.serpent.head;
      game.board.clear(head.x, head.y);
      game.eatCorrect({ letter: game.nextLetter, golden: false }, head);
    }
  },
  forceGameOver() {
    game.endGame();
  },
};
