import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { WORD_SETS, BOARD_SIZE, makeBoard } from '../words.js';
import { STORAGE_KEY, restoreState, freshBoard, isColor, textColor } from '../state.js';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = (await readFile(new URL('../app.js', import.meta.url), 'utf8')).replace(/^import .*;\n/gm, '');

function setup(t, { saved, storageDisabled = false, reducedMotion = true } = {}) {
  const dom = new JSDOM(html, { url: 'http://localhost:5173', runScripts: 'outside-only', pretendToBeVisual: true });
  t.after(() => dom.window.close());
  const { window } = dom;
  const $ = selector => window.document.querySelector(selector);
  window.matchMedia = () => ({ matches: reducedMotion });
  if (saved) window.localStorage.setItem(STORAGE_KEY, saved);
  if (storageDisabled) Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  const dialog = $('#reset-dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = value => {
    dialog.open = false;
    dialog.returnValue = value;
    dialog.dispatchEvent(new window.Event('close'));
  };
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    dialog.close(event.submitter.value);
  });
  new window.Function('WORD_SETS', 'BOARD_SIZE', 'makeBoard', 'STORAGE_KEY', 'restoreState', 'freshBoard', 'isColor', 'textColor', app)(
    WORD_SETS, BOARD_SIZE, makeBoard, STORAGE_KEY, restoreState, freshBoard, isColor, textColor,
  );
  const change = (selector, value, type = 'change') => {
    $(selector).value = value;
    $(selector).dispatchEvent(new window.Event(type, { bubbles: true }));
  };
  return { window, $, change, dom };
}

test('the game renders exactly six columns and six total rows for every grade', t => {
  const { $, change } = setup(t);
  for (const grade of Object.keys(WORD_SETS)) {
    change('#grade', grade);
    assert.equal($('#word-board').rows.length, 6);
    assert.equal($('#dice-headers').children.length, 6);
    assert.equal($('#word-rows').querySelectorAll('button').length, 30);
    assert.ok([...$('#word-board').rows].every(row => row.cells.length === 6));
    assert.ok([...$('#word-rows').querySelectorAll('button')].every(button => WORD_SETS[grade].words.includes(button.textContent)));
  }
});

test('word clicks mark, recolor, toggle, and erase without double-counting progress', t => {
  const { $ } = setup(t);
  const word = $('.word-button');
  word.click();
  assert.equal(word.getAttribute('aria-pressed'), 'true');
  assert.equal($('#read-count').textContent, '1');
  $('[aria-label="Peach color"]').click();
  word.click();
  assert.equal(word.style.backgroundColor, 'rgb(243, 207, 181)');
  assert.equal($('#read-count').textContent, '1');
  word.click();
  assert.equal($('#read-count').textContent, '0');
  word.click();
  $('#eraser').click();
  word.click();
  assert.equal($('#read-count').textContent, '0');
  assert.equal(word.getAttribute('aria-pressed'), 'false');
});

test('custom colors apply and readable text responds to a dark background', t => {
  const { $, change } = setup(t);
  change('#custom-color', '#000000', 'input');
  $('.word-button').click();
  assert.equal($('.word-button').style.backgroundColor, 'rgb(0, 0, 0)');
  assert.equal($('.word-button').style.color, 'rgb(255, 255, 255)');
  assert.equal($('.custom-color').classList.contains('is-selected'), true);
});

test('grade switching and reloading preserve each board and color preference', t => {
  const { $, change, window } = setup(t);
  $('.word-button').click();
  change('#grade', '12');
  assert.equal($('#read-count').textContent, '0');
  $('[aria-label="Sky color"]').click();
  $('.word-button').click();
  change('#grade', 'K');
  assert.equal($('#read-count').textContent, '1');
  const saved = window.localStorage.getItem(STORAGE_KEY);
  const reloaded = setup(t, { saved });
  assert.equal(reloaded.$('#read-count').textContent, '1');
  assert.equal(reloaded.$('[aria-label="Sky color"]').getAttribute('aria-pressed'), 'true');
  reloaded.change('#grade', '12');
  assert.equal(reloaded.$('#read-count').textContent, '1');
  assert.equal(reloaded.$('.word-button').style.backgroundColor, 'rgb(200, 223, 237)');
});

test('physical and virtual dice select exactly one matching column', t => {
  const { $, window } = setup(t);
  $('[data-column="4"]').click();
  assert.equal($('#word-board').querySelectorAll('th.is-active').length, 1);
  assert.equal($('#word-board').querySelectorAll('td.is-active').length, 5);
  assert.match($('#roll-result').textContent, /column 4/);
  window.Math.random = () => 0;
  $('#roll-die').click();
  assert.equal($('#column-1').classList.contains('is-active'), true);
  assert.equal($('#virtual-die').children.length, 1);
});

test('animated rolls finish cleanly, and changing grades cancels a roll', t => {
  const { $, window, change } = setup(t, { reducedMotion: false });
  let tick;
  window.setInterval = callback => { tick = callback; return 123; };
  window.clearInterval = () => {};
  $('#roll-die').click();
  assert.equal($('#roll-die').disabled, true);
  for (let i = 0; i < 7; i++) tick();
  assert.equal($('#roll-die').disabled, false);
  assert.equal($('#word-board').querySelectorAll('th.is-active').length, 1);
  $('#roll-die').click();
  change('#grade', '5');
  assert.equal($('#roll-die').disabled, false);
  assert.equal($('#word-board').querySelectorAll('th.is-active').length, 0);
});

test('clearing and refreshing protect progress and respect cancellation', t => {
  const { $ } = setup(t);
  const originalWords = $('#word-rows').textContent;
  $('.word-button').click();
  $('#clear-board').click();
  assert.equal($('#reset-dialog').open, true);
  $('.cancel-button').click();
  assert.equal($('#read-count').textContent, '1');
  $('#clear-board').click();
  $('.confirm-button').click();
  assert.equal($('#read-count').textContent, '0');
  assert.equal($('#word-rows').textContent, originalWords);
  $('.word-button').click();
  $('#new-words').click();
  $('.cancel-button').click();
  assert.equal($('#word-rows').textContent, originalWords);
  $('#new-words').click();
  $('.confirm-button').click();
  assert.equal($('#read-count').textContent, '0');
  assert.notEqual($('#word-rows').textContent, originalWords);
});

test('a full board announces completion and offers a fresh set', t => {
  const { $ } = setup(t);
  for (const word of $('#word-rows').querySelectorAll('button')) word.click();
  assert.equal($('#read-count').textContent, '30');
  assert.equal($('.progress-track').getAttribute('aria-valuenow'), '30');
  assert.match($('#announcement').textContent, /All 30 words read/);
  $('[data-column="3"]').click();
  assert.match($('#roll-result').textContent, /all read/);
});

test('blocked browser storage leaves the game fully playable', t => {
  const { $ } = setup(t, { storageDisabled: true });
  $('.word-button').click();
  assert.equal($('#read-count').textContent, '1');
  assert.match($('.saved-note').textContent, /this visit/);
});

test('Print opens the native print dialog without changing the board or saved progress', t => {
  const { $, window, change } = setup(t);
  change('#grade', '8');
  $('.word-button').click();
  const wordsBefore = $('#word-rows').textContent;
  const savedBefore = window.localStorage.getItem(STORAGE_KEY);
  let calls = 0;
  window.print = () => { calls++; };
  $('#print-board').click();
  assert.equal(calls, 1);
  assert.equal($('#print-grade').textContent, 'Grade 8');
  assert.equal($('#word-rows').textContent, wordsBefore);
  assert.equal($('#read-count').textContent, '1');
  assert.equal(window.localStorage.getItem(STORAGE_KEY), savedBefore);
});
