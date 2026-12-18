// ai.js — the warden's brain. Temperaments change what a warden values, and the
// chosen plan is announced as an intent before the player acts, so every warden
// choice can be read and countered: ward up, chill them, or race them down.

import { cardById } from './cards.js';
import { effectiveCost, isLit, strikePower, playCard } from './engine.js';

function cardValue(duel, card) {
  const warden = duel.warden;
  const foe = duel.foe;
  let v = strikePower(card, duel.round);
  if (isLit(card, duel.round)) v += 3;                       // loves the beam
  if (card.suit === 'ember') v += Math.ceil(card.power / 4) * 1.6; // burn keeps paying
  if (card.suit === 'shadow') v += 3;
  if (card.suit === 'frost') v += 2.5;
  if (card.suit === 'gale' || card.suit === 'bloom') v += 2;
  if (card.suit === 'stone') v += (warden.temper === 'guarded' ? 5 : 2) + (foe.lamp < 14 ? 4 : 0);
  if (card.suit === 'tide') v += foe.lamp < foe.maxLamp - 6 ? 4.5 : 0.5;
  if (warden.temper === 'eager') v += card.power * 0.35;
  if (warden.temper === 'tricky' && (card.suit === 'frost' || card.suit === 'shadow')) v += 2;
  // A guarded warden sometimes holds a card for its lit round instead of wasting it.
  if (warden.temper === 'guarded' && !isLit(card, duel.round) && card.power >= 8) v -= 6;
  return v / Math.max(1, effectiveCost(card, duel.round));
}

// The warden's full plan for this round, best card first, within its oil.
export function planWardenTurn(duel) {
  const foe = duel.foe;
  let oil = foe.oil;
  const ranked = foe.hand
    .map((id, index) => ({ index, card: cardById(id), value: cardValue(duel, cardById(id)) }))
    .sort((a, b) => b.value - a.value);
  const plan = [];
  for (const step of ranked) {
    const cost = effectiveCost(step.card, duel.round);
    if (cost <= oil && step.value > 1.1) { plan.push(step); oil -= cost; }
  }
  return plan;
}

// What the player is told: the warden's first intended play and total threat.
export function wardenIntent(duel) {
  const plan = planWardenTurn(duel);
  if (plan.length === 0) return { text: 'holds — saving oil for the beam', threat: 0, first: null };
  const threat = plan.reduce((sum, s) => sum + strikePower(s.card, duel.round), 0);
  const first = plan[0].card;
  return {
    text: `intends ${first.name} (${strikePower(first, duel.round)}${isLit(first, duel.round) ? ' LIT ×2' : ''})` +
      (plan.length > 1 ? ` + ${plan.length - 1} more` : ''),
    threat, first,
  };
}

// Execute the plan one card at a time; the caller animates between plays.
export function wardenPlayNext(run, duel) {
  const plan = planWardenTurn(duel);
  if (plan.length === 0 || duel.winner) return null;
  return playCard(run, duel, 'foe', plan[0].index);
}
