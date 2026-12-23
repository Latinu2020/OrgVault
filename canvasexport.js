/* OrgVault Canvas — export: tabla devine o pagină HTML de sine stătătoare (PDF, tipărire) sau o imagine PNG. */
(function (global) {
  'use strict';
  var M = global.CanvasModel;
  // Fundal alb: culorile temei deschise, pe hârtie albă.
  var WHITE = 'html{--bg:#fff!important;--panel:#fff!important;--preview-bg:#fff!important;--text:#1f2430!important;--muted:#5b6478!important;--code-bg:#f3f4f8!important;color-scheme:light!important}';
  var BASE = 'html,body{margin:0!important;padding:0!important;min-width:0!important;background:var(--bg)!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.cv{position:absolute!important;inset:0;overflow:hidden;background:var(--bg)!important;font-family:var(--ui-font,inherit)}' +
    '.cv .cv-node{box-shadow:none}.cv .cv-body{overflow:hidden}.cv .cv-url{display:none}';

  // o: { css, fonts, vars, theme, white, title, paper, exact } → pagina și mărimea ei în px.
  // Fără exact, pagina e cu 1 px mai scurtă, ca rotunjirea să nu adauge o a doua pagină în PDF.
  function page(shot, o) {
    var p = M.paper(shot.box, o.paper), w = shot.node, sheet = { A4: [297, 210], A3: [420, 297] }[o.paper];
    w.style.transform = 'translate(' + (p.left - shot.box.x * p.scale) + 'px,' + (p.top - shot.box.y * p.scale) + 'px) scale(' + p.scale + ')';
    if (sheet && p.width < p.height) sheet.reverse();
    var root = document.createElementNS('http://www.w3.org/1999/xhtml', 'html'), head = document.createElement('head'), body = document.createElement('body');
    var meta = document.createElement('meta'), title = document.createElement('title'), style = document.createElement('style'), cv = document.createElement('div');
    meta.setAttribute('charset', 'utf-8'); title.textContent = o.title;
    root.setAttribute('data-theme', o.white ? 'tokyo-day' : o.theme);
    if (o.vars) root.setAttribute('style', o.vars);
    // regulile de tipărire ale notelor și fonturile din fișiere separate nu se aplică aici
    style.textContent = o.fonts + o.css.replace(/@font-face\s*\{[^}]*\}/g, '').replace(/@media print/g, '@media not all').replace(/:root\b/g, 'html') + BASE + (o.white ? WHITE : '') +
      '@page{margin:0;size:' + (sheet ? sheet[0] + 'mm ' + sheet[1] + 'mm' : p.width + 'px ' + p.height + 'px') + '}html,body{width:' + p.width + 'px!important;height:' + (o.exact ? p.height : p.height - 1) + 'px!important}body{position:relative}';
    cv.className = 'cv'; cv.setAttribute('style', '--cv-label:1');
    cv.appendChild(w); body.appendChild(cv);
    [meta, title, style].forEach(function (n) { head.appendChild(n); });
    root.appendChild(head); root.appendChild(body);
    return { root: root, html: '<!doctype html>\n' + root.outerHTML, width: p.width, height: p.height };
  }

  // Imaginea se desenează din SVG, deci merge la fel în browser și în aplicație.
  async function png(shot, o) {
    var p = page(shot, Object.assign({}, o, { paper: 'board', exact: true })), k = M.pngScale(p.width, p.height), w = Math.round(p.width * k), h = Math.round(p.height * k);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + p.width + ' ' + p.height + '"><foreignObject width="' + p.width + '" height="' + p.height + '">' +
      new XMLSerializer().serializeToString(p.root).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '') + '</foreignObject></svg>';
    var im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await im.decode();
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(im, 0, 0, w, h);
    var blob = await new Promise(function (res) { c.toBlob(res, 'image/png'); });
    if (!blob) throw new Error('PNG');
    return new Uint8Array(await blob.arrayBuffer());
  }

  global.CanvasExport = { page: page, png: png };
})(window);
