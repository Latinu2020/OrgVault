/* OrgVault — tabele din Excel (clipboard) și din fișiere .csv / .tsv. */
(function (global) {
  'use strict';
  // Citește text delimitat, cu ghilimele ca în Excel ("a;b", "linie\nnouă", "" = ").
  function parse(text, sep) {
    var rows = [], row = [], cell = '', quoted = false, s = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (quoted) {
        if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"' && cell === '') quoted = true;
      else if (ch === sep) { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ''; }); });
  }
  // Excel în română salvează CSV cu ';'.
  function detectSep(text) {
    var first = String(text).split('\n')[0].replace(/"[^"]*"/g, '');
    var count = function (c) { return first.split(c).length - 1; };
    return count('\t') ? '\t' : (count(';') >= count(',') && count(';') ? ';' : ',');
  }
  // Linii de tabel Org, cu primul rând ca antet (alinierea o face editorul).
  function toOrg(rows) {
    var cols = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    var lines = rows.map(function (r) {
      var cells = [];
      for (var i = 0; i < cols; i++) cells.push(String(r[i] || '').replace(/\s*\n\s*/g, ' ').trim().replace(/\|/g, '\\vert{}')); // în Org, \| tot desparte coloanele
      return '| ' + cells.join(' | ') + ' |';
    });
    if (lines.length > 1) lines.splice(1, 0, '|-|');
    return lines;
  }
  // Textul din clipboard este un tabel copiat dintr-o foaie de calcul?
  function fromClipboard(text, html) {
    if (!text || text.indexOf('\t') === -1) return null;
    var sheet = /<table|urn:schemas-microsoft-com:office:excel|google-sheets-html-origin/i.test(html || '');
    var rows = parse(text, '\t');
    var plain = rows.length > 1 && rows.every(function (r) { return r.length === rows[0].length && r.length > 1 && r[0] !== ''; });
    return (sheet && rows.length && rows[0].length > 1) || plain ? rows : null;
  }
  var api = { parse: parse, detectSep: detectSep, toOrg: toOrg, fromClipboard: fromClipboard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgTables = api;
})(typeof window !== 'undefined' ? window : globalThis);
