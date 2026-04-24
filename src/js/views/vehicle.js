// =========================================================================
// Engine Bay — Vehicle detail view
// Shows a vehicle's basic info, its engine options, body styles, common
// issues, fluid capacities, and a CTA to add it to the garage.
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  async function render(vehicleId) {
    const v = Registry.getVehicle(vehicleId);
    if (!v) {
      return html`
        <div class="empty">
          <span class="emoji">❓</span>
          <h3>Vehicle not found</h3>
          <p>No vehicle with id "<code>${vehicleId}</code>".</p>
          <p><a href="#/library/vehicles">Back to vehicles →</a></p>
        </div>
      `;
    }

    const engines = Registry.enginesForVehicle(vehicleId);
    const myCars = await DB.listVehicles();
    const alreadyOwned = myCars.filter((c) => c.vehicle_ref === vehicleId);

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Library', href: '#/library' },
        { label: 'Vehicles', href: '#/library/vehicles' },
        { label: `${v.manufacturer || ''} ${v.name || ''}`.trim() }
      ]))}

      <div class="page-header">
        <h1><span>🚘</span> ${v.manufacturer || ''} ${v.name || ''} ${v.generation ? `(${v.generation})` : ''}</h1>
        <p>${v.years || ''} ${v.body_styles ? '· ' + v.body_styles.join(', ') : ''}</p>
        <div class="row mt-4">
          <button class="pill-btn" data-route="#/garage/add?v=${encodeURIComponent(v.id)}">➕ Add to my garage</button>
          ${alreadyOwned.length ? raw(`<span class="pill good">you own ${alreadyOwned.length}</span>`) : ''}
        </div>
      </div>

      ${v.hero_image ? raw(UI.renderHeroImage(v.hero_image)) : ''}
      ${v.gallery && v.gallery.length ? raw(UI.renderImageGallery(v.gallery)) : ''}

      <h2 style="font-size: 1.3rem; margin-bottom: 0.5rem;">⚙️ Engine options</h2>
      <p class="text-dim" style="margin-bottom: 1rem;">Factory-fitted engines for this generation.</p>
      ${engines.length === 0 ? raw('<div class="empty">No engine data on file for this vehicle yet.</div>') : ''}
      <div class="grid" style="margin-bottom: 2rem;">
        ${engines.map(engineTile).map(raw)}
      </div>

      ${v.fluids ? raw(renderFluids(v)) : ''}
      ${v.service_points ? raw(renderServicePoints(v)) : ''}
      ${v.common_issues ? raw(renderCommonIssues(v)) : ''}
      ${v.notes ? raw(`<div class="note"><span class="icon">ℹ️</span><div>${UI.escapeHtml(v.notes)}</div></div>`) : ''}
    `;
  }

  function engineTile(e) {
    const specs = e.torque_specs || [];
    const unverified = specs.filter(s => s.verified === false).length;
    const badge = unverified === 0
      ? '<span class="pill good">verified</span>'
      : `<span class="pill warn">${unverified} unverified</span>`;
    return `<a class="card" href="#/engine/${encodeURIComponent(e.id)}">
      <h3><span>🔧</span> ${UI.escapeHtml(e.name)}</h3>
      <p>${UI.escapeHtml(e.manufacturer || '')} ${UI.escapeHtml(e.displacement_l ? e.displacement_l + 'L' : '')} ${UI.escapeHtml(e.configuration || '')}</p>
      <div class="badge-row">${badge}</div>
      <div class="card-meta">
        <span>${UI.escapeHtml(e.years || '')}</span>
        <span>${UI.escapeHtml(e.fuel || '')}</span>
      </div>
    </a>`;
  }

  function renderFluids(v) {
    const f = v.fluids || {};
    const items = Object.entries(f);
    if (!items.length) return '';
    return `<h2 style="font-size: 1.3rem; margin-bottom: 0.5rem;">🧴 Fluids & capacities</h2>
      <div class="kv-list" style="margin-bottom: 2rem;">
        ${items.map(([k, val]) => `
          <div class="kv-item"><span class="k">${UI.escapeHtml(k)}</span><span class="v">${UI.escapeHtml(val)}</span></div>
        `).join('')}
      </div>`;
  }

  function renderServicePoints(v) {
    const items = v.service_points || [];
    if (!items.length) return '';
    return `<h2 style="font-size: 1.3rem; margin-bottom: 0.5rem;">📍 Service access points</h2>
      <p class="text-dim" style="margin-bottom: 1rem;">Where to find common service items on this body.</p>
      <div class="grid" style="margin-bottom: 2rem;">
        ${items.map(p => `
          <div class="card" style="cursor: default;">
            <h3>${UI.escapeHtml(p.icon || '📍')} ${UI.escapeHtml(p.title || '')}</h3>
            <p>${UI.escapeHtml(p.location || '')}</p>
            ${p.image ? UI.renderImage(p.image, { size: 'thumb' }) : ''}
            ${p.notes ? `<div class="card-meta"><span>${UI.escapeHtml(p.notes)}</span></div>` : ''}
          </div>
        `).join('')}
      </div>`;
  }

  function renderCommonIssues(v) {
    const items = v.common_issues || [];
    if (!items.length) return '';
    return `<h2 style="font-size: 1.3rem; margin-bottom: 0.5rem;">⚠️ Common issues</h2>
      <div class="grid">
        ${items.map(it => `
          <div class="card" style="cursor: default;">
            <h3>${UI.escapeHtml(it.symptom || '')}</h3>
            <p>${UI.escapeHtml(it.detail || '')}</p>
            ${it.fix ? `<div class="card-meta"><span>Fix: ${UI.escapeHtml(it.fix)}</span></div>` : ''}
          </div>
        `).join('')}
      </div>`;
  }

  Views.vehicle = { render };
})();
