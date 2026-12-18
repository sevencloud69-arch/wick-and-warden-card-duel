// shots.js — deterministic staged states for screenshots (?shot=duel|title|win|loss).
// Each state is built through the real engine and renderer, so every screenshot is
// an honest render of the game's own code at a chosen moment.

import { newRun, startDuel, say } from './engine.js';

export function stagedDuel() {
  const run = newRun(20261218);
  run.wardenIndex = 3; // Bram the Immovable, mid-climb
  run.score = 2840;
  run.duelsWon = 3;
  run.deck = [...run.deck, 'star-11', 'ember-10', 'frost-9'];
  run.lamp = 31;
  const duel = startDuel(run);
  duel.round = 6; // beam on Star; Shadow in shadow
  duel.player.lamp = 31;
  duel.player.shield = 7;
  duel.player.oil = 6; duel.player.maxOil = 7;
  duel.player.hand = ['star-9', 'ember-8', 'stone-7', 'tide-6', 'shadow-10', 'gale-5'];
  duel.player.deck = duel.player.deck.slice(0, 18);
  duel.player.discard = ['bloom-4', 'ember-3', 'gale-4', 'stone-5', 'tide-3', 'frost-2', 'star-4', 'ember-5'];
  duel.foe.lamp = 29;
  duel.foe.shield = 5;
  duel.foe.burn = 3;
  duel.foe.oil = 6; duel.foe.maxOil = 7;
  duel.foe.hand = ['stone-10', 'ember-9', 'stone-6', 'ember-7', 'tide-5'];
  duel.log = [];
  say(duel, 'Round 5 — the beam swings to ✿ Bloom: Bloom cards strike ×2.', 'beam');
  say(duel, 'You play ✿ Vine Dancer (3 ×2 LIT) — 6 damage · Draw 1.', 'you');
  say(duel, 'Bram the Immovable plays ■ Granite Ox (7) — 7 damage · Ward +4.', 'foe');
  say(duel, 'Bram the Immovable burns for 3 (Burn 3).', 'burn');
  say(duel, 'Round 6 — the beam swings to ★ Star: Star cards strike ×2.', 'beam');
  say(duel, 'You play ▲ Magma Ram (7) — 2 damage, 5 warded · Burn 2.', 'you');
  return { run, duel };
}

export function stagedVictory() {
  const run = newRun(20261218);
  run.wardenIndex = 12;
  run.duelsWon = 12;
  run.score = 18460;
  run.totalDamage = 612;
  run.cardsPlayed = 148;
  run.fullBeams = 7;
  run.deck = [...run.deck, 'star-12', 'shadow-11', 'ember-12', 'frost-10', 'tide-11', 'stone-12',
    'gale-10', 'bloom-11', 'star-10', 'ember-11', 'shadow-10'];
  return run;
}

export function stagedDefeat() {
  const { run, duel } = stagedDuel();
  run.wardenIndex = 7;
  run.duelsWon = 7;
  run.score = 9240;
  run.totalDamage = 388;
  run.cardsPlayed = 96;
  run.fullBeams = 4;
  duel.warden = { ...duel.warden, name: 'Morvain the Borrowed', title: 'Ferryman of Unpaid Fares',
    taunt: 'Everything you own, I have already borrowed.' };
  duel.round = 9;
  duel.player.lamp = 0;
  duel.foe.lamp = 14;
  duel.winner = 'foe';
  return { run, duel };
}
