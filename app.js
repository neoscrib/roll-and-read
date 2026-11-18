import { WORD_SETS, BOARD_SIZE, makeBoard } from './words.js';
import { STORAGE_KEY, restoreState, freshBoard, isColor, textColor } from './state.js';

const $ = selector => document.querySelector(selector);
let stored = null;
let storageAvailable = true;
try { stored = localStorage.getItem(STORAGE_KEY); } catch { storageAvailable = false; }
const state = restoreState(stored);
let erasing = false;
let selectedColumn = null;
let rollTimer = null;
let pendingAction = null;

const palette = [
  ['Sage', '#c8e3cf'], ['Peach', '#f3cfb5'], ['Buttercup', '#f3e4a8'],
  ['Sky', '#c8dfed'], ['Lavender', '#ddcfee'], ['Rose', '#efc8d0'],
];
const pipPositions = {
  1: [5], 2: [1, 9], 3: [1, 5, 9],
  4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9],
};

function announce(message) { $('#announcement').textContent = message; }
function currentBoard() { return state.boards[state.grade]; }
function readCount() { return currentBoard().colors.filter(Boolean).length; }

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); storageAvailable = true; }
  catch { storageAvailable = false; }
  $('.saved-note').innerHTML = `<span></span>${storageAvailable ? 'Progress saved on this browser' : 'Progress lasts for this visit'}`;
}

function drawDie(element, face) {
  element.replaceChildren(...pipPositions[face].map(position => {
    const pip = document.createElement('span');
    pip.className = 'pip';
    pip.style.gridArea = `${Math.ceil(position / 3)} / ${(position - 1) % 3 + 1}`;
    return pip;
  }));
}

function renderHeaders() {
  for (let face = 1; face <= 6; face++) {
    const header = document.createElement('th');
    header.scope = 'col';
    header.id = `column-${face}`;
    const button = document.createElement('button');
    button.className = 'column-button';
    button.type = 'button';
    button.dataset.column = face;
    button.setAttribute('aria-label', `Select column ${face}`);
    button.setAttribute('aria-pressed', 'false');
    const die = document.createElement('span');
    die.className = 'die';
    die.setAttribute('aria-hidden', 'true');
    drawDie(die, face);
    const label = document.createElement('span');
    label.textContent = face;
    button.append(die, label);
    button.addEventListener('click', () => {
      stopRoll();
      chooseColumn(face);
    });
    header.append(button);
    $('#dice-headers').append(header);
  }
}

function updateWord(button, index) {
  const { words, colors } = currentBoard();
  const color = colors[index];
  button.textContent = words[index];
  button.style.backgroundColor = color ?? '';
  button.style.color = color ? textColor(color) : '';
  button.classList.toggle('is-read', Boolean(color));
  button.setAttribute('aria-pressed', String(Boolean(color)));
  button.setAttribute('aria-label', `${words[index]}, column ${index % 6 + 1}, ${color ? 'read' : 'not yet read'}`);
}

function renderBoard() {
  const rows = [];
  for (let row = 0; row < 5; row++) {
    const tr = document.createElement('tr');
    for (let column = 0; column < 6; column++) {
      const index = row * 6 + column;
      const td = document.createElement('td');
      td.dataset.column = column + 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'word-button';
      button.dataset.index = index;
      updateWord(button, index);
      td.append(button);
      tr.append(td);
    }
    rows.push(tr);
  }
  $('#word-rows').replaceChildren(...rows);
  $('.board-card').classList.toggle('long-words', Number(state.grade) >= 3);
  $('#grade').value = state.grade;
  $('#print-grade').textContent = WORD_SETS[state.grade].label;
  updateColumnHighlight();
  updateProgress();
}

function updateProgress() {
  const count = readCount();
  $('#read-count').textContent = count;
  $('#progress-fill').style.width = `${count / BOARD_SIZE * 100}%`;
  $('.progress-track').setAttribute('aria-valuenow', count);
  $('#encouragement').textContent = count === 30 ? 'You did it! A whole board of wins.' : count >= 15 ? 'Look how far you’ve come!' : 'Every word is a little win.';
}

function updateColumnHighlight() {
  document.querySelectorAll('#dice-headers th').forEach((header, i) => {
    const active = selectedColumn === i + 1;
    header.classList.toggle('is-active', active);
    header.querySelector('button').setAttribute('aria-pressed', active);
  });
  document.querySelectorAll('#word-rows td').forEach(cell => {
    cell.classList.toggle('is-active', Number(cell.dataset.column) === selectedColumn);
  });
}

function chooseColumn(face) {
  selectedColumn = face;
  drawDie($('#virtual-die'), face);
  updateColumnHighlight();
  const remaining = currentBoard().colors.filter((color, i) => i % 6 === face - 1 && !color).length;
  const message = remaining ? `You got ${face}! Read a word in column ${face}.` : `Column ${face} is all read! Roll again or reread.`;
  $('#roll-result').textContent = message;
  announce(message);
}

function renderColorSelection() {
  document.querySelectorAll('.swatch').forEach(button => {
    button.setAttribute('aria-pressed', !erasing && button.dataset.color === state.color);
  });
  const custom = !erasing && !palette.some(([, color]) => color === state.color);
  $('.custom-color').classList.toggle('is-selected', custom);
  $('#custom-color').value = state.color;
  $('#eraser').setAttribute('aria-pressed', erasing);
  $('#color-tip').textContent = erasing ? 'Tap a colored word to erase its color.' : 'Tap a colored word again to clear it.';
}

function setColor(color) {
  if (!isColor(color)) return;
  state.color = color.toLowerCase();
  erasing = false;
  renderColorSelection();
  save();
}

for (const [name, color] of palette) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swatch';
  button.style.setProperty('--swatch', color);
  button.dataset.color = color;
  button.setAttribute('aria-label', `${name} color`);
  button.title = name;
  button.addEventListener('click', () => setColor(color));
  $('#swatches').append(button);
}

$('#custom-color').addEventListener('input', event => setColor(event.target.value));
$('#eraser').addEventListener('click', () => { erasing = !erasing; renderColorSelection(); });

$('#word-rows').addEventListener('click', event => {
  const button = event.target.closest('.word-button');
  if (!button) return;
  const index = Number(button.dataset.index);
  const board = currentBoard();
  const remove = erasing || board.colors[index] === state.color;
  board.colors[index] = remove ? null : state.color;
  updateWord(button, index);
  updateProgress();
  save();
  const count = readCount();
  announce(count === 30 ? 'You did it! All 30 words read. Start a new board whenever you’re ready.' : `${board.words[index]} ${remove ? 'cleared' : 'marked as read'}. ${count} of 30 words read.`);
});

function stopRoll() {
  clearInterval(rollTimer);
  rollTimer = null;
  $('#virtual-die').classList.remove('is-rolling');
  $('#roll-die').disabled = false;
  $('#roll-die').removeAttribute('aria-busy');
}

function resetRoll() {
  stopRoll();
  selectedColumn = null;
  drawDie($('#virtual-die'), 5);
  $('#roll-result').textContent = 'A new word is just a roll away.';
}

$('#roll-die').addEventListener('click', () => {
  stopRoll();
  const finalFace = Math.floor(Math.random() * 6) + 1;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { chooseColumn(finalFace); return; }
  $('#roll-die').disabled = true;
  $('#roll-die').setAttribute('aria-busy', 'true');
  $('#virtual-die').classList.add('is-rolling');
  let frames = 0;
  rollTimer = setInterval(() => {
    drawDie($('#virtual-die'), Math.floor(Math.random() * 6) + 1);
    if (++frames === 7) { stopRoll(); chooseColumn(finalFace); }
  }, 75);
});

$('#grade').addEventListener('change', event => {
  state.grade = event.target.value;
  state.boards[state.grade] ??= freshBoard(state.grade);
  resetRoll();
  renderBoard();
  save();
  announce(`${WORD_SETS[state.grade].label} board. ${readCount()} of 30 words read. Progress for other grades is saved.`);
});

function newWords() {
  const words = makeBoard(state.grade);
  // Guarantee a changed layout even in the extremely unlikely identical shuffle.
  if (words.every((word, i) => word === currentBoard().words[i])) words.push(words.shift());
  state.boards[state.grade] = { words, colors: Array(BOARD_SIZE).fill(null) };
  resetRoll();
  renderBoard();
  save();
  announce(`A fresh set of 30 ${WORD_SETS[state.grade].label} words. Let’s read!`);
}

function clearBoard() {
  currentBoard().colors.fill(null);
  resetRoll();
  renderBoard();
  save();
  announce('Colors cleared. Same words, a fresh start!');
}

function confirmAction(action) {
  if (!readCount()) { action === 'new' ? newWords() : clearBoard(); return; }
  pendingAction = action;
  const isNew = action === 'new';
  $('#reset-title').textContent = isNew ? 'Ready for new words?' : 'A fresh start?';
  $('#reset-description').textContent = isNew ? 'This will give you a new set of words and clear the colors on this board. Your other grades will stay saved.' : 'This will clear the colors on this board. Your words will stay right here.';
  $('.confirm-button').textContent = isNew ? 'New words' : 'Clear colors';
  $('#reset-dialog').returnValue = 'cancel';
  $('#reset-dialog').showModal();
}

$('#new-words').addEventListener('click', () => confirmAction('new'));
$('#clear-board').addEventListener('click', () => confirmAction('clear'));
$('#print-board').addEventListener('click', () => window.print());
$('#reset-dialog').addEventListener('close', () => {
  if ($('#reset-dialog').returnValue === 'reset') pendingAction === 'new' ? newWords() : clearBoard();
  pendingAction = null;
});

renderHeaders();
renderColorSelection();
resetRoll();
renderBoard();
save();
