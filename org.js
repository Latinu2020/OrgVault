/* OrgVault — parser și randare Org Mode în stil org-modern.
   Exportat ca window.OrgModern în browser și ca modul în Node (pentru teste). */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var TODO_KEYWORDS = ['TODO', 'DOING', 'NEXT', 'WAITING', 'WAIT', 'MAYBE', 'DONE', 'CANCELLED', 'CANCELED'];
  var DONE_KEYWORDS = ['DONE', 'CANCELLED', 'CANCELED'];

  function isExternal(target) { return /^(https?:|mailto:|file:)/i.test(target); }

  /* ---------------- inline ---------------- */
  function renderInline(text, depth, options) {
    if (depth == null) depth = 0;
    var src = String(text == null ? '' : text);
    // Ordinea contează: linkuri, cod, timestamp, autolink, apoi emphasis. La sfârșit: embeds ![[…]] (grupurile 13/14).
    var re = /\[\[([^\]]+)\]\[([^\]]+)\]\]|\[\[([^\]]+)\]\]|([~=`])((?:(?!\4)[^\n])+?)\4|\*([^*\n]+)\*|\/([^\/\n]+)\/|_([^_\n]+)_|\+([^+\n]+)\+|(https?:\/\/[^\s<]+)|<(\d{4}-\d{2}-\d{2}[^>\n]*)>|\[(\d{4}-\d{2}-\d{2}[^\]\n]*)\]|!\[\[([^\]]+)\]\[[^\]]+\]\]|!\[\[([^\]]+)\]\]/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src)) !== null) {
      var before = src.slice(last, m.index);
      // Emphasis-ul Org cere delimitatori la margini de cuvânt; verificăm contextul.
      if ((m[6] != null || m[7] != null || m[8] != null || m[9] != null) && depth === 0) {
        var startOk = m.index === 0 || /[\s(\[{<"'“]/.test(src[m.index - 1]);
        var endIdx = m.index + m[0].length;
        var endOk = endIdx >= src.length || /[\s)\]}>.,;:!?'"”]/.test(src[endIdx]);
        if (!startOk || !endOk) continue; // lasă-l ca text simplu în bucla următoare
      }
      out += escapeHtml(before);
      if (m[2] != null) {           // [[target][description]]
        out += linkHtml(m[1], m[2], depth, options);
      } else if (m[3] != null) {    // [[target]]
        out += linkHtml(m[3], null, depth, options);
      } else if (m[4] != null) {    // ~code~ sau =verbatim=
        out += '<code class="org-verbatim">' + escapeHtml(m[5]) + '</code>';
      } else if (m[6] != null) {
        out += '<strong>' + renderInline(m[6], depth + 1, options) + '</strong>';
      } else if (m[7] != null) {
        out += '<em>' + renderInline(m[7], depth + 1, options) + '</em>';
      } else if (m[8] != null) {
        out += '<span class="org-underline">' + renderInline(m[8], depth + 1, options) + '</span>';
      } else if (m[9] != null) {
        out += '<del>' + renderInline(m[9], depth + 1, options) + '</del>';
      } else if (m[10] != null) {
        var url = m[10].replace(/[.,;:!?]+$/, '');
        out += '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener">' + escapeHtml(url) + '</a>';
      } else if (m[11] != null || m[12] != null) {
        out += '<span class="org-timestamp">' + escapeHtml(m[11] || m[12]) + '</span>';
      } else if (m[13] != null || m[14] != null) { // ![[target]] — embed
        out += embedHtml(m[13] || m[14], options);
      }
      last = m.index + m[0].length;
      if (m[0] === '') re.lastIndex++;
    }
    out += escapeHtml(src.slice(last));
    return out;
  }

  function linkHtml(target, desc, depth, options) {
    var label = desc;
    if (label == null) {
      // [[fișier.org::*Titlu]] → eticheta este titlul
      label = String(target).indexOf('::') > -1
        ? String(target).split('::').pop().replace(/^\*+\s*/, '')
        : target;
    }
    if (/\.(png|jpe?g|gif|svg|webp)$/i.test(target) && !isExternal(target)) {
      return '<img class="org-image" data-asset="' + escapeHtml(target) + '" alt="' + escapeHtml(label) + '" src="' + escapeHtml(target) + '">';
    }
    if (isExternal(target)) {
      return '<a href="' + escapeHtml(target) + '" target="_blank" rel="noopener">' + renderInline(label, depth + 1, options) + '</a>';
    }
    return '<a href="#" class="org-link internal" data-target="' + escapeHtml(target) + '">' + renderInline(label, depth + 1, options) + '</a>';
  }

  function embedHtml(target, options) {
    if (/\.(png|jpe?g|gif|svg|webp)$/i.test(target) && !isExternal(target)) {
      return '<img class="org-image org-embed-img" data-asset="' + escapeHtml(target) + '" alt="' + escapeHtml(target) + '" src="' + escapeHtml(target) + '">';
    }
    if (options && typeof options.embed === 'function' && (options._depth || 0) < 3) {
      var sub = null;
      try { sub = options.embed(target); } catch (e) { sub = null; }
      if (sub != null) {
        return '<div class="org-embed" data-target="' + escapeHtml(target) + '">' +
          render(String(sub), { embed: options.embed, _depth: (options._depth || 0) + 1 }) + '</div>';
      }
    }
    return '<span class="org-embed-missing">![[' + escapeHtml(target) + ']]</span>';
  }

  function plainText(s) {
    return String(s || '')
      .replace(/\[\[([^\]]+)\]\[([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/[*\/_+~=]/g, '')
      .trim();
  }

  /* ---------------- headline ---------------- */
  function parseHeadline(line) {
    var m = /^(\*+)\s+(.*)$/.exec(line);
    if (!m) return null;
    var level = Math.min(m[1].length, 6);
    var rest = m[2], keyword = null, priority = null, tags = [];
    var km = new RegExp('^(' + TODO_KEYWORDS.join('|') + ')\\s+').exec(rest);
    if (km) { keyword = km[1]; rest = rest.slice(km[0].length); }
    var pm = /^\[#([ABC])\]\s*/.exec(rest);
    if (pm) { priority = pm[1]; rest = rest.slice(pm[0].length); }
    var tm = /\s+((?::[A-Za-z@_][\w@-]*)+:)\s*$/.exec(rest);
    if (tm) {
      tags = tm[1].split(':').filter(Boolean);
      rest = rest.slice(0, tm.index);
    }
    return { level: level, keyword: keyword, priority: priority, title: rest.trim(), tags: tags };
  }

  function parseHeadings(text) {
    var out = [];
    String(text || '').split('\n').forEach(function (line, i) {
      var h = parseHeadline(line);
      if (h) { h.line = i; h.plainTitle = plainText(h.title); out.push(h); }
    });
    return out;
  }

  function parseAgendaItems(text) {
    var lines = String(text || '').split('\n'), items = [];
    lines.forEach(function (line, i) {
      var h = parseHeadline(line);
      if (!h) return;
      var item = {
        keyword: h.keyword, priority: h.priority, title: h.plainTitle || plainText(h.title),
        tags: h.tags, line: i, level: h.level, scheduled: null, deadline: null, closed: null
      };
      for (var j = i + 1; j < Math.min(lines.length, i + 6); j++) {
        var t = lines[j];
        if (/^\*+\s/.test(t)) break;
        var rePlan = /(SCHEDULED|DEADLINE|CLOSED):\s*<([^>]+)>/g, sm;
        while ((sm = rePlan.exec(t)) !== null) {
          if (sm[1] === 'SCHEDULED') item.scheduled = sm[2];
          if (sm[1] === 'DEADLINE') item.deadline = sm[2];
          if (sm[1] === 'CLOSED') item.closed = sm[2];
        }
        var pm2 = /:DEADLINE:\s*(\S+)/.exec(t);
        if (pm2) item.deadline = item.deadline || pm2[1];
      }
      var wanted = item.scheduled || item.deadline ||
        (h.keyword && DONE_KEYWORDS.indexOf(h.keyword) === -1);
      if (wanted) items.push(item);
    });
    return items;
  }

  function parseTasks(text) {
    var out = [];
    String(text || '').split('\n').forEach(function (line, i) {
      var m = /^\s*(?:[-+*]|\d+[.)])\s+\[([\sXx])\]\s+(.*)$/.exec(line);
      if (m) out.push({ done: /[Xx]/.test(m[1]), text: plainText(m[2]), line: i });
    });
    return out;
  }

  /* ---------------- blocuri ---------------- */
  function isSpecial(line) {
    return /^(\*+\s|\s*(?:[-+*]|\d+[.)])\s|\||#\+|:[\w-]+:\s*$|SCHEDULED:|DEADLINE:|-{5,}\s*$)/.test(line);
  }

  function render(text, options) {
    var lines = String(text == null ? '' : text).split('\n');
    var html = [], i = 0;
    function ri(t) { return renderInline(t, 0, options); }
    function rng(a, b) { return ' data-start-line="' + a + '" data-end-line="' + b + '"'; }

    function collectUntil(endRe) {
      var buf = [];
      while (i < lines.length && !endRe.test(lines[i])) { buf.push(lines[i]); i++; }
      if (i < lines.length) i++; // consumă linia END
      return buf;
    }

    while (i < lines.length) {
      var line = lines[i];
      var lineNo = i;

      if (/^\s*$/.test(line)) { i++; continue; }

      // #+TITLE: / #+AUTHOR: / #+DATE: și alte cuvinte-cheie
      var kw = /^#\+([A-Za-z]+):\s*(.*)$/.exec(line);
      if (kw) {
        var key = kw[1].toUpperCase(), val = kw[2];
        if (key === 'TITLE') html.push('<h1 class="org-title"' + rng(lineNo, lineNo + 1) + '>' + ri(val || 'Fără titlu') + '</h1>');
        else if (key === 'AUTHOR' || key === 'DATE' || key === 'SUBTITLE') html.push('<div class="org-meta-line"' + rng(lineNo, lineNo + 1) + '>' + ri(val) + '</div>');
        else html.push('<div class="org-keyword"' + rng(lineNo, lineNo + 1) + '><span>#' + escapeHtml(kw[1]) + '</span> ' + ri(val) + '</div>');
        i++; continue;
      }
      if (/^#\s/.test(line)) { html.push('<div class="org-comment"' + rng(lineNo, lineNo + 1) + '>' + escapeHtml(line.slice(1).trim()) + '</div>'); i++; continue; }

      // Blocuri SRC / QUOTE / EXAMPLE / VERBATIM / CENTER
      var begin = /^#\+BEGIN_([A-Za-z]+)\s*(.*)$/i.exec(line);
      if (begin) {
        var kind = begin[1].toUpperCase(), arg = (begin[2] || '').trim();
        i++;
        var body = collectUntil(new RegExp('^#\\+END_' + kind + '\\b', 'i'));
        if (kind === 'SRC') {
          html.push('<div class="org-src-block"' + rng(lineNo, i) + '><div class="org-src-header">' + escapeHtml((arg || 'code').toLowerCase()) + '</div><pre><code>' + escapeHtml(body.join('\n')) + '</code></pre></div>');
        } else if (kind === 'QUOTE') {
          html.push('<blockquote class="org-quote"' + rng(lineNo, i) + '>' + render(body.join('\n'), options) + '</blockquote>');
        } else {
          html.push('<pre class="org-example"' + rng(lineNo, i) + '><code>' + escapeHtml(body.join('\n')) + '</code></pre>');
        }
        continue;
      }

      // Headline
      var h = parseHeadline(line);
      if (h) {
        var cls = 'org-headline level-' + h.level + (h.keyword && DONE_KEYWORDS.indexOf(h.keyword) > -1 ? ' done' : '');
        var inner = '';
        if (h.keyword) inner += '<span class="org-todo org-todo-' + h.keyword.toLowerCase() + '" data-line="' + lineNo + '" data-keyword="' + escapeHtml(h.keyword) + '" title="TODO → DOING → NEXT → WAITING → DONE">' + escapeHtml(h.keyword) + '</span>';
        if (h.priority) inner += '<span class="org-priority priority-' + h.priority.toLowerCase() + '">#' + h.priority + '</span>';
        inner += '<span class="org-heading-title">' + ri(h.title) + '</span>';
        if (h.tags.length) inner += '<span class="org-tags">' + h.tags.map(function (t) { return '<span class="org-tag">' + escapeHtml(t) + '</span>'; }).join('') + '</span>';
        html.push('<h' + h.level + ' id="line-' + lineNo + '" class="' + cls + '" data-level="' + h.level + '" data-line="' + lineNo + '" data-start-line="' + lineNo + '" data-end-line="' + (lineNo + 1) + '">' + inner + '</h' + h.level + '>');
        i++; continue;
      }

      // Linie de planificare
      if (/^(SCHEDULED|DEADLINE|CLOSED):/.test(line)) {
        var plan = escapeHtml(line)
          .replace(/(SCHEDULED|DEADLINE|CLOSED):/g, '<span class="org-planning-label">$1</span>')
          .replace(/&lt;([^&]+?)&gt;/g, '<span class="org-timestamp">$1</span>');
        html.push('<div class="org-planning"' + rng(lineNo, lineNo + 1) + '>' + plan + '</div>');
        i++; continue;
      }

      // Drawere: :PROPERTIES: … :END: și altele (:LOGBOOK:, …)
      var drawer = /^:([A-Za-z][\w-]*):\s*$/.exec(line);
      if (drawer) {
        var dname = drawer[1].toUpperCase();
        i++;
        var bodyStart = i;
        var dbody = collectUntil(/^\s*:END:\s*$/);
        if (dname === 'PROPERTIES') {
          var rows = dbody.map(function (l, idx) {
            var mm = /^\s*:([^:]+):\s*(.*)$/.exec(l);
            return mm ? '<tr data-line="' + (bodyStart + idx) + '"><th>' + escapeHtml(mm[1]) + '</th><td class="org-prop-value">' + ri(mm[2]) + '</td></tr>' : '';
          }).join('');
          html.push('<div class="org-properties"' + rng(lineNo, i) + '><table>' + rows + '</table></div>');
        } else {
          html.push('<details class="org-drawer"' + rng(lineNo, i) + '><summary>' + escapeHtml(dname) + '</summary><div class="org-drawer-body">' + render(dbody.join('\n'), options) + '</div></details>');
        }
        continue;
      }

      // Tabel
      if (/^\s*\|/.test(line)) {
        var rowsLines = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rowsLines.push(lines[i]); i++; }
        var parsed = rowsLines.map(function (l) {
          var cells = l.split('|').slice(1, -1).map(function (c) { return c.trim(); });
          var sep = cells.every(function (c) { return /^[-+: ]+$/.test(c) && /-/.test(c); });
          return { cells: cells, sep: sep };
        });
        var hasHeader = parsed.length > 1 && parsed[1].sep;
        var sepRow = null;
        parsed.forEach(function (r) { if (r.sep && !sepRow) sepRow = r; });
        var aligns = parsed.map(function () { return 'left'; });
        if (sepRow) {
          sepRow.cells.forEach(function (c, ci) {
            var s0 = c.charAt(0) === ':', s1 = c.charAt(c.length - 1) === ':';
            aligns[ci] = (s0 && s1) ? 'center' : (s1 ? 'right' : 'left');
          });
        }
        var thead = '', tbody = '';
        parsed.forEach(function (r, idx) {
          if (r.sep) return;
          var tag = (hasHeader && idx === 0) ? 'th' : 'td';
          var cellsHtml = r.cells.map(function (c, ci) {
            var st = aligns[ci] && aligns[ci] !== 'left' ? ' style="text-align:' + aligns[ci] + '"' : '';
            return '<' + tag + st + '>' + ri(c) + '</' + tag + '>';
          }).join('');
          if (hasHeader && idx === 0) thead = '<thead><tr>' + cellsHtml + '</tr></thead>';
          else tbody += '<tr>' + cellsHtml + '</tr>';
        });
        html.push('<div class="org-table-wrap"' + rng(lineNo, i) + '><table class="org-table">' + thead + '<tbody>' + tbody + '</tbody></table></div>');
        continue;
      }

      // Liste (inclusiv task-uri cu [ ] / [X])
      if (/^\s*(?:[-+*]|\d+[.)])\s+/.test(line)) {
        var startLine = i, items = [];
        while (i < lines.length && /^\s*(?:[-+*]|\d+[.)])\s+/.test(lines[i])) { items.push({ text: lines[i], line: i }); i++; }
        var ordered = /^\s*\d+[.)]\s+/.test(items[0].text);
        var lis = items.map(function (it) {
          var mX = /^(\s*)(?:[-+*]|\d+[.)])\s+(.*)$/.exec(it.text);
          var indent = mX ? mX[1].replace(/\t/g, '  ').length : 0;
          var depth = Math.max(0, Math.floor(indent / 2));
          var body = mX ? mX[2] : it.text;
          var cb = /^\[([\sXx])\]\s+(.*)$/.exec(body);
          var liCls = '', content;
          if (cb) {
            var checked = /[Xx]/.test(cb[1]);
            liCls = ' class="org-task' + (checked ? ' done' : '') + '"';
            content = '<input type="checkbox" class="org-checkbox" data-line="' + it.line + '"' + (checked ? ' checked' : '') + '> <span>' + ri(cb[2]) + '</span>';
          } else {
            content = ri(body);
          }
          return '<li' + liCls + ' style="--depth:' + depth + '">' + content + '</li>';
        }).join('');
        html.push('<' + (ordered ? 'ol' : 'ul') + ' class="org-list" data-start-line="' + startLine + '" data-end-line="' + i + '">' + lis + '</' + (ordered ? 'ol' : 'ul') + '>');
        continue;
      }

      if (/^-{5,}\s*$/.test(line)) { html.push('<hr class="org-hr"' + rng(lineNo, lineNo + 1) + '>'); i++; continue; }

      // Paragraf: liniile consecutive până la un bloc special
      var para = [line]; i++;
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !isSpecial(lines[i])) { para.push(lines[i]); i++; }
      html.push('<p' + rng(lineNo, i) + '>' + ri(para.join(' ')) + '</p>');
    }
    return html.join('\n');
  }

  var api = {
    render: render,
    renderInline: renderInline,
    parseHeadings: parseHeadings,
    parseAgendaItems: parseAgendaItems,
    parseTasks: parseTasks,
    parseHeadline: parseHeadline,
    plainText: plainText,
    escapeHtml: escapeHtml,
    TODO_KEYWORDS: TODO_KEYWORDS,
    DONE_KEYWORDS: DONE_KEYWORDS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgModern = api;
})(typeof window !== 'undefined' ? window : globalThis);
