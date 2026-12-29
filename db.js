// Saving to IndexedDB on this phone.
//
// CHANGING THE DATABASE LATER: add 1 to DB_VERSION and add a new
// "if (from < 2) { ... }" step to upgrade(). Never edit or remove an old step,
// and never delete a store, or people updating could lose their data.
import { STARTERS_ID, starterMeals } from './data.js';

const DB_NAME = 'meal-planner';
const DB_VERSION = 1;

export const KEYS = { meals: 'id', plan: 'mealId', extras: 'id', ticks: 'key', meta: 'key' };
const STORES = Object.keys(KEYS);

function upgrade(db, tx, from) {
  if (from < 1) {
    // from is 0 only when no database exists yet, so starter meals are added
    // on the first run and never again.
    for (const name of STORES) db.createObjectStore(name, { keyPath: KEYS[name] });
    for (const meal of starterMeals()) tx.objectStore('meals').put(meal);
    tx.objectStore('meta').put({ key: STARTERS_ID });
  }
}

let connection = null;

function open() {
  if (connection) return Promise.resolve(connection);
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('IndexedDB is not available'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => upgrade(request.result, request.transaction, event.oldVersion);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Object.assign(new Error('Open in another tab'), { name: 'BlockedError' }));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); connection = null; };
      db.onclose = () => { connection = null; };
      connection = db;
      resolve(db);
    };
  });
}

// iPhones can drop the connection while the app is in the background.
// A dropped connection fails before anything is saved, so one retry is safe.
async function withRetry(work) {
  try {
    return await work(await open());
  } catch (error) {
    if (error?.name !== 'InvalidStateError' && error?.name !== 'UnknownError') throw error;
    try { connection?.close(); } catch { /* already closed */ }
    connection = null;
    return work(await open());
  }
}

export function loadAll() {
  return withRetry((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORES, 'readonly');
    const state = {};
    for (const name of STORES) {
      const request = tx.objectStore(name).getAll();
      request.onsuccess = () => {
        state[name] = new Map(request.result.map((row) => [row[KEYS[name]], row]));
      };
    }
    tx.oncomplete = () => resolve(state);
    tx.onabort = () => reject(tx.error || new Error('Reading was interrupted'));
  }));
}

// ops: ['put', store, value], ['delete', store, key] or ['clear', store].
// All of them are saved, or none are.
export function write(ops) {
  return withRetry((db) => new Promise((resolve, reject) => {
    const tx = db.transaction([...new Set(ops.map((op) => op[1]))], 'readwrite', { durability: 'strict' });
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Saving was interrupted'));
    try {
      for (const [action, store, arg] of ops) {
        const target = tx.objectStore(store);
        if (action === 'put') target.put(arg);
        else if (action === 'delete') target.delete(arg);
        else target.clear();
      }
    } catch (error) {
      tx.onabort = null;
      try { tx.abort(); } catch { /* already finished */ }
      reject(error);
    }
  }));
}
