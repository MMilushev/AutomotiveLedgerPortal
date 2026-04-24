// =========================================================================
// Engine Bay — Boot
// Wires routes, initialises DB + updater, and hands off to views.
// =========================================================================

(async function () {
  // ---- Init storage + updater (in parallel) ----
  await Promise.all([
    DB.init(),
    Updater.init()
  ]);

  // Lightbox is lazy — single instance mounted on first use.
  UI.initLightbox();

  const view = document.getElementById('view');
  const shell = document.getElementById('app');

  function renderInto(markup) {
    UI.render(view, markup);
    shell.removeAttribute('data-loading');
  }

  // ---- Routes ----
  Router.addRoute('#/', async () => {
    renderInto(await Views.portal.render());
  });

  Router.addRoute('#/library', async ({ query }) => {
    renderInto(await Views.portal.renderLibrary({}, { query: query || {} }));
  });

  Router.addRoute('#/library/engines', async ({ query }) => {
    renderInto(await Views.portal.renderEngineList({}, { query: query || {} }));
  });

  Router.addRoute('#/library/vehicles', async ({ query }) => {
    renderInto(await Views.portal.renderVehicleList({}, { query: query || {} }));
  });

  Router.addRoute('#/engine/:id', async ({ params, query }) => {
    UI.pushRecent('engine', params.id);
    renderInto(await Views.engine.render(params.id, { section: query.section || 'overview' }));
    Views.engine.afterMount();
  });

  Router.addRoute('#/vehicle/:id', async ({ params }) => {
    UI.pushRecent('vehicle', params.id);
    renderInto(await Views.vehicle.render(params.id));
  });

  Router.addRoute('#/garage', async () => {
    renderInto(await Views.garage.render());
    Views.garage.afterMount();
  });

  Router.addRoute('#/garage/add', async ({ query }) => {
    renderInto(await Views.garage.renderAddForm({ preselectVehicle: query.v }));
    Views.garage.afterAddMount();
  });

  Router.addRoute('#/garage/:id', async ({ params }) => {
    renderInto(await Views.garage.renderOne(params.id));
    Views.garage.afterOneMount();
  });

  Router.addRoute('#/garage/:id/edit', async ({ params }) => {
    renderInto(await Views.garage.renderEditForm(params.id));
    Views.garage.afterEditMount();
  });

  Router.addRoute('#/ledger/:vehicleId', async ({ params }) => {
    renderInto(await Views.ledger.render(params.vehicleId));
    Views.ledger.afterMount();
  });

  Router.addRoute('#/ledger/:vehicleId/add', async ({ params }) => {
    renderInto(await Views.ledger.renderAddForm(params.vehicleId));
    Views.ledger.afterAddMount();
  });

  Router.addRoute('#/profile', async () => {
    renderInto(await Views.profile.render());
    Views.profile.afterMount();
  });

  Router.addRoute('#/search', async ({ query }) => {
    renderInto(await Views.portal.renderSearch(query.q || ''));
  });

  Router.setNotFound(async ({ hash }) => {
    renderInto(UI.html`
      <div class="empty">
        <span class="emoji">🤔</span>
        <h3>Nothing here</h3>
        <p>No page matches <code>${hash}</code>.</p>
        <p><a href="#/">Back to the portal →</a></p>
      </div>
    `);
  });

  // ---- Global search ----
  const searchInput = document.getElementById('globalSearch');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        if (!q) return;
        Router.navigate('#/search?q=' + encodeURIComponent(q));
      }
      if (e.key === 'Escape') {
        searchInput.value = '';
        searchInput.blur();
      }
    });
  }

  Router.start();
})();
