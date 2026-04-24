// =========================================================================
// Engine Bay — Engine detail view
// Data-driven render of an engine's spec sheet, procedures, torque table,
// maintenance schedule, and troubleshooting.
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  let state = { engineId: null, activeSection: 'overview' };

  async function render(engineId, { section = 'overview' } = {}) {
    state.engineId = engineId;
    state.activeSection = section;
    const engine = Registry.getEngine(engineId);
    if (!engine) {
      return html`
        <div class="empty">
          <span class="emoji">❓</span>
          <h3>Engine not found</h3>
          <p>No engine with id "<code>${engineId}</code>".</p>
          <p><a href="#/library/engines">Back to engines →</a></p>
        </div>
      `;
    }

    const vehicles = Registry.vehiclesForEngine(engineId);

    return html`
      ${raw(UI.crumb([
        { label: 'Portal', href: '#/' },
        { label: 'Library', href: '#/library' },
        { label: 'Engines', href: '#/library/engines' },
        { label: engine.name }
      ]))}

      <div class="page-header">
        <h1><span>🔧</span> ${engine.name}</h1>
        <p>${engine.manufacturer || ''} ${engine.displacement_l ? `${engine.displacement_l}L` : ''} ${engine.configuration || ''} ${engine.valvetrain || ''} · ${engine.years || ''}</p>
        <div class="badge-row mt-4">
          ${renderVerifiedBadge(engine)}
          ${vehicles.map(v => raw(
            `<a class="pill link" href="#/vehicle/${encodeURIComponent(v.id)}">${UI.escapeHtml(v.manufacturer || '')} ${UI.escapeHtml(v.name || '')} ${UI.escapeHtml(v.generation ? '(' + v.generation + ')' : '')}</a>`
          ))}
        </div>
      </div>

      <nav class="tabs" id="engineTabs" role="tablist">
        ${raw(renderTabs(engine, state.activeSection))}
      </nav>

      <div class="sections" id="engineSections">
        ${raw(renderOverview(engine))}
        ${raw(renderProcedures(engine))}
        ${raw(renderTorqueTable(engine))}
        ${raw(renderMaintenance(engine))}
        ${raw(renderTroubleshooting(engine))}
        ${raw(renderSources(engine))}
      </div>
    `;
  }

  function afterMount() {
    const tabs = document.getElementById('engineTabs');
    const sections = document.getElementById('engineSections');
    if (!tabs || !sections) return;

    activateSection(state.activeSection);

    tabs.querySelectorAll('.tab').forEach((t) => {
      t.addEventListener('click', () => {
        const id = t.getAttribute('data-section');
        activateSection(id);
        // Reflect in URL hash without re-dispatching.
        const base = `#/engine/${encodeURIComponent(state.engineId)}`;
        window.history.replaceState(null, '', `${base}?section=${encodeURIComponent(id)}`);
      });
    });

    // Quick-link cards: jump to procedures tab, then scroll to the referenced proc.
    document.querySelectorAll('[data-proc-ref]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const ref = el.getAttribute('data-proc-ref');
        if (!ref) return;
        setTimeout(() => {
          activateSection('procedures');
          const target = document.getElementById(ref);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    });
  }

  function activateSection(id) {
    const tabs = document.getElementById('engineTabs');
    const sections = document.getElementById('engineSections');
    if (!tabs || !sections) return;
    tabs.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('active', t.getAttribute('data-section') === id);
    });
    sections.querySelectorAll('section').forEach((s) => {
      s.classList.toggle('active', s.getAttribute('data-section') === id);
    });
    state.activeSection = id;
  }

  // ----- Renderers -----

  function renderTabs(engine, active) {
    const tabs = [
      { id: 'overview',        label: '📋 Overview' },
      { id: 'procedures',      label: '🛠️ Procedures' },
      { id: 'torque',          label: '🔩 Torque Specs' },
      { id: 'maintenance',     label: '📅 Maintenance' },
      { id: 'troubleshooting', label: '🔍 Troubleshooting' },
      { id: 'sources',         label: 'ℹ️ Sources' }
    ];
    return tabs.map(t =>
      `<button class="tab${t.id === active ? ' active' : ''}" data-section="${t.id}" role="tab">${UI.escapeHtml(t.label)}</button>`
    ).join('');
  }

  function renderVerifiedBadge(engine) {
    const specs = engine.torque_specs || [];
    if (!specs.length) return '';
    const unverified = specs.filter(s => s.verified === false).length;
    if (unverified === 0) return raw('<span class="pill good">all torque specs verified</span>');
    return raw(`<span class="pill warn">${unverified} torque spec${unverified === 1 ? '' : 's'} unverified</span>`);
  }

  function renderOverview(engine) {
    const s = engine.specs || {};
    const specItems = [
      ['Displacement',  s.displacement],
      ['Configuration', s.configuration],
      ['Bore × Stroke', s.bore_stroke],
      ['Compression',   s.compression_ratio],
      ['Power',         s.power],
      ['Torque',        s.torque],
      ['Firing Order',  s.firing_order],
      ['Fuel System',   s.fuel_system],
      ['Valvetrain',    s.valvetrain],
      ['Block',         s.block_material],
      ['Head',          s.head_material],
      ['Production',    s.production]
    ].filter(([, v]) => v);

    return `<section data-section="overview">
      ${engine.hero_image ? UI.renderHeroImage(engine.hero_image) : ''}

      <div class="specs">
        ${specItems.map(([k, v]) => `
          <div class="spec">
            <div class="spec-label">${UI.escapeHtml(k)}</div>
            <div class="spec-value">${UI.escapeHtml(v)}</div>
          </div>
        `).join('')}
      </div>

      ${(engine.overview_notes || []).map(n => `
        <div class="note">
          <span class="icon">${n.kind === 'warning' ? '⚠️' : 'ℹ️'}</span>
          <div><strong>${UI.escapeHtml(n.title || '')}</strong> ${UI.escapeHtml(n.text || '')}</div>
        </div>
      `).join('')}

      ${engine.diagrams && engine.diagrams.length ? `
        <h3 style="margin: 1.5rem 0 0.5rem; color: var(--accent-light);">Diagrams</h3>
        ${UI.renderImageGallery(engine.diagrams, { size: 'medium' })}
      ` : ''}

      <div class="grid" style="margin-top: 1.5rem;">
        ${(engine.quick_links || []).map(q => `
          <a class="card" href="#/engine/${encodeURIComponent(engine.id)}?section=procedures" data-proc-ref="${UI.escapeHtml(q.ref || '')}">
            <h3>${UI.escapeHtml(q.icon || '')} ${UI.escapeHtml(q.title)}</h3>
            <p>${UI.escapeHtml(q.description || '')}</p>
            <div class="card-meta">
              <span>${UI.escapeHtml(q.difficulty || '')}</span>
              <span>${UI.escapeHtml(q.time || '')}</span>
            </div>
          </a>
        `).join('')}
      </div>
    </section>`;
  }

  function renderProcedures(engine) {
    const procs = engine.procedures || [];
    if (!procs.length) {
      return `<section data-section="procedures"><div class="empty">No procedures documented yet.</div></section>`;
    }
    return `<section data-section="procedures">
      ${procs.map(renderProcedure).join('')}
    </section>`;
  }

  function renderProcedure(proc) {
    return `<div class="procedure" id="${UI.escapeHtml(proc.id || '')}">
      <h3><span>${UI.escapeHtml(proc.icon || '🛠️')}</span> ${UI.escapeHtml(proc.title || '')}</h3>
      ${proc.description ? `<p class="text-dim" style="margin-bottom: 1rem;">${UI.escapeHtml(proc.description)}</p>` : ''}
      ${proc.hero_image ? UI.renderHeroImage(proc.hero_image) : ''}
      ${proc.tools && proc.tools.length ? `
        <div class="tools-list">
          ${proc.tools.map(t => `<span class="tool-tag">${UI.escapeHtml(t)}</span>`).join('')}
        </div>
      ` : ''}
      ${proc.images && proc.images.length ? UI.renderImageGallery(proc.images) : ''}
      ${(proc.steps || []).map((s, i) => `
        <div class="step${s.important ? ' important' : ''}">
          <div class="step-number">${s.important ? '!' : String(i + 1)}</div>
          <div class="step-content">
            <strong>${UI.escapeHtml(s.title || '')}</strong>
            <p>${UI.renderStepText(s)}</p>
            ${s.images && s.images.length ? `<div class="step-images">${s.images.map(img => UI.renderImage(img, { size: 'thumb' })).join('')}</div>` : ''}
          </div>
        </div>
      `).join('')}
      ${(proc.warnings || []).map(w => `
        <div class="warning">
          <span class="icon">⚠️</span>
          <div><strong>${UI.escapeHtml(w.title || 'Warning:')}</strong> ${UI.escapeHtml(w.text || '')}</div>
        </div>
      `).join('')}
    </div>`;
  }

  function renderTorqueTable(engine) {
    const specs = engine.torque_specs || [];
    if (!specs.length) {
      return `<section data-section="torque"><div class="empty">No torque specs yet.</div></section>`;
    }
    return `<section data-section="torque">
      <p class="text-dim" style="margin-bottom: 1rem;">All values sourced from service manuals when the "verified" pill is green. Orange pills indicate values still pending FSM confirmation.</p>
      <table class="torque-table">
        <thead>
          <tr>
            <th>Component</th>
            <th>Nm</th>
            <th>kg·m</th>
            <th>ft-lb</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${specs.map(UI.renderTorqueRow).join('')}
        </tbody>
      </table>
    </section>`;
  }

  function renderMaintenance(engine) {
    const items = engine.maintenance || [];
    if (!items.length) {
      return `<section data-section="maintenance"><div class="empty">No maintenance schedule yet.</div></section>`;
    }
    return `<section data-section="maintenance">
      <div class="grid">
        ${items.map(m => `
          <div class="card" style="cursor: default;">
            <h3>${UI.escapeHtml(m.interval || '')}</h3>
            <p>${(m.tasks || []).map(t => `• ${UI.escapeHtml(t)}`).join('<br>')}</p>
            <div class="card-meta">
              <span>${UI.escapeHtml(m.category || '')}</span>
              <span>${UI.escapeHtml(m.priority || '')}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </section>`;
  }

  function renderTroubleshooting(engine) {
    const issues = engine.troubleshooting || [];
    if (!issues.length) {
      return `<section data-section="troubleshooting"><div class="empty">No troubleshooting entries yet.</div></section>`;
    }
    return `<section data-section="troubleshooting">
      <div class="grid">
        ${issues.map(t => `
          <div class="card" style="cursor: default;">
            <h3>${UI.escapeHtml(t.icon || '🔎')} ${UI.escapeHtml(t.symptom || '')}</h3>
            <p><strong>Cause:</strong> ${UI.escapeHtml(t.cause || '')}<br><strong>Fix:</strong> ${UI.escapeHtml(t.fix || '')}</p>
          </div>
        `).join('')}
      </div>
    </section>`;
  }

  function renderSources(engine) {
    const sources = engine.sources || [];
    const specSources = collectSpecSources(engine);
    return `<section data-section="sources">
      <div class="note">
        <span class="icon">ℹ️</span>
        <div>
          <strong>Citation policy:</strong> torque and procedure data should be traceable. When we can't cite a Factory Service Manual page, the spec is tagged <em>unverified</em> until we can.
        </div>
      </div>

      ${sources.length ? `
        <h3 style="margin: 1.5rem 0 0.5rem; color: var(--accent-light);">Primary sources</h3>
        <ul style="padding-left: 1.25rem;">
          ${sources.map(s => `<li>${UI.escapeHtml(s)}</li>`).join('')}
        </ul>
      ` : ''}

      ${specSources.length ? `
        <h3 style="margin: 1.5rem 0 0.5rem; color: var(--accent-light);">Per-spec references</h3>
        <table class="torque-table">
          <thead><tr><th>Component</th><th>Source</th><th>Status</th></tr></thead>
          <tbody>
            ${specSources.map(s => `
              <tr>
                <td>${UI.escapeHtml(s.component)}</td>
                <td class="text-sm">${UI.escapeHtml(s.source || '—')}</td>
                <td>${s.verified ? '<span class="pill good">verified</span>' : '<span class="pill warn">unverified</span>'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
    </section>`;
  }

  function collectSpecSources(engine) {
    return (engine.torque_specs || []).map(s => ({
      component: s.component,
      source: s.source && s.source.ref ? s.source.ref : '',
      verified: s.verified !== false
    }));
  }

  Views.engine = { render, afterMount };
})();
