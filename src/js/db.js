// =========================================================================
// Engine Bay — Persistence layer
// Tries IndexedDB first; falls back to localStorage if IDB unavailable
// (e.g. some file:// contexts, Safari private mode). API is promise-based.
//
// Schema:
//   profile: { name, created, updatedAt }   (single-row, key='me')
//   vehicles: [{ id, vehicle_ref, engine_ref, nickname, year, trim, vin, mileage_km, mileage_updated, notes, createdAt }]
//   ledger: [{ id, vehicle_id, date, mileage_km, type, procedure_ref, parts[], cost, currency, notes, createdAt }]
// =========================================================================

(function () {
  const DB_NAME = 'engine-bay';
  const DB_VERSION = 1;
  const LS_KEY = 'engine-bay:data';

  let useIDB = false;
  let dbPromise = null;

  function openIDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('no-idb'));
      let req;
      try { req = indexedDB.open(DB_NAME, DB_VERSION); }
      catch (e) { return reject(e); }
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('profile')) {
          db.createObjectStore('profile', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('vehicles')) {
          const vs = db.createObjectStore('vehicles', { keyPath: 'id' });
          vs.createIndex('by_ref', 'vehicle_ref');
        }
        if (!db.objectStoreNames.contains('ledger')) {
          const ls = db.createObjectStore('ledger', { keyPath: 'id' });
          ls.createIndex('by_vehicle', 'vehicle_id');
          ls.createIndex('by_date', 'date');
        }
      };
      req.onsuccess = () => { useIDB = true; resolve(req.result); };
      req.onerror   = () => reject(req.error);
      req.onblocked = () => reject(new Error('idb-blocked'));
    });
    return dbPromise;
  }

  // ---- localStorage fallback ----
  function readLS() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return { profile: null, vehicles: [], ledger: [] };
      const obj = JSON.parse(raw);
      return {
        profile: obj.profile || null,
        vehicles: Array.isArray(obj.vehicles) ? obj.vehicles : [],
        ledger: Array.isArray(obj.ledger) ? obj.ledger : []
      };
    } catch (e) {
      return { profile: null, vehicles: [], ledger: [] };
    }
  }

  function writeLS(data) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(data)); }
    catch (e) { console.warn('localStorage write failed', e); }
  }

  // ---- Unified API ----
  async function init() {
    try { await openIDB(); }
    catch (e) {
      useIDB = false;
      console.info('IndexedDB unavailable, using localStorage:', e.message || e);
    }
  }

  async function tx(store, mode, fn) {
    if (!useIDB) return null;
    const db = await openIDB();
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      Promise.resolve(fn(s)).then((r) => { result = r; }).catch(reject);
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }

  // ----- Profile -----
  async function getProfile() {
    if (useIDB) {
      return new Promise(async (resolve) => {
        try {
          const db = await openIDB();
          const t = db.transaction('profile', 'readonly');
          const req = t.objectStore('profile').get('me');
          req.onsuccess = () => resolve(req.result || null);
          req.onerror   = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    }
    return readLS().profile;
  }

  async function saveProfile(profile) {
    const p = { ...profile, id: 'me', updatedAt: Date.now() };
    if (!p.created) p.created = Date.now();
    if (useIDB) {
      await tx('profile', 'readwrite', (s) => s.put(p));
    } else {
      const d = readLS(); d.profile = p; writeLS(d);
    }
    return p;
  }

  // ----- Vehicles -----
  async function listVehicles() {
    if (useIDB) {
      return new Promise(async (resolve) => {
        try {
          const db = await openIDB();
          const t = db.transaction('vehicles', 'readonly');
          const req = t.objectStore('vehicles').getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror   = () => resolve([]);
        } catch (e) { resolve([]); }
      });
    }
    return readLS().vehicles;
  }

  async function saveVehicle(vehicle) {
    const v = { ...vehicle };
    if (!v.id) v.id = crypto.randomUUID ? crypto.randomUUID() : ('v-' + Date.now());
    if (!v.createdAt) v.createdAt = Date.now();
    if (useIDB) {
      await tx('vehicles', 'readwrite', (s) => s.put(v));
    } else {
      const d = readLS();
      const idx = d.vehicles.findIndex((x) => x.id === v.id);
      if (idx >= 0) d.vehicles[idx] = v; else d.vehicles.push(v);
      writeLS(d);
    }
    return v;
  }

  async function getVehicleById(id) {
    if (useIDB) {
      return new Promise(async (resolve) => {
        try {
          const db = await openIDB();
          const t = db.transaction('vehicles', 'readonly');
          const req = t.objectStore('vehicles').get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror   = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    }
    return readLS().vehicles.find((v) => v.id === id) || null;
  }

  async function deleteVehicle(id) {
    if (useIDB) {
      await tx('vehicles', 'readwrite', (s) => s.delete(id));
      // Also remove ledger entries for this vehicle
      const entries = await listLedger(id);
      for (const e of entries) await deleteLedgerEntry(e.id);
    } else {
      const d = readLS();
      d.vehicles = d.vehicles.filter((v) => v.id !== id);
      d.ledger   = d.ledger.filter((e) => e.vehicle_id !== id);
      writeLS(d);
    }
  }

  // ----- Ledger -----
  async function listLedger(vehicleId) {
    if (useIDB) {
      return new Promise(async (resolve) => {
        try {
          const db = await openIDB();
          const t = db.transaction('ledger', 'readonly');
          const store = t.objectStore('ledger');
          let req;
          if (vehicleId) {
            const idx = store.index('by_vehicle');
            req = idx.getAll(vehicleId);
          } else {
            req = store.getAll();
          }
          req.onsuccess = () => {
            const arr = (req.result || []).slice();
            arr.sort((a, b) => String(b.date).localeCompare(String(a.date)));
            resolve(arr);
          };
          req.onerror = () => resolve([]);
        } catch (e) { resolve([]); }
      });
    }
    const all = readLS().ledger;
    const filtered = vehicleId ? all.filter((e) => e.vehicle_id === vehicleId) : all;
    return filtered.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  async function saveLedgerEntry(entry) {
    const e = { ...entry };
    if (!e.id) e.id = crypto.randomUUID ? crypto.randomUUID() : ('e-' + Date.now());
    if (!e.createdAt) e.createdAt = Date.now();
    if (useIDB) {
      await tx('ledger', 'readwrite', (s) => s.put(e));
    } else {
      const d = readLS();
      const idx = d.ledger.findIndex((x) => x.id === e.id);
      if (idx >= 0) d.ledger[idx] = e; else d.ledger.push(e);
      writeLS(d);
    }
    return e;
  }

  async function deleteLedgerEntry(id) {
    if (useIDB) {
      await tx('ledger', 'readwrite', (s) => s.delete(id));
    } else {
      const d = readLS();
      d.ledger = d.ledger.filter((e) => e.id !== id);
      writeLS(d);
    }
  }

  // ----- Bulk export / import -----
  async function exportAll() {
    const [profile, vehicles, ledger] = await Promise.all([getProfile(), listVehicles(), listLedger()]);
    return {
      schema: 'engine-bay.v1',
      exportedAt: new Date().toISOString(),
      profile, vehicles, ledger
    };
  }

  async function importAll(bundle, { replace = true } = {}) {
    if (!bundle || typeof bundle !== 'object') throw new Error('invalid bundle');
    if (replace) {
      const vs = await listVehicles();
      for (const v of vs) await deleteVehicle(v.id);
      // ledger entries deleted as part of deleteVehicle
      const rest = await listLedger();
      for (const e of rest) await deleteLedgerEntry(e.id);
    }
    if (bundle.profile) await saveProfile(bundle.profile);
    if (Array.isArray(bundle.vehicles)) {
      for (const v of bundle.vehicles) await saveVehicle(v);
    }
    if (Array.isArray(bundle.ledger)) {
      for (const e of bundle.ledger) await saveLedgerEntry(e);
    }
  }

  window.DB = {
    init,
    getProfile, saveProfile,
    listVehicles, saveVehicle, getVehicleById, deleteVehicle,
    listLedger, saveLedgerEntry, deleteLedgerEntry,
    exportAll, importAll,
    get isIDB() { return useIDB; }
  };
})();
