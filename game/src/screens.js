// screens.js — title, reward choice, victory, defeat and rules overlays.
// The title states the bent rule and the content counts up front, and fans five
// real cards so the suits, costs and powers are readable before the first duel.

import { cardById, CATALOGUE } from './cards.js';
import { WARDENS } from './wardens.js';
import { cardHtml, ladderHtml, esc } from './render.js';

export function titleHtml() {
  const fan = ['ember-9', 'tide-7', 'star-12', 'frost-8', 'shadow-10']
    .map((id, i) => cardHtml(cardById(id), { index: i, round: 6 })).join('');
  return `<div class="overlay"><div class="panel">
    <div class="game-title">WICK &amp; WARDEN</div>
    <div class="game-sub">The beam lights <b>one suit at a time</b> — lit cards strike for double,
      shadow cards cost +1 oil. Out-duel the tower's twelve wardens before your lamp goes out.</div>
    <div class="counts">
      <span class="chip">${CATALOGUE.length} cards</span><span class="chip">8 suits of the night sea</span>
      <span class="chip">${WARDENS.length} wardens</span><span class="chip">16 legends</span>
      <span class="chip">face-up enemy hands</span>
    </div>
    <div class="fan">${fan}</div>
    <div class="howto">
      <div><b>1 · Read the beam</b>The lighthouse beam rotates one suit per round, announced three rounds ahead.
        Hold a card for its lit round to strike ×2 — or spend it now before the warden races you.</div>
      <div><b>2 · Read the warden</b>Every warden's hand lies face-up and their intent is declared.
        Ward up with Stone, chill their oil with Frost, or burn them down with Ember.</div>
      <div><b>3 · Climb and build</b>Win a duel, draft 1 of 3 cards into your deck, fully relight your lamp.
        Three of one suit in a turn triggers FULL BEAM. Beat all 12 to hold the light.</div>
    </div>
    <button class="btn big-btn" id="start-btn">Light the Lamp — Duel Warden 1</button>
    <div class="keys"><b>1–7</b> play card · <b>Enter</b> end turn · <b>H</b> rules · <b>M</b> sound · mouse works too</div>
  </div></div>`;
}

export function rewardHtml(run, choices) {
  const cards = choices.map((id, i) => cardHtml(cardById(id), { index: i })).join('');
  const next = WARDENS[run.wardenIndex];
  return `<div class="overlay"><div class="panel">
    <div class="end-title" style="font-size:46px">THE STAIR IS YOURS</div>
    <div class="game-sub">Warden ${run.wardenIndex} of 12 beaten · lamp relit to <b>${run.lamp}</b> ·
      score <b>${run.score.toLocaleString()}</b>. Draft one card into your deck of ${run.deck.length}:</div>
    <div class="reward-row">${cards}</div>
    <div class="keys">Next: <b>${esc(next.name)}</b>, ${esc(next.title)} — lamp ${next.lamp}. Click a card (or press 1–3).</div>
  </div></div>`;
}

const statBoxes = (run) => `<div class="end-stats">
  <div class="stat"><b>${run.score.toLocaleString()}</b><i>Final score</i></div>
  <div class="stat"><b>${run.duelsWon} / 12</b><i>Wardens beaten</i></div>
  <div class="stat"><b>${run.totalDamage}</b><i>Damage dealt</i></div>
  <div class="stat"><b>${run.cardsPlayed}</b><i>Cards played</i></div>
  <div class="stat"><b>${run.fullBeams}</b><i>Full Beams</i></div>
  <div class="stat"><b>${run.deck.length}</b><i>Deck built</i></div>
</div>`;

export function victoryHtml(run) {
  return `<div class="overlay"><div class="panel">
    <div class="end-title">☀ THE LIGHT HOLDS</div>
    <div class="game-sub">All <b>12 wardens</b> beaten, from Pell the Lamplighter to the Keeper Who Left.
      The beam turns for you now, keeper — every suit lit in its hour, no ship lost tonight.</div>
    ${statBoxes(run)}
    <div style="max-width:300px;margin:0 auto 16px">${ladderHtml({ ...run, wardenIndex: 12 })}</div>
    <div class="fan" style="margin:2px 0 14px">${['star-12', 'ember-12', 'shadow-12'].map((id, i) => cardHtml(cardById(id), { index: i })).join('')}</div>
    <button class="btn big-btn" id="again-btn">Keep the Light Again</button>
    <div class="keys">Press <b>R</b> for a new climb with a fresh 36-card deck.</div>
  </div></div>`;
}

export function defeatHtml(run, duel) {
  return `<div class="overlay"><div class="panel">
    <div class="end-title dark">☾ THE LAMP GOES OUT</div>
    <div class="game-sub"><b>${esc(duel.warden.name)}</b> keeps the stair tonight — beaten in round ${duel.round}
      with the warden's lamp still at <b>${Math.max(0, duel.foe.lamp)}</b>.
      “${esc(duel.warden.taunt)}”</div>
    ${statBoxes(run)}
    <div style="max-width:300px;margin:0 auto 16px">${ladderHtml(run)}</div>
    <button class="btn big-btn" id="again-btn">Relight and Climb Again</button>
    <div class="keys">Press <b>R</b> to restart · tip: hold big cards for their lit round, and chill a warden whose intent threatens lethal.</div>
  </div></div>`;
}

export function helpHtml() {
  return `<div class="overlay"><div class="panel">
    <div class="end-title" style="font-size:44px">KEEPER'S RULES</div>
    <div class="howto" style="grid-template-columns:1fr 1fr">
      <div><b>The beam</b>Each round the beam lights one suit (▲ Ember → ● Tide → ◆ Gale → ■ Stone →
        ✿ Bloom → ★ Star → ✦ Frost → ☾ Shadow). Lit cards strike ×2. The opposite suit is in shadow: +1 oil.</div>
      <div><b>Oil &amp; hands</b>Oil refills and grows each round (2 → 7). You draw back up to 6 cards.
        Unplayed cards stay in hand — timing a legend into its lit round wins duels.</div>
      <div><b>Suit riders</b>▲ Burn over time · ● Mend lamp · ◆ refund oil · ■ gain shield ·
        ✿ draw · ★ score &amp; oil · ✦ chill foe oil · ☾ drain lamp. Legends (rank 11–12) double their rider.</div>
      <div><b>The climb</b>12 wardens, face-up hands, declared intents. Win: draft 1 of 3 cards, fully relight.
        Lose: the lamp goes out. Three of one suit in a turn = FULL BEAM +6 damage, +150 score.</div>
    </div>
    <button class="btn big-btn" id="close-help">Back to the Table</button>
    <div class="keys"><b>1–7</b> play · <b>Enter / Space</b> end turn · <b>H</b> rules · <b>M</b> sound · <b>R</b> restart</div>
  </div></div>`;
}
