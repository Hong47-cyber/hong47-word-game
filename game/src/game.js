// game.js — the game itself: state machine, scoring, combo, timer, rounds.
// It owns the rules and nothing about the DOM: render.js draws what it
// reports, main.js feeds it input and ticks it.

import { Board } from './board.js';
import { Serpent } from './serpent.js';
import { pickWords } from './words.js';
import * as audio from './audio.js';

export const COLS = 12;
export const ROWS = 9;
export const TOTAL_TIME = 150; // seconds for the whole game
export const WORD_COUNT = 5;
export const STEP_MS = 340; // milliseconds between serpent steps
export const POINTS_LETTER = 10;
export const POINTS_GOLDEN = 25;
export const POINTS_WORD = 50;
export const POINTS_WRONG = -5;
export const POINTS_BUMP = -15;
export const GOLDEN_TIME_BONUS = 3;

export const PHASES = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  OVER: 'over',
};

/** Best score key in localStorage. */
const BEST_KEY = 'serpent-spell-best';

export class Game {
  constructor(random = Math.random) {
    this.random = random;
    this.board = new Board(COLS, ROWS, random);
    this.serpent = new Serpent(COLS, ROWS);
    this.phase = PHASES.MENU;
    this.words = [];
    this.wordIndex = 0;
    this.letterIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.wordsDone = 0;
    this.timeLeft = TOTAL_TIME;
    this.best = 0;
    this.lastTickSecond = TOTAL_TIME;
    this.events = []; // recent feedback events for the renderer
    this.onEvent = null; // optional listener: (event) => void
    try {
      this.best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
    } catch {
      this.best = 0;
    }
  }

  /** The word being hunted right now. */
  get word() {
    return this.words[this.wordIndex] ?? null;
  }

  /** The next letter the player must eat. */
  get nextLetter() {
    const w = this.word;
    if (!w) return '';
    return w.word[this.letterIndex] ?? '';
  }

  /** Letters of the current word already eaten (for the slot display). */
  get eatenLetters() {
    const w = this.word;
    if (!w) return '';
    return w.word.slice(0, this.letterIndex);
  }

  /** Start a fresh game: new words, fresh serpent, full clock. */
  start() {
    this.words = pickWords(this.random);
    this.wordIndex = 0;
    this.letterIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.wordsDone = 0;
    this.timeLeft = TOTAL_TIME;
    this.lastTickSecond = TOTAL_TIME;
    this.events = [];
    this.serpent.reset();
    this.board.scatter(this.nextLetter, this.serpent.segments);
    this.phase = PHASES.PLAYING;
    audio.playStart();
    this.emit({ type: 'start' });
  }

  /** Pause or resume while playing. */
  togglePause() {
    if (this.phase === PHASES.PLAYING) {
      this.phase = PHASES.PAUSED;
      this.emit({ type: 'pause' });
    } else if (this.phase === PHASES.PAUSED) {
      this.phase = PHASES.PLAYING;
      this.emit({ type: 'resume' });
    }
  }

  /** Steer the serpent (dx, dy are -1, 0 or 1). */
  steer(dx, dy) {
    if (this.phase !== PHASES.PLAYING) return false;
    return this.serpent.turn(dx, dy);
  }

  /**
   * Advance the clock by `dt` seconds. The timer only runs while playing.
   * Returns true when the game just ended.
   */
  tick(dt) {
    if (this.phase !== PHASES.PLAYING) return false;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const whole = Math.ceil(this.timeLeft);
    if (whole !== this.lastTickSecond) {
      this.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) audio.playTick();
    }
    if (this.timeLeft <= 0) {
      this.endGame();
      return true;
    }
    return false;
  }

  /**
   * Move the serpent one step and resolve what its head lands on.
   * Called on the step timer, only while playing.
   */
  step() {
    if (this.phase !== PHASES.PLAYING) return;
    const { head, bumped } = this.serpent.step();
    if (bumped) {
      this.score = Math.max(0, this.score + POINTS_BUMP);
      this.combo = 0;
      this.serpent.trim(2);
      audio.playBump();
      this.emit({ type: 'bump', x: head.x, y: head.y, text: 'OUCH! TAIL BUMP −15' });
      return;
    }
    const tile = this.board.at(head.x, head.y);
    if (!tile) return;
    this.board.clear(head.x, head.y);
    if (tile.letter === this.nextLetter) {
      this.eatCorrect(tile, head);
    } else {
      this.eatWrong(tile, head);
    }
  }

  /** The head landed on the letter it needs: score, grow, advance the word. */
  eatCorrect(tile, head) {
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const multiplier = Math.min(this.combo, 5);
    const gained = (tile.golden ? POINTS_GOLDEN : POINTS_LETTER) * multiplier;
    this.score += gained;
    if (tile.golden) {
      this.timeLeft = Math.min(TOTAL_TIME, this.timeLeft + GOLDEN_TIME_BONUS);
      audio.playGolden();
      this.emit({ type: 'golden', x: head.x, y: head.y, text: `GOLDEN ${tile.letter}! +${gained} · +${GOLDEN_TIME_BONUS}s` });
    } else {
      audio.playEat(this.combo);
      this.emit({ type: 'eat', x: head.x, y: head.y, text: `+${gained}` });
    }
    this.serpent.grow(1);
    this.letterIndex += 1;
    const word = this.word;
    if (this.letterIndex >= word.word.length) {
      this.completeWord();
    } else {
      this.board.spawnNext(this.nextLetter, this.serpent.segments);
    }
  }

  /** The head landed on a decoy letter: lose points, break the combo. */
  eatWrong(tile, head) {
    this.score = Math.max(0, this.score + POINTS_WRONG);
    this.combo = 0;
    audio.playWrong();
    this.emit({ type: 'wrong', x: head.x, y: head.y, text: `WRONG LETTER −5` });
  }

  /** The whole word is spelled: bonus, next word (or the end of the game). */
  completeWord() {
    const timeBonus = Math.round(this.timeLeft / 10);
    const gained = POINTS_WORD + timeBonus;
    this.score += gained;
    this.wordsDone += 1;
    audio.playComplete();
    this.emit({ type: 'word', text: `WORD DONE! +${gained}` });
    if (this.wordIndex + 1 >= this.words.length) {
      this.endGame();
      return;
    }
    this.wordIndex += 1;
    this.letterIndex = 0;
    this.board.scatter(this.nextLetter, this.serpent.segments);
    this.emit({ type: 'newword', text: `NEXT WORD: ${this.word.word.length} LETTERS` });
  }

  /** Finish the game: record the best score, switch to the end screen. */
  endGame() {
    this.phase = PHASES.OVER;
    if (this.score > this.best) {
      this.best = this.score;
      try {
        localStorage.setItem(BEST_KEY, String(this.best));
      } catch {
        // Private browsing or storage blocked: best score just lives for this session.
      }
      this.emit({ type: 'newbest', text: 'NEW BEST SCORE!' });
    }
    audio.playGameOver();
    this.emit({ type: 'over' });
  }

  /** Record a feedback event (kept short so the renderer can show toasts). */
  emit(event) {
    this.events.push(event);
    if (this.events.length > 8) this.events.shift();
    if (this.onEvent) this.onEvent(event);
  }

  /** Snapshot of everything the renderer needs, in one plain object. */
  snapshot() {
    return {
      phase: this.phase,
      score: this.score,
      combo: this.combo,
      bestCombo: this.bestCombo,
      best: this.best,
      timeLeft: this.timeLeft,
      totalTime: TOTAL_TIME,
      word: this.word,
      wordIndex: this.wordIndex,
      wordCount: this.words.length,
      letterIndex: this.letterIndex,
      nextLetter: this.nextLetter,
      eatenLetters: this.eatenLetters,
      wordsDone: this.wordsDone,
      tiles: this.board.tiles(),
      serpent: this.serpent.segments.map((s) => ({ x: s.x, y: s.y })),
      serpentHead: { ...this.serpent.head },
      serpentDirection: { ...this.serpent.direction },
      events: [...this.events],
    };
  }
}
