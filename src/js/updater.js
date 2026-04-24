// =========================================================================
// Engine Bay — PWA updater
// Registers the service worker (when possible), exposes a "Check for updates"
// trigger, and shows the banner when a new SW version is waiting.
// =========================================================================

(function () {
  const APP_VERSION = '0.1.0'; // displayed in sidenav; bump with releases

  let registration = null;

  async function init() {
    const versionEl = document.getElementById('versionLabel');
    if (versionEl) versionEl.textContent = APP_VERSION;

    // file:// cannot register a service worker — that's fine, app still works,
    // it just won't cache or auto-update.
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') {
      wireCheckButton(false);
      return;
    }

    try {
      registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });

      // Something already waiting to activate?
      if (registration.waiting) promptForUpdate();

      registration.addEventListener('updatefound', () => {
        const nw = registration.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            promptForUpdate();
          }
        });
      });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (window.__eb_reloading) return;
        window.__eb_reloading = true;
        window.location.reload();
      });

      wireCheckButton(true);
    } catch (e) {
      console.warn('Service worker registration failed', e);
      wireCheckButton(false);
    }
  }

  function promptForUpdate() {
    const banner = document.getElementById('updateBanner');
    if (banner) banner.classList.remove('hidden');
  }

  async function checkNow() {
    if (!registration) {
      if (window.UI) UI.toast('Offline mode — updates require the hosted version', 'info');
      return;
    }
    try {
      if (window.UI) UI.toast('Checking for updates…', 'info', 1400);
      await registration.update();
      // Give the browser a moment to evaluate
      setTimeout(() => {
        if (!registration.waiting) {
          if (window.UI) UI.toast('You’re up to date.', 'success');
        }
      }, 1800);
    } catch (e) {
      console.warn('Update check failed', e);
      if (window.UI) UI.toast('Update check failed — offline?', 'error');
    }
  }

  function applyUpdate() {
    if (registration && registration.waiting) {
      registration.waiting.postMessage('SKIP_WAITING');
    } else {
      window.location.reload();
    }
  }

  function dismissUpdate() {
    const banner = document.getElementById('updateBanner');
    if (banner) banner.classList.add('hidden');
  }

  function wireCheckButton(enabled) {
    const btn = document.getElementById('checkUpdateBtn');
    if (btn) {
      btn.addEventListener('click', (e) => { e.preventDefault(); checkNow(); });
      if (!enabled) btn.title = 'Updates unavailable in file:// mode';
    }
    const apply = document.getElementById('applyUpdateBtn');
    if (apply) apply.addEventListener('click', applyUpdate);
    const dismiss = document.getElementById('dismissUpdateBtn');
    if (dismiss) dismiss.addEventListener('click', dismissUpdate);
  }

  window.Updater = { init, checkNow, applyUpdate, version: APP_VERSION };
})();
