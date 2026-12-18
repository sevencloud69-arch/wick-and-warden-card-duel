// wardens.js — the 12 lighthouse wardens who hold the ladder, weakest first.
// Each has two home suits, a temperament the AI plays by, and a tell you can read:
// their hand lies face-up on the table and their intent is announced before you act.

export const WARDENS = [
  { name: 'Pell the Lamplighter', title: 'Keeper of the First Stair', lamp: 36, tier: 1,
    suits: ['ember', 'bloom'], temper: 'eager', hue: '#e2543e', glyph: '▲',
    taunt: 'Mind the steps, keeper. They mind you back.' },
  { name: 'Sister Brine', title: 'Abbess of the Salt Chapel', lamp: 39, tier: 2,
    suits: ['tide', 'stone'], temper: 'guarded', hue: '#2e8fd9', glyph: '●',
    taunt: 'The sea forgives. I keep its ledger.' },
  { name: 'Vex Crosswind', title: 'Postman of Storms', lamp: 41, tier: 3,
    suits: ['gale', 'star'], temper: 'eager', hue: '#1fae9b', glyph: '◆',
    taunt: 'Your letter arrived. It says: run.' },
  { name: 'Bram the Immovable', title: 'Mason of the Ninth Tower', lamp: 47, tier: 4,
    suits: ['stone', 'ember'], temper: 'guarded', hue: '#9a8f7d', glyph: '■',
    taunt: 'I built this wall. I am this wall.' },
  { name: 'Sylva Thousand-Stems', title: 'Gardener of the Drowned Rows', lamp: 44, tier: 5,
    suits: ['bloom', 'tide'], temper: 'tricky', hue: '#d95f9e', glyph: '✿',
    taunt: 'Every card you discard, something of mine grows.' },
  { name: 'Ilya Backwards', title: 'Astronomer of the Wrong Sky', lamp: 48, tier: 6,
    suits: ['star', 'frost'], temper: 'tricky', hue: '#e0a81c', glyph: '★',
    taunt: 'I counted the stars. You are not among them. Yet.' },
  { name: 'Noor Long-Night', title: 'Bellkeeper of the Frozen Watch', lamp: 52, tier: 7,
    suits: ['frost', 'shadow'], temper: 'guarded', hue: '#57c4d8', glyph: '✦',
    taunt: 'Winter is just the sea, holding its breath.' },
  { name: 'Morvain the Borrowed', title: 'Ferryman of Unpaid Fares', lamp: 54, tier: 8,
    suits: ['shadow', 'gale'], temper: 'tricky', hue: '#8a63d2', glyph: '☾',
    taunt: 'Everything you own, I have already borrowed.' },
  { name: 'Duchess Cinder', title: 'Regent of the Ash Court', lamp: 59, tier: 9,
    suits: ['ember', 'shadow'], temper: 'eager', hue: '#c93b2a', glyph: '▲',
    taunt: 'Bow, keeper. The ash remembers manners.' },
  { name: 'The Tide Accountant', title: 'Auditor of Drowned Debts', lamp: 63, tier: 10,
    suits: ['tide', 'star'], temper: 'tricky', hue: '#1d6fb8', glyph: '●',
    taunt: 'Your lamp is overdrawn. I have come to collect.' },
  { name: 'Mother of Coals', title: 'First Fire of the Deep Kiln', lamp: 70, tier: 11,
    suits: ['ember', 'stone'], temper: 'eager', hue: '#a8321f', glyph: '▲',
    taunt: 'Child, I lit the first lamp. I can unlight yours.' },
  { name: 'The Keeper Who Left', title: 'Warden of the Unlit Room', lamp: 79, tier: 12,
    suits: ['shadow', 'frost'], temper: 'tricky', hue: '#5b3fa8', glyph: '☾',
    taunt: 'I kept this light for a hundred years. Then I stopped. Stop with me.' },
];

export const PLAYER_LAMP = 54;
export const PLAYER_NAME = 'You — the New Keeper';
