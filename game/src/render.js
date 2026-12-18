// render.js — draws the lighthouse table from game state: both hands face-up,
// lamp bars, oil drops, the rotating beam banner, the ladder and the battle log.

import { SUITS, suitById, cardById } from './cards.js';
import { WARDENS } from './wardens.js';
import { litSuitAt, shadowSuitAt, effectiveCost, isLit, BEAM_ORDER } from './engine.js';
import { wardenIntent } from './ai.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(card, opts = {}) {
  const suit = suitById(card.suit);
  const lit = opts.round && isLit(card, opts.round);
  const shadowed = opts.round && card.suit === shadowSuitAt(opts.round);
  const cost = opts.round ? effectiveCost(card, opts.round) : card.cost;
  const classes = ['card', opts.small ? 'small' : '', card.legend ? 'legend' : '',
    lit ? 'lit' : '', shadowed ? 'shadowed' : '', opts.playable ? 'playable' : '', opts.unaffordable ? 'unaffordable' : ''].join(' ');
  return `<div class="${classes}" data-hand-index="${opts.index ?? ''}"
      style="--suit:${suit.color};--deep:${suit.deep};animation-delay:${(opts.index ?? 0) * 55}ms"
      title="${esc(card.name)} — ${esc(card.text)}">
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="band"><span class="suitname">${suit.name}</span><span class="glyph">${lit ? 'LIT ×2' : shadowed ? '+1 OIL' : suit.glyph}</span></div>
    <div class="art"><span class="big-glyph">${suit.glyph}</span><span class="power">${lit ? card.power * 2 : card.power}</span></div>
    <div class="cname">${esc(card.name)}</div>
    <div class="rider">${esc(card.text)}</div>
    <div class="foot"><span class="cost"><span class="drop"></span>${cost} oil</span>
      <span class="rank">${card.legend ? '★ LEGEND' : '#' + card.rank}</span></div>
  </div>`;
}

const chips = (side) => `
  ${side.shield > 0 ? `<span class="chip shield">🛡 Shield ${side.shield}</span>` : ''}
  ${side.burn > 0 ? `<span class="chip burn">🔥 Burn ${side.burn}</span>` : ''}
  ${side.chill > 0 ? `<span class="chip chill">✦ Chill ${side.chill}</span>` : ''}`;

const oilDrops = (side) =>
  `<div class="oilrow"><span class="lbl">OIL</span>` +
  Array.from({ length: side.maxOil }, (_, i) => `<span class="drop ${i < side.oil ? '' : 'spent'}"></span>`).join('') +
  `<b style="color:#ffe9b8">${side.oil}/${side.maxOil}</b></div>`;

const lampBar = (side, foe = false) => `
  <div class="lampbar"><div class="fill ${foe ? 'foe' : ''}" style="width:${Math.max(0, (side.lamp / side.maxLamp) * 100)}%"></div>
  <span>🪔 LAMP ${Math.max(0, side.lamp)} / ${side.maxLamp}</span></div>`;

export function ladderHtml(run) {
  return `<div class="ladder">` + WARDENS.map((w, i) =>
    `<div class="rung ${i < run.wardenIndex ? 'done' : i === run.wardenIndex ? 'now' : ''}"
      title="${esc(w.name)}">${i < run.wardenIndex ? '✓' : w.glyph}</div>`).join('') + `</div>`;
}

export function tableHtml(run, duel) {
  const warden = duel.warden;
  const intent = wardenIntent(duel);
  const lit = suitById(litSuitAt(duel.round));
  const nextSuits = [1, 2, 3].map((k) => suitById(BEAM_ORDER[(duel.round - 1 + k) % 8]));
  const foeCards = duel.foe.hand.map((id, i) =>
    cardHtml(cardById(id), { small: true, index: i, round: duel.round })).join('');
  const playerCards = duel.player.hand.map((id, i) => {
    const card = cardById(id);
    const afford = duel.phase === 'player' && !duel.winner && effectiveCost(card, duel.round) <= duel.player.oil;
    return cardHtml(card, { index: i, round: duel.round, key: i + 1, playable: afford, unaffordable: !afford });
  }).join('');
  const log = duel.log.slice(-7).map((e) => `<p class="${e.kind}">${esc(e.text)}</p>`).join('');

  return `<div id="layout">
    <aside class="rail">
      <div class="portrait" style="color:#ffd678">🪔</div>
      <div class="who"><div class="name">You — the New Keeper</div>
        <div class="title">climbing to relight the tower</div></div>
      ${lampBar(duel.player)}
      <div class="chips">${chips(duel.player) || '<span class="chip">no wards or burns</span>'}</div>
      ${oilDrops(duel.player)}
      <div class="statgrid">
        <div class="stat"><b>${run.score.toLocaleString()}</b><i>Score</i></div>
        <div class="stat"><b>${duel.round}</b><i>Round</i></div>
        <div class="stat"><b>${duel.player.deck.length}</b><i>Deck left</i></div>
        <div class="stat"><b>${duel.player.discard.length}</b><i>Discard</i></div>
      </div>
      <h3>The 12 Wardens</h3>
      ${ladderHtml(run)}
      <div style="font-size:12px;color:#9fb2cc;text-align:center">Warden ${run.wardenIndex + 1} of 12 · deck of ${run.deck.length} cards</div>
      <h3>Suit Riders</h3>
      <div class="suitkey">${SUITS.map((x) => `<span><b style="color:${x.color}">${x.glyph} ${x.name}</b> ${x.rider}</span>`).join('')}</div>
    </aside>

    <main id="table">
      <div class="foebar">
        <div class="portrait" style="color:#fff;border-color:${warden.hue};background:radial-gradient(circle at 35% 30%, ${warden.hue}, #101f33 78%)">${warden.glyph}</div>
        <div class="who"><div class="name">${esc(warden.name)}</div>
          <div class="title">${esc(warden.title)}</div></div>
        <div class="lampwrap">${lampBar(duel.foe, true)}
          <div class="intent">👁 <b>Intent:</b> ${esc(intent.text)}${intent.threat ? ` — threat <b>${intent.threat}</b>` : ''}</div>
        </div>
        <div class="chips" style="flex-direction:column">${chips(duel.foe)}</div>
      </div>
      <div class="hand" id="foe-hand">${foeCards || '<div class="handlabel">warden hand empty</div>'}</div>
      <div class="handlabel">— the warden's hand, face-up: read it and counter —</div>
      <div id="beam-banner">
        <span class="now" style="border-color:${lit.color}">☀ BEAM ON ${lit.glyph} ${lit.name.toUpperCase()} — strikes ×2</span>
        <span class="next">next: ${nextSuits.map((s) => `${s.glyph} ${s.name}`).join(' → ')}</span>
      </div>
      <div class="hand" id="player-hand">${playerCards}</div>
      <div id="actions">
        <span class="hint">${duel.phase === 'player'
          ? 'Click a card (or press 1–7). Lit cards strike ×2 — shadow cards cost +1 oil.'
          : 'The warden is playing…'}</span>
        <button class="btn" id="end-turn" ${duel.phase !== 'player' || duel.winner ? 'disabled' : ''}>End Turn ⏎</button>
        <button class="btn ghost" id="help-btn">Rules H</button>
      </div>
    </main>

    <aside class="rail">
      <h3>Battle Log</h3>
      <div id="log">${log}</div>
      <h3>The Beam Turns</h3>
      <div style="font-size:12.5px;line-height:1.5;color:#d8e2f2">
        ${SUITS.map((s) => `<span style="color:${s.color};font-weight:bold">${s.glyph} ${s.name}</span>`).join(' → ')}
        <br>One suit is lit each round. Three of a suit in one turn = <b style="color:#ffd678">FULL BEAM +6</b>.</div>
      <button class="btn ghost" id="mute-btn">Sound M</button>
    </aside>
  </div>`;
}
