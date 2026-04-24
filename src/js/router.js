// =========================================================================
// Engine Bay — Hash router
// Hash-based so it works from file://, GitHub Pages (no server rewrite needed),
// and inside installed PWA contexts identically. One tiny pattern matcher.
// =========================================================================

(function () {
  const routes = [];
  let notFoundHandler = null;
  let beforeEach = null;

  // Patterns like "#/engine/:id" or "#/vehicle/:id/section/:sec"
  function addRoute(pattern, handler) {
    const keys = [];
    const regex = new RegExp(
      '^' + pattern.replace(/:[a-z0-9_]+/gi, (m) => {
        keys.push(m.slice(1));
        return '([^/?#]+)';
      }) + '/?$'
    );
    routes.push({ pattern, regex, keys, handler });
  }

  function setNotFound(handler) { notFoundHandler = handler; }
  function setBeforeEach(fn) { beforeEach = fn; }

  function currentHash() {
    return window.location.hash || '#/';
  }

  function parseQuery(hash) {
    const qIdx = hash.indexOf('?');
    if (qIdx < 0) return {};
    const qs = hash.slice(qIdx + 1);
    const out = {};
    qs.split('&').forEach((pair) => {
      if (!pair) return;
      const [k, v] = pair.split('=').map(decodeURIComponent);
      out[k] = v === undefined ? '' : v;
    });
    return out;
  }

  function stripQuery(hash) {
    const qIdx = hash.indexOf('?');
    return qIdx < 0 ? hash : hash.slice(0, qIdx);
  }

  async function dispatch() {
    const hash = currentHash();
    const cleanHash = stripQuery(hash);
    const query = parseQuery(hash);

    if (typeof beforeEach === 'function') {
      beforeEach({ hash: cleanHash, query });
    }

    for (const r of routes) {
      const m = cleanHash.match(r.regex);
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        try {
          await r.handler({ params, query, hash: cleanHash });
        } catch (e) {
          console.error('Route handler error', e);
          if (window.UI) UI.toast('Something went wrong loading this page', 'error');
        }
        updateActiveNav(cleanHash);
        window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
        return;
      }
    }

    if (notFoundHandler) {
      await notFoundHandler({ hash: cleanHash, query });
    }
    updateActiveNav(cleanHash);
  }

  function updateActiveNav(hash) {
    document.querySelectorAll('[data-match]').forEach((el) => {
      const re = new RegExp(el.getAttribute('data-match'));
      if (re.test(hash)) el.classList.add('active');
      else el.classList.remove('active');
    });
  }

  function navigate(hash) {
    if (!hash.startsWith('#')) hash = '#' + hash;
    if (hash === currentHash()) dispatch();
    else window.location.hash = hash;
  }

  function start() {
    window.addEventListener('hashchange', dispatch);
    // Intercept clicks on [data-route] buttons
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-route]');
      if (!t) return;
      e.preventDefault();
      navigate(t.getAttribute('data-route'));
    });
    dispatch();
  }

  window.Router = { addRoute, setNotFound, setBeforeEach, start, navigate, currentHash };
})();
