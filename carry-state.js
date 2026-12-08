'use strict';

/**
 * Create the state behind a Carry tray and curated board.
 * Entries are stable strings; rendering, source links, and data belong to the host.
 */
function createCarryState({ key, isValid = value => typeof value === 'string' && value.length > 0, storage } = {}) {
  let queue = [], board = [];
  if (storage === undefined && key) {
    try { storage = globalThis.localStorage; } catch {}
  }

  function clean(items) {
    return Array.isArray(items)
      ? [...new Set(items.filter(item => typeof item === 'string' && isValid(item)))]
      : [];
  }
  try {
    if (key && storage) {
      const saved = JSON.parse(storage.getItem(key));
      board = clean(saved?.board);
      queue = clean(saved?.queue).filter(item => !board.includes(item));
    }
  } catch {}

  function persist() {
    try {
      if (key && storage) storage.setItem(key, JSON.stringify({ queue, board }));
    } catch {}
  }

  return {
    get queue() { return [...queue]; },
    get board() { return [...board]; },
    toggle(item) {
      if (typeof item !== 'string' || !isValid(item) || board.includes(item)) return false;
      if (queue.includes(item)) { queue = queue.filter(value => value !== item); persist(); return false; }
      queue.push(item); persist(); return true;
    },
    discard(item) { queue = queue.filter(value => value !== item); persist(); },
    build() {
      const count = queue.length;
      board.push(...queue); queue = []; persist();
      return count;
    },
    remove(item) { board = board.filter(value => value !== item); persist(); },
    move(index, delta) {
      const next = index + delta;
      if (!Number.isInteger(index) || !Number.isInteger(delta) || index < 0 || next < 0 || index >= board.length || next >= board.length || index === next) return false;
      [board[index], board[next]] = [board[next], board[index]]; persist(); return true;
    },
    reset() { board = []; queue = []; persist(); }
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { createCarryState };
