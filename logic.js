// Calculations and checks. Nothing here touches the screen or storage.
import { UNITS, SECTIONS } from './data.js';

export const BACKUP_APP = 'meal-planner';
// Shared meals use a different name so older versions of the app refuse the file,
// rather than treating it as a backup and replacing everything.
export const SHARE_APP = 'meal-planner-meals';
export const BACKUP_FORMAT = 1;
export const MAX_SERVINGS = 50;
export const MAX_RATING = 5;

// "Jalapeño ", "jalapeno" and "JALAPEÑO" all compare as the same name.
export const fold = (text) =>
  String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');

export const tidy = (text) => String(text ?? '').trim().replace(/\s+/g, ' ');

export const itemKey = (name, unit) => `i|${fold(name)}|${unit}`;
export const extraKey = (id) => `x|${id}`;

const FRACTIONS = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

// Accepts 2, 1.5, 1,5, 1/2, 1 1/2, ½ and 1½. Returns NaN for anything else.
export function parseQty(text) {
  let s = String(text ?? '').trim().replace(',', '.');
  if (!s) return NaN;
  let extra = 0;
  const last = s.slice(-1);
  if (FRACTIONS[last]) {
    extra = FRACTIONS[last];
    s = s.slice(0, -1).trim();
    if (!s) return extra;
    return /^\d+$/.test(s) ? Number(s) + extra : NaN;
  }
  const frac = s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
  if (frac) return Number(frac[3]) ? Number(frac[1] || 0) + Number(frac[2]) / Number(frac[3]) : NaN;
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

const trimNumber = (n, places) => String(Number(n.toFixed(places)));

export function formatNumber(qty, unit) {
  if (unit === 'g' || unit === 'ml') return trimNumber(Math.max(qty, 0.1), qty >= 10 ? 0 : 1);
  if (unit === 'kg' || unit === 'L') return trimNumber(Math.max(qty, 0.01), 2);
  const whole = Math.floor(qty + 0.02);
  const rest = qty - whole;
  if (Math.abs(rest) <= 0.02 && whole > 0) return String(whole);
  for (const [glyph, value] of Object.entries(FRACTIONS)) {
    if (Math.abs(rest - value) <= 0.02) return (whole || '') + glyph;
  }
  return trimNumber(Math.max(qty, 0.01), 2);
}

export function formatQty(qty, unit) {
  const u = UNITS.get(unit);
  const label = u ? (qty > 1.02 ? u.many : u.one) : unit;
  return `${formatNumber(qty, unit)} ${label}`.trim();
}

export const scale = (qty, from, to) => (qty * to) / from;

// A supermarket's saved order, minus unknown sections and plus any it's missing.
export const fullOrder = (order = []) => {
  const known = [...new Set(order)].filter((s) => SECTIONS.includes(s));
  return [...known, ...SECTIONS.filter((s) => !known.includes(s))];
};

// Builds the shopping list. Ingredients are added together only when both the
// name and the unit match, so "400 ml" and "1 tin" stay on separate lines.
export function buildList({ meals, plan, extras, ticks }, order = SECTIONS) {
  const items = new Map();
  const chosen = [...plan.values()].sort((a, b) => a.addedAt - b.addedAt);
  for (const { mealId, servings } of chosen) {
    const meal = meals.get(mealId);
    if (!meal) continue;
    for (const ing of meal.ingredients) {
      const key = itemKey(ing.name, ing.unit);
      let item = items.get(key);
      if (!item) {
        item = { key, name: ing.name, unit: ing.unit, section: ing.section, qty: 0, meals: [] };
        items.set(key, item);
      }
      item.qty += scale(ing.qty, meal.servings, servings);
      if (!item.meals.includes(meal.name)) item.meals.push(meal.name);
    }
  }
  const all = [...items.values()];
  for (const item of all) {
    item.qty = Math.round(item.qty * 1e6) / 1e6;
    const tick = ticks.get(item.key);
    // If more is needed than when it was ticked, it goes back on the list.
    item.ticked = !!tick && item.qty <= tick.qty + 0.001;
    // "have" means it was taken off the list because it's already at home.
    item.have = item.ticked && !!tick.have;
    if (tick && !item.ticked) Object.assign(item, { had: tick.qty, hadAtHome: !!tick.have });
    if (UNITS.get(item.unit)?.whole && Math.ceil(item.qty - 0.02) > item.qty + 0.02) {
      item.buy = Math.ceil(item.qty - 0.02);
    }
  }
  for (const extra of extras.values()) {
    const key = extraKey(extra.id);
    all.push({ key, name: extra.name, section: extra.section, extraId: extra.id, meals: [], ticked: ticks.has(key) });
  }
  const byName = (a, b) => fold(a.name).localeCompare(fold(b.name));
  const todo = all.filter((i) => !i.ticked);
  return {
    total: all.length,
    groups: order.map((section) => ({
      section,
      items: todo.filter((i) => i.section === section).sort(byName),
    })).filter((g) => g.items.length),
    todoCount: todo.length,
    done: all.filter((i) => i.ticked && !i.have).sort(byName),
    have: all.filter((i) => i.have).sort(byName),
  };
}

// What to write on paper: whole tins and bunches, not half ones.
export const buyQty = (item) => (item.unit ? formatQty(item.buy ?? item.qty, item.unit) : '');

export function listAsText(list) {
  return ['Shopping list', ...list.groups.map((g) => [
    '', g.section.toUpperCase(),
    ...g.items.map((i) => `- ${i.name}${buyQty(i) ? `: ${buyQty(i)}` : ''}`),
  ].join('\n'))].join('\n');
}

// Meals without a rating go last when sorting by rating. Ties are in name order.
export function searchMeals(meals, text, cuisine, sort = 'name') {
  const words = fold(text).split(' ').filter(Boolean);
  return [...meals]
    .filter((m) => !cuisine || fold(m.cuisine) === fold(cuisine))
    .filter((m) => {
      const hay = fold([m.name, m.cuisine, ...m.ingredients.map((i) => i.name)].join(' '));
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => (sort === 'rating' ? (b.rating || 0) - (a.rating || 0) : 0)
      || fold(a.name).localeCompare(fold(b.name)));
}

// known: [{name, ...}]. Best matches first: starts with, then contains.
// Typing "onions" still offers "Onion".
export function suggest(known, text, limit = 5) {
  const q = fold(text);
  if (!q) return [];
  const score = (name) => {
    const n = fold(name);
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.split(' ').some((w) => w.startsWith(q))) return 2;
    if (n.length > 2 && q.startsWith(n)) return 3;
    if (n.includes(q)) return 4;
    return 9;
  };
  return known
    .map((item, i) => ({ item, i, s: score(item.name) }))
    .filter((r) => r.s < 9)
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.item);
}

/* ---------- Backup files ---------- */

export function makeBackup({ meals, plan, extras, ticks, meta }, now = new Date()) {
  const { current = '', list = [] } = meta?.get('shops') ?? {};
  return JSON.stringify({
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    exportedAt: now.toISOString(),
    data: {
      meals: [...meals.values()],
      plan: [...plan.values()],
      extras: [...extras.values()],
      ticks: [...ticks.values()],
      shops: { current, list },
    },
  }, null, 2);
}

export function makeShare(meals, now = new Date()) {
  return JSON.stringify({
    app: SHARE_APP,
    format: BACKUP_FORMAT,
    exportedAt: now.toISOString(),
    // Ratings are personal, so they aren't shared.
    data: { meals: meals.map(({ rating, ...meal }) => meal) },
  }, null, 2);
}

const sameAs = (m) => JSON.stringify([fold(m.name), fold(m.cuisine), m.minutes, m.servings, m.method.trim(),
  m.ingredients.map((g) => [fold(g.name), g.qty, g.unit, g.section])]);

function shortHash(text) {
  let n = 2166136261;
  for (let i = 0; i < text.length; i += 1) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
  return (n >>> 0).toString(36);
}

// Works out which shared meals to add. Meals already here are never changed:
// identical ones are skipped, and different versions are added as a copy.
export function mealsToAdd(existing, incoming) {
  const ids = new Set(existing.map((m) => m.id));
  const names = new Set(existing.map((m) => fold(m.name)));
  const contents = new Set(existing.map(sameAs));
  const added = [];
  for (const { rating, ...meal } of incoming) {
    const content = sameAs(meal);
    if (contents.has(content)) continue;
    let { id, name } = meal;
    // The same version always gets the same ID, so adding a file twice is harmless.
    if (ids.has(id)) id = `${id.split('~')[0]}~${shortHash(content)}`;
    if (ids.has(id)) continue;
    for (let n = 1; names.has(fold(name)); n += 1) name = `${meal.name} (shared${n > 1 ? ` ${n}` : ''})`;
    ids.add(id);
    names.add(fold(name));
    contents.add(content);
    added.push({ ...meal, id, name });
  }
  return added;
}

// Reads a backup or a file of shared meals (shared is true for those).
// Returns clean data, or throws an Error whose message can be shown as is.
export function parseBackup(text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error('This isn’t a Meal Planner file, or it’s damaged: it can’t be read.');
  }
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const shared = isObject(file) && file.app === SHARE_APP;
  if (!isObject(file) || (file.app !== BACKUP_APP && !shared) || !isObject(file.data)) {
    throw new Error('This isn’t a Meal Planner file.');
  }
  if (shared) file.data = { meals: file.data.meals, plan: [], extras: [], ticks: [] };
  if (!Number.isInteger(file.format) || file.format < 1) {
    throw new Error('This file is damaged: its format number is missing.');
  }
  if (file.format > BACKUP_FORMAT) {
    throw new Error('This file was made by a newer version of the app. Update the app, then try again.');
  }
  const bad = (what) => { throw new Error(`This file is damaged: ${what}.`); };
  const list = (name) => (Array.isArray(file.data[name]) ? file.data[name] : bad(`the ${name} list is missing`));
  const str = (v, max, what, required = true) => {
    if (typeof v !== 'string' || v.length > max || (required && !v.trim())) bad(what);
    return v;
  };
  const num = (v, min, max, what) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) bad(what);
    return v;
  };
  const whole = (v, min, max, what) => (Number.isInteger(v) ? num(v, min, max, what) : bad(what));
  const section = (v) => (SECTIONS.includes(v) ? v : 'Other');
  const unique = (rows, field, what) => {
    if (new Set(rows.map((r) => r[field])).size !== rows.length) bad(`${what} is listed twice`);
    return rows;
  };

  const meals = unique(list('meals').map((m, i) => {
    const at = `meal ${i + 1}`;
    if (!isObject(m)) bad(`${at} can’t be read`);
    if (!Array.isArray(m.ingredients)) bad(`${at} has no ingredients list`);
    return {
      id: str(m.id, 100, `${at} has no ID`),
      name: str(m.name, 200, `${at} has no name`),
      cuisine: str(m.cuisine, 100, `${at} has an invalid cuisine`, false),
      minutes: whole(m.minutes, 0, 1440, `${at} has an invalid cooking time`),
      servings: whole(m.servings, 1, MAX_SERVINGS, `${at} has an invalid number of servings`),
      method: str(m.method, 20000, `${at} has an invalid method`, false),
      // Optional: missing from unrated meals and from older backups.
      ...(m.rating === undefined ? {} : { rating: whole(m.rating, 1, MAX_RATING, `${at} has an invalid rating`) }),
      ingredients: m.ingredients.map((g, j) => {
        const where = `ingredient ${j + 1} of ${at}`;
        if (!isObject(g)) bad(`${where} can’t be read`);
        if (!UNITS.has(g.unit)) bad(`${where} has an unknown unit`);
        return {
          name: str(g.name, 200, `${where} has no name`),
          qty: num(g.qty, 1e-6, 1e6, `${where} has an invalid quantity`),
          unit: g.unit,
          section: section(g.section),
        };
      }),
    };
  }), 'id', 'a meal');
  const ids = new Set(meals.map((m) => m.id));

  const plan = unique(list('plan').map((p) => {
    if (!isObject(p) || !ids.has(p.mealId)) bad('this week includes a meal that isn’t in the file');
    return {
      mealId: p.mealId,
      servings: whole(p.servings, 1, MAX_SERVINGS, 'this week has an invalid number of servings'),
      addedAt: num(p.addedAt, 0, 1e15, 'this week has an invalid date'),
    };
  }), 'mealId', 'a meal in this week');

  const extras = unique(list('extras').map((x) => {
    if (!isObject(x)) bad('an extra item can’t be read');
    return {
      id: str(x.id, 100, 'an extra item has no ID'),
      name: str(x.name, 200, 'an extra item has no name'),
      section: section(x.section),
    };
  }), 'id', 'an extra item');

  const ticks = unique(list('ticks').map((t) => {
    if (!isObject(t)) bad('a ticked item can’t be read');
    return { key: str(t.key, 400, 'a ticked item can’t be read'), qty: num(t.qty, 0, 1e9, 'a ticked item can’t be read'), ...(t.have === true ? { have: true } : {}) };
  }), 'key', 'a ticked item');

  // Optional: missing from older backups and from shared meals.
  let shops;
  if (file.data.shops !== undefined) {
    if (!isObject(file.data.shops) || !Array.isArray(file.data.shops.list)) bad('the supermarkets can’t be read');
    const saved = unique(file.data.shops.list.map((s) => {
      if (!isObject(s) || !Array.isArray(s.order)) bad('a supermarket can’t be read');
      return { id: str(s.id, 100, 'a supermarket has no ID'), name: str(s.name, 100, 'a supermarket has no name'), order: fullOrder(s.order) };
    }), 'id', 'a supermarket');
    shops = { current: saved.some((s) => s.id === file.data.shops.current) ? file.data.shops.current : '', list: saved };
  }

  const date = new Date(file.exportedAt);
  return { shared, meals, plan, extras, ticks, shops, exportedAt: Number.isNaN(date.getTime()) ? null : date };
}
