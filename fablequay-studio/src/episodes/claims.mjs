// Every number spoken or shown in the video, checked against the model by test/sim.test.mjs.
export const CLAIMS = [
  { text: 'day 90: modern stores are empty', camp: 'modern', day: 90, key: 'foodDays', value: 0 },
  { text: 'by autumn 65 moderns are left', camp: 'modern', day: 196, key: 'pop', value: 65 },
  { text: 'day 363: moderns have ~1 day of food', camp: 'modern', day: 363, key: 'foodDays', value: 1, tol: 0.25 },
  { text: 'day 363: cavemen have ~1 day of food', camp: 'caveman', day: 363, key: 'foodDays', value: 1, tol: 0.25 },
  { text: 'before the fever: 97 cavemen', camp: 'caveman', day: 429, key: 'pop', value: 97 },
  { text: 'after the fever: 78 cavemen (19 lost)', camp: 'caveman', day: 475, key: 'pop', value: 78 },
  { text: 'day 1000: 54 moderns', camp: 'modern', day: 1000, key: 'pop', value: 54 },
  { text: 'day 1000: 75 cavemen', camp: 'caveman', day: 1000, key: 'pop', value: 75 },
  { text: 'day 1000: 92 as one camp', camp: 'together', day: 1000, key: 'pop', value: 92 },
];
