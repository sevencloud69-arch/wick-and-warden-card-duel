// main.js — screen flow and input for WICK & WARDEN: title → twelve duels with
// draft rewards between them → victory or defeat. Mouse and keyboard both play.

import { newRun, startDuel, playCard, endPlayerTurn, endFoeTurn, effectiveCost } from './engine.js';
import { cardById, rewardChoices } from './cards.js';
import { wardenPlayNext } from './ai.js';
import { tableHtml } from './render.js';
import { titleHtml, rewardHtml, victoryHtml, defeatHtml, helpHtml } from './screens.js';
import { stagedDuel, stagedVictory, stagedDefeat } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = null;
let duel = null;
let screen = 'title';
let choices = [];
let helpOpen = false;
let foeTimer = null;

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

function render() {
  let html = '';
  if (screen === 'title') html = tablePlaceholder() + titleHtml();
  else if (duel) html = tableHtml(run, duel);
  if (screen === 'reward') html += rewardHtml(run, choices);
  if (screen === 'victory') html = tablePlaceholder() + victoryHtml(run);
  if (screen === 'defeat') html = tableHtml(run, duel) + defeatHtml(run, duel);
  if (helpOpen) html += helpHtml();
  app.innerHTML = html;
  wire();
}

function tablePlaceholder() {
  if (!duel) { const s = stagedDuel(); return tableHtml(s.run, s.duel); }
  return tableHtml(run, duel);
}

function floatNumber(text, overFoe) {
  const table = document.getElementById('table');
  if (!table) return;
  const el = document.createElement('div');
  el.className = 'floatnum';
  el.textContent = text;
  el.style.left = '46%';
  el.style.top = overFoe ? '16%' : '62%';
  table.appendChild(el);
  setTimeout(() => el.remove(), 1150);
  table.classList.remove('shake'); void table.offsetWidth; table.classList.add('shake');
}

function beginRun(seed = (Date.now() % 2147483647) || 7) {
  run = newRun(seed);
  duel = startDuel(run);
  screen = 'duel';
  render();
}

function afterDuel() {
  if (duel.winner === 'player') {
    sfx.win();
    run.wardenIndex++;
    if (run.wardenIndex >= 12) { screen = 'victory'; }
    else {
      choices = rewardChoices(duel.warden, run.rng);
      screen = 'reward';
    }
  } else {
    sfx.loss();
    screen = 'defeat';
  }
  render();
}

function playFromHand(index) {
  if (screen !== 'duel' || helpOpen || !duel || duel.phase !== 'player' || duel.winner) return;
  const card = cardById(duel.player.hand[index]);
  if (!card || effectiveCost(card, duel.round) > duel.player.oil) return;
  const before = duel.log.length;
  const ev = playCard(run, duel, 'player', index);
  if (!ev) return;
  if (duel.log.slice(before).some((e) => e.kind === 'combo')) sfx.combo();
  else if (ev.lit) sfx.litPlay(); else sfx.play();
  render();
  floatNumber(`-${ev.through}${ev.lit ? ' LIT ×2' : ''}`, true);
  if (duel.winner) setTimeout(afterDuel, 900);
}

function endTurn() {
  if (screen !== 'duel' || helpOpen || !duel || duel.phase !== 'player' || duel.winner) return;
  sfx.turn();
  endPlayerTurn(run, duel);
  render();
  if (duel.winner) { setTimeout(afterDuel, 900); return; }
  const step = () => {
    const ev = wardenPlayNext(run, duel);
    if (ev) {
      sfx.hurt();
      render();
      floatNumber(`-${ev.through}`, false);
      if (duel.winner) { setTimeout(afterDuel, 900); return; }
      foeTimer = setTimeout(step, 720);
    } else {
      endFoeTurn(run, duel);
      render();
      if (duel.winner) setTimeout(afterDuel, 900);
    }
  };
  foeTimer = setTimeout(step, 650);
}

function pickReward(index) {
  if (screen !== 'reward' || !choices[index]) return;
  run.deck.push(choices[index]);
  sfx.pick();
  duel = startDuel(run);
  screen = 'duel';
  render();
}

function wire() {
  document.getElementById('start-btn')?.addEventListener('click', () => beginRun());
  document.getElementById('again-btn')?.addEventListener('click', () => beginRun());
  document.getElementById('end-turn')?.addEventListener('click', endTurn);
  document.getElementById('help-btn')?.addEventListener('click', () => { helpOpen = true; render(); });
  document.getElementById('close-help')?.addEventListener('click', () => { helpOpen = false; render(); });
  document.getElementById('mute-btn')?.addEventListener('click', () => toggleMute());
  document.querySelectorAll('#player-hand .card.playable').forEach((el) =>
    el.addEventListener('click', () => playFromHand(Number(el.dataset.handIndex))));
  document.querySelectorAll('.reward-row .card').forEach((el) =>
    el.addEventListener('click', () => pickReward(Number(el.dataset.handIndex))));
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (k === 'h') { helpOpen = !helpOpen; render(); return; }
  if (helpOpen) { if (k === 'escape') { helpOpen = false; render(); } return; }
  if (screen === 'title' && (k === 'enter' || k === ' ')) { beginRun(); return; }
  if ((screen === 'victory' || screen === 'defeat') && k === 'r') { beginRun(); return; }
  if (screen === 'reward' && ['1', '2', '3'].includes(k)) { pickReward(Number(k) - 1); return; }
  if (screen === 'duel') {
    if (k >= '1' && k <= '7') playFromHand(Number(k) - 1);
    else if (k === 'enter' || k === ' ') { e.preventDefault(); endTurn(); }
    else if (k === 'r') beginRun();
  }
});

// Boot: a ?shot= state for screenshots, otherwise the title screen over a live table.
if (shot === 'duel') { ({ run, duel } = stagedDuel()); screen = 'duel'; }
else if (shot === 'win') { run = stagedVictory(); screen = 'victory'; }
else if (shot === 'loss') { ({ run, duel } = stagedDefeat()); screen = 'defeat'; }
else if (shot === 'reward') {
  ({ run, duel } = stagedDuel());
  run.wardenIndex = 4; run.duelsWon = 4; run.lamp = 58; run.score = 4120;
  choices = ['star-12', 'frost-10', 'ember-11'];
  screen = 'reward';
}
fitStage();
render();
