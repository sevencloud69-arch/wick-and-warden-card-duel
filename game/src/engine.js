// engine.js — the duel rules of WICK & WARDEN, pure logic with no DOM.
// The beam rotates one suit per round in a fixed, announced order. Cards of the
// lit suit strike for double; cards in shadow cost +1 oil. Hold a card for its
// lit round, or spend it now — that timing decision is the whole game.

import { SUITS, cardById, starterDeck, wardenDeck } from './cards.js';
import { WARDENS, PLAYER_LAMP } from './wardens.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const shuffle = (arr, rng) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// The beam's fixed rotation: every suit is lit once per eight rounds.
export const BEAM_ORDER = ['ember', 'tide', 'gale', 'stone', 'bloom', 'star', 'frost', 'shadow'];
export const litSuitAt = (round) => BEAM_ORDER[(round - 1) % 8];
export const shadowSuitAt = (round) => BEAM_ORDER[(round + 3) % 8]; // opposite the beam

export function newRun(seed) {
  return {
    seed, rng: makeRng(seed), wardenIndex: 0, score: 0, duelsWon: 0,
    deck: starterDeck(), lamp: PLAYER_LAMP, maxLamp: PLAYER_LAMP,
    totalDamage: 0, cardsPlayed: 0, fullBeams: 0, roundsPlayed: 0,
  };
}

function combatant(lamp, deckIds, rng) {
  return {
    lamp, maxLamp: lamp, shield: 0, burn: 0, chill: 0,
    deck: shuffle(deckIds, rng), hand: [], discard: [], oil: 0, maxOil: 3,
  };
}

export function startDuel(run) {
  const warden = WARDENS[run.wardenIndex];
  const duel = {
    warden, round: 1, phase: 'player', winner: null,
    player: combatant(run.lamp, run.deck, run.rng),
    foe: combatant(warden.lamp, wardenDeck(warden, run.rng), run.rng),
    log: [], playedThisTurn: [], intent: null,
  };
  duel.player.maxLamp = run.maxLamp;
  drawCards(duel.player, 5, run.rng);
  drawCards(duel.foe, 5, run.rng);
  beginRound(run, duel);
  say(duel, `${warden.name} takes the far side of the table. “${warden.taunt}”`);
  return duel;
}

export const say = (duel, text, kind = 'info') => {
  duel.log.push({ text, kind });
  if (duel.log.length > 40) duel.log.shift();
};

export function drawCards(side, n, rng) {
  for (let i = 0; i < n; i++) {
    if (side.hand.length >= 7) return;
    if (side.deck.length === 0) { side.deck = shuffle(side.discard, rng); side.discard = []; }
    if (side.deck.length === 0) return;
    side.hand.push(side.deck.pop());
  }
}

export function effectiveCost(card, round) {
  return card.cost + (card.suit === shadowSuitAt(round) ? 1 : 0);
}
export const isLit = (card, round) => card.suit === litSuitAt(round);
export const strikePower = (card, round) => card.power * (isLit(card, round) ? 2 : 1);

function beginRound(run, duel) {
  const lit = SUITS.find((s) => s.id === litSuitAt(duel.round));
  for (const side of [duel.player, duel.foe]) {
    side.maxOil = Math.min(7, 1 + duel.round);
    side.oil = Math.max(0, side.maxOil - side.chill);
    side.chill = 0;
    side.shield = Math.floor(side.shield / 2); // wards fade between rounds
  }
  duel.playedThisTurn = [];
  say(duel, `Round ${duel.round} — the beam swings to ${lit.glyph} ${lit.name}: ${lit.name} cards strike ×2.`, 'beam');
}

function hurt(duel, target, amount, sourceName) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.lamp -= through;
  return { blocked, through };
}

// Play one card from a side's hand. Returns an event record for animation/log.
export function playCard(run, duel, who, handIndex) {
  const side = who === 'player' ? duel.player : duel.foe;
  const foe = who === 'player' ? duel.foe : duel.player;
  const card = cardById(side.hand[handIndex]);
  const cost = effectiveCost(card, duel.round);
  if (!card || side.oil < cost || duel.winner) return null;
  side.oil -= cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(card.id);
  const lit = isLit(card, duel.round);
  const power = strikePower(card, duel.round);
  const hit = hurt(duel, foe, power, card.name);
  const suit = SUITS.find((s) => s.id === card.suit);
  let riderNote = '';
  const scale = card.legend ? 2 : 1;
  switch (card.suit) {
    case 'ember': foe.burn += Math.ceil(card.power / 4) * scale; riderNote = `Burn ${foe.burn}`; break;
    case 'tide': side.lamp = Math.min(side.maxLamp, side.lamp + 3 * scale); riderNote = `Mend ${3 * scale}`; break;
    case 'gale': side.oil += 1 * scale; riderNote = `+${scale} oil`; break;
    case 'stone': side.shield += Math.ceil(card.power / 2) * scale; riderNote = `Ward +${Math.ceil(card.power / 2) * scale}`; break;
    case 'bloom': drawCards(side, scale, run.rng); riderNote = `Draw ${scale}`; break;
    case 'star':
      if (who === 'player') run.score += 40 * scale;
      if (lit) side.oil += 1;
      riderNote = lit ? 'Omen +oil' : 'Omen';
      break;
    case 'frost': foe.chill += 2 * scale; riderNote = `Chill ${foe.chill}`; break;
    case 'shadow': {
      const drained = Math.min(2 * scale, Math.max(0, foe.lamp));
      foe.lamp -= drained;
      side.lamp = Math.min(side.maxLamp, side.lamp + drained);
      riderNote = `Drain ${drained}`;
      break;
    }
  }
  if (who === 'player') {
    run.cardsPlayed++;
    run.totalDamage += hit.through;
    run.score += hit.through * 10 + (lit ? 25 : 0);
    duel.playedThisTurn.push(card.suit);
    // Full Beam: three cards of one suit in a single turn.
    if (duel.playedThisTurn.filter((s) => s === card.suit).length === 3) {
      const bonus = hurt(duel, foe, 6, 'Full Beam');
      run.fullBeams++;
      run.score += 150;
      say(duel, `FULL BEAM — three ${suit.name} cards in one turn: +6 damage, +150 score!`, 'combo');
      riderNote += ` · Full Beam ${bonus.through}`;
    }
  }
  say(duel,
    `${who === 'player' ? 'You play' : duel.warden.name + ' plays'} ${suit.glyph} ${card.name} ` +
    `(${card.power}${lit ? ' ×2 LIT' : ''}) — ${hit.through} damage` +
    (hit.blocked ? `, ${hit.blocked} warded` : '') + (riderNote ? ` · ${riderNote}` : '') + '.',
    who === 'player' ? 'you' : 'foe');
  checkEnd(run, duel);
  return { card, lit, power, through: hit.through, blocked: hit.blocked };
}

function checkEnd(run, duel) {
  if (duel.foe.lamp <= 0 && !duel.winner) {
    duel.winner = 'player';
    run.duelsWon++;
    run.score += 500 + duel.player.lamp * 20;
    run.maxLamp += 1; // the keeper's lamp grows with every stair won
    run.lamp = run.maxLamp; // the lamp is fully relit on every stair won
    say(duel, `${duel.warden.name}'s lamp gutters out. The stair is yours.`, 'win');
  } else if (duel.player.lamp <= 0 && !duel.winner) {
    duel.winner = 'foe';
    say(duel, 'Your lamp goes out. The dark keeps the tower tonight.', 'loss');
  }
}

// End the player's turn: burn ticks, the warden acts (ai.js drives playCard),
// then a fresh round begins with the beam swung to the next suit.
export function endPlayerTurn(run, duel) {
  if (duel.winner) return;
  duel.phase = 'foe';
  tickBurn(run, duel, duel.foe, duel.warden.name);
  checkEnd(run, duel);
}

export function endFoeTurn(run, duel) {
  if (duel.winner) return;
  tickBurn(run, duel, duel.player, 'You');
  checkEnd(run, duel);
  if (duel.winner) return;
  duel.round++;
  run.roundsPlayed++;
  drawCards(duel.player, Math.max(0, 6 - duel.player.hand.length), run.rng);
  drawCards(duel.foe, Math.max(0, 6 - duel.foe.hand.length), run.rng);
  duel.phase = 'player';
  beginRound(run, duel);
}

function tickBurn(run, duel, side, name) {
  if (side.burn > 0) {
    const hit = hurt(duel, side, side.burn, 'burn');
    say(duel, `${name} burn${name === 'You' ? '' : 's'} for ${hit.through} (Burn ${side.burn}).`, 'burn');
    side.burn = Math.max(0, side.burn - 1);
  }
}
