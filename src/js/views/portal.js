// =========================================================================
// Engine Bay — Portal view (library-first landing + library browsers + search)
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  // -------------------------------------------------------------------------
  // Portal landing page
  // -------------------------------------------------------------------------
  async function render() {
    const [profile, myVehicles] = await Promise.all([
      DB.getProfile(),
      DB.listVehicles()
    ]);

    const engines = Registry.listEngines();
    const vehicles = Registry.listVehicles();
    const recent = UI.readRecent();

    return html`
      <div class="page-header">
        <h1><span>🏁</span> Portal</h1>
        <p>Offline service reference for engines, vehicles, and your maintenance ledger.</p>
      </div>

      ${myVehicles.length ? raw(renderMyCarsRail(myVehicles)) : ''}

      ${recent.length ? raw(renderRecentRail(recent)) : ''}

      <!-- Hero tiles: Library + Garage -->
      <div class="grid cols-2" style="margin-bottom: 2rem;">
        <a class="card feature" data-route="#/library">
          <h3><span>📚</span> Library</h3>
          <p>Browse engines and vehicles. Specs, procedures, torque tables — all offline.</p>
          <div class="card-meta">
            <span>${engines.length} engine${engines.length === 1 ? '' : 's'}</span>
            <span>${vehicles.length} vehicle${vehicles.length === 1 ? '' : 's'}</span>
          </div>
        </a>

        <a class="card feature" data-route="#/garage">
          <h3><span>🚗</span> My Garage</h3>
          <p>${raw(garageBlurb(profile, myVehicles))}</p>
          <div class="card-meta">
            <span>${myVehicles.length} car${myVehicles.length === 1 ? '' : 's'}</span>
            <span>${profile ? 'Profile: ' + (profile.name || 'you') : 'No profile yet'}</span>
          </div>
        </a>
      </div>

      <!-- Library quick-preview: engines row -->
      ${raw(sectionHeader('🔧 Engines', '#/library/engines'))}
      <div class="grid" style="margin-bottom: 2rem;">
        ${engines.map(engineTile).map(raw)}
      </div>

      <!-- Library quick-preview: vehicles row -->
      ${raw(sectionHeader('🚘 Vehicles', '#/library/vehicles'))}
      <div class="grid">
        ${vehicles.map(vehicleTile).map(raw)}
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // Library page (with chip filters)
  // -------------------------------------------------------------------------
  async function renderLibrary(_opts, { query } = { query: {} }) {
    const allEngines = Registry.listEngines();
    const allVehicles = Registry.listVehicles();

    const engineFacets = buildEngineFacets(allEngines);
    const vehicleFacets = buildVehicleFacets(allVehicles);

    const engines = filterEngines(allEngines, query);
    const vehicles = filterVehicles(allVehicles, query);

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Library' }
      ]))}
      <div class="page-header">
        <h1><span>📚</span> Library</h1>
        <p>All engines and vehicles on file. Use chips to filter.</p>
      </div>

      ${raw(sectionHeader(`🔧 Engines (${engines.length}/${allEngines.length})`, null))}
      ${raw(renderChipRow(engineFacets, query, '#/library'))}
      <div class="grid" style="margin-bottom: 2rem;">
        ${engines.length
          ? engines.map(engineTile).map(raw)
          : raw(`<div class="empty" style="grid-column: 1 / -1;"><span class="emoji">🫥</span><h3>No matches</h3><p>Try different filters.</p></div>`)}
      </div>

      ${raw(sectionHeader(`🚘 Vehicles (${vehicles.length}/${allVehicles.length})`, null))}
      ${raw(renderChipRow(vehicleFacets, query, '#/library'))}
      <div class="grid">
        ${vehicles.length
          ? vehicles.map(vehicleTile).map(raw)
          : raw(`<div class="empty" style="grid-column: 1 / -1;"><span class="emoji">🫥</span><h3>No matches</h3><p>Try different filters.</p></div>`)}
      </div>
    `;
  }

  async function renderEngineList(_opts, { query } = { query: {} }) {
    const all = Registry.listEngines();
    const facets = buildEngineFacets(all);
    const engines = filterEngines(all, query);
    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Library', href: '#/library' },
        { label: 'Engines' }
      ]))}
      <div class="page-header">
        <h1><span>🔧</span> Engines</h1>
        <p>${engines.length} of ${all.length} engine${all.length === 1 ? '' : 's'} on file.</p>
      </div>
      ${raw(renderChipRow(facets, query, '#/library/engines'))}
      <div class="grid">
        ${engines.length
          ? engines.map(engineTile).map(raw)
          : raw(`<div class="empty" style="grid-column: 1 / -1;"><span class="emoji">🫥</span><h3>No matches</h3></div>`)}
      </div>
    `;
  }

  async function renderVehicleList(_opts, { query } = { query: {} }) {
    const all = Registry.listVehicles();
    const facets = buildVehicleFacets(all);
    const vehicles = filterVehicles(all, query);
    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Library', href: '#/library' },
        { label: 'Vehicles' }
      ]))}
      <div class="page-header">
        <h1><span>🚘</span> Vehicles</h1>
        <p>${vehicles.length} of ${all.length} vehicle${all.length === 1 ? '' : 's'} on file.</p>
      </div>
      ${raw(renderChipRow(facets, query, '#/library/vehicles'))}
      <div class="grid">
        ${vehicles.length
          ? vehicles.map(vehicleTile).map(raw)
          : raw(`<div class="empty" style="grid-column: 1 / -1;"><span class="emoji">🫥</span><h3>No matches</h3></div>`)}
      </div>
    `;
  }

  async function renderSearch(q) {
    const res = Registry.search(q);
    const total = res.engines.length + res.vehicles.length;
    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Search' }
      ]))}
      <div class="page-header">
        <h1><span>🔍</span> Search</h1>
        <p>Results for "<strong>${q}</strong>" — ${total} match${total === 1 ? '' : 'es'}.</p>
      </div>

      ${total === 0 ? raw(`
        <div class="empty">
          <span class="emoji">🫥</span>
          <h3>No matches</h3>
          <p>Try "oil", "timing", "torque", or an engine/car name.</p>
        </div>
      `) : ''}

      ${res.engines.length ? raw(sectionHeader(`🔧 Engines (${res.engines.length})`, null)) : ''}
      ${res.engines.length ? raw(`<div class="grid" style="margin-bottom: 2rem;">${res.engines.map(engineTile).join('')}</div>`) : ''}

      ${res.vehicles.length ? raw(sectionHeader(`🚘 Vehicles (${res.vehicles.length})`, null)) : ''}
      ${res.vehicles.length ? raw(`<div class="grid">${res.vehicles.map(vehicleTile).join('')}</div>`) : ''}
    `;
  }

  // -------------------------------------------------------------------------
  // My cars rail
  // -------------------------------------------------------------------------
  function renderMyCarsRail(myVehicles) {
    const items = myVehicles.map((c) => {
      const v = Registry.getVehicle(c.vehicle_ref) || {};
      const name = c.nickname || `${v.manufacturer || ''} ${v.name || 'Car'}`.trim();
      const meta = [c.year, v.generation && `(${v.generation})`].filter(Boolean).join(' ');
      const mileage = c.mileage ? UI.fmtMileage(c.mileage, c.mileage_unit || 'km') : '—';
      return `<a class="rail-item" href="#/garage/${encodeURIComponent(c.id)}">
        <h4><span>🚗</span> ${escape(name)}</h4>
        <p>${escape(meta || 'Your vehicle')}</p>
        <div class="rail-meta">
          <span>${escape(mileage)}</span>
          <span>tap to open</span>
        </div>
      </a>`;
    }).join('');
    return `
      <div class="section-title">
        <h2><span>🚗</span> My cars</h2>
        <a href="#/garage" class="text-btn">Open garage →</a>
      </div>
      <div class="rail">${items}</div>
    `;
  }

  // -------------------------------------------------------------------------
  // Recently viewed rail
  // -------------------------------------------------------------------------
  function renderRecentRail(recent) {
    const items = recent.map((r) => {
      if (r.type === 'engine') {
        const e = Registry.getEngine(r.id);
        if (!e) return '';
        return `<a class="rail-item" href="#/engine/${encodeURIComponent(e.id)}">
          <h4><span>🔧</span> ${escape(e.name)}</h4>
          <p>${escape(e.manufacturer || '')} ${escape(e.displacement_l ? e.displacement_l + 'L' : '')}</p>
          <div class="rail-meta"><span>engine</span><span>${escape(timeAgo(r.ts))}</span></div>
        </a>`;
      }
      if (r.type === 'vehicle') {
        const v = Registry.getVehicle(r.id);
        if (!v) return '';
        return `<a class="rail-item" href="#/vehicle/${encodeURIComponent(v.id)}">
          <h4><span>🚘</span> ${escape(v.manufacturer || '')} ${escape(v.name || '')}</h4>
          <p>${escape(v.generation ? v.generation + ' · ' : '')}${escape(v.years || '')}</p>
          <div class="rail-meta"><span>vehicle</span><span>${escape(timeAgo(r.ts))}</span></div>
        </a>`;
      }
      return '';
    }).filter(Boolean).join('');
    if (!items) return '';
    return `
      <div class="section-title">
        <h2><span>🕒</span> Recently viewed</h2>
      </div>
      <div class="rail">${items}</div>
    `;
  }

  function timeAgo(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
    return new Date(ts).toLocaleDateString();
  }

  // -------------------------------------------------------------------------
  // Chip filters — facet building, filtering, rendering
  // -------------------------------------------------------------------------
  function buildEngineFacets(engines) {
    const manufacturers = [...new Set(engines.map(e => e.manufacturer).filter(Boolean))].sort();
    const fuels = [...new Set(engines.map(e => e.fuel).filter(Boolean))].sort();
    return [
      { key: 'mf', label: 'Make', options: manufacturers.map(m => ({ value: m, label: m })) },
      { key: 'fuel', label: 'Fuel', options: fuels.map(f => ({ value: f, label: f })) },
      { key: 'disp', label: 'Displacement', options: [
        { value: 'lt15', label: '< 1.5L' },
        { value: '15to20', label: '1.5–2.0L' },
        { value: 'gt20', label: '2.0L+' }
      ] }
    ];
  }

  function buildVehicleFacets(vehicles) {
    const manufacturers = [...new Set(vehicles.map(v => v.manufacturer).filter(Boolean))].sort();
    const bodies = [...new Set((vehicles.flatMap(v => v.body_styles || [])))].sort();
    return [
      { key: 'mf', label: 'Make', options: manufacturers.map(m => ({ value: m, label: m })) },
      { key: 'body', label: 'Body', options: bodies.map(b => ({ value: b, label: b })) }
    ];
  }

  function filterEngines(engines, q) {
    return engines.filter(e => {
      if (q.mf && e.manufacturer !== q.mf) return false;
      if (q.fuel && e.fuel !== q.fuel) return false;
      if (q.disp) {
        const d = parseFloat(e.displacement_l);
        if (isNaN(d)) return false;
        if (q.disp === 'lt15' && !(d < 1.5)) return false;
        if (q.disp === '15to20' && !(d >= 1.5 && d <= 2.0)) return false;
        if (q.disp === 'gt20' && !(d > 2.0)) return false;
      }
      return true;
    });
  }

  function filterVehicles(vehicles, q) {
    return vehicles.filter(v => {
      if (q.mf && v.manufacturer !== q.mf) return false;
      if (q.body && !(v.body_styles || []).includes(q.body)) return false;
      return true;
    });
  }

  function renderChipRow(facets, currentQuery, baseHash) {
    const groups = facets.map(f => {
      const chips = f.options.map(opt => {
        const isActive = currentQuery[f.key] === opt.value;
        const nextQuery = { ...currentQuery };
        if (isActive) delete nextQuery[f.key];
        else nextQuery[f.key] = opt.value;
        const href = `${baseHash}${qs(nextQuery)}`;
        return `<a class="chip${isActive ? ' active' : ''}" href="${href}">${escape(opt.label)}</a>`;
      }).join('');
      return `<div class="chip-group"><span class="chip-group-label">${escape(f.label)}</span>${chips}</div>`;
    }).join('');

    const hasFilters = Object.keys(currentQuery).some(k => currentQuery[k]);
    const clear = hasFilters
      ? `<a class="chip clear" href="${baseHash}">× Clear filters</a>`
      : '';

    return `<div class="chips">${groups}${clear}</div>`;
  }

  function qs(obj) {
    const entries = Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '');
    if (!entries.length) return '';
    return '?' + entries.map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&');
  }

  // -------------------------------------------------------------------------
  // Helpers (shared)
  // -------------------------------------------------------------------------
  function garageBlurb(profile, vehicles) {
    if (!profile) return 'Create a profile to save your cars, log services, and get next-due reminders.';
    if (!vehicles.length) return `Hi, ${escape(profile.name || 'there')}. No cars saved yet — add your first vehicle.`;
    const names = vehicles.slice(0, 3).map((v) => escape(v.nickname || (Registry.getVehicle(v.vehicle_ref) || {}).name || 'car')).join(', ');
    return `Your cars: ${names}${vehicles.length > 3 ? ` +${vehicles.length - 3} more` : ''}.`;
  }

  function sectionHeader(label, seeAllHash) {
    const link = seeAllHash
      ? `<a href="${seeAllHash}" class="text-btn">View all →</a>`
      : '';
    return `<div class="section-title">
      <h2>${escape(label)}</h2>
      ${link}
    </div>`;
  }

  function engineTile(e) {
    const uses = (e.used_in || []).length;
    const verifiedAll = allTorqueVerified(e);
    const badge = verifiedAll
      ? '<span class="pill good">verified</span>'
      : '<span class="pill warn">some unverified</span>';
    return `<a class="card" href="#/engine/${encodeURIComponent(e.id)}">
      <h3><span>🔧</span> ${escape(e.name)}</h3>
      <p>${escape(e.manufacturer || '')} ${escape(e.displacement_l ? e.displacement_l + 'L' : '')} ${escape(e.configuration || '')} ${escape(e.valvetrain || '')}</p>
      <div class="badge-row">${badge} <span class="pill">${uses} car${uses === 1 ? '' : 's'}</span></div>
      <div class="card-meta">
        <span>${escape(e.years || '')}</span>
        <span>${escape(e.fuel || '')}</span>
      </div>
    </a>`;
  }

  function vehicleTile(v) {
    const count = (v.engine_options || []).length;
    return `<a class="card" href="#/vehicle/${encodeURIComponent(v.id)}">
      <h3><span>🚘</span> ${escape(v.manufacturer || '')} ${escape(v.name || '')} ${escape(v.generation ? '(' + v.generation + ')' : '')}</h3>
      <p>${escape(v.body_styles ? v.body_styles.join(', ') : '')}</p>
      <div class="card-meta">
        <span>${escape(v.years || '')}</span>
        <span>${count} engine option${count === 1 ? '' : 's'}</span>
      </div>
    </a>`;
  }

  function allTorqueVerified(engine) {
    if (!engine.torque_specs || !engine.torque_specs.length) return true;
    return engine.torque_specs.every((s) => s.verified !== false);
  }

  function escape(s) { return UI.escapeHtml(String(s || '')); }

  Views.portal = { render, renderLibrary, renderEngineList, renderVehicleList, renderSearch };
})();
