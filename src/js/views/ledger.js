// =========================================================================
// Engine Bay — Ledger views (service log per vehicle)
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  async function render(vehicleId) {
    const c = await DB.getVehicleById(vehicleId);
    if (!c) return html`<div class="empty"><p>Car not in your garage.</p></div>`;
    const libV = Registry.getVehicle(c.vehicle_ref);
    const ledger = await DB.listLedger(vehicleId);
    const carLabel = c.nickname || (libV ? `${libV.manufacturer || ''} ${libV.name || ''}` : 'Car');

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'My Garage', href: '#/garage' },
        { label: carLabel, href: '#/garage/' + encodeURIComponent(vehicleId) },
        { label: 'Service log' }
      ]))}
      <div class="page-header">
        <h1><span>📒</span> Service log — ${carLabel}</h1>
        <p>${ledger.length} entr${ledger.length === 1 ? 'y' : 'ies'}</p>
        <div class="row mt-4">
          <a class="pill-btn" href="#/ledger/${encodeURIComponent(vehicleId)}/add">➕ Add entry</a>
        </div>
      </div>

      ${ledger.length === 0 ? raw(`
        <div class="empty">
          <span class="emoji">📝</span>
          <h3>No entries yet</h3>
          <p>Log an oil change, service, repair, or any work done.</p>
        </div>
      `) : raw(`<div class="stack">${ledger.map(e => renderEntry(e, vehicleId)).join('')}</div>`)}
    `;
  }

  function renderEntry(e, vehicleId) {
    return `<div class="card" style="cursor: default;">
      <div class="row between">
        <h3 style="margin: 0;">${UI.escapeHtml(typeLabel(e.type))}</h3>
        <div class="row">
          <span class="pill muted">${UI.fmtDate(e.date)}</span>
          <button class="text-btn" data-delete="${UI.escapeHtml(e.id)}" data-vehicle="${UI.escapeHtml(vehicleId)}" title="Delete">🗑️</button>
        </div>
      </div>
      <div class="card-meta">
        <span>${UI.fmtMileage(e.mileage_km)}</span>
        <span>${e.cost ? UI.escapeHtml(`${e.cost} ${e.currency || ''}`) : ''}</span>
      </div>
      ${e.parts && e.parts.length ? `<p style="margin-top: 0.5rem;"><strong>Parts:</strong> ${UI.escapeHtml(e.parts.join(', '))}</p>` : ''}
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

  async function renderAddForm(vehicleId) {
    const c = await DB.getVehicleById(vehicleId);
    if (!c) return html`<div class="empty"><p>Car not in your garage.</p></div>`;
    const libV = Registry.getVehicle(c.vehicle_ref);
    const carLabel = c.nickname || (libV ? `${libV.manufacturer || ''} ${libV.name || ''}` : 'Car');

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'My Garage', href: '#/garage' },
        { label: carLabel, href: '#/garage/' + encodeURIComponent(vehicleId) },
        { label: 'Service log', href: '#/ledger/' + encodeURIComponent(vehicleId) },
        { label: 'Add entry' }
      ]))}
      <div class="page-header">
        <h1><span>➕</span> Log service entry</h1>
        <p>${carLabel}</p>
      </div>

      <form id="addEntryForm" data-vehicle="${UI.escapeHtml(vehicleId)}" class="stack">
        <div class="form-inline">
          <div class="form-row">
            <label for="type">Type</label>
            <select id="type" required>
              <option value="oil-change">🛢️ Oil & filter change</option>
              <option value="spark-plugs">⚡ Spark plugs</option>
              <option value="timing-chain">⛓️ Timing chain</option>
              <option value="coolant">❄️ Coolant service</option>
              <option value="brakes">🛑 Brake service</option>
              <option value="tires">🛞 Tires</option>
              <option value="inspection">🔍 Inspection / MOT</option>
              <option value="repair">🔧 Repair</option>
              <option value="other">📝 Other</option>
            </select>
          </div>
          <div class="form-row">
            <label for="date">Date</label>
            <input id="date" type="date" value="${new Date().toISOString().slice(0, 10)}" required>
          </div>
        </div>

        <div class="form-inline">
          <div class="form-row">
            <label for="mileage">Mileage (km)</label>
            <input id="mileage" type="number" min="0" value="${UI.escapeHtml(String(c.mileage_km || ''))}">
          </div>
          <div class="form-row">
            <label for="cost">Cost</label>
            <input id="cost" type="number" min="0" step="0.01" placeholder="0.00">
          </div>
          <div class="form-row">
            <label for="currency">Currency</label>
            <input id="currency" maxlength="4" placeholder="EUR">
          </div>
        </div>

        <div class="form-row">
          <label for="parts">Parts used (comma-separated)</label>
          <input id="parts" placeholder="oil filter, 5W-30 Castrol, crush washer">
        </div>

        <div class="form-row">
          <label for="notes">Notes</label>
          <textarea id="notes" placeholder="Anything worth remembering…"></textarea>
        </div>

        <div class="form-row">
          <label style="display: flex; align-items: center; gap: 0.5rem; text-transform: none; letter-spacing: 0; font-size: 0.95rem;">
            <input id="updateMileage" type="checkbox" checked> Also update the car's current mileage to this reading
          </label>
        </div>

        <div class="form-actions">
          <button type="submit" class="pill-btn">Save entry</button>
          <button type="button" class="pill-btn ghost" data-route="#/ledger/${encodeURIComponent(vehicleId)}">Cancel</button>
        </div>
      </form>
    `;
  }

  function afterAddMount() {
    const form = document.getElementById('addEntryForm');
    if (!form) return;
    const vehicleId = form.getAttribute('data-vehicle');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const partsRaw = document.getElementById('parts').value;
      const parts = partsRaw ? partsRaw.split(',').map(s => s.trim()).filter(Boolean) : [];
      const mileageVal = document.getElementById('mileage').value;
      const entry = {
        vehicle_id: vehicleId,
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        mileage_km: mileageVal ? parseInt(mileageVal, 10) : null,
        cost: document.getElementById('cost').value ? parseFloat(document.getElementById('cost').value) : null,
        currency: document.getElementById('currency').value.trim() || null,
        parts,
        notes: document.getElementById('notes').value.trim() || null
      };
      await DB.saveLedgerEntry(entry);

      // Optionally update car mileage
      if (document.getElementById('updateMileage').checked && entry.mileage_km) {
        const car = await DB.getVehicleById(vehicleId);
        if (car && (!car.mileage_km || entry.mileage_km >= car.mileage_km)) {
          await DB.saveVehicle({
            ...car,
            mileage_km: entry.mileage_km,
            mileage_updated: new Date().toISOString()
          });
        }
      }

      UI.toast('Entry saved', 'success');
      Router.navigate('#/ledger/' + encodeURIComponent(vehicleId));
    });
  }

  function afterMount() {
    document.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete');
        const vehicleId = btn.getAttribute('data-vehicle');
        if (!confirm('Delete this entry?')) return;
        await DB.deleteLedgerEntry(id);
        UI.toast('Entry deleted', 'info');
        Router.navigate('#/ledger/' + encodeURIComponent(vehicleId));
      });
    });
  }

  Views.ledger = { render, renderAddForm, afterMount, afterAddMount };
})();
