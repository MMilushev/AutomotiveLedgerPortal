// =========================================================================
// Engine Bay — Profile view
// Minimal profile (name + preferences), plus export / import of all data.
// =========================================================================

(function () {
  window.Views = window.Views || {};
  const html = (s, ...v) => UI.html(s, ...v);
  const raw = UI.raw;

  async function render() {
    const profile = await DB.getProfile();
    const cars = await DB.listVehicles();
    const ledger = await DB.listLedger();
    const storageName = DB.isIDB ? 'IndexedDB' : 'localStorage';

    return html`
      ${raw(UI.crumb([{ label: 'Portal', href: '#/' }, { label: 'Profile' }]))}
      <div class="page-header">
        <h1><span>👤</span> Profile & Settings</h1>
        <p>Everything here stays on this device unless you export it.</p>
      </div>

      <h2 style="font-size: 1.2rem; margin-bottom: 0.75rem;">Identity</h2>
      <form id="profileForm" class="stack" style="margin-bottom: 2rem;">
        <div class="form-row">
          <label for="name">Display name</label>
          <input id="name" value="${UI.escapeHtml(profile ? profile.name || '' : '')}" placeholder="How should we greet you?">
        </div>
        <div class="form-actions">
          <button type="submit" class="pill-btn">Save profile</button>
        </div>
      </form>

      <h2 style="font-size: 1.2rem; margin-bottom: 0.75rem;">Backup & sync</h2>
      <div class="note">
        <span class="icon">ℹ️</span>
        <div>
          This app is offline-only. To move data between devices, export the JSON file here and import it on the other device. If you save the file into your synced folder (Google Drive, OneDrive, etc.), it'll ride along automatically.
        </div>
      </div>

      <div class="row" style="margin: 1rem 0 2rem;">
        <button id="exportBtn" class="pill-btn">⬇️ Export my data</button>
        <button id="importBtn" class="pill-btn ghost">⬆️ Import from file</button>
        <input id="importFile" type="file" accept="application/json" class="hidden">
      </div>

      <h2 style="font-size: 1.2rem; margin-bottom: 0.75rem;">Statistics</h2>
      <div class="kv-list" style="margin-bottom: 2rem;">
        <div class="kv-item"><span class="k">Cars</span><span class="v">${cars.length}</span></div>
        <div class="kv-item"><span class="k">Ledger entries</span><span class="v">${ledger.length}</span></div>
        <div class="kv-item"><span class="k">Storage</span><span class="v">${storageName}</span></div>
        <div class="kv-item"><span class="k">App version</span><span class="v">v${Updater.version}</span></div>
      </div>

      <h2 style="font-size: 1.2rem; margin-bottom: 0.75rem;">Updates</h2>
      <div class="row">
        <button id="checkBtn" class="pill-btn ghost">🔄 Check for updates</button>
      </div>
      <p class="text-dim text-sm" style="margin-top: 0.5rem;">Updates come from your hosted GitHub Pages site. In file:// mode, updates don't apply — open the hosted version for new releases.</p>

      <h2 style="font-size: 1.2rem; margin: 2rem 0 0.75rem;">Danger zone</h2>
      <div class="row">
        <button id="wipeBtn" class="pill-btn danger">🗑️ Wipe all local data</button>
      </div>
    `;
  }

  function afterMount() {
    const pForm = document.getElementById('profileForm');
    pForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      await DB.saveProfile({ name });
      UI.toast('Profile saved', 'success');
    });

    document.getElementById('exportBtn')?.addEventListener('click', async () => {
      const bundle = await DB.exportAll();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const today = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `engine-bay-${today}.json`;
      a.click();
      URL.revokeObjectURL(url);
      UI.toast('Export ready', 'success');
    });

    const importInput = document.getElementById('importFile');
    document.getElementById('importBtn')?.addEventListener('click', () => importInput?.click());
    importInput?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const bundle = JSON.parse(text);
        if (!bundle || bundle.schema !== 'engine-bay.v1') {
          if (!confirm('This file doesn\'t look like an Engine Bay export. Import anyway?')) return;
        }
        if (!confirm('This will replace your current data. Continue?')) return;
        await DB.importAll(bundle, { replace: true });
        UI.toast('Imported', 'success');
        Router.navigate('#/profile');
      } catch (err) {
        console.error(err);
        UI.toast('Import failed — is the file valid JSON?', 'error');
      }
    });

    document.getElementById('checkBtn')?.addEventListener('click', () => Updater.checkNow());

    document.getElementById('wipeBtn')?.addEventListener('click', async () => {
      if (!confirm('This will delete your profile, cars, and service log on this device. Continue?')) return;
      if (!confirm('Really delete everything? This cannot be undone.')) return;
      try {
        const cars = await DB.listVehicles();
        for (const c of cars) await DB.deleteVehicle(c.id);
        await DB.saveProfile({ name: '' });
        try { localStorage.removeItem('engine-bay:data'); } catch (e) {}
        UI.toast('Local data wiped', 'info');
        Router.navigate('#/');
      } catch (err) {
        console.error(err);
        UI.toast('Wipe failed', 'error');
      }
    });
  }

  Views.profile = { render, afterMount };
})();
