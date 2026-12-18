/* OrgVault — import Markdown / Obsidian -> Org Mode (fără dependențe).
   Exportat ca window.MdImport în browser și ca modul în Node (pentru teste). */
(function (global) {
  'use strict';

  var CALLOUTS = { NOTE: 1, TIP: 1, WARNING: 1, IMPORTANT: 1, CAUTION: 1 };

  function baseTitle(fileName) {
    var s = String(fileName || '').replace(/\\/g, '/').split('/').pop();
    s = s.replace(/\.(md|markdown|mkd|org|txt)$/i, '').replace(/[_-]+/g, ' ').trim();
    return s || 'Notă importată';
  }

  function repeat(ch, n) {
    return new Array(Math.max(0, n) + 1).join(ch);
  }

  function normalizeTarget(url) {
    var u = String(url || '').trim().replace(/^<|>$/g, '');
    if (/^(https?:|mailto:|file:)/i.test(u)) return u;
    if (/^#/.test(u)) return u;
    return u.replace(/^\.\//, '').replace(/\.(md|markdown|mkd)$/i, '');
  }

  /* ---------------- inline: cod, linkuri Obsidian/Markdown, emphasis ---------------- */
  function inlineMd(src) {
    var s = String(src == null ? '' : src);
    var store = [];
    function keep(org) { store.push(org); return '\u0000' + (store.length - 1) + '\u0000'; }

    // Escapări Markdown (\* etc.)
    s = s.replace(/\\([\\`*_{}\[\]()#+\-.!>~|])/g, function (_, ch) { return keep(ch); });
    // Cod inline `…`
    s = s.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, function (_, f, code) {
      return keep('~' + code.replace(/\s+/g, ' ').trim() + '~');
    });

    // Embed-uri Obsidian: ![[fișier]] / ![[notă#titlu|alias]]
    s = s.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, raw, alias) {
      var parts = raw.split('#');
      var target = normalizeTarget(parts[0]);
      var heading = parts[1] ? parts[1].trim() : '';
      if (/\.(png|jpe?g|gif|svg|webp)$/i.test(target)) {
        return keep('[[' + target + ']' + (alias ? '[' + alias + ']' : '') + ']');
      }
      if (heading) target = (target || 'active') + '::*' + heading;
      if (!target) return keep(raw);
      return keep('![[' + target + (alias ? '|' + alias : '') + ']]');
    });

    // Wiki linkuri [[notă#titlu|alias]]
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, raw, alias) {
      var parts = raw.split('#');
      var target = normalizeTarget(parts[0]);
      var heading = parts[1] ? parts[1].trim() : '';
      if (heading) target = target ? target + '::*' + heading : '::*' + heading;
      if (!target) return keep(raw);
      var label = alias || heading || target;
      return keep('[[' + target + '][' + label + ']]');
    });

    // Imagini Markdown ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g, function (_, alt, url) {
      var target = normalizeTarget(url);
      return keep('[[' + target + ']' + (alt ? '[' + alt + ']' : '') + ']');
    });

    // Linkuri Markdown [text](url)
    s = s.replace(/\[([^\]]+)\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g, function (_, text, url) {
      if (/^#/.test(url)) return keep('[[::*' + url.slice(1) + '][' + text + ']]');
      return keep('[[' + normalizeTarget(url) + '][' + text + ']]');
    });

    // Autolinkuri <https://…>
    s = s.replace(/<(https?:\/\/[^>\s]+)>/g, function (_, url) { return keep('[[' + url + ']]'); });

    // Note de subsol [^1]
    s = s.replace(/\[\^([^\]\s]+)\]/g, '[fn:$1]');
    // Rupere de linie HTML
    s = s.replace(/<br\s*\/?>/gi, '\\\\');

    // Emphasis: ~~strike~~ **bold** __bold__ *italic* _italic_
    s = s.replace(/~~([^~\n]+)~~/g, '+$1+');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '\u0002$1\u0003');
    s = s.replace(/__([^_\n]+)__/g, '\u0002$1\u0003');
    s = s.replace(/(^|[^*\\])\*([^*\n]+)\*(?!\*)/g, '$1/$2/');
    s = s.replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:;]|$)/g, '$1/$2/');
    s = s.replace(/\u0002([^\u0003]*)\u0003/g, '*$1*');

    // Restaurează placeholderele
    for (var guard = 0; guard < 3; guard++) {
      if (s.indexOf('\u0000') === -1) break;
      s = s.replace(/\u0000(\d+)\u0000/g, function (m, idx) {
        return store[+idx] != null ? store[+idx] : m;
      });
    }
    return s;
  }

  /* ---------------- tabele Markdown -> tabele Org ---------------- */
  function splitRow(line) {
    var t = String(line).trim();
    if (t.charAt(0) === '|') t = t.slice(1);
    if (t.charAt(t.length - 1) === '|' && t.charAt(t.length - 2) !== '\\') t = t.slice(0, -1);
    t = t.replace(/\\\|/g, '\u0001');
    return t.split('|').map(function (c) { return c.replace(/\u0001/g, '\\|').trim(); });
  }
  function isSepRow(cells) {
    return cells.length > 0 && cells.every(function (c) { return /^:?-{1,}:?$/.test(c); });
  }
  function convertTable(block) {
    var rows = block.map(splitRow);
    var hasSep = rows.some(isSepRow);
    var data = rows.filter(function (r) { return !isSepRow(r); });
    if (!data.length) return [];
    var cols = 0;
    data.forEach(function (r) { cols = Math.max(cols, r.length); });
    var widths = [];
    for (var c = 0; c < cols; c++) widths.push(3);
    data.forEach(function (r) {
      for (var j = 0; j < cols; j++) widths[j] = Math.max(widths[j], String(r[j] || '').length);
    });
    var sepLine = '|' + widths.map(function (w) { return repeat('-', w + 2); }).join('+') + '|';
    var out = [], sepDone = false;
    rows.forEach(function (r, idx) {
      if (isSepRow(r)) { if (!sepDone) { out.push(sepLine); sepDone = true; } return; }
      if (!hasSep && idx === 1 && !sepDone) { out.push(sepLine); sepDone = true; }
      var cells = [];
      for (var j = 0; j < cols; j++) {
        var cell = inlineMd(String(r[j] || ''));
        cells.push(cell + repeat(' ', Math.max(0, widths[j] - cell.length)));
      }
      out.push('| ' + cells.join(' | ') + ' |');
    });
    if (!sepDone) out.splice(1, 0, sepLine);
    return out;
  }

  /* ---------------- corp: conversie linie cu linie ---------------- */
  function convertBody(lines) {
    var out = [], i = 0;
    while (i < lines.length) {
      var line = lines[i];

      // Cod delimitat ``` / ~~~
      var fence = /^(\s*)(`{3,}|~{3,})\s*([^`]*)$/.exec(line);
      if (fence) {
        var marker = fence[2].charAt(0);
        var info = (fence[3] || '').trim().split(/\s+/)[0] || '';
        var closeRe = new RegExp('^\\s*' + (marker === '`' ? '`' : '~') + '{' + fence[2].length + ',}\\s*$');
        i++;
        var code = [];
        while (i < lines.length) {
          if (closeRe.test(lines[i])) { i++; break; }
          code.push(lines[i]); i++;
        }
        out.push('#+BEGIN_SRC' + (info ? ' ' + info : ''));
        out.push.apply(out, code);
        out.push('#+END_SRC');
        continue;
      }

      // Linie goală
      if (/^\s*$/.test(line)) { out.push(''); i++; continue; }

      // Titluri ATX: # … ######
      var atx = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
      if (atx) {
        out.push(repeat('*', atx[1].length) + ' ' + inlineMd(atx[2]));
        i++;
        continue;
      }

      // Titluri Setext: Text === / ---
      if (i + 1 < lines.length && line.trim() !== '' &&
          !/^\s*(?:[-*+>|]|\d+[.)]|```|~~~|#)/.test(line) &&
          /^\s*(?:=+|-{3,})\s*$/.test(lines[i + 1])) {
        out.push((lines[i + 1].trim().charAt(0) === '=' ? '* ' : '** ') + inlineMd(line.trim()));
        i += 2;
        continue;
      }

      // Linie orizontală
      if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
        out.push('-----');
        i++;
        continue;
      }

      // Tabel pipe
      if (/^\s*\|/.test(line)) {
        var tbl = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { tbl.push(lines[i]); i++; }
        out.push.apply(out, convertTable(tbl));
        continue;
      }

      // Citat / callout Obsidian > [!NOTE]
      if (/^\s{0,3}>/.test(line)) {
        var inner = [];
        while (i < lines.length && /^\s{0,3}>/.test(lines[i])) {
          inner.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
          i++;
        }
        var cm = /^\[!([A-Za-z]+)\]\s*(.*)$/.exec((inner[0] || '').trim());
        if (cm && CALLOUTS[cm[1].toUpperCase()]) {
          var kind = cm[1].toUpperCase();
          out.push('#+BEGIN_' + kind);
          if (cm[2]) out.push(inlineMd(cm[2]));
          out.push.apply(out, convertBody(inner.slice(1)));
          out.push('#+END_' + kind);
        } else {
          out.push('#+BEGIN_QUOTE');
          out.push.apply(out, convertBody(inner));
          out.push('#+END_QUOTE');
        }
        continue;
      }

      // Sarcini: - [ ] / * [x] / 1. [ ] etc.
      var task = /^(\s*)([-*+]|\d+[.)])\s+\[([ xX-])\]\s+(.*)$/.exec(line);
      if (task) {
        var ordered = /\d/.test(task[2]);
        out.push(task[1] + (ordered ? '1.' : '-') + ' [' + (task[3] === '-' ? '-' : (/[xX]/.test(task[3]) ? 'X' : ' ')) + '] ' + inlineMd(task[4]));
        i++;
        continue;
      }

      // Liste cu buline (*, +, -) -> -
      var bullet = /^(\s*)[-*+]\s+(.*)$/.exec(line);
      if (bullet) {
        out.push(bullet[1] + '- ' + inlineMd(bullet[2]));
        i++;
        continue;
      }

      // Liste numerotate
      var num = /^(\s*)(\d+)[.)]\s+(.*)$/.exec(line);
      if (num) {
        out.push(num[1] + num[2] + '. ' + inlineMd(num[3]));
        i++;
        continue;
      }

      // Definiții note de subsol [^1]: text
      var fn = /^\[\^([^\]\s]+)\]:\s*(.*)$/.exec(line);
      if (fn) {
        out.push('[fn:' + fn[1] + '] ' + inlineMd(fn[2]));
        i++;
        continue;
      }

      // Linii de cod indentate (4 spații) -> exemplu Org
      if (/^(?: {4}|\t)/.test(line) && (i === 0 || /^\s*$/.test(lines[i - 1]))) {
        var ex = [];
        while (i < lines.length && (/^(?: {4}|\t)/.test(lines[i]) || /^\s*$/.test(lines[i]))) {
          if (/^\s*$/.test(lines[i])) {
            var j = i;
            while (j < lines.length && /^\s*$/.test(lines[j])) j++;
            if (j >= lines.length || !/^(?: {4}|\t)/.test(lines[j])) break;
            ex.push(''); i++; continue;
          }
          ex.push(lines[i].replace(/^(?: {4}|\t)/, ''));
          i++;
        }
        out.push('#+BEGIN_EXAMPLE');
        out.push.apply(out, ex);
        out.push('#+END_EXAMPLE');
        continue;
      }

      // Paragraf / linie obișnuită
      out.push(inlineMd(line));
      i++;
    }
    return out;
  }

  /* ---------------- antet YAML + titlu ---------------- */
  function parseFrontMatter(lines) {
    var meta = { tags: [] }, bodyStart = 0;
    if (!lines.length || !/^---\s*$/.test(lines[0])) return { meta: meta, bodyStart: 0 };
    var end = -1;
    for (var i = 1; i < lines.length; i++) {
      if (/^(---|\.\.\.)\s*$/.test(lines[i])) { end = i; break; }
    }
    if (end < 1) return { meta: meta, bodyStart: 0 };
    var inTagsList = false;
    for (var k = 1; k < end; k++) {
      var raw = lines[k];
      if (inTagsList) {
        var li = /^\s*-\s+(.*)$/.exec(raw);
        if (li) {
          meta.tags.push(li[1].trim().replace(/^["']|["']$/g, '').replace(/^#/, ''));
          continue;
        }
        if (/^\s+\S/.test(raw)) { inTagsList = false; continue; }
        inTagsList = false;
      }
      var m = /^([A-Za-z0-9_ -]+):\s*(.*)$/.exec(raw);
      if (!m) continue;
      var key = m[1].trim().toLowerCase(), val = m[2].trim();
      if (key === 'tags' || key === 'tag') {
        if (!val) { inTagsList = true; continue; }
        val.replace(/^\[|\]$/g, '').split(/[, ]+/).forEach(function (tg) {
          tg = tg.trim().replace(/^["']|["']$/g, '').replace(/^#/, '');
          if (tg) meta.tags.push(tg);
        });
      } else if (key === 'title' || key === 'author' || key === 'date') {
        var clean = val.replace(/^["']|["']$/g, '').trim();
        if (clean && meta[key] == null) meta[key] = clean;
      }
    }
    return { meta: meta, bodyStart: end + 1 };
  }

  function plainHeading(s) {
    return String(s || '').replace(/[*_`~=+]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function toOrg(text, fileName) {
    var src = String(text == null ? '' : text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    var lines = src.split('\n');
    var parsed = parseFrontMatter(lines);
    var meta = parsed.meta;
    var bodyLines = lines.slice(parsed.bodyStart);

    // Primul titlu H1 devine #+TITLE (dacă nu există deja title în front matter)
    var title = meta.title || '';
    var firstIdx = -1;
    for (var i = 0; i < bodyLines.length; i++) {
      if (bodyLines[i].trim() !== '') { firstIdx = i; break; }
    }
    if (firstIdx > -1) {
      var h1 = /^\s{0,3}#\s+(.*?)\s*#*\s*$/.exec(bodyLines[firstIdx]);
      if (h1) {
        var h1Text = h1[1].trim();
        if (!title) { title = h1Text; bodyLines.splice(firstIdx, 1); }
        else if (plainHeading(h1Text) === plainHeading(title)) { bodyLines.splice(firstIdx, 1); }
      }
    }
    if (!title) title = baseTitle(fileName);

    var head = ['#+TITLE: ' + title];
    if (meta.author) head.push('#+AUTHOR: ' + meta.author);
    if (meta.date) head.push('#+DATE: ' + meta.date);
    if (meta.tags && meta.tags.length) {
      var tags = [];
      meta.tags.forEach(function (tg) {
        var clean = String(tg).replace(/^#/, '').replace(/[^\w@-]/g, '_');
        if (clean && tags.indexOf(clean) === -1) tags.push(clean);
      });
      if (tags.length) head.push('#+FILETAGS: :' + tags.join(':') + ':');
    }

    var body = convertBody(bodyLines).join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^\n+/, '')
      .replace(/\s+$/, '');
    return head.join('\n') + '\n' + (body ? '\n' + body + '\n' : '');
  }

  var api = { toOrg: toOrg, inlineMd: inlineMd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MdImport = api;
})(typeof window !== 'undefined' ? window : globalThis);
