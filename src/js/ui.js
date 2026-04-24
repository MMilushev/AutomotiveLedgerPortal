// =========================================================================
// Engine Bay — UI helpers
// Tagged template literal for safe(-ish) HTML, render helper, toasts,
// formatters for torque specs and units. No framework deps.
// =========================================================================

(function () {
  // ----- html`` tagged template: auto-escapes interpolations -----
  // Pass an object with { raw: '...safeHTML...' } to opt out of escaping.
  function html(strings, ...values) {
    let out = '';
    for (let i = 0; i < strings.length; i++) {
      out += strings[i];
      if (i < values.length) out += renderValue(values[i]);
    }
    return out;
  }

  function renderValue(v) {
    if (v === null || v === undefined || v === false) return '';
    if (Array.isArray(v)) return v.map(renderValue).join('');
    if (typeof v === 'object' && typeof v.raw === 'string') return v.raw;
    return escapeHtml(String(v));
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => (
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;'
    ));
  }

  // Wrap already-safe HTML to skip escaping in html``.
  function raw(s) { return { raw: String(s) }; }

  // Render into an element.
  function render(el, markup) {
    el.innerHTML = markup;
  }

  // ----- Toasts -----
  function toast(message, type = 'info', ms = 2600) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s';
      setTimeout(() => el.remove(), 250);
    }, ms);
  }

  // ----- Formatters -----

  // Format Nm value range: {nm: 40} or {nm_min: 40, nm_max: 50} -> "40–50 Nm"
  function fmtNmRange(o) {
    if (typeof o.nm === 'number') return `${num(o.nm)} Nm`;
    if (typeof o.nm_min === 'number' && typeof o.nm_max === 'number') {
      if (o.nm_min === o.nm_max) return `${num(o.nm_min)} Nm`;
      return `${num(o.nm_min)}–${num(o.nm_max)} Nm`;
    }
    return '';
  }

  function fmtAngleRange(o) {
    if (typeof o.deg === 'number') return `+${o.deg}°`;
    if (typeof o.deg_min === 'number' && typeof o.deg_max === 'number') {
      if (o.deg_min === o.deg_max) return `+${o.deg_min}°`;
      return `+${o.deg_min}–${o.deg_max}°`;
    }
    return '';
  }

  function num(n) {
    if (Number.isInteger(n)) return String(n);
    return String(Math.round(n * 10) / 10);
  }

  // Convert Nm -> ft-lb (1 Nm = 0.7376 ft-lb)
  function nmToFtLb(nm) { return nm * 0.737562; }
  // Convert Nm -> kg·m (1 Nm = 0.10197 kg·m)
  function nmToKgm(nm)  { return nm * 0.101972; }

  function fmtFtLbRange(o) {
    if (typeof o.nm === 'number') return `${num(nmToFtLb(o.nm))} ft-lb`;
    if (typeof o.nm_min === 'number' && typeof o.nm_max === 'number') {
      return `${num(nmToFtLb(o.nm_min))}–${num(nmToFtLb(o.nm_max))} ft-lb`;
    }
    return '';
  }

  function fmtKgmRange(o) {
    if (typeof o.nm === 'number') return num(nmToKgm(o.nm));
    if (typeof o.nm_min === 'number' && typeof o.nm_max === 'number') {
      return `${num(nmToKgm(o.nm_min))}–${num(nmToKgm(o.nm_max))}`;
    }
    return '';
  }

  // Render a multi-stage torque spec as inline HTML (for use inside procedures).
  function renderTorqueInline(spec) {
    if (!spec) return '';
    const parts = [];
    const unverified = spec.verified === false ? ' unverified' : '';
    if (Array.isArray(spec.stages) && spec.stages.length) {
      spec.stages.forEach((s, i) => {
        if (s.action === 'loosen_all') {
          parts.push('→ loosen all');
        } else if (typeof s.deg_min === 'number' || typeof s.deg === 'number') {
          parts.push(fmtAngleRange(s));
        } else {
          parts.push(fmtNmRange(s));
        }
      });
    } else {
      parts.push(fmtNmRange(spec));
      const a = fmtAngleRange(spec);
      if (a) parts.push(a);
    }
    const verifyTitle = spec.verified === false
      ? 'Unverified — pending FSM confirmation'
      : (spec.source && spec.source.ref ? `Source: ${spec.source.ref}` : 'Verified');
    return `<span class="torque-value${unverified}" title="${escapeHtml(verifyTitle)}">${escapeHtml(parts.join(' '))}</span>`;
  }

  // Render a full row for the torque table: component -> stages in Nm / kg·m / ft-lb
  function renderTorqueRow(spec) {
    const unverified = spec.verified === false ? ' unverified' : '';
    let nmText, kgmText, ftLbText;
    if (Array.isArray(spec.stages) && spec.stages.length) {
      const parts = spec.stages.map((s) => {
        if (s.action === 'loosen_all') return '→ loosen';
        if (typeof s.deg_min === 'number' || typeof s.deg === 'number') return fmtAngleRange(s);
        return fmtNmRange(s);
      });
      nmText = parts.join(' ');
      kgmText = spec.stages.map((s) => {
        if (s.action === 'loosen_all') return '→';
        if (typeof s.deg_min === 'number' || typeof s.deg === 'number') return fmtAngleRange(s);
        return fmtKgmRange(s);
      }).join(' ');
      ftLbText = spec.stages.map((s) => {
        if (s.action === 'loosen_all') return '→';
        if (typeof s.deg_min === 'number' || typeof s.deg === 'number') return fmtAngleRange(s);
        return fmtFtLbRange(s).replace(' ft-lb', '');
      }).join(' ');
    } else {
      nmText = fmtNmRange(spec) + (fmtAngleRange(spec) ? ' ' + fmtAngleRange(spec) : '');
      kgmText = fmtKgmRange(spec);
      ftLbText = fmtFtLbRange(spec).replace(' ft-lb', '');
    }
    const sourceTitle = spec.verified === false
      ? 'Unverified — pending FSM confirmation'
      : (spec.source && spec.source.ref ? `Source: ${spec.source.ref}` : 'Verified');
    const unverifiedPill = spec.verified === false
      ? ' <span class="pill warn" title="Needs FSM verification">unverified</span>'
      : '';
    return `<tr>
      <td>${escapeHtml(spec.component || '')}${unverifiedPill}</td>
      <td><span class="torque-value${unverified}" title="${escapeHtml(sourceTitle)}">${escapeHtml(nmText)}</span></td>
      <td>${escapeHtml(kgmText)}</td>
      <td>${escapeHtml(ftLbText)}</td>
      <td class="text-sm text-dim">${escapeHtml(spec.notes || '')}</td>
    </tr>`;
  }

  // Render a procedure step's description, turning {{component}} placeholders
  // into inline torque values. E.g. body = "Torque to {{drain_plug}}." and the
  // step has torque_refs: { drain_plug: <spec> }.
  function renderStepText(step) {
    let text = escapeHtml(step.text || '');
    const refs = step.torque_refs || {};
    text = text.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (match, key) => {
      const spec = refs[key];
      return spec ? renderTorqueInline(spec) : match;
    });
    return text;
  }

  // Date formatter — keeps ISO short format (YYYY-MM-DD) in UI.
  function fmtDate(d) {
    try {
      const dt = (d instanceof Date) ? d : new Date(d);
      if (Number.isNaN(dt.getTime())) return String(d || '');
      return dt.toISOString().slice(0, 10);
    } catch (e) { return String(d || ''); }
  }

  function fmtMileage(km) {
    if (km === null || km === undefined || km === '') return '—';
    const n = Number(km);
    if (!Number.isFinite(n)) return String(km);
    return `${n.toLocaleString()} km`;
  }

  // Simple tag helper for breadcrumbs, etc.
  function crumb(items) {
    const links = items.map((it, i) => {
      const sep = i > 0 ? '<span class="crumb-sep">›</span>' : '';
      if (it.href) return `${sep}<a href="${escapeHtml(it.href)}">${escapeHtml(it.label)}</a>`;
      return `${sep}<span>${escapeHtml(it.label)}</span>`;
    }).join('');
    return `<div class="crumbs">${links}</div>`;
  }

  // =========================================================================
  // Image helpers
  // =========================================================================

  // An "image object" has shape:
  //   { src, alt?, caption?, credit?, license?, placeholder? }
  // When `placeholder: true`, we render a "photo wanted" tile instead of <img>.
  function renderImage(img, { size = 'thumb', className = '' } = {}) {
    if (!img) return '';
    if (img.placeholder) {
      return `<div class="img-tile placeholder ${size} ${className}" title="${escapeHtml(img.caption || 'Photo wanted')}">
        <span class="img-placeholder-icon">📷</span>
        <span class="img-placeholder-text">${escapeHtml(img.caption || 'Photo wanted')}</span>
      </div>`;
    }
    const credit = img.credit ? `<span class="img-credit">${escapeHtml(img.credit)}${img.license ? ' · ' + escapeHtml(img.license) : ''}</span>` : '';
    const caption = img.caption ? `<span class="img-caption">${escapeHtml(img.caption)}</span>` : '';
    return `<figure class="img-tile ${size} ${className}" data-img-src="${escapeHtml(img.src)}" data-img-caption="${escapeHtml(img.caption || '')}" data-img-credit="${escapeHtml(img.credit || '')}">
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || img.caption || '')}" loading="lazy">
      ${caption || credit ? `<figcaption>${caption}${credit}</figcaption>` : ''}
    </figure>`;
  }

  function renderImageGallery(images, opts = {}) {
    const arr = (images || []).filter(Boolean);
    if (!arr.length) return '';
    return `<div class="img-gallery">${arr.map(i => renderImage(i, opts)).join('')}</div>`;
  }

  function renderHeroImage(img) {
    if (!img) return '';
    if (img.placeholder) {
      return `<div class="img-hero placeholder" title="${escapeHtml(img.caption || 'Photo wanted')}">
        <span class="img-placeholder-icon">📷</span>
        <span class="img-placeholder-text">${escapeHtml(img.caption || 'Hero image wanted')}</span>
      </div>`;
    }
    const credit = img.credit ? `<span class="img-credit">${escapeHtml(img.credit)}${img.license ? ' · ' + escapeHtml(img.license) : ''}</span>` : '';
    const caption = img.caption ? `<span class="img-caption">${escapeHtml(img.caption)}</span>` : '';
    return `<figure class="img-hero" data-img-src="${escapeHtml(img.src)}" data-img-caption="${escapeHtml(img.caption || '')}" data-img-credit="${escapeHtml(img.credit || '')}">
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || img.caption || '')}" loading="lazy">
      ${caption || credit ? `<figcaption>${caption}${credit}</figcaption>` : ''}
    </figure>`;
  }

  // Lightbox — single instance, mounted on first use.
  function initLightbox() {
    if (document.getElementById('lightbox')) return;
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.className = 'lightbox hidden';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Close">✕</button>
      <div class="lightbox-inner">
        <img id="lightboxImg" alt="">
        <div class="lightbox-meta">
          <div id="lightboxCaption"></div>
          <div id="lightboxCredit" class="text-sm text-dim"></div>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    const close = () => lb.classList.add('hidden');
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox-close')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.classList.contains('hidden')) close(); });

    // Delegate clicks on any figure with data-img-src to open the lightbox.
    document.addEventListener('click', (e) => {
      const fig = e.target.closest('[data-img-src]');
      if (!fig) return;
      const src = fig.getAttribute('data-img-src');
      if (!src) return;
      e.preventDefault();
      document.getElementById('lightboxImg').src = src;
      document.getElementById('lightboxCaption').textContent = fig.getAttribute('data-img-caption') || '';
      document.getElementById('lightboxCredit').textContent = fig.getAttribute('data-img-credit') || '';
      lb.classList.remove('hidden');
    });
  }

  // =========================================================================
  // Recently viewed (small localStorage helper)
  // =========================================================================
  const RECENT_KEY = 'engine-bay:recent';
  const RECENT_MAX = 10;

  function pushRecent(type, id) {
    if (!type || !id) return;
    try {
      const arr = readRecent();
      const filtered = arr.filter(r => !(r.type === type && r.id === id));
      filtered.unshift({ type, id, ts: Date.now() });
      localStorage.setItem(RECENT_KEY, JSON.stringify(filtered.slice(0, RECENT_MAX)));
    } catch (e) { /* quota, disabled storage, etc. */ }
  }

  function readRecent() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function clearRecent() {
    try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
  }

  // Expose
  window.UI = {
    html, render, raw, escapeHtml, toast,
    fmtNmRange, fmtAngleRange, fmtKgmRange, fmtFtLbRange,
    renderTorqueInline, renderTorqueRow, renderStepText,
    fmtDate, fmtMileage, crumb,
    renderImage, renderImageGallery, renderHeroImage, initLightbox,
    pushRecent, readRecent, clearRecent
  };
})();
