// =========================================================================
// Engine Bay — Data registry
// Works on file:// and https:// alike. Each data file calls registerEngine()
// or registerVehicle() at load time; no fetch() is used for reference data.
// =========================================================================

(function () {
  const engines = Object.create(null);
  const vehicles = Object.create(null);

  function registerEngine(data) {
    if (!data || !data.id) {
      console.warn('registerEngine: missing id', data);
      return;
    }
    engines[data.id] = Object.freeze(data);
  }

  function registerVehicle(data) {
    if (!data || !data.id) {
      console.warn('registerVehicle: missing id', data);
      return;
    }
    vehicles[data.id] = Object.freeze(data);
  }

  function getEngine(id) { return engines[id] || null; }
  function getVehicle(id) { return vehicles[id] || null; }

  function listEngines() {
    return Object.values(engines).sort(sortByManufacturerName);
  }
  function listVehicles() {
    return Object.values(vehicles).sort(sortByManufacturerName);
  }

  function sortByManufacturerName(a, b) {
    const am = (a.manufacturer || '').toLowerCase();
    const bm = (b.manufacturer || '').toLowerCase();
    if (am !== bm) return am.localeCompare(bm);
    return (a.name || '').localeCompare(b.name || '');
  }

  // Engines used in a given vehicle (via vehicle.engine_options[] of engine ids).
  function enginesForVehicle(vehicleId) {
    const v = getVehicle(vehicleId);
    if (!v || !Array.isArray(v.engine_options)) return [];
    return v.engine_options.map(getEngine).filter(Boolean);
  }

  // Vehicles that accept a given engine (via engine.used_in[] of vehicle ids).
  function vehiclesForEngine(engineId) {
    const e = getEngine(engineId);
    if (!e || !Array.isArray(e.used_in)) return [];
    return e.used_in.map(getVehicle).filter(Boolean);
  }

  // Flat-text search across engines & vehicles. Returns { engines, vehicles }.
  function search(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return { engines: [], vehicles: [] };
    const matches = (obj) => {
      try {
        return JSON.stringify(obj).toLowerCase().indexOf(q) !== -1;
      } catch (e) { return false; }
    };
    return {
      engines: listEngines().filter(matches),
      vehicles: listVehicles().filter(matches)
    };
  }

  // Expose
  window.registerEngine = registerEngine;
  window.registerVehicle = registerVehicle;

  window.Registry = {
    getEngine,
    getVehicle,
    listEngines,
    listVehicles,
    enginesForVehicle,
    vehiclesForEngine,
    search
  };
})();
