// board.js — the letter meadow: a grid of tiles holding letters.
// The board knows where every letter sits and which tile holds the next
// letter the player needs (it glows gold). It never knows the game rules —
// game.js asks it for tiles and tells it what to spawn.

import { randomLetter } from './words.js';

/** A board cell: { letter, golden } or null when empty. */
export class Board {
  constructor(cols, rows, random = Math.random) {
    this.cols = cols;
    this.rows = rows;
    this.random = random;
    this.cells = new Map(); // "x,y" -> { letter, golden }
  }

  /** Key for a cell coordinate. */
  static key(x, y) {
    return `${x},${y}`;
  }

  /** Wrap a coordinate around the board edges (walls wrap, never kill). */
  wrap(x, y) {
    return {
      x: ((x % this.cols) + this.cols) % this.cols,
      y: ((y % this.rows) + this.rows) % this.rows,
    };
  }

  /** The tile at (x, y), or null. */
  at(x, y) {
    return this.cells.get(Board.key(x, y)) ?? null;
  }

  /** Put a tile at (x, y). */
  set(x, y, tile) {
    this.cells.set(Board.key(x, y), tile);
  }

  /** Clear the tile at (x, y). */
  clear(x, y) {
    this.cells.delete(Board.key(x, y));
  }

  /** Remove every tile. */
  clearAll() {
    this.cells.clear();
  }

  /** A random empty cell, or null when the board is full. */
  randomEmptyCell() {
    for (let tries = 0; tries < 200; tries++) {
      const x = Math.floor(this.random() * this.cols);
      const y = Math.floor(this.random() * this.rows);
      if (!this.cells.has(Board.key(x, y))) return { x, y };
    }
    return null;
  }

  /**
   * Cells a new letter must avoid: the serpent's body, plus the four cells
   * around its head, so a letter never spawns where the serpent eats it
   * without the player steering there.
   */
  static avoidCells(occupied) {
    const avoid = new Set(occupied.map((c) => Board.key(c.x, c.y)));
    const head = occupied[0];
    if (head) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        avoid.add(Board.key(head.x + dx, head.y + dy));
      }
    }
    return avoid;
  }

  /**
   * Scatter fresh letters across the meadow for a new word: two copies of the
   * next letter the player needs (one of them golden), plus decoy letters.
   * `occupied` is a list of cells the serpent already covers — no letter
   * spawns on the serpent.
   */
  scatter(nextLetter, occupied, decoyCount = 14) {
    this.clearAll();
    const taken = Board.avoidCells(occupied);
    const place = (letter, golden) => {
      for (let tries = 0; tries < 200; tries++) {
        const cell = this.randomEmptyCell();
        if (!cell) return false;
        if (taken.has(Board.key(cell.x, cell.y))) continue;
        this.set(cell.x, cell.y, { letter, golden });
        taken.add(Board.key(cell.x, cell.y));
        return true;
      }
      return false;
    };
    // The letter the player needs, twice: once plain, once golden.
    place(nextLetter, false);
    place(nextLetter, true);
    // Decoy letters: random letters, never the needed one, so a glance at
    // the glowing tile is always the fastest route.
    for (let i = 0; i < decoyCount; i++) {
      place(randomLetter(nextLetter, this.random), false);
    }
  }

  /**
   * After the player eats the needed letter, place the following one:
   * one plain copy and, sometimes, a golden copy too.
   */
  spawnNext(nextLetter, occupied) {
    const taken = Board.avoidCells(occupied);
    const place = (letter, golden) => {
      for (let tries = 0; tries < 200; tries++) {
        const cell = this.randomEmptyCell();
        if (!cell) return false;
        if (taken.has(Board.key(cell.x, cell.y))) continue;
        this.set(cell.x, cell.y, { letter, golden });
        taken.add(Board.key(cell.x, cell.y));
        return true;
      }
      return false;
    };
    place(nextLetter, false);
    if (this.random() < 0.6) place(nextLetter, true);
  }

  /** Every tile, for rendering: [{ x, y, letter, golden }]. */
  tiles() {
    const out = [];
    for (const [key, tile] of this.cells) {
      const [x, y] = key.split(',').map(Number);
      out.push({ x, y, letter: tile.letter, golden: tile.golden });
    }
    return out;
  }
}
