import test from 'node:test';
import assert from 'node:assert/strict';
import { WORD_SETS, makeBoard, isValidBoard } from '../words.js';
import { restoreState, freshBoard, textColor } from '../state.js';

test('every K–12 level has at least two boards of unique, single words', () => {
  assert.equal(Object.keys(WORD_SETS).length, 13);
  for (const [grade, { words }] of Object.entries(WORD_SETS)) {
    assert.ok(words.length >= 60, `${grade} has enough words`);
    assert.equal(new Set(words).size, words.length, `${grade} has no duplicate words`);
    assert.ok(words.every(word => /^[a-z]+$/.test(word)), `${grade} uses single words`);
    assert.ok(isValidBoard(grade, makeBoard(grade)));
  }
});

test('shuffling draws a valid board from the entire pool', () => {
  const board = makeBoard('K', () => 0);
  assert.ok(isValidBoard('K', board));
  assert.notDeepEqual(board, WORD_SETS.K.words.slice(0, 30));
  assert.ok(isValidBoard('K', makeBoard('unknown')));
});

test('saved grade, custom color, word layout, and per-grade progress survive reload', () => {
  const boardK = freshBoard('K');
  const board12 = { words: makeBoard('12'), colors: Array(30).fill(null) };
  boardK.colors[0] = '#123abc';
  board12.colors[17] = '#abcdef';
  const state = { grade: '12', color: '#331122', boards: { K: boardK, 12: board12 } };
  assert.deepEqual(restoreState(JSON.stringify(state)), state);
});

test('corrupt saves and invalid boards recover to playable defaults', () => {
  for (const raw of ['bad JSON', 'null', '[]', '42', '{"grade":"__proto__"}']) {
    const state = restoreState(raw);
    assert.equal(state.grade, 'K');
    assert.ok(isValidBoard('K', state.boards.K.words));
  }
  const state = restoreState(JSON.stringify({ grade: '2', color: 'bad', boards: { 2: { words: Array(30).fill('cat') } } }));
  assert.ok(isValidBoard('2', state.boards['2'].words));
  assert.equal(state.color, '#c8e3cf');
  assert.equal(state.boards['2'].colors.filter(Boolean).length, 0);
});

test('invalid saved colors cannot inject styling or inflate progress', () => {
  const board = freshBoard('K');
  board.colors = ['#ABCDEF', 'red', 'url(example)', null, 4];
  const state = restoreState(JSON.stringify({ grade: 'K', boards: { K: board } }));
  assert.equal(state.boards.K.colors.length, 30);
  assert.deepEqual(state.boards.K.colors.slice(0, 5), ['#abcdef', null, null, null, null]);
});

test('custom colors choose readable light or dark text', () => {
  assert.equal(textColor('#000000'), '#ffffff');
  assert.equal(textColor('#ffffff'), '#000000');
  assert.equal(textColor('#c8e3cf'), '#000000');
});
