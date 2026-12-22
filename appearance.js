/* OrgVault — aspect personalizat: accent, densitate, dimensiune text.
   Folosit de fereastra principală și de sticky; setările stau în localStorage
   ('orgvault.appearance') și se aplică live în toate ferestrele. */
(function (global) {
  'use strict';
  var KEY = 'orgvault.appearance';
  var ACCENTS = [
    { id: 'violet', hex: '#a882ff', ro: 'Violet', en: 'Violet' },
    { id: 'blue', hex: '#5b9dff', ro: 'Albastru', en: 'Blue' },
    { id: 'teal', hex: '#2dbfae', ro: 'Turcoaz', en: 'Teal' },
    { id: 'green', hex: '#6fbf73', ro: 'Verde', en: 'Green' },
    { id: 'amber', hex: '#e0a03a', ro: 'Chihlimbar', en: 'Amber' },
    { id: 'coral', hex: '#f2776a', ro: 'Coral', en: 'Coral' },
    { id: 'rose', hex: '#ef6fa5', ro: 'Roz', en: 'Rose' }
  ];
  var FONTS = { inter: '', nunito: '"Nunito Sans Variable","Segoe UI",system-ui,sans-serif', system: '"Segoe UI",system-ui,-apple-system,Arial,sans-serif' };
  var FS_MIN = 12, FS_MAX = 20, FS_DEFAULT = 14;

  function get() {
    var o = { accent: '', density: 'standard', fs: 0, font: 'inter' };
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (s && typeof s === 'object') {
        if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) o.accent = s.accent.toLowerCase();
        if (s.density === 'compact' || s.density === 'spacious') o.density = s.density;
        if (s.font === 'nunito' || s.font === 'system') o.font = s.font;
        var f = parseInt(s.fs, 10);
        if (f >= FS_MIN && f <= FS_MAX) o.fs = f;
      }
    } catch (e) { /* noop */ }
    return o;
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* noop */ } }

  function rgb(h) { h = String(h || '').trim(); var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h); if (!m) return null; var x = m[1]; if (x.length === 3) x = x.replace(/./g, '$&$&'); return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function lum(c) { var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function ratio(a, b) { var l1 = lum(a), l2 = lum(b); if (l1 < l2) { var t = l1; l1 = l2; l2 = t; } return (l1 + 0.05) / (l2 + 0.05); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* Accentul ales se ajustează automat ca să rămână lizibil pe tema curentă (≥ 4.5:1). */
  function derive(pick, panelHex) {
    var base = rgb(pick), panel = rgb(panelHex) || [30, 30, 30];
    if (!base) return null;
    var toward = lum(panel) > 0.4 ? [0, 0, 0] : [255, 255, 255], a = base, i = 0;
    while (ratio(a, panel) < 4.5 && i++ < 30) a = mix(a, toward, 0.06);
    var b = a, white = [255, 255, 255], j = 0;
    while (ratio(b, white) < 4.5 && j++ < 40) b = mix(b, [0, 0, 0], 0.05);
    return { accent: hex(a), accent2: hex(b), on: '#ffffff' };
  }

  function apply() {
    var root = document.documentElement, o = get();
    if (FONTS[o.font]) root.style.setProperty('--ui-font', FONTS[o.font]); else root.style.removeProperty('--ui-font');
    if (o.density === 'standard') root.removeAttribute('data-density'); else root.setAttribute('data-density', o.density);
    if (o.fs) {
      root.style.setProperty('--content-fs', o.fs + 'px');
      root.style.setProperty('--editor-fs', Math.max(11, o.fs - 0.5) + 'px');
    } else { root.style.removeProperty('--content-fs'); root.style.removeProperty('--editor-fs'); }
    ['--accent', '--accent2', '--on-accent'].forEach(function (p) { root.style.removeProperty(p); });
    if (!o.accent) return;
    var panel = ''; try { panel = getComputedStyle(root).getPropertyValue('--panel'); } catch (e) { /* noop */ }
    var d = derive(o.accent, panel);
    if (!d) return;
    root.style.setProperty('--accent', d.accent);
    root.style.setProperty('--accent2', d.accent2);
    root.style.setProperty('--on-accent', d.on);
  }
  function set(patch) { var o = get(); Object.keys(patch || {}).forEach(function (k) { o[k] = patch[k]; }); save(o); apply(); return get(); }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* noop */ } apply(); }

  global.OVAppearance = { ACCENTS: ACCENTS, FS_MIN: FS_MIN, FS_MAX: FS_MAX, FS_DEFAULT: FS_DEFAULT, get: get, set: set, reset: reset, apply: apply, derive: derive };

  apply();
  /* sincronizare între ferestre (principal ↔ sticky) */
  global.addEventListener('storage', function (ev) {
    if (ev.key === 'orgvault.theme') {
      try { var th = localStorage.getItem('orgvault.theme'); if (th) document.documentElement.setAttribute('data-theme', th); } catch (e) { /* noop */ }
      apply();
    } else if (ev.key === KEY) apply();
  });
})(window);
