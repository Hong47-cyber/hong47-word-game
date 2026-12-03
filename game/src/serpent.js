// serpent.js — the serpent: a chain of segments that slithers on its own.
// It moves one cell every step in its current direction; the player steers
// it, never stops it. Its body is the word being spelled: every correct
// letter eaten grows the tail by one glowing segment.

export class Serpent {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.reset();
  }

  /** Place the serpent in the middle of the board, facing right. */
  reset() {
    const cx = Math.floor(this.cols / 2);
    const cy = Math.floor(this.rows / 2);
    this.segments = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
    ];
    this.direction = { x: 1, y: 0 };
    this.pendingDirection = null;
    this.growBy = 0;
  }

  /** The head cell. */
  get head() {
    return this.segments[0];
  }

  /** How many segments the serpent has. */
  get length() {
    return this.segments.length;
  }

  /** Does the serpent cover (x, y)? `skipTail` ignores the last segment, which moves away this step. */
  covers(x, y, skipTail = false) {
    const n = skipTail ? this.segments.length - 1 : this.segments.length;
    for (let i = 0; i < n; i++) {
      if (this.segments[i].x === x && this.segments[i].y === y) return true;
    }
    return false;
  }

  /**
   * Ask to turn. Reversing straight back is refused (a serpent cannot fold
   * onto its own neck); any other turn applies on the next step.
   */
  turn(dx, dy) {
    if (dx === -this.direction.x && dy === -this.direction.y) return false;
    if (dx === this.direction.x && dy === this.direction.y) return false;
    this.pendingDirection = { x: dx, y: dy };
    return true;
  }

  /** Queue one segment of growth (a correct letter was eaten). */
  grow(amount = 1) {
    this.growBy += amount;
  }

  /** Trim the tail by `amount` segments, never below the head. */
  trim(amount = 1) {
    const keep = Math.max(1, this.segments.length - amount);
    this.segments.length = keep;
  }

  /**
   * Take one step. Returns the new head cell and whether it hit the serpent's
   * own body (a tail bump — the caller decides the penalty).
   */
  step() {
    if (this.pendingDirection) {
      this.direction = this.pendingDirection;
      this.pendingDirection = null;
    }
    const nx = ((this.head.x + this.direction.x) % this.cols + this.cols) % this.cols;
    const ny = ((this.head.y + this.direction.y) % this.rows + this.rows) % this.rows;
    const bumped = this.covers(nx, ny, this.growBy === 0);
    this.segments.unshift({ x: nx, y: ny });
    if (this.growBy > 0) {
      this.growBy -= 1;
    } else {
      this.segments.pop();
    }
    return { head: this.head, bumped };
  }
}
