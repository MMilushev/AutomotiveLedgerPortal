// =========================================================================
// Engine Bay — Garage views (my vehicles)
// List, detail, add/edit forms. Each user vehicle references a library
// vehicle (+ its engine), plus personal fields: nickname, mileage, VIN...
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  async function render() {
    const [profile, cars] = await Promise.all([DB.getProfile(), DB.listVehicles()]);
    const libVehicles = Registry.listVehicles();

    return html`
      ${raw(UI.crumb([{ label: 'Portal', href: '#/' }, { label: 'My Garage' }]))}
      <div class="page-header">
        <h1><span>🚗</span> My Garage</h1>
        <p>${profile ? `Hi, ${profile.name || 'there'} — here are your cars.` : 'No profile yet — optional, but lets us personalise.'}</p>
        <div class="row mt-4">
          <button class="pill-btn" data-route="#/garage/add">➕ Add a car</button>
          ${!profile ? raw('<button class="pill-btn ghost" data-route="#/profile">Create profile</button>') : ''}
        </div>
      </div>

      ${cars.length === 0 ? raw(emptyState(libVehicles)) : raw(`
        <div class="grid">
          ${cars.map(c => carTile(c)).join('')}
        </div>
      `)}
    `;
  }

  function emptyState(libVehicles) {
    return `<div class="empty">
      <span class="emoji">🚙</span>
      <h3>Your garage is empty</h3>
      <p>Add a car to start logging service history and tracking next-due items.</p>
      <div class="row" style="justify-content: center; margin-top: 1rem;">
        <button class="pill-btn" data-route="#/garage/add">➕ Add your first car</button>
      </div>
    </div>`;
  }

  function carTile(c) {
    const libV = Registry.getVehicle(c.vehicle_ref);
    const libE = Registry.getEngine(c.engine_ref);
    const name = c.nickname || (libV ? `${libV.manufacturer || ''} ${libV.name || ''}` : 'Car');
    return `<a class="card" href="#/garage/${encodeURIComponent(c.id)}">
      <h3><span>🚘</span> ${UI.escapeHtml(name)}</h3>
      <p>${libV ? UI.escapeHtml(`${libV.manufacturer || ''} ${libV.name || ''} ${libV.generation ? '(' + libV.generation + ')' : ''}`) : ''}${c.year ? ` · ${c.year}` : ''}</p>
      <div class="badge-row">
        ${libE ? `<span class="pill">${UI.escapeHtml(libE.name)}</span>` : ''}
        ${c.trim ? `<span class="pill muted">${UI.escapeHtml(c.trim)}</span>` : ''}
      </div>
      <div class="card-meta">
        <span>${UI.fmtMileage(c.mileage_km)}</span>
        <span>${c.mileage_updated ? 'Updated ' + UI.fmtDate(c.mileage_updated) : ''}</span>
      </div>
    </a>`;
  }

  async function renderOne(id) {
    const c = await DB.getVehicleById(id);
    if (!c) {
      return html`
        <div class="empty">
          <span class="emoji">❓</span>
          <h3>Not in your garage</h3>
          <p><a href="#/garage">← Back to Garage</a></p>
        </div>
      `;
    }
    const libV = Registry.getVehicle(c.vehicle_ref);
    const libE = Registry.getEngine(c.engine_ref);
    const ledger = await DB.listLedger(c.id);
    const recentEntries = ledger.slice(0, 5);
    const nextDue = computeNextDue(libE, ledger, c.mileage_km);

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'My Garage', href: '#/garage' },
        { label: c.nickname || (libV ? `${libV.manufacturer || ''} ${libV.name || ''}` : 'Car') }
      ]))}

      <div class="page-header">
        <h1><span>🚘</span> ${c.nickname || (libV ? `${libV.manufacturer || ''} ${libV.name || ''}` : 'Car')}</h1>
        <p>${libV ? `${libV.manufacturer || ''} ${libV.name || ''} ${libV.generation ? '(' + libV.generation + ')' : ''}` : ''}${c.year ? ' · ' + c.year : ''}${c.trim ? ' · ' + c.trim : ''}</p>
        <div class="row mt-4">
          ${libE ? raw(`<a class="pill link" href="#/engine/${encodeURIComponent(libE.id)}">🔧 ${UI.escapeHtml(libE.name)} — engine sheet</a>`) : ''}
          ${libV ? raw(`<a class="pill" href="#/vehicle/${encodeURIComponent(libV.id)}">🚘 Vehicle sheet</a>`) : ''}
          <button class="pill-btn ghost" data-route="#/garage/${encodeURIComponent(c.id)}/edit">✏️ Edit</button>
        </div>
      </div>

      <div class="kv-list" style="margin-bottom: 1.5rem;">
        <div class="kv-item"><span class="k">Mileage</span><span class="v">${UI.fmtMileage(c.mileage_km)}</span></div>
        <div class="kv-item"><span class="k">Mileage updated</span><span class="v">${c.mileage_updated ? UI.fmtDate(c.mileage_updated) : '—'}</span></div>
        ${c.year ? `<div class="kv-item"><span class="k">Year</span><span class="v">${UI.escapeHtml(String(c.year))}</span></div>` : ''}
        ${c.trim ? `<div class="kv-item"><span class="k">Trim</span><span class="v">${UI.escapeHtml(c.trim)}</span></div>` : ''}
        ${c.vin ? `<div class="kv-item"><span class="k">VIN</span><span class="v" style="font-family: var(--font-mono);">${UI.escapeHtml(c.vin)}</span></div>` : ''}
      </div>

      ${nextDue.length ? raw(`
        <h2 style="font-size: 1.3rem; margin-bottom: 0.5rem;">📅 Coming up</h2>
        <div class="grid" style="margin-bottom: 1.5rem;">
          ${nextDue.map(d => `
            <div class="card" style="cursor: default;">
              <h3>${UI.escapeHtml(d.icon || '📅')} ${UI.escapeHtml(d.interval)}</h3>
              <p>${(d.tasks || []).map(t => '• ' + UI.escapeHtml(t)).join('<br>')}</p>
              <div class="card-meta">
                <span>${UI.escapeHtml(d.state)}</span>
                ${d.due_km ? `<span>at ~${Number(d.due_km).toLocaleString()} km</span>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `) : ''}

      <div class="row between" style="margin-bottom: 0.75rem;">
        <h2 style="font-size: 1.3rem;">📒 Service log</h2>
        <div class="row">
          <a class="pill-btn ghost" href="#/ledger/${encodeURIComponent(c.id)}">View all (${ledger.length})</a>
          <a class="pill-btn" href="#/ledger/${encodeURIComponent(c.id)}/add">➕ Add entry</a>
        </div>
      </div>

      ${recentEntries.length === 0 ? raw(`
        <div class="empty" style="padding: 1.5rem;">
          <p>No service entries yet. Log your next oil change, brake service, or anything else you want to remember.</p>
        </div>
      `) : raw(`
        <div class="stack">
          ${recentEntries.map(e => ledgerRow(e)).join('')}
        </div>
      `)}
    `;
  }

  function ledgerRow(e) {
    return `<div class="card" style="cursor: default;">
      <div class="row between">
        <h3 style="margin: 0;">${UI.escapeHtml(typeLabel(e.type))}</h3>
        <span class="pill muted">${UI.fmtDate(e.date)}</span>
      </div>
      <div class="card-meta">
        <span>${UI.fmtMileage(e.mileage_km)}</span>
        <span>${e.cost ? UI.escapeHtml(`${e.cost} ${e.currency || ''}`) : ''}</span>
      </div>
      ${e.notes ? `<p style="margin-top: 0.5rem;">${UI.escapeHtml(e.notes)}</p>` : ''}
    </div>`;
  }

  function typeLabel(t) {
    const map = {
      'oil-change': '🛢️ Oil & filter change',
      'spark-plugs': '⚡ Spark plugs',
      'timing-chain': '⛓️ Timing chain',
      'coolant': '❄️ Coolant service',
      'brakes': '🛑 Brake service',
      'tires': '🛞 Tires',
      'inspection': '🔍 Inspection / MOT',
      'repair': '🔧 Repair',
      'other': '📝 Other'
    };
    return map[t] || '📝 Entry';
  }

  // ----- Next due computation -----
  function computeNextDue(engine, ledger, currentKm) {
    if (!engine || !engine.maintenance || !currentKm) return [];
    const km = Number(currentKm) || 0;

    // Parse intervals like "Every 10,000 km / 6,000 miles" -> 10000
    const parseKm = (s) => {
      const m = String(s).match(/([\d,]+)\s*km/i);
      if (!m) return null;
      return parseInt(m[1].replace(/,/g, ''), 10);
    };

    // For each maintenance bucket with a km-based interval, compute next due.
    const out = [];
    for (const bucket of engine.maintenance) {
      const iv = parseKm(bucket.interval);
      if (!iv) continue;
      // Find last ledger entry that plausibly covers any task in this bucket.
      const taskText = (bucket.tasks || []).join(' ').toLowerCase();
      const last = ledger.find(e => {
        if (typeof e.procedure_ref === 'string' && bucket.tasks && bucket.tasks.some(t => t.toLowerCase().includes(e.procedure_ref.toLowerCase()))) return true;
        if (typeof e.type === 'string' && taskText.includes(e.type.replace('-', ' '))) return true;
        return false;
      });
      const base = last ? (Number(last.mileage_km) || km) : km;
      const due = base + iv;
      const remaining = due - km;
      let state;
      if (remaining <= 0) state = 'Overdue';
      else if (remaining < iv * 0.1) state = 'Due soon';
      else state = `In ~${remaining.toLocaleString()} km`;
      out.push({
        interval: bucket.interval,
        tasks: bucket.tasks,
        icon: bucket.icon,
        due_km: due,
        state
      });
    }
    // Show the 3 nearest.
    return out.sort((a, b) => a.due_km - b.due_km).slice(0, 3);
  }

  async function renderAddForm({ preselectVehicle } = {}) {
    const libVehicles = Registry.listVehicles();
    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'My Garage', href: '#/garage' },
        { label: 'Add a car' }
      ]))}
      <div class="page-header">
        <h1><span>➕</span> Add a car</h1>
        <p>Pick from the library, then add your personal details.</p>
      </div>
      <form id="addCarForm" class="stack">
        <div class="form-row">
          <label for="vref">Vehicle</label>
          <select id="vref" required>
            <option value="">— pick a vehicle —</option>
            ${libVehicles.map(v => `<option value="${UI.escapeHtml(v.id)}" ${v.id === preselectVehicle ? 'selected' : ''}>${UI.escapeHtml((v.manufacturer || '') + ' ' + (v.name || '') + (v.generation ? ' (' + v.generation + ')' : '') + (v.years ? ' — ' + v.years : ''))}</option>`).join('')}
          </select>
        </div>

        <div class="form-row">
          <label for="eref">Engine</label>
          <select id="eref" required>
            <option value="">— pick a vehicle first —</option>
          </select>
        </div>

        <div class="form-inline">
          <div class="form-row">
            <label for="nickname">Nickname (optional)</label>
            <input id="nickname" placeholder="Red Micra">
          </div>
          <div class="form-row">
            <label for="year">Year</label>
            <input id="year" type="number" min="1950" max="2099" placeholder="2005">
          </div>
        </div>

        <div class="form-inline">
          <div class="form-row">
            <label for="trim">Trim</label>
            <input id="trim" placeholder="Acenta">
          </div>
          <div class="form-row">
            <label for="mileage">Current mileage (km)</label>
            <input id="mileage" type="number" min="0" placeholder="123456">
          </div>
        </div>

        <div class="form-row">
          <label for="vin">VIN (optional)</label>
          <input id="vin" maxlength="17" style="font-family: var(--font-mono);" placeholder="17 characters">
        </div>

        <div class="form-row">
          <label for="notes">Notes (optional)</label>
          <textarea id="notes" placeholder="Anything worth remembering — colour, quirks, mods…"></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="pill-btn">Save car</button>
          <button type="button" class="pill-btn ghost" data-route="#/garage">Cancel</button>
        </div>
      </form>
    `;
  }

  function afterAddMount() {
    const vref = document.getElementById('vref');
    const eref = document.getElementById('eref');
    const form = document.getElementById('addCarForm');
    if (!vref || !eref || !form) return;

    const syncEngines = () => {
      const engines = Registry.enginesForVehicle(vref.value);
      if (!engines.length) {
        eref.innerHTML = '<option value="">— no engines on file for this vehicle —</option>';
        return;
      }
      eref.innerHTML = engines.map(e =>
        `<option value="${UI.escapeHtml(e.id)}">${UI.escapeHtml(e.name)} — ${UI.escapeHtml((e.displacement_l ? e.displacement_l + 'L ' : '') + (e.fuel || ''))}</option>`
      ).join('');
    };
    vref.addEventListener('change', syncEngines);
    if (vref.value) syncEngines();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const vrefV = vref.value;
      const erefV = eref.value;
      if (!vrefV) return UI.toast('Pick a vehicle first', 'error');
      if (!erefV) return UI.toast('Pick an engine first', 'error');
      const data = {
        vehicle_ref: vrefV,
        engine_ref: erefV,
        nickname: document.getElementById('nickname').value.trim() || null,
        year: document.getElementById('year').value ? parseInt(document.getElementById('year').value, 10) : null,
        trim: document.getElementById('trim').value.trim() || null,
        mileage_km: document.getElementById('mileage').value ? parseInt(document.getElementById('mileage').value, 10) : null,
        mileage_updated: document.getElementById('mileage').value ? new Date().toISOString() : null,
        vin: document.getElementById('vin').value.trim() || null,
        notes: document.getElementById('notes').value.trim() || null
      };
      const saved = await DB.saveVehicle(data);
      UI.toast('Car added to your garage', 'success');
      Router.navigate('#/garage/' + encodeURIComponent(saved.id));
    });
  }

  async function renderEditForm(id) {
    const c = await DB.getVehicleById(id);
    if (!c) return html`<div class="empty"><p>Not found.</p></div>`;
    const libVehicles = Registry.listVehicles();
    const engines = Registry.enginesForVehicle(c.vehicle_ref);
    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'My Garage', href: '#/garage' },
        { label: c.nickname || 'Car', href: '#/garage/' + encodeURIComponent(c.id) },
        { label: 'Edit' }
      ]))}
      <div class="page-header">
        <h1><span>✏️</span> Edit car</h1>
      </div>

      <form id="editCarForm" data-id="${UI.escapeHtml(c.id)}" class="stack">
        <div class="form-row">
          <label for="vref">Vehicle</label>
          <select id="vref" required>
            ${libVehicles.map(v => `<option value="${UI.escapeHtml(v.id)}" ${v.id === c.vehicle_ref ? 'selected' : ''}>${UI.escapeHtml((v.manufacturer || '') + ' ' + (v.name || '') + (v.generation ? ' (' + v.generation + ')' : ''))}</option>`).join('')}
          </select>
        </div>

        <div class="form-row">
          <label for="eref">Engine</label>
          <select id="eref" required>
            ${engines.map(e => `<option value="${UI.escapeHtml(e.id)}" ${e.id === c.engine_ref ? 'selected' : ''}>${UI.escapeHtml(e.name)}</option>`).join('')}
          </select>
        </div>

        <div class="form-inline">
          <div class="form-row">
            <label for="nickname">Nickname</label>
            <input id="nickname" value="${UI.escapeHtml(c.nickname || '')}">
          </div>
          <div class="form-row">
            <label for="year">Year</label>
            <input id="year" type="number" value="${UI.escapeHtml(c.year || '')}">
          </div>
        </div>

        <div class="form-inline">
          <div class="form-row">
            <label for="trim">Trim</label>
            <input id="trim" value="${UI.escapeHtml(c.trim || '')}">
          </div>
          <div class="form-row">
            <label for="mileage">Current mileage (km)</label>
            <input id="mileage" type="number" value="${UI.escapeHtml(c.mileage_km || '')}">
          </div>
        </div>

        <div class="form-row">
          <label for="vin">VIN</label>
          <input id="vin" value="${UI.escapeHtml(c.vin || '')}" style="font-family: var(--font-mono);">
        </div>

        <div class="form-row">
          <label for="notes">Notes</label>
          <textarea id="notes">${UI.escapeHtml(c.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="pill-btn">Save changes</button>
          <button type="button" id="deleteCarBtn" class="pill-btn danger">🗑️ Delete car</button>
          <button type="button" class="pill-btn ghost" data-route="#/garage/${encodeURIComponent(c.id)}">Cancel</button>
        </div>
      </form>
    `;
  }

  function afterEditMount() {
    const form = document.getElementById('editCarForm');
    if (!form) return;
    const id = form.getAttribute('data-id');

    const vref = document.getElementById('vref');
    const eref = document.getElementById('eref');
    vref.addEventListener('change', () => {
      const engines = Registry.enginesForVehicle(vref.value);
      eref.innerHTML = engines.map(e => `<option value="${UI.escapeHtml(e.id)}">${UI.escapeHtml(e.name)}</option>`).join('')
        || '<option value="">— none —</option>';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const current = await DB.getVehicleById(id);
      const mileageField = document.getElementById('mileage').value;
      const newMileage = mileageField ? parseInt(mileageField, 10) : null;
      const data = {
        ...current,
        vehicle_ref: vref.value,
        engine_ref: eref.value,
        nickname: document.getElementById('nickname').value.trim() || null,
        year: document.getElementById('year').value ? parseInt(document.getElementById('year').value, 10) : null,
        trim: document.getElementById('trim').value.trim() || null,
        mileage_km: newMileage,
        mileage_updated: (newMileage !== null && newMileage !== current.mileage_km) ? new Date().toISOString() : current.mileage_updated,
        vin: document.getElementById('vin').value.trim() || null,
        notes: document.getElementById('notes').value.trim() || null
      };
      await DB.saveVehicle(data);
      UI.toast('Saved', 'success');
      Router.navigate('#/garage/' + encodeURIComponent(id));
    });

    document.getElementById('deleteCarBtn').addEventListener('click', async () => {
      if (!confirm('Delete this car and all its ledger entries?')) return;
      await DB.deleteVehicle(id);
      UI.toast('Car deleted', 'info');
      Router.navigate('#/garage');
    });
  }

  function afterMount() { /* no-op */ }
  function afterOneMount() { /* no-op */ }

  Views.garage = { render, renderOne, renderAddForm, renderEditForm, afterMount, afterOneMount, afterAddMount, afterEditMount };
})();
