// The screens, and everything that happens when you tap something.
import { UNITS, SECTIONS, CATALOGUE, STARTERS_ID, starterMeals } from './data.js';
import {
  fold, tidy, parseQty, formatNumber, formatQty, scale, buildList, buyQty, listAsText, fullOrder, searchMeals, suggest,
  makeBackup, makeShare, parseBackup, mealsToAdd, extraKey, MAX_SERVINGS, MAX_RATING,
} from './logic.js';
import { KEYS, loadAll, write } from './db.js';

const $ = (id) => document.getElementById(id);
const view = { tab: 'meals', cuisine: '', trolleyOpen: false, haveOpen: false };
let state = null;

/* ---------- Small helpers ---------- */

// Builds elements from text, never from HTML, so names can't break the page.
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else if (name in el && !['list', 'type'].includes(name)) el[name] = value;
    else el.setAttribute(name, value === true ? '' : value);
  }
  el.append(...children.flat(3).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

const newId = () => crypto.randomUUID?.()
  ?? [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const niceDate = (d) => new Date(d).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- Messages ---------- */

// Kept in a variable because it moves between dialogs, which redraw their contents.
const messages = document.getElementById('messages');
let toastTimer;
function placeMessages() {
  // An open dialog covers the rest of the page, so messages move inside it.
  const open = [...document.querySelectorAll('dialog[open]')].pop();
  (open || document.body).append(messages);
}
function clearToast() {
  clearTimeout(toastTimer);
  messages.replaceChildren();
}
function toast(text, undo) {
  clearToast();
  placeMessages();
  messages.append(h('div', { className: 'toast' }, h('span', null, text),
    undo && h('button', { type: 'button', onclick: () => { clearToast(); undo(); } }, 'Undo')));
  toastTimer = setTimeout(clearToast, undo ? 10000 : 4000);
}
function showError(text) {
  clearToast();
  placeMessages();
  messages.append(h('div', { className: 'toast error', role: 'alert' }, h('span', null, text),
    h('button', { type: 'button', onclick: clearToast }, 'OK')));
}

/* ---------- Saving ---------- */

// Actions run one at a time, so quick taps never overwrite each other.
let queue = Promise.resolve();
function enqueue(work) {
  const result = queue.then(work);
  queue = result.catch(() => {});
  return result;
}

function applyOps(ops) {
  for (const [action, store, arg] of ops) {
    if (action === 'put') state[store].set(arg[KEYS[store]], arg);
    else if (action === 'delete') state[store].delete(arg);
    else state[store].clear();
  }
}

// makeOps runs when its turn comes, so it always sees the latest data.
// The screen only changes once the phone confirms the save.
function save(makeOps, { quiet = false } = {}) {
  return enqueue(async () => {
    const ops = typeof makeOps === 'function' ? makeOps() : makeOps;
    if (!ops || !ops.length) return true;
    try {
      await write(ops);
    } catch (error) {
      console.error('Save failed', error);
      if (!quiet) {
        showError(error?.name === 'QuotaExceededError'
          ? 'Not saved: this phone is out of storage space. Free some up, then try again.'
          : 'Not saved: this phone couldn’t store that change. Try again, or close and reopen the app.');
      }
      render();
      return false;
    }
    applyOps(ops);
    return true;
  });
}

/* ---------- Dialogs ---------- */

function openDialog(dialog) {
  clearToast();
  if (!dialog.open) dialog.showModal();
}
for (const id of ['detail', 'editor', 'share', 'shop-editor', 'ask']) $(id).addEventListener('close', placeMessages);

// Resolves with the chosen value, or null if closed.
function ask(title, text, choices) {
  return new Promise((resolve) => {
    const dialog = $('ask');
    let answer = null;
    const pick = (value) => { answer = value; dialog.close(); };
    dialog.replaceChildren(
      h('h2', { id: 'ask-title' }, title),
      h('p', null, text),
      h('div', { className: 'stack' },
        choices.map(([value, label, style]) =>
          h('button', { type: 'button', className: `btn wide ${style || ''}`, onclick: () => pick(value) }, label)),
        h('button', { type: 'button', className: 'btn wide alt', onclick: () => pick(null) }, 'Cancel')));
    dialog.addEventListener('close', () => resolve(answer), { once: true });
    openDialog(dialog);
  });
}

/* ---------- Drawing the screens ---------- */

function render() {
  if (!state) return;
  const focusKey = document.activeElement?.dataset?.fk;
  if (view.tab === 'meals') renderMeals();
  if (view.tab === 'week') renderWeek();
  if (view.tab === 'shop') renderShop();
  if (view.tab === 'settings') renderSettings();
  if (focusKey) document.querySelector(`[data-fk="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
}

const withKey = (el, key) => { el.dataset.fk = key; return el; };

function showTab(focus) {
  const wanted = location.hash.slice(1);
  view.tab = ['meals', 'week', 'shop', 'settings'].includes(wanted) ? wanted : 'meals';
  for (const name of ['meals', 'week', 'shop', 'settings']) $(`view-${name}`).hidden = name !== view.tab;
  for (const link of document.querySelectorAll('#tabs a')) {
    if (link.hash === `#${view.tab}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  render();
  if (focus) {
    window.scrollTo(0, 0);
    $(`h-${view.tab}`).focus({ preventScroll: true });
  }
}

const mealFacts = (m) => [m.cuisine, m.minutes ? `${m.minutes} min` : '', `serves ${m.servings}`].filter(Boolean).join(' · ');

const starText = (rating) => '★'.repeat(rating) + '☆'.repeat(MAX_RATING - rating);
const starsShown = (meal) => (meal.rating
  ? h('span', { className: 'stars', role: 'img', 'aria-label': `Rated ${meal.rating} out of ${MAX_RATING}` }, starText(meal.rating))
  : null);

function renderMeals() {
  renderInstallHint();
  renderNewMeals();
  const cuisines = new Map();
  for (const m of state.meals.values()) if (m.cuisine && !cuisines.has(fold(m.cuisine))) cuisines.set(fold(m.cuisine), m.cuisine);
  if (view.cuisine && !cuisines.has(fold(view.cuisine))) view.cuisine = '';
  const chip = (label, value) => withKey(h('button', {
    type: 'button', className: 'chip', 'aria-pressed': String(fold(view.cuisine) === fold(value)),
    onclick: () => { view.cuisine = value; render(); },
  }, label), `chip-${value}`);
  $('cuisines').replaceChildren(...(cuisines.size > 1
    ? [chip('All', ''), ...[...cuisines.values()].sort((a, b) => a.localeCompare(b)).map((c) => chip(c, c))] : []));

  const sort = state.meta.get('sort')?.value ?? 'name';
  $('sort').value = sort;
  const found = searchMeals(state.meals.values(), $('search').value, view.cuisine, sort);
  if (!found.length) {
    $('meal-list').replaceChildren(h('p', { className: 'empty' },
      state.meals.size ? 'No meals match. Try another word or cuisine.' : 'No meals yet. Tap “New meal” to add your first, or start with the built-in ones.',
      !state.meals.size && h('div', null, h('button', { type: 'button', className: 'btn', onclick: addBuiltInMeals }, 'Add the built-in meals'))));
    return;
  }
  $('meal-list').replaceChildren(h('ul', { className: 'cards' }, found.map((meal) => {
    const chosen = state.plan.has(meal.id);
    return h('li', null,
      withKey(h('button', { type: 'button', className: 'open', onclick: () => openDetail(meal.id) },
        h('strong', null, meal.name), starsShown(meal), h('span', { className: 'muted' }, mealFacts(meal))), `open-${meal.id}`),
      withKey(h('button', {
        type: 'button', className: `btn ${chosen ? 'on' : 'alt'}`, 'aria-pressed': String(chosen),
        'aria-label': `${meal.name}: ${chosen ? 'in this week, tap to remove' : 'add to this week'}`,
        onclick: () => togglePlan(meal.id),
      }, chosen ? '✓ Added' : 'Add'), `add-${meal.id}`));
  })));
}

function stepper(servings, onChange, key) {
  const button = (label, sign, delta, disabled) => withKey(h('button', {
    type: 'button', 'aria-label': label, disabled, onclick: () => onChange(delta),
  }, sign), `${key}${delta}`);
  return h('div', { className: 'stepper', role: 'group', 'aria-label': 'Servings' },
    button('Fewer servings', '−', -1, servings <= 1),
    h('output', null, plural(servings, 'serving')),
    button('More servings', '+', 1, servings >= MAX_SERVINGS));
}

function renderWeek() {
  const chosen = [...state.plan.values()].filter((p) => state.meals.has(p.mealId)).sort((a, b) => a.addedAt - b.addedAt);
  const newWeek = h('button', { type: 'button', className: 'btn alt wide', onclick: startNewWeek }, 'Start a new week');
  const goMeals = h('button', { type: 'button', className: 'btn wide', onclick: () => { location.hash = '#meals'; } }, chosen.length ? 'Add another meal' : 'Choose meals');
  if (!chosen.length) {
    $('week-list').replaceChildren(
      h('p', { className: 'empty' }, 'No meals chosen yet. Pick some and their ingredients go straight on your shopping list.'),
      h('div', { className: 'stack' }, goMeals, (state.ticks.size > 0 || state.extras.size > 0) && newWeek));
    return;
  }
  $('week-list').replaceChildren(
    h('ul', { className: 'cards week' }, chosen.map(({ mealId, servings }) => {
      const meal = state.meals.get(mealId);
      return h('li', null,
        withKey(h('button', { type: 'button', className: 'open', onclick: () => openDetail(mealId) },
          h('strong', null, meal.name), h('span', { className: 'muted' }, mealFacts(meal))), `week-${mealId}`),
        h('div', { className: 'row' },
          stepper(servings, (delta) => changeServings(mealId, delta), `step-${mealId}`),
          h('button', { type: 'button', className: 'icon-btn', 'aria-label': `Remove ${meal.name} from this week`, onclick: () => togglePlan(mealId) }, '×')));
    })),
    h('div', { className: 'stack' }, goMeals, newWeek));
}

function shopRow(item) {
  const box = withKey(h('input', { type: 'checkbox', checked: item.ticked }), `tick-${item.key}`);
  box.addEventListener('change', () => setTick(item, box.checked, box.closest('li')));
  return h('li', { className: item.ticked ? 'done' : '' },
    h('label', null, box,
      h('span', { className: 'name' }, item.name,
        item.buy && !item.ticked && h('small', null, `Buy ${formatQty(item.buy, item.unit)}`),
        item.had !== undefined && h('small', { className: 'more' }, `Need more: you ${item.hadAtHome ? 'had' : 'ticked'} ${formatQty(item.had, item.unit)}`),
        h('small', null, item.extraId ? 'Extra item' : `For ${item.meals.join(', ')}`)),
      item.unit ? h('span', { className: 'qty' }, formatQty(item.qty, item.unit)) : h('span')),
    item.extraId
      ? h('button', { type: 'button', className: 'icon-btn', 'aria-label': `Delete ${item.name}`, onclick: () => deleteExtra(item.extraId) }, '×')
      : !item.ticked && h('button', { type: 'button', className: 'icon-btn', 'aria-label': `Remove ${item.name}, already have it`, onclick: () => setHave(item) }, '×'));
}

const haveRow = (item) => h('li', { className: 'have' },
  h('span', { className: 'name' }, item.name, h('small', null, formatQty(item.qty, item.unit))),
  h('button', { type: 'button', className: 'btn alt', 'aria-label': `Put ${item.name} back on the list`, onclick: () => putBack(item) }, 'Put back'));

const savedShops = () => state.meta.get('shops') ?? { key: 'shops', current: '', list: [] };
const currentShop = () => savedShops().list.find((s) => s.id === savedShops().current);
const currentList = () => buildList(state, fullOrder(currentShop()?.order));

// Only shows on paper: styles.css hides it on screen.
function renderPrint(list) {
  const meals = [...state.plan.values()].map((p) => state.meals.get(p.mealId)?.name).filter(Boolean);
  $('print').replaceChildren(
    h('h1', null, 'Shopping list'),
    h('p', null, [niceDate(Date.now()), currentShop()?.name].filter(Boolean).join(' · ')),
    meals.length > 0 && h('p', null, `Meals: ${meals.join(', ')}`),
    h('div', { className: 'columns' }, list.groups.map((g) => h('section', null, h('h2', null, g.section),
      h('ul', null, g.items.map((i) => h('li', null, h('span', null, i.name), h('b', null, buyQty(i)))))))));
}

let shopTimer;
function renderShop() {
  clearTimeout(shopTimer);
  const list = currentList();
  const shops = savedShops();
  $('shop-order').replaceChildren(
    ...[['', 'Standard order'], ...shops.list.map((s) => [s.id, s.name]), ['new', 'Add a supermarket…']].map(([value, label]) =>
      h('option', { value, selected: value === (currentShop()?.id ?? '') }, label)));
  $('edit-shop').hidden = !currentShop();
  $('list-actions').hidden = !list.todoCount;
  renderPrint(list);
  $('shop-count').textContent = list.total ? (list.todoCount ? `${list.todoCount} to get` : 'All done') : '';
  const parts = list.groups.map((g) => h('section', { className: 'aisle' },
    h('h2', null, g.section), h('ul', { className: 'items' }, g.items.map(shopRow))));
  if (!list.total) {
    parts.push(h('p', { className: 'empty' }, 'Your list is empty. Choose meals to fill it, or add an item above.'));
  } else if (!list.todoCount) {
    parts.push(h('p', { className: 'empty' }, 'Nothing left to get.'));
  }
  if (list.done.length) {
    const details = h('details', { className: 'trolley', open: view.trolleyOpen },
      h('summary', null, `In the trolley (${list.done.length})`),
      h('ul', { className: 'items' }, list.done.map(shopRow)));
    details.addEventListener('toggle', () => { view.trolleyOpen = details.open; });
    parts.push(details);
  }
  if (list.have.length) {
    const details = h('details', { className: 'trolley', open: view.haveOpen },
      h('summary', null, `Already have (${list.have.length})`),
      h('ul', { className: 'items' }, list.have.map(haveRow)));
    details.addEventListener('toggle', () => { view.haveOpen = details.open; });
    parts.push(details);
  }
  if (list.total || state.plan.size) {
    parts.push(h('button', { type: 'button', className: 'btn alt wide', onclick: startNewWeek }, 'Start a new week'));
  }
  $('shop-list').replaceChildren(...parts);
}

/* ---------- Changing the week ---------- */

const addToPlan = (meal, servings = meal.servings) => ['put', 'plan', { mealId: meal.id, servings, addedAt: Date.now() }];

async function togglePlan(mealId) {
  let removed = null;
  const ok = await save(() => {
    const meal = state.meals.get(mealId);
    if (!meal) return null;
    removed = state.plan.get(mealId) || null;
    return [removed ? ['delete', 'plan', mealId] : addToPlan(meal)];
  });
  if (!ok) return;
  render();
  const name = state.meals.get(mealId)?.name;
  if (removed) toast(`Removed ${name}`, () => restore(() => (state.meals.has(mealId) ? [['put', 'plan', removed]] : null)));
}

async function changeServings(mealId, delta) {
  await save(() => {
    const entry = state.plan.get(mealId);
    if (!entry) return null;
    const servings = Math.min(MAX_SERVINGS, Math.max(1, entry.servings + delta));
    return servings === entry.servings ? null : [['put', 'plan', { ...entry, servings }]];
  });
  render();
}

async function restore(ops) {
  if (await save(ops)) { render(); toast('Put back'); }
}

async function startNewWeek() {
  const extras = state.extras.size;
  const meals = state.plan.size;
  const choice = await ask('Start a new week?',
    `This clears ${meals ? (meals === 1 ? 'your chosen meal' : `your ${meals} chosen meals`) : 'your chosen meals'} and all ticks. Your meal library stays.${extras ? ` Do you want to keep your ${extras === 1 ? 'extra item' : `${extras} extra items`}?` : ''}`,
    extras
      ? [['keep', extras === 1 ? 'Keep my extra item' : 'Keep my extra items'], ['clear', extras === 1 ? 'Remove my extra item' : 'Remove my extra items', 'danger']]
      : [['clear', 'Start a new week']]);
  if (!choice) return;
  let undo;
  const ok = await save(() => {
    undo = [];
    for (const store of ['plan', 'ticks', 'extras']) {
      if (store === 'extras' && choice === 'keep') continue;
      for (const row of state[store].values()) undo.push(['put', store, row]);
    }
    return [['clear', 'plan'], ['clear', 'ticks'], ...(choice === 'clear' ? [['clear', 'extras']] : [])];
  });
  if (!ok) return;
  render();
  window.scrollTo(0, 0);
  toast('New week started', undo.length ? () => restore(() => undo.filter((op) => op[1] !== 'plan' || state.meals.has(op[2].mealId))) : null);
}

/* ---------- Changing the shopping list ---------- */

async function setTick(item, ticked, row) {
  row.classList.toggle('done', ticked);
  const ok = await save([ticked ? ['put', 'ticks', { key: item.key, qty: item.qty || 0 }] : ['delete', 'ticks', item.key]]);
  if (!ok) return;
  // Short pause so the list doesn't jump under your thumb mid-tap.
  clearTimeout(shopTimer);
  shopTimer = setTimeout(render, 450);
}

async function setHave(item) {
  const before = state.ticks.get(item.key);
  if (!await save([['put', 'ticks', { key: item.key, qty: item.qty, have: true }]])) return;
  render();
  toast(`Removed ${item.name}`, () => restore([before ? ['put', 'ticks', before] : ['delete', 'ticks', item.key]]));
}

async function putBack(item) {
  if (await save([['delete', 'ticks', item.key]])) { render(); toast(`${item.name} is back on your list`); }
}

function printList() {
  if (typeof window.print !== 'function') return toast('This browser can’t print. Use Send instead.');
  renderPrint(currentList());
  window.print();
}

async function sendList() {
  const text = listAsText(currentList());
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Shopping list', text });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('List copied. Paste it into a message.');
  } catch {
    showError('This browser couldn’t send or copy the list. Try Print instead.');
  }
}

/* ---------- Supermarkets ---------- */

async function chooseShop() {
  const { value } = $('shop-order');
  if (value === 'new') {
    render();
    return openShopEditor(null);
  }
  if (!await save(() => [['put', 'meta', { ...savedShops(), current: value }]])) return;
  render();
  showOrder();
}

// Many lists start with the same section, so say what the order is now.
function showOrder() {
  const sections = currentList().groups.map((g) => g.section);
  if (sections.length > 1) toast(`${currentShop()?.name ?? 'Standard order'}: ${sections.join(' → ')}`);
}

function openShopEditor(shop, draft) {
  const dialog = $('shop-editor');
  const name = h('input', { id: 'shop-name', type: 'text', value: draft?.name ?? shop?.name ?? '', maxLength: 60, autocomplete: 'off', autocapitalize: 'words' });
  const error = h('p', { className: 'field-error', role: 'alert', hidden: true }, 'Give the supermarket a name.');
  const status = h('p', { className: 'sr', role: 'status' });
  const list = h('ol', { className: 'items pick order' });
  const announce = (row) => { status.textContent = `${row.dataset.section}, position ${[...list.children].indexOf(row) + 1}`; };
  // The dragged row stays put in the page and its neighbours move around it,
  // because moving the row itself would end the drag.
  const swapUp = (row) => row.previousElementSibling && list.insertBefore(row.previousElementSibling, row.nextSibling);
  const swapDown = (row) => row.nextElementSibling && list.insertBefore(row.nextElementSibling, row);
  const middle = (el) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; };

  for (const section of fullOrder(draft?.order ?? shop?.order ?? currentShop()?.order)) {
    const row = h('li');
    row.dataset.section = section;
    const handle = h('span', { className: 'handle', 'aria-hidden': 'true' }, '⠿');
    let dragging = false;
    handle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      dragging = true;
      handle.setPointerCapture(event.pointerId);
      row.classList.add('dragging');
    });
    handle.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const y = event.clientY;
      if (y < 110) dialog.scrollTop -= 12;
      if (y > window.innerHeight - 130) dialog.scrollTop += 12;
      while (row.previousElementSibling && y < middle(row.previousElementSibling)) swapUp(row);
      while (row.nextElementSibling && y > middle(row.nextElementSibling)) swapDown(row);
    });
    const drop = () => { if (dragging) announce(row); dragging = false; row.classList.remove('dragging'); };
    handle.addEventListener('pointerup', drop);
    handle.addEventListener('pointercancel', drop);
    const arrow = (sign, label, swap) => h('button', {
      type: 'button', className: 'icon-btn', 'aria-label': `Move ${section} ${label}`, onclick: () => { swap(row); announce(row); },
    }, sign);
    row.append(handle, h('span', { className: 'name' }, section), arrow('↑', 'up', swapUp), arrow('↓', 'down', swapDown));
    list.append(row);
  }

  const read = () => ({ name: name.value, order: [...list.children].map((row) => row.dataset.section) });
  const original = JSON.stringify(read());
  let finished = false;

  const submit = async () => {
    error.hidden = !!tidy(name.value);
    name.setAttribute('aria-invalid', String(!error.hidden));
    if (!error.hidden) return name.focus();
    const record = { id: shop?.id ?? newId(), name: tidy(name.value), order: read().order };
    const ok = await save(() => {
      const shops = savedShops();
      const exists = shops.list.some((s) => s.id === record.id);
      return [['put', 'meta', { ...shops, current: record.id, list: exists ? shops.list.map((s) => (s.id === record.id ? record : s)) : [...shops.list, record] }]];
    });
    if (!ok) return;
    finished = true;
    dialog.close();
    render();
    toast(`Saved ${record.name}`);
  };
  const remove = async () => {
    const before = savedShops();
    if (!await save(() => [['put', 'meta', { ...savedShops(), current: '', list: savedShops().list.filter((s) => s.id !== shop.id) }]])) return;
    finished = true;
    dialog.close();
    render();
    toast(`Deleted ${shop.name}`, () => restore([['put', 'meta', before]]));
  };

  dialog.replaceChildren(
    h('div', { className: 'sheet-top' }, h('h2', { id: 'shop-editor-title' }, shop ? 'Edit supermarket' : 'Add a supermarket'),
      h('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close without saving', onclick: () => dialog.close() }, '×')),
    h('div', { className: 'sheet-body' },
      h('div', { className: 'field' }, h('label', { htmlFor: 'shop-name' }, 'Name'), name, error),
      h('section', null, h('h2', null, 'Section order'),
        h('p', { className: 'muted' }, 'Put them in the order you walk round. Drag the dots, or tap the arrows.')),
      list, status),
    h('div', { className: 'sheet-foot' },
      shop && h('button', { type: 'button', className: 'btn danger', onclick: remove }, 'Delete'),
      h('button', { type: 'button', className: 'btn alt', onclick: () => dialog.close() }, 'Cancel'),
      h('button', { type: 'button', className: 'btn', onclick: submit }, 'Save')));
  dialog.onclose = () => {
    const now = read();
    if (!finished && (draft || JSON.stringify(now) !== original)) toast('New order not saved', () => openShopEditor(shop, now));
  };
  openDialog(dialog);
  dialog.scrollTop = 0;
}

let sectionTouched = false;
function guessExtraSection() {
  if (sectionTouched) return;
  const name = fold($('extra-name').value);
  $('extra-section').value = knownItems().find((k) => fold(k.name) === name)?.section || 'Household';
}

async function addExtra(event) {
  event.preventDefault();
  const name = tidy($('extra-name').value);
  if (!name) return $('extra-name').focus();
  const section = $('extra-section').value;
  let duplicate = null;
  const ok = await save(() => {
    duplicate = [...state.extras.values()].find((x) => fold(x.name) === fold(name));
    if (duplicate) return state.ticks.has(extraKey(duplicate.id)) ? [['delete', 'ticks', extraKey(duplicate.id)]] : null;
    return [['put', 'extras', { id: newId(), name, section }]];
  });
  if (!ok) return;
  $('extra-name').value = '';
  sectionTouched = false;
  guessExtraSection();
  render();
  toast(duplicate ? `${duplicate.name} is already on your list` : `Added ${name}`);
}

async function deleteExtra(id) {
  const undo = [];
  let name = '';
  const ok = await save(() => {
    const extra = state.extras.get(id);
    if (!extra) return null;
    name = extra.name;
    undo.push(['put', 'extras', extra]);
    const tick = state.ticks.get(extraKey(id));
    if (tick) undo.push(['put', 'ticks', tick]);
    return [['delete', 'extras', id], ['delete', 'ticks', extraKey(id)]];
  });
  if (!ok || !undo.length) return;
  render();
  toast(`Deleted ${name}`, () => restore(undo));
}

/* ---------- Viewing a meal ---------- */

function openDetail(id) {
  let meal = state.meals.get(id);
  if (!meal) return;
  const dialog = $('detail');
  let servings = state.plan.get(id)?.servings ?? meal.servings;
  // Tapping the current rating clears it.
  const rate = async (n) => {
    await save(() => {
      const { rating, ...rest } = state.meals.get(id);
      return [['put', 'meals', rating === n ? rest : { ...rest, rating: n }]];
    });
    meal = state.meals.get(id);
    render();
    draw();
  };
  const draw = () => {
    const focusKey = document.activeElement?.dataset?.fk;
    const chosen = state.plan.has(id);
    const steps = meal.method.split('\n').map((s) => s.trim()).filter(Boolean);
    dialog.replaceChildren(
      h('div', { className: 'sheet-top' }, h('span', { className: 'muted' }, mealFacts(meal)),
        h('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close', onclick: () => dialog.close() }, '×')),
      h('div', { className: 'sheet-body' },
        h('h1', { id: 'detail-title' }, meal.name),
        h('div', { className: 'rate', role: 'group', 'aria-label': 'Your rating' },
          Array.from({ length: MAX_RATING }, (_, i) => i + 1).map((n) => withKey(h('button', {
            type: 'button', className: n <= (meal.rating || 0) ? 'lit' : '', 'aria-pressed': String(n === meal.rating),
            'aria-label': n === meal.rating ? `${plural(n, 'star')}, tap to clear` : plural(n, 'star'),
            onclick: () => rate(n),
          }, n <= (meal.rating || 0) ? '★' : '☆'), `rate-${n}`)),
          h('span', { className: 'muted' }, meal.rating ? 'Tap again to clear' : 'Not rated')),
        stepper(servings, async (delta) => {
          servings = Math.min(MAX_SERVINGS, Math.max(1, servings + delta));
          draw();
          if (state.plan.has(id)) {
            await changeServings(id, delta);
            servings = state.plan.get(id)?.servings ?? servings;
            draw();
          }
        }, 'detail'),
        h('section', null, h('h2', null, 'Ingredients'),
          meal.ingredients.length
            ? h('ul', { className: 'ings' }, meal.ingredients.map((g) => h('li', null,
              h('b', null, formatQty(scale(g.qty, meal.servings, servings), g.unit)), h('span', null, g.name))))
            : h('p', { className: 'muted' }, 'None listed.')),
        steps.length > 0 && h('section', null, h('h2', null, 'Method'), h('ol', { className: 'method' }, steps.map((s) => h('li', null, s))))),
      h('div', { className: 'sheet-foot' },
        h('button', { type: 'button', className: 'btn danger', onclick: () => deleteMeal(id) }, 'Delete'),
        h('button', { type: 'button', className: 'btn alt', onclick: () => { dialog.close(); openEditor(meal); } }, 'Edit'),
        withKey(h('button', {
          type: 'button', className: `btn ${chosen ? 'on' : ''}`, 'aria-pressed': String(chosen),
          onclick: async () => {
            await save(() => [state.plan.has(id) ? ['delete', 'plan', id] : addToPlan(meal, servings)]);
            render();
            draw();
          },
        }, chosen ? '✓ Added' : 'Add'), 'detail-add')));
    placeMessages();
    if (focusKey) dialog.querySelector(`[data-fk="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  };
  draw();
  openDialog(dialog);
  dialog.scrollTop = 0;
}

async function deleteMeal(id) {
  const undo = [];
  let name = '';
  const ok = await save(() => {
    const meal = state.meals.get(id);
    if (!meal) return null;
    name = meal.name;
    undo.push(['put', 'meals', meal]);
    if (state.plan.has(id)) undo.push(['put', 'plan', state.plan.get(id)]);
    return [['delete', 'meals', id], ['delete', 'plan', id]];
  });
  if (!ok) return;
  $('detail').close();
  render();
  if (undo.length) toast(`Deleted ${name}`, () => restore(undo));
}

/* ---------- Adding and editing a meal ---------- */

// Names already used in your meals come first, then common items.
function knownItems() {
  const known = new Map();
  for (const meal of state.meals.values()) {
    for (const g of meal.ingredients) if (!known.has(fold(g.name))) known.set(fold(g.name), { name: g.name, unit: g.unit, section: g.section });
  }
  for (const c of CATALOGUE) if (!known.has(fold(c.name))) known.set(fold(c.name), c);
  return [...known.values()];
}

function withSuggestions(input, getKnown, describe, onPick) {
  const box = h('div', { className: 'suggest', hidden: true });
  const hide = () => { box.hidden = true; };
  input.addEventListener('input', () => {
    const found = suggest(getKnown(), input.value).filter((k) => k.name !== input.value);
    box.hidden = !found.length;
    box.replaceChildren(...found.map((k) => h('button', {
      type: 'button',
      onpointerdown: (e) => e.preventDefault(),
      onmousedown: (e) => e.preventDefault(),
      onclick: () => { input.value = k.name; hide(); onPick?.(k); },
    }, h('span', null, k.name), describe && h('small', null, describe(k)))));
  });
  for (const el of [input, box]) {
    el.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget) && e.relatedTarget !== input) hide(); });
  }
  return box;
}

const options = (values, selected, label = (v) => v) =>
  values.map((v) => h('option', { value: v, selected: v === selected }, label(v)));
const unitLabel = (id) => (id === 'each' ? 'each' : UNITS.get(id).many);

function openEditor(meal, draft) {
  const dialog = $('editor');
  const start = draft || {
    name: meal?.name ?? '',
    cuisine: meal?.cuisine ?? '',
    minutes: meal ? String(meal.minutes) : '30',
    servings: meal ? String(meal.servings) : '4',
    method: meal?.method ?? '',
    rows: meal?.ingredients.map((g) => ({ name: g.name, qty: String(Number(g.qty.toFixed(4))), exact: g.qty, unit: g.unit, section: g.section })) ?? [],
  };
  if (!start.rows.length) start.rows.push({ name: '', qty: '', unit: 'each', section: 'Fruit & veg' });

  const field = (label, control, ...more) => {
    const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
    control.id = id;
    return h('div', { className: 'field' }, h('label', { htmlFor: id }, label), control, ...more);
  };
  const name = h('input', { type: 'text', value: start.name, maxLength: 120, autocomplete: 'off', autocapitalize: 'sentences' });
  const cuisine = h('input', { type: 'text', value: start.cuisine, maxLength: 60, autocomplete: 'off', autocapitalize: 'words' });
  const minutes = h('input', { type: 'text', inputMode: 'numeric', value: start.minutes, maxLength: 4, autocomplete: 'off' });
  const servings = h('input', { type: 'text', inputMode: 'numeric', value: start.servings, maxLength: 2, autocomplete: 'off' });
  const method = h('textarea', { value: start.method, maxLength: 10000, placeholder: 'One step per line' });
  const cuisineNames = () => [...new Map([...state.meals.values()].filter((m) => m.cuisine).map((m) => [fold(m.cuisine), { name: m.cuisine }])).values()];

  const rowsBox = h('div');
  const rows = [];
  const addRow = (data) => {
    const row = { exact: data.exact, exactText: data.qty };
    row.name = h('input', { type: 'text', value: data.name, maxLength: 100, placeholder: 'Ingredient', 'aria-label': 'Ingredient name', autocomplete: 'off', autocapitalize: 'sentences' });
    row.qty = h('input', { type: 'text', inputMode: 'decimal', value: data.qty, maxLength: 10, placeholder: 'Qty', 'aria-label': 'Quantity', autocomplete: 'off' });
    row.unit = h('select', { 'aria-label': 'Unit', className: 'unit' }, options([...UNITS.keys()], data.unit, unitLabel));
    row.section = h('select', { 'aria-label': 'Supermarket section', className: 'section' }, options(SECTIONS, data.section));
    row.error = h('p', { className: 'field-error', hidden: true });
    const fill = (k) => { row.unit.value = k.unit; row.section.value = k.section; };
    const box = withSuggestions(row.name, knownItems, (k) => k.section, (k) => { fill(k); row.qty.focus(); });
    row.name.addEventListener('change', () => {
      const match = knownItems().find((k) => fold(k.name) === fold(row.name.value));
      if (match) { row.name.value = match.name; if (!row.qty.value) fill(match); }
    });
    row.el = h('div', { className: 'ing-row', role: 'group', 'aria-label': 'Ingredient' },
      h('div', { className: 'field' }, row.name, box),
      h('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Remove ingredient', onclick: () => {
        const index = rows.indexOf(row);
        const next = row.el.nextSibling;
        rows.splice(index, 1);
        row.el.remove();
        if (tidy(row.name.value)) toast(`Removed ${tidy(row.name.value)}`, () => { rows.splice(index, 0, row); rowsBox.insertBefore(row.el, next?.parentNode ? next : null); });
      } }, '×'),
      row.qty, row.unit, row.section, row.error);
    rows.push(row);
    rowsBox.append(row.el);
    return row;
  };
  start.rows.forEach(addRow);

  const read = () => ({
    name: name.value, cuisine: cuisine.value, minutes: minutes.value, servings: servings.value, method: method.value,
    rows: rows.map((r) => ({ name: r.name.value, qty: r.qty.value, exact: r.qty.value === r.exactText ? r.exact : undefined, unit: r.unit.value, section: r.section.value })),
  });
  const original = JSON.stringify(read());
  let saved = false;
  const errorBox = h('p', { className: 'field-error', role: 'alert', hidden: true });

  const submit = async () => {
    const problems = [];
    const check = (el, ok, message) => {
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) problems.push([el, message]);
    };
    const wholeNumber = (el, min, max) => /^\d+$/.test(el.value.trim()) && Number(el.value) >= min && Number(el.value) <= max;
    check(name, !!tidy(name.value), 'Give the meal a name.');
    check(minutes, wholeNumber(minutes, 0, 1440), 'Cooking time should be a whole number of minutes.');
    check(servings, wholeNumber(servings, 1, MAX_SERVINGS), `Servings should be a whole number from 1 to ${MAX_SERVINGS}.`);
    const ingredients = [];
    for (const row of rows) {
      const ingName = tidy(row.name.value);
      const blank = !ingName && !row.qty.value.trim();
      const qty = row.exact && row.qty.value === row.exactText ? row.exact : parseQty(row.qty.value);
      const qtyOk = qty >= 0.001 && qty <= 100000;
      check(row.name, blank || !!ingName, 'Add a name for every ingredient.');
      check(row.qty, blank || qtyOk, `Add a quantity for ${ingName || 'every ingredient'}, such as 2, 0.5 or 1/2.`);
      row.error.hidden = blank || (!!ingName && qtyOk);
      row.error.textContent = !ingName ? 'Add a name.' : 'Add a quantity, such as 2, 0.5 or 1/2.';
      if (!blank) ingredients.push({ name: ingName, qty, unit: row.unit.value, section: row.section.value });
    }
    errorBox.hidden = !problems.length;
    if (problems.length) {
      errorBox.textContent = problems[0][1];
      problems[0][0].focus();
      problems[0][0].scrollIntoView({ block: 'center' });
      return;
    }
    const record = {
      id: meal?.id ?? newId(),
      name: tidy(name.value), cuisine: tidy(cuisine.value), minutes: Number(minutes.value), servings: Number(servings.value),
      method: method.value.trim(), ingredients,
    };
    // If saving fails, the form stays open so nothing typed is lost.
    if (!await save(() => {
      const rating = state.meals.get(record.id)?.rating;
      return [['put', 'meals', rating ? { ...record, rating } : record]];
    })) return;
    saved = true;
    dialog.close();
    render();
    toast(meal ? 'Meal saved' : `Added ${record.name} to your library`);
  };

  dialog.replaceChildren(
    h('div', { className: 'sheet-top' }, h('h2', { id: 'editor-title' }, meal ? 'Edit meal' : 'New meal'),
      h('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close without saving', onclick: () => dialog.close() }, '×')),
    h('div', { className: 'sheet-body' },
      field('Name', name),
      field('Cuisine', cuisine, withSuggestions(cuisine, cuisineNames)),
      h('div', { className: 'two' }, field('Cooking time (minutes)', minutes), field('Servings', servings)),
      h('section', null, h('h2', null, 'Ingredients'),
        h('p', { className: 'muted' }, 'Pick a suggested name where you can, so the same items add up on your list.'),
        h('br'), rowsBox,
        h('div', { className: 'stack' }, h('button', { type: 'button', className: 'btn alt wide', onclick: () => {
          const last = rows[rows.length - 1];
          const row = addRow({ name: '', qty: '', unit: 'each', section: last?.section.value ?? 'Fruit & veg' });
          row.name.focus();
          row.el.scrollIntoView({ block: 'center' });
        } }, 'Add ingredient'))),
      field('Method', method),
      errorBox),
    h('div', { className: 'sheet-foot' },
      h('button', { type: 'button', className: 'btn alt', onclick: () => dialog.close() }, 'Cancel'),
      h('button', { type: 'button', className: 'btn', onclick: submit }, 'Save meal')));

  dialog.onclose = () => {
    const now = read();
    if (!saved && JSON.stringify(now) !== original) toast('Changes not saved', () => openEditor(meal, now));
    else if (!saved && draft) toast('Changes not saved', () => openEditor(meal, draft));
  };
  openDialog(dialog);
  dialog.scrollTop = 0;
  if (!meal) name.focus();
}

/* ---------- Backup and restore ---------- */

// Sends a file with the phone's share menu, or downloads it.
// Returns 'shared', 'downloaded' or 'cancelled'.
async function sendFile(file, useShare) {
  if (useShare && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const link = h('a', { href: url, download: file.name, hidden: true });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}

async function exportBackup() {
  const now = new Date();
  const day = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const filename = `meal-planner-backup-${day}.json`;
  const text = makeBackup(state, now);
  const file = new File([text], filename, { type: 'application/json' });
  // Downloads are unreliable in iPhone home screen apps, so use the share sheet there.
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const sent = await sendFile(file, isApple);
  if (sent === 'cancelled') return toast('Backup cancelled');

  await save([['put', 'meta', { key: 'lastBackup', at: now.getTime() }]], { quiet: true });
  render();
  toast(sent === 'shared' ? 'Backup shared. Check it saved where you wanted.' : 'Backup sent to your downloads. Check it’s there.');
}

/* ---------- Sharing meals ---------- */

function openShare() {
  const meals = searchMeals(state.meals.values(), '', '');
  if (!meals.length) return toast('You have no meals to share yet.');
  const dialog = $('share');
  const boxes = meals.map((meal) => h('input', { type: 'checkbox', onchange: () => update() }));
  const picked = () => meals.filter((_, i) => boxes[i].checked);
  const all = h('button', { type: 'button', className: 'btn alt wide', onclick: () => {
    const on = picked().length < meals.length;
    for (const box of boxes) box.checked = on;
    update();
  } });
  const send = h('button', { type: 'button', className: 'btn', onclick: async () => {
    const chosen = picked();
    // Android won't share .json files, but it will share .txt.
    const file = new File([makeShare(chosen)], 'meals-to-share.txt', { type: 'text/plain' });
    const sent = await sendFile(file, true);
    if (sent === 'cancelled') return;
    dialog.close();
    toast(sent === 'shared' ? `Shared ${plural(chosen.length, 'meal')}` : 'Saved as “meals-to-share.txt” in your downloads. Send that file.');
  } });
  const update = () => {
    const count = picked().length;
    send.disabled = !count;
    send.textContent = count ? `Share ${plural(count, 'meal')}` : 'Share';
    all.textContent = count < meals.length ? 'Select all' : 'Select none';
  };
  update();
  dialog.replaceChildren(
    h('div', { className: 'sheet-top' }, h('h2', { id: 'share-title' }, 'Share meals'),
      h('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close', onclick: () => dialog.close() }, '×')),
    h('div', { className: 'sheet-body' },
      h('p', { className: 'muted' }, 'Choose meals to send. Your ratings aren’t included.'),
      all,
      h('ul', { className: 'items pick' }, meals.map((meal, i) => h('li', null, h('label', null, boxes[i],
        h('span', { className: 'name' }, meal.name, h('small', null, mealFacts(meal)))))))),
    h('div', { className: 'sheet-foot' },
      h('button', { type: 'button', className: 'btn alt', onclick: () => dialog.close() }, 'Cancel'), send));
  openDialog(dialog);
  dialog.scrollTop = 0;
}

async function readFile(file, errorBox) {
  errorBox.replaceChildren();
  try {
    if (file.size > 20 * 1024 * 1024) throw new Error('This file is too big to be a Meal Planner file.');
    return parseBackup(await file.text());
  } catch (error) {
    errorBox.append(h('p', { className: 'note error' }, `${error.message} Nothing on this phone has changed.`));
    return null;
  }
}

// Adds meals from a shared file, or from a backup, without changing anything already here.
async function addMealsFrom(data) {
  const count = mealsToAdd([...state.meals.values()], data.meals).length;
  if (!count) return toast(data.meals.length ? 'You already have every meal in this file.' : 'There are no meals in this file.');
  const skipped = data.meals.length - count;
  const choice = await ask(`Add ${plural(count, 'meal')}?`,
    `${skipped ? `You already have ${skipped === 1 ? 'the other one' : `the other ${skipped}`}. ` : ''}Your own meals and lists stay as they are.`,
    [['yes', `Add ${plural(count, 'meal')}`]]);
  if (choice !== 'yes') return;
  let added = [];
  const ok = await save(() => {
    added = mealsToAdd([...state.meals.values()], data.meals);
    return added.map((m) => ['put', 'meals', m]);
  });
  if (!ok) return;
  render();
  toast(`Added ${plural(added.length, 'meal')}`, async () => {
    if (await save(added.flatMap((m) => [['delete', 'meals', m.id], ['delete', 'plan', m.id]]))) { render(); toast('Removed again'); }
  });
}

async function importMeals(file) {
  const data = await readFile(file, $('add-error'));
  if (data) await addMealsFrom(data);
}

async function importBackup(file) {
  const data = await readFile(file, $('import-error'));
  if (!data) return;
  // Shared meals are only ever added, even if opened with the restore button.
  if (data.shared) return addMealsFrom(data);
  const summary = (d) => `${plural(d.meals, 'meal')}, ${d.plan} chosen for the week and ${plural(d.extras, 'extra item')}`;
  const choice = await ask('Replace everything on this phone?',
    `The backup${data.exportedAt ? ` from ${niceDate(data.exportedAt)}` : ''} has ${summary({ meals: data.meals.length, plan: data.plan.length, extras: data.extras.length })}. It will replace the ${summary({ meals: state.meals.size, plan: state.plan.size, extras: state.extras.size })} on this phone now.`,
    [['yes', 'Replace with the backup', 'danger']]);
  if (choice !== 'yes') return;
  const stores = ['meals', 'plan', 'extras', 'ticks'];
  const replaceWith = (rows) => [
    ...stores.flatMap((s) => [['clear', s], ...rows[s].map((row) => ['put', s, row])]),
    // Offer the starter meals again if the restored library doesn't have them.
    ['delete', 'meta', STARTERS_ID],
    // Older backups have no supermarkets, so leave the ones here alone.
    ...(rows.shops ? [['put', 'meta', { key: 'shops', ...rows.shops }]] : []),
  ];
  let before;
  const ok = await save(() => {
    before = Object.fromEntries(stores.map((s) => [s, [...state[s].values()]]));
    before.shops = savedShops();
    return replaceWith(data);
  });
  if (!ok) return;
  render();
  toast('Backup restored', () => restore(replaceWith(before)));
}

/* ---------- Settings, installing and updates ---------- */

const isInstalled = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let installPrompt = null;
let registration = null;
let appVersion = '';
let persisted = null;

function renderInstallHint() {
  const hide = isInstalled() || state.meta.has('hideInstallHint');
  $('install-hint').replaceChildren(...(hide ? [] : [h('div', { className: 'note' },
    h('strong', null, 'Install the app before adding your own meals'),
    h('p', null, 'The installed app may not share data with this browser tab. ',
      /iPhone|iPad/.test(navigator.userAgent) ? 'In Safari, tap Share, then Add to Home Screen.'
        : 'In your browser’s menu, tap Install app or Add to Home screen.'),
    installPrompt && h('button', { type: 'button', className: 'btn', onclick: async () => {
      const prompt = installPrompt;
      installPrompt = null;
      await prompt.prompt();
      render();
    } }, 'Install'), ' ',
    h('button', { type: 'button', className: 'btn alt', onclick: async () => {
      if (await save([['put', 'meta', { key: 'hideInstallHint' }]])) render();
    } }, 'Hide this'))]));
}

// Starter meals this phone doesn't have yet. Nothing is added unless you tap Add, and
// meals already in the library are left alone.
const missingStarters = () => starterMeals().filter((m) => !state.meals.has(m.id));
async function addBuiltInMeals() {
  const meals = starterMeals();
  if (!await save(() => [...meals.filter((m) => !state.meals.has(m.id)).map((m) => ['put', 'meals', m]), ['put', 'meta', { key: STARTERS_ID }]])) return;
  render();
  toast(`Added ${plural(meals.length, 'meal')}`);
}
function renderNewMeals() {
  // An empty library has its own button for adding every built-in meal.
  const count = state.meta.has(STARTERS_ID) || !state.meals.size ? 0 : missingStarters().length;
  const answered = ['put', 'meta', { key: STARTERS_ID }];
  $('new-meals').replaceChildren(...(count ? [h('div', { className: 'note' },
    h('strong', null, `${plural(count, 'new meal')} to add`),
    h('p', null, 'They join your library. Your own meals and lists stay as they are.'),
    h('button', { type: 'button', className: 'btn', onclick: async () => {
      if (!await save(() => [...missingStarters().map((m) => ['put', 'meals', m]), answered])) return;
      render();
      toast(`Added ${plural(count, 'meal')}`);
    } }, `Add ${plural(count, 'meal')}`), ' ',
    h('button', { type: 'button', className: 'btn alt', onclick: async () => {
      if (!await save([answered])) return;
      render();
      toast('New meals hidden', () => restore([['delete', 'meta', STARTERS_ID]]));
    } }, 'No thanks'))] : []));
}

function renderSettings() {
  const last = state.meta.get('lastBackup');
  $('last-backup').textContent = last ? `Last backup: ${niceDate(last.at)}` : 'You haven’t made a backup yet.';
  const rows = [
    ['Version', appVersion || 'Not known yet'],
    ['Offline', appVersion ? 'Ready' : 'Not ready yet. Reload while online.'],
    ['Storage', persisted ? 'Protected from automatic clean-up' : 'Your browser may clear it if space runs low. Keep backups.'],
    ['Installed', isInstalled() ? 'Yes' : 'No, open in a browser tab'],
  ];
  $('about').replaceChildren(...rows.flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
}

async function checkStorage() {
  try {
    persisted = await navigator.storage?.persisted?.() || await navigator.storage?.persist?.() || false;
  } catch { persisted = false; }
  render();
}

function askVersion() {
  const worker = navigator.serviceWorker?.controller;
  if (!worker) return;
  const channel = new MessageChannel();
  channel.port1.onmessage = (event) => { appVersion = event.data; if (view.tab === 'settings') render(); };
  worker.postMessage({ type: 'VERSION' }, [channel.port2]);
}

function showUpdateIfReady() {
  $('update-bar').hidden = !(registration?.waiting && navigator.serviceWorker.controller);
}

let updating = false;
function applyUpdate() {
  if (!registration?.waiting) return showUpdateIfReady();
  $('update-now').disabled = true;
  // Wait for any save in progress, then swap versions and reload.
  enqueue(async () => {
    updating = true;
    registration.waiting?.postMessage({ type: 'UPDATE' });
    setTimeout(() => location.reload(), 5000);
  });
}

async function checkForUpdate(manual) {
  if (!registration) { if (manual) toast('Updates aren’t available in this browser.'); return; }
  try {
    await registration.update();
  } catch {
    if (manual) toast('Couldn’t check. Are you online?');
    return;
  }
  if (!manual) return;
  const worker = registration.installing;
  if (worker) {
    toast('Downloading an update…');
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') clearToast();
      if (worker.state === 'redundant') toast('The update didn’t finish downloading. Try again later.');
    });
  } else if (registration.waiting) toast('An update is ready. Tap “Update now” at the top.');
  else toast('You have the latest version.');
}

async function startServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Only reload if you asked for the update here, so a half-typed meal is safe.
    if (updating) location.reload();
    else { askVersion(); showUpdateIfReady(); }
  });
  askVersion();
  try {
    registration = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
  } catch (error) {
    console.error('Offline setup failed', error);
    return;
  }
  const watch = (worker) => worker?.addEventListener('statechange', showUpdateIfReady);
  registration.addEventListener('updatefound', () => watch(registration.installing));
  watch(registration.installing);
  showUpdateIfReady();
  checkForUpdate(false);
  setInterval(() => checkForUpdate(false), 60 * 60 * 1000);
}

/* ---------- Starting up ---------- */

async function reload() {
  await enqueue(async () => { state = await loadAll(); });
  $('fatal').hidden = true;
  $('tabs').hidden = false;
  showTab(false);
}

function showFatal(error) {
  console.error('Could not open storage', error);
  const reason = error?.name === 'VersionError'
    ? 'Your saved data is from a newer version of this app. Close the app, reopen it while online, and tap “Update now” if you see it.'
    : error?.name === 'BlockedError'
      ? 'The app is open somewhere else. Close its other tabs, then try again.'
      : 'This phone won’t let the app read or save data. If you’re in a private tab, use a normal one. Otherwise restart your phone and try again.';
  $('tabs').hidden = true;
  $('fatal').hidden = false;
  $('fatal').replaceChildren(h('p', null, reason), h('button', { type: 'button', className: 'btn', onclick: () => reload().catch(showFatal) }, 'Try again'));
}

$('extra-section').append(...options(SECTIONS, 'Household'));
$('extra-section').addEventListener('change', () => { sectionTouched = true; });
$('extra-name').addEventListener('input', guessExtraSection);
$('extra-form').addEventListener('submit', addExtra);
$('shop-order').addEventListener('change', chooseShop);
$('edit-shop').addEventListener('click', () => openShopEditor(currentShop()));
$('print-list').addEventListener('click', printList);
$('send-list').addEventListener('click', sendList);
$('search').addEventListener('input', render);
$('sort').addEventListener('change', async () => {
  const { value } = $('sort');
  if (await save([['put', 'meta', { key: 'sort', value }]])) render();
});
$('add-meal').addEventListener('click', () => openEditor(null));
$('export').addEventListener('click', exportBackup);
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (file) importBackup(file).finally(() => { event.target.value = ''; });
});
$('share-meals').addEventListener('click', openShare);
$('add-meals').addEventListener('click', () => $('add-file').click());
$('add-file').addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (file) importMeals(file).finally(() => { event.target.value = ''; });
});
$('check-update').addEventListener('click', () => checkForUpdate(true));
$('update-now').addEventListener('click', applyUpdate);
window.addEventListener('hashchange', () => { if (state) { clearToast(); showTab(true); } });
window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); installPrompt = event; render(); });
window.addEventListener('appinstalled', () => { installPrompt = null; checkStorage(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !state) return;
  checkForUpdate(false);
  // Pick up changes made in another tab.
  enqueue(async () => { state = await loadAll(); }).then(render, (error) => console.error(error));
});

startServiceWorker();
reload().then(checkStorage).catch(showFatal);
