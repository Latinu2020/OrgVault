/* OrgVault — căutare și înlocuire (text simplu sau expresie regulată).
   Exportat ca window.FindReplace în browser și ca modul în Node (pentru teste). */
(function (global) {
  'use strict';

  function escapeRe(s) {
    return String(s == null ? '' : s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // opts: { regex, caseSensitive, wholeWord }
  function buildRegExp(query, opts) {
    opts = opts || {};
    var q = String(query == null ? '' : query);
    if (!q) return { re: null, error: '' };
    var source = opts.regex ? q : escapeRe(q);
    if (opts.wholeWord) source = '(?<![\\w])(?:' + source + ')(?![\\w])';
    var flags = 'g' + (opts.caseSensitive ? '' : 'i');
    try {
      return { re: new RegExp(source, flags), error: '' };
    } catch (e) {
      return { re: null, error: String((e && e.message) || e) };
    }
  }

  function countMatches(text, re) {
    if (!re) return 0;
    var s = String(text == null ? '' : text), n = 0;
    re.lastIndex = 0;
    s.replace(re, function () { n++; return ''; });
    re.lastIndex = 0;
    return n;
  }

  // Potrivirile cu număr de linie și textul liniei (pentru previzualizare).
  function collectMatches(text, re, limit) {
    if (!re) return [];
    var s = String(text == null ? '' : text), out = [], m, lineNo = 1, scanPos = 0;
    var max = typeof limit === 'number' ? limit : Infinity;
    re.lastIndex = 0;
    while (out.length < max && (m = re.exec(s)) !== null) {
      var idx = m.index;
      for (var k = scanPos; k < idx; k++) if (s.charCodeAt(k) === 10) lineNo++;
      scanPos = idx;
      var lineStart = s.lastIndexOf('\n', idx - 1) + 1;
      var nl = s.indexOf('\n', idx);
      var lineEnd = nl === -1 ? s.length : nl;
      var lineText = s.slice(lineStart, lineEnd);
      var colStart = idx - lineStart;
      var colEnd = Math.min(lineEnd, idx + m[0].length) - lineStart;
      if (colEnd < colStart) colEnd = colStart;
      out.push({
        index: idx, length: m[0].length, text: m[0],
        line: lineNo, column: colStart + 1,
        lineText: lineText, colStart: colStart, colEnd: colEnd
      });
      if (!m[0].length) re.lastIndex++;
    }
    re.lastIndex = 0;
    return out;
  }

  function replaceAll(text, re, replacement, isRegex) {
    var s = String(text == null ? '' : text);
    if (!re) return { text: s, count: 0 };
    var rep = replacement == null ? '' : String(replacement);
    re.lastIndex = 0;
    if (isRegex) {
      var n = countMatches(s, re);
      if (!n) return { text: s, count: 0 };
      re.lastIndex = 0;
      var out = s.replace(re, rep);
      re.lastIndex = 0;
      return { text: out, count: n };
    }
    var count = 0;
    var res = s.replace(re, function () { count++; return rep; });
    re.lastIndex = 0;
    return { text: count ? res : s, count: count };
  }

  var api = {
    escapeRe: escapeRe,
    buildRegExp: buildRegExp,
    countMatches: countMatches,
    collectMatches: collectMatches,
    replaceAll: replaceAll
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.FindReplace = api;
})(typeof window !== 'undefined' ? window : globalThis);
