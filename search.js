// Pure search logic: no DOM, so it can be run and tested on its own.
const LEGAL = new Set(['private','pvt','limited','ltd','llp']);
const words = s => s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const core = s => words(s).filter(w => !LEGAL.has(w));

// Edit distance where swapping two neighbouring letters counts as one mistake.
function distance(a, b) {
  const d = Array.from({length: a.length + 1}, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
    }
  return d[a.length][b.length];
}

// How well one typed word matches one name word, from 0 to 1.
function wordScore(q, w) {
  if (q === w) return 1;
  if (w.startsWith(q)) return 0.9;
  const allowed = q.length < 4 ? 0 : q.length < 7 ? 1 : 2;
  if (!allowed) return 0;
  const d = Math.min(distance(q, w), distance(q, w.slice(0, q.length)) + 0.5);
  return d <= allowed + 0.5 ? 0.85 - d * 0.15 : 0;
}

function nameScore(q, name, partial) {
  const n = core(name);
  const scores = q.map(t => Math.max(0, ...n.map(w => wordScore(t, w))));
  const hits = scores.filter(Boolean).length;
  let s = hits && (partial || hits === q.length) ? scores.reduce((a, b) => a + b) / q.length : 0;
  // Missing or extra spaces: "blue peak" or "bluepeaksoftware".
  if (n.join('').includes(q.join(''))) s = Math.max(s, 0.8);
  // Prefer names without extra words, so near-twins rank sensibly.
  return s ? s - 0.02 * Math.max(0, n.length - q.length) : 0;
}

// Returns [{company, score, via}], best first. partial=true allows some words to miss.
function search(companies, query, partial = false) {
  const q = core(query);
  const id = query.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const isNumber = id.length >= 5 && /\d{4}/.test(id) && !/\s[a-z]{4}/i.test(query.trim());
  const typed = words(query);
  const out = [];
  for (const c of companies) {
    let score = 0, via = 'name';
    if (isNumber) {
      const num = c.company_number.toUpperCase();
      if (num.includes(id)) score = id === num ? 2 : 1;
      else if (id.length >= 18 && distance(id, num) <= 2) score = 0.6;
      via = 'number';
    }
    if (!score && q.length) {
      const now = nameScore(q, c.name, partial);
      const old = c.old_name ? nameScore(q, c.old_name, partial) - 0.03 : 0;
      score = Math.max(now, old);
      via = old > now ? 'old' : 'name';
      // "Pvt" or "Ltd" only breaks ties.
      if (score && typed.some(w => w === 'private' || w === 'pvt') === /private|pvt/i.test(c.name)) score += 0.005;
    }
    if (score > 0) out.push({company: c, score, via});
  }
  return out.sort((a, b) => b.score - a.score || a.company.name.localeCompare(b.company.name));
}

if (typeof module !== 'undefined') module.exports = {search, distance};
