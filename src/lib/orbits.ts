/** Outermost first. `scale` is the ring's radius, `speed` its turns per 48 seconds. */
export const orbits = [
  {
    name: 'Mun', hindi: 'मन', emoji: '🍯', role: 'Tasting, selecting', scale: 1, speed: 1,
    note: 'Outermost orbit. Tastes (aswadan) and selects (chayan) sensory input and connects jeevan with the body and the outer world.',
  },
  {
    name: 'Vritti', hindi: 'वृत्ति', emoji: '⚖️', role: 'Weighing, comparing', scale: 0.74, speed: 2,
    note: 'Third orbit. Weighs, analyses and compares (tulan-vishleshan) what Mun has brought in.',
  },
  {
    name: 'Chitta', hindi: 'चित्त', emoji: '🎨', role: 'Contemplation, imaging', scale: 0.5, speed: 3,
    note: 'Second orbit. Contemplation (chintan), memory, and forming mental images and desires.',
  },
  {
    name: 'Buddhi', hindi: 'बुद्धि', emoji: '💡', role: 'Comprehension', scale: 0.28, speed: 4,
    note: 'First orbit. Comprehension (bodh), discerning truth and reality, and determination.',
  },
  {
    name: 'Atma', hindi: 'आत्मा', emoji: '🪔', role: 'Realization, evidence', scale: 0, speed: 0,
    note: 'Madhyansh, the center. Experiential realization (anubhav), evidence, and the mediating force holding the whole together.',
  },
];
