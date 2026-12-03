// render.js — draws the game into the DOM.
// It owns no rules: it takes a snapshot from game.js and paints it.
// The board cells are built once and updated in place, so the page never
// reflows while the serpent moves.

import { COLS, ROWS, PHASES } from './game.js';

/** The arrow shown on the serpent's head for each direction. */
const HEAD_ARROWS = { '1,0': '▶', '-1,0': '◀', '0,1': '▼', '0,-1': '▲' };

/** Build the static skeleton inside `root` and return the live handles. */
export function buildShell(root) {
  root.innerHTML = `
    <div class="game-shell">
      <header class="hud">
        <div class="hud-left">
          <div class="logo">🐍 SERPENT <span>SPELL</span></div>
          <div class="best">BEST <b id="best">0</b></div>
        </div>
        <div class="hud-middle">
          <div class="word-panel">
            <div class="word-meta"><span id="wordNo">WORD 1/5</span> · <span id="wordCat">—</span></div>
            <div class="slots" id="slots"></div>
            <div class="hint" id="hint">Press ENTER to start hunting letters.</div>
          </div>
        </div>
        <div class="hud-right">
          <div class="score-box">SCORE <b id="score">0</b></div>
          <div class="combo" id="combo">COMBO ×1</div>
          <div class="timer"><div class="timer-fill" id="timerFill"></div><span id="timerText">150s</span></div>
        </div>
      </header>

      <main class="board-wrap">
        <div class="board" id="board"></div>
        <div class="toasts" id="toasts"></div>

        <div class="overlay" id="menuOverlay">
          <div class="card">
            <h1>🐍 SERPENT SPELL</h1>
            <p class="tagline">You don't type words — <b>you hunt them.</b></p>
            <div class="howto">
              <h2>HOW TO PLAY</h2>
              <ul>
                <li><b>Steer the serpent</b> with <b>Arrow keys / WASD</b> or click a tile — it never stops moving.</li>
                <li><b>Eat the letters of the word in order.</b> The letter you need glows <span class="gold-text">gold</span> on the board.</li>
                <li><b>Correct letter:</b> +10 × combo. <b>Golden letter:</b> +25 and +3 seconds.</li>
                <li><b>Wrong letter:</b> −5 and your combo breaks. <b>Bumping your own tail:</b> −15.</li>
                <li><b>Finish a word:</b> +50 plus a time bonus. <b>5 words per game, 150 seconds</b> on the clock.</li>
                <li>Words get longer every round: 4 → 5 → 6 → 7 → 8 letters.</li>
              </ul>
              <p class="twist">✨ <b>The twist:</b> your spelling <i>is</i> the serpent — every letter you eat
              becomes a glowing segment of its tail, so the word you are building slithers behind you.</p>
              <p class="controls">Controls: <b>Arrows / WASD</b> steer · <b>P</b> pause · <b>M</b> mute · <b>Enter</b> start / restart</p>
            </div>
            <button class="big-btn" id="startBtn">▶ START HUNTING</button>
            <p class="best-line">Best score: <b id="menuBest">0</b></p>
          </div>
        </div>

        <div class="overlay hidden" id="pauseOverlay">
          <div class="card small">
            <h2>⏸ PAUSED</h2>
            <p>Take a breath. The serpent waits.</p>
            <button class="big-btn" id="resumeBtn">▶ RESUME</button>
            <p class="controls">P to resume · M to mute</p>
          </div>
        </div>

        <div class="overlay hidden" id="overOverlay">
          <div class="card">
            <h1>🏁 TIME'S UP!</h1>
            <p class="tagline" id="overSummary">You spelled 0 of 5 words.</p>
            <div class="final-score">FINAL SCORE <b id="finalScore">0</b></div>
            <div class="final-stats">
              <div>Words finished <b id="finalWords">0</b></div>
              <div>Best combo <b id="finalCombo">×1</b></div>
              <div>Best score <b id="finalBest">0</b></div>
            </div>
            <p class="newbest hidden" id="newBest">★ NEW BEST SCORE! ★</p>
            <button class="big-btn" id="againBtn">↻ PLAY AGAIN</button>
            <p class="controls">or press Enter</p>
          </div>
        </div>
      </main>

      <footer class="foot">
        <div class="pad" id="pad">
          <button data-dir="up" aria-label="Up">▲</button>
          <button data-dir="left" aria-label="Left">◀</button>
          <button data-dir="down" aria-label="Down">▼</button>
          <button data-dir="right" aria-label="Right">▶</button>
        </div>
        <div class="foot-note">Steer with arrows, WASD, the pad, or click a tile · P pauses · M mutes</div>
        <button class="mute-btn" id="muteBtn">🔊 SOUND ON</button>
      </footer>
    </div>`;

  const board = root.querySelector('#board');
  const cells = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      board.appendChild(cell);
      cells.push(cell);
    }
  }
  return {
    root,
    cells,
    score: root.querySelector('#score'),
    best: root.querySelector('#best'),
    menuBest: root.querySelector('#menuBest'),
    combo: root.querySelector('#combo'),
    timerFill: root.querySelector('#timerFill'),
    timerText: root.querySelector('#timerText'),
    wordNo: root.querySelector('#wordNo'),
    wordCat: root.querySelector('#wordCat'),
    slots: root.querySelector('#slots'),
    hint: root.querySelector('#hint'),
    toasts: root.querySelector('#toasts'),
    board,
    menuOverlay: root.querySelector('#menuOverlay'),
    pauseOverlay: root.querySelector('#pauseOverlay'),
    overOverlay: root.querySelector('#overOverlay'),
    overSummary: root.querySelector('#overSummary'),
    finalScore: root.querySelector('#finalScore'),
    finalWords: root.querySelector('#finalWords'),
    finalCombo: root.querySelector('#finalCombo'),
    finalBest: root.querySelector('#finalBest'),
    newBest: root.querySelector('#newBest'),
    startBtn: root.querySelector('#startBtn'),
    resumeBtn: root.querySelector('#resumeBtn'),
    againBtn: root.querySelector('#againBtn'),
    muteBtn: root.querySelector('#muteBtn'),
    pad: root.querySelector('#pad'),
  };
}

/** A toast that floats up from a board cell and fades away. */
function showToast(handles, text, kind, x, y) {
  const toast = document.createElement('div');
  toast.className = `toast ${kind}`;
  toast.textContent = text;
  const cellW = handles.board.clientWidth / COLS;
  const cellH = handles.board.clientHeight / ROWS;
  toast.style.left = `${(x + 0.5) * cellW}px`;
  toast.style.top = `${y * cellH}px`;
  handles.toasts.appendChild(toast);
  setTimeout(() => toast.remove(), 1100);
  while (handles.toasts.children.length > 6) handles.toasts.firstChild.remove();
}

/** Shake the board briefly (a mistake just happened). */
function shake(handles) {
  handles.board.classList.remove('shake');
  void handles.board.offsetWidth; // restart the animation
  handles.board.classList.add('shake');
}

/** Confetti burst over the board when a word is finished. */
function confetti(handles) {
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti';
    piece.style.left = `${10 + Math.random() * 80}%`;
    piece.style.background = ['#ffd54a', '#7ee787', '#ff8fa3', '#7ec8ff', '#c792ff'][i % 5];
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    handles.toasts.appendChild(piece);
    setTimeout(() => piece.remove(), 1400);
  }
}

let lastEventCount = 0;
let lastWordKey = '';

/** Paint one snapshot onto the page. */
export function render(handles, snap) {
  handles.score.textContent = String(snap.score);
  handles.best.textContent = String(snap.best);
  handles.menuBest.textContent = String(snap.best);
  handles.combo.textContent = `COMBO ×${Math.max(1, Math.min(snap.combo, 5))}`;
  handles.combo.classList.toggle('hot', snap.combo >= 3);
  const seconds = Math.ceil(snap.timeLeft);
  handles.timerText.textContent = `${seconds}s`;
  handles.timerFill.style.width = `${(snap.timeLeft / snap.totalTime) * 100}%`;
  handles.timerFill.classList.toggle('low', snap.timeLeft <= 15);

  // Word panel: slots, category, hint.
  const word = snap.word;
  const wordKey = word ? `${word.word}-${snap.wordIndex}` : 'none';
  if (word) {
    handles.wordNo.textContent = `WORD ${snap.wordIndex + 1}/${snap.wordCount}`;
    handles.wordCat.textContent = word.category;
    handles.hint.textContent = `💡 ${word.hint}`;
    if (wordKey !== lastWordKey) {
      lastWordKey = wordKey;
      handles.slots.innerHTML = '';
      for (const letter of word.word) {
        const slot = document.createElement('span');
        slot.className = 'slot';
        slot.textContent = letter;
        handles.slots.appendChild(slot);
      }
    }
    [...handles.slots.children].forEach((slot, i) => {
      slot.classList.toggle('filled', i < snap.letterIndex);
      slot.classList.toggle('next', i === snap.letterIndex);
    });
  }

  // Board: clear every cell, then paint tiles and the serpent.
  for (const cell of handles.cells) {
    cell.className = 'cell';
    cell.textContent = '';
  }
  for (const tile of snap.tiles) {
    const cell = handles.cells[tile.y * COLS + tile.x];
    if (!cell) continue;
    cell.textContent = tile.letter;
    cell.classList.add('letter');
    if (tile.golden) cell.classList.add('golden');
    if (tile.letter === snap.nextLetter) cell.classList.add('needed');
  }
  snap.serpent.forEach((seg, i) => {
    const cell = handles.cells[seg.y * COLS + seg.x];
    if (!cell) return;
    cell.classList.add(i === 0 ? 'head' : 'body');
    if (i === 0) cell.textContent = HEAD_ARROWS[`${snap.serpentDirection.x},${snap.serpentDirection.y}`] ?? '▶';
  });

  // Feedback events since the last paint: toasts, shake, confetti.
  if (snap.events.length > lastEventCount) {
    for (const event of snap.events.slice(lastEventCount)) {
      if (event.type === 'eat') showToast(handles, event.text, 'good', event.x, event.y);
      if (event.type === 'golden') showToast(handles, event.text, 'gold', event.x, event.y);
      if (event.type === 'wrong') {
        showToast(handles, event.text, 'bad', event.x, event.y);
        shake(handles);
      }
      if (event.type === 'bump') {
        showToast(handles, event.text, 'bad', event.x, event.y);
        shake(handles);
      }
      if (event.type === 'word') {
        confetti(handles);
        showToast(handles, event.text, 'gold', COLS / 2 - 1, ROWS / 2);
      }
      if (event.type === 'newword') showToast(handles, event.text, 'info', COLS / 2 - 1, 1);
    }
    lastEventCount = snap.events.length;
  } else if (snap.events.length < lastEventCount) {
    lastEventCount = snap.events.length; // a new game reset the log
  }

  // Overlays follow the phase.
  handles.menuOverlay.classList.toggle('hidden', snap.phase !== PHASES.MENU);
  handles.pauseOverlay.classList.toggle('hidden', snap.phase !== PHASES.PAUSED);
  const over = snap.phase === PHASES.OVER;
  handles.overOverlay.classList.toggle('hidden', !over);
  if (over) {
    handles.overSummary.textContent = `You spelled ${snap.wordsDone} of ${snap.wordCount} words.`;
    handles.finalScore.textContent = String(snap.score);
    handles.finalWords.textContent = String(snap.wordsDone);
    handles.finalCombo.textContent = `×${Math.max(1, snap.bestCombo)}`;
    handles.finalBest.textContent = String(snap.best);
    handles.newBest.classList.toggle('hidden', snap.score < snap.best || snap.score === 0);
  }
}
