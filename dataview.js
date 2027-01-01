/* OrgVault — Dataview pentru Org Mode (interogări în stil Obsidian Dataview).
   Se folosește într-un bloc:
     #+BEGIN_DATAVIEW
     TABLE todo, deadline, tags
     FROM "Proiecte" OR #work
     WHERE todo = "TODO" AND deadline <= today+7
     SORT deadline ASC
     LIMIT 20
     #+END_DATAVIEW
   Tipuri: LIST | TABLE | TASK. Implicit rândurile sunt notițe; cu HEADLINES (ex. "TABLE HEADLINES …")
   sau cu TASK rândurile sunt titluri TODO / casete de bifat. */
(function (global) {
  'use strict';
  var Org = (typeof require === 'function' && typeof module !== 'undefined') ? require('./org.js') : global.OrgModern;
  var esc = Org.escapeHtml;

  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function dateOnly(ts) { var m = /(\d{4}-\d{2}-\d{2})/.exec(ts || ''); return m ? m[1] : ''; }
  function baseName(n) { return String(n).replace(/\.org$/i, '').split('/').pop(); }

  /* ---------------- extragere rânduri ---------------- */
  function noteRows(files) {
    return Object.keys(files).map(function (name) {
      var tx = String(files[name]), title = /^#\+TITLE:\s*(.+)$/mi.exec(tx), date = /^#\+DATE:\s*[<\[]?(\d{4}-\d{2}-\d{2})/mi.exec(tx);
      var ft = /^#\+FILETAGS:\s*(.+)$/mi.exec(tx), tags = ft ? ft[1].split(/[:\s]+/).filter(Boolean) : [];
      var heads = Org.parseHeadings(tx), open = 0, done = 0;
      heads.forEach(function (h) {
        h.tags.forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); });
        if (h.keyword) { if (Org.DONE_KEYWORDS.indexOf(h.keyword) > -1) done++; else open++; }
      });
      return {
        _kind: 'note', _name: name, file: name, title: title ? title[1].trim() : baseName(name), date: date ? date[1] : '',
        tags: tags, headings: heads.length, tasks: open, done: done,
        folder: name.indexOf('/') > -1 ? name.slice(0, name.lastIndexOf('/')) : ''
      };
    });
  }
  function headlineRows(files, onlyTodo) {
    var out = [];
    Object.keys(files).forEach(function (name) {
      var lines = String(files[name]).split('\n'), trail = [];
      lines.forEach(function (line, i) {
        var h = Org.parseHeadline(line);
        if (h) {
          trail[h.level] = h; trail.length = h.level + 1;
          if (onlyTodo && !h.keyword) return;
          var row = { _kind: 'headline', _name: name, _line: i, _title: Org.plainText(h.title), file: name, title: Org.plainText(h.title), todo: h.keyword || '',
            priority: h.priority || '', tags: h.tags.slice(), level: h.level, scheduled: '', deadline: '', closed: '', line: i + 1 };
          for (var j = i + 1; j < Math.min(lines.length, i + 12); j++) {
            var t = lines[j];
            if (/^\*+\s/.test(t)) break;
            var re = /(SCHEDULED|DEADLINE|CLOSED):\s*[<\[]([^>\]]+)[>\]]/g, m;
            while ((m = re.exec(t)) !== null) row[m[1].toLowerCase()] = dateOnly(m[2]);
            var pm = /^\s*:([A-Za-z][\w-]*):\s+(.+)$/.exec(t);
            if (pm && !/^(SCHEDULED|DEADLINE|CLOSED)$/i.test(pm[1])) row['prop.' + pm[1].toLowerCase()] = pm[2].trim();
          }
          out.push(row);
        } else if (onlyTodo) {
          var cb = /^\s*(?:[-+*]|\d+[.)])\s+\[([\sXx-])\]\s+(.*)$/.exec(line);
          if (cb) {
            var parent = null;
            for (var l = trail.length - 1; l >= 1; l--) if (trail[l]) { parent = trail[l]; break; }
            out.push({ _kind: 'checkbox', _name: name, _line: i, _title: Org.plainText(cb[2]), file: name, title: Org.plainText(cb[2]),
              todo: /[Xx]/.test(cb[1]) ? 'DONE' : 'TODO', priority: '', tags: parent ? parent.tags.slice() : [], level: 0,
              scheduled: '', deadline: '', closed: '', line: i + 1 });
          }
        }
      });
    });
    return out;
  }

  /* ---------------- parsare interogare ---------------- */
  function parse(src) {
    var q = { type: null, headlines: false, fields: [], from: [], where: '', sort: [], group: '', limit: 200 };
    var lines = String(src).split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) throw new Error('Interogare goală|Empty query');
    var head = /^(TABLE|LIST|TASK)\b\s*(HEADLINES\b)?\s*(.*)$/i.exec(lines[0]);
    if (!head) throw new Error('Prima linie trebuie să înceapă cu TABLE, LIST sau TASK|The first line must start with TABLE, LIST or TASK');
    q.type = head[1].toUpperCase();
    q.headlines = q.type === 'TASK' || !!head[2];
    if (head[3]) q.fields = head[3].split(',').map(function (f) {
      var m = /^\s*([\w.]+)(?:\s+AS\s+"([^"]*)")?\s*$/i.exec(f);
      return m ? { name: m[1].toLowerCase(), label: m[2] || null } : null;
    }).filter(Boolean);
    lines.slice(1).forEach(function (l) {
      var g = /^GROUP\s+BY\s+([\w.]+)$/i.exec(l);
      if (g) { q.group = g[1].toLowerCase(); return; }
      var m = /^(FROM|WHERE|SORT|LIMIT)\b\s*(.*)$/i.exec(l);
      if (!m) throw new Error('Linie necunoscută|Unknown line: ' + l);
      var k = m[1].toUpperCase(), v = m[2];
      if (k === 'FROM') q.from = splitOn('OR', v).map(function (s) { s = s.trim(); return s.charAt(0) === '#' ? { tag: fold(s.slice(1)) } : { path: fold(s.replace(/^"|"$/g, '')) }; });
      else if (k === 'WHERE') q.where = v;
      else if (k === 'SORT') q.sort = v.split(',').map(function (s) { var p = s.trim().split(/\s+/); return { field: p[0].toLowerCase(), desc: /^desc/i.test(p[1] || '') }; });
      else if (k === 'LIMIT') q.limit = Math.max(1, parseInt(v, 10) || 200);
    });
    return q;
  }

  /* ---------------- WHERE ---------------- */
  function addDays(iso, n) {
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(iso), d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n));
    return d.toISOString().slice(0, 10);
  }
  function literal(tok, today) {
    tok = tok.trim();
    var s = /^"(.*)"$/.exec(tok); if (s) return s[1];
    var td = /^today(?:\s*([+-])\s*(\d+))?$/i.exec(tok); if (td) return td[1] ? addDays(today, (td[1] === '-' ? -1 : 1) * +td[2]) : today;
    if (/^null$/i.test(tok)) return '';
    if (/^-?\d+(\.\d+)?$/.test(tok)) return parseFloat(tok);
    return tok;
  }
  function evalCond(cond, row, today) {
    var m = /^(!?)([\w.]+)\s*(?:(<=|>=|!=|=|<|>|contains)\s*(.+))?$/i.exec(cond.trim());
    if (!m) throw new Error('Condiție invalidă|Invalid condition: ' + cond);
    var val = row[m[2].toLowerCase()];
    if (!m[3]) { var truthy = Array.isArray(val) ? val.length > 0 : !!val; return m[1] ? !truthy : truthy; }
    var op = m[3].toLowerCase(), lit = literal(m[4], today);
    if (op === 'contains') {
      return Array.isArray(val) ? val.some(function (v) { return fold(v) === fold(lit); }) : fold(val).indexOf(fold(lit)) > -1;
    }
    var a = Array.isArray(val) ? val.join(',') : val;
    if (op === '=' || op === '!=') {
      var eq = Array.isArray(val) ? val.some(function (v) { return fold(v) === fold(lit); }) : fold(a) === fold(lit);
      return op === '=' ? eq : !eq;
    }
    if (a === '' || a == null) return false; // fără valoare nu satisface <, >, <=, >=
    var an = typeof a === 'number' || typeof lit === 'number' ? parseFloat(a) : null, ln = typeof lit === 'number' ? lit : null;
    var x = an != null && !isNaN(an) && ln != null ? an : String(a), y = an != null && !isNaN(an) && ln != null ? ln : String(lit);
    return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
  }
  // Separă după OR / AND, dar nu în interiorul ghilimelelor.
  function splitOn(word, text) { return text.split(new RegExp('\\s+' + word + '\\s+(?=(?:[^"]*"[^"]*")*[^"]*$)', 'i')); }
  function evalWhere(expr, row, today) {
    if (!expr) return true;
    return splitOn('OR', expr).some(function (orPart) {
      return splitOn('AND', orPart).every(function (c) { return evalCond(c, row, today); });
    });
  }

  /* ---------------- randare ---------------- */
  function link(row, text) {
    var target = row._kind === 'note' ? row._name : row._name + (row._kind === 'headline' ? '::*' + row._title : '');
    return '<a href="#" class="org-link internal" data-target="' + esc(target) + '">' + esc(text) + '</a>';
  }
  function cell(row, field) {
    var v = row[field];
    if (field === 'file') return '<a href="#" class="org-link internal" data-target="' + esc(row._name) + '">' + esc(baseName(row._name)) + '</a>';
    if (field === 'todo' && v) return '<span class="org-todo org-todo-' + esc(String(v).toLowerCase()) + '">' + esc(v) + '</span>';
    if (Array.isArray(v)) return v.length ? v.map(function (t) { return '<span class="org-tag">' + esc(t) + '</span>'; }).join(' ') : '<span class="dv-empty">—</span>';
    if (v === '' || v == null) return '<span class="dv-empty">—</span>';
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return '<span class="org-timestamp">' + esc(v) + '</span>';
    return esc(v);
  }
  var LABELS = { file: 'Fișier', title: 'Titlu', todo: 'Stare', tags: 'Etichete', date: 'Dată', deadline: 'Termen', scheduled: 'Programat', closed: 'Închis',
    priority: 'Prioritate', tasks: 'Deschise', done: 'Gata', headings: 'Titluri', folder: 'Folder', level: 'Nivel', line: 'Linia' };
  var LABELS_EN = { file: 'File', title: 'Title', todo: 'State', tags: 'Tags', date: 'Date', deadline: 'Deadline', scheduled: 'Scheduled', closed: 'Closed',
    priority: 'Priority', tasks: 'Open', done: 'Done', headings: 'Headings', folder: 'Folder', level: 'Level', line: 'Line' };

  function run(src, files, today, lang) {
    var en = lang === 'en', names = en ? LABELS_EN : LABELS;
    function label(f) { return f.label || names[f.name] || f.name.replace(/^prop\./, ''); }
    today = today || new Date().toISOString().slice(0, 10);
    try {
      var q = parse(src);
      var rows = q.headlines ? headlineRows(files, true) : noteRows(files);
      if (q.type === 'TABLE' && q.headlines) rows = headlineRows(files, false);
      if (q.from.length) rows = rows.filter(function (r) {
        return q.from.some(function (f) { return f.tag != null ? r.tags.some(function (t) { return fold(t) === f.tag; }) : fold(r._name).indexOf(f.path) > -1; });
      });
      rows = rows.filter(function (r) { return evalWhere(q.where, r, today); });
      // aplicate de la ultimul la primul pentru stabilitate
      q.sort.slice().reverse().forEach(function (s) {
        rows.sort(function (a, b) {
          var x = a[s.field], y = b[s.field];
          if (Array.isArray(x)) x = x.join(','); if (Array.isArray(y)) y = y.join(',');
          var ex = x === '' || x == null, ey = y === '' || y == null;
          if (ex || ey) return ex === ey ? 0 : (ex ? 1 : -1); // golurile la sfârșit
          var c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          return s.desc ? -c : c;
        });
      });
      var total = rows.length;
      rows = rows.slice(0, q.limit);
      function render(list) {
        if (q.type === 'TABLE') {
          return '<div class="org-table-wrap dv-table"><table class="org-table"><thead><tr><th>' + (q.headlines ? names.title : (en ? 'Note' : 'Notă')) + '</th>' +
            q.fields.map(function (f) { return '<th>' + esc(label(f)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            list.map(function (r) {
              return '<tr><td>' + link(r, r.title) + '</td>' + q.fields.map(function (f) { return '<td>' + cell(r, f.name) + '</td>'; }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>';
        }
        if (q.type === 'LIST') {
          return '<ul class="org-list dv-list">' + list.map(function (r) {
            var extra = q.fields.map(function (f) { return cell(r, f.name); }).join(' · ');
            return '<li>' + link(r, r.title) + (extra ? ' <span class="dv-extra">' + extra + '</span>' : '') + '</li>';
          }).join('') + '</ul>';
        }
        return '<ul class="org-list dv-tasks">' + list.map(function (r) {
          var isDone = Org.DONE_KEYWORDS.indexOf(r.todo) > -1;
          return '<li class="org-task' + (isDone ? ' done' : '') + '"><input type="checkbox" class="dv-check" data-file="' + esc(r._name) + '" data-line="' + r._line + '" data-kind="' + r._kind + '"' + (isDone ? ' checked' : '') + '> <span>' +
            (r._kind === 'headline' ? cell(r, 'todo') + ' ' : '') + link(r, r.title) + (r.deadline ? ' <span class="org-timestamp">' + esc(r.deadline) + '</span>' : '') +
            ' <small class="dv-extra">' + esc(baseName(r._name)) + '</small></span></li>';
        }).join('') + '</ul>';
      }
      var html = '';
      if (!rows.length) html = '<div class="dv-empty-note">' + (en ? 'No results.' : 'Niciun rezultat.') + '</div>';
      else if (q.group) {
        var groups = {};
        rows.forEach(function (r) {
          var v = r[q.group]; if (q.group === 'file') v = baseName(r._name); if (Array.isArray(v)) v = v.join(', ');
          (groups[v || '—'] = groups[v || '—'] || []).push(r);
        });
        html = Object.keys(groups).sort().map(function (k) {
          return '<div class="dv-group"><div class="dv-group-title">' + esc(k) + ' <span class="dv-extra">' + groups[k].length + '</span></div>' + render(groups[k]) + '</div>';
        }).join('');
      } else html = render(rows);
      if (q.type === 'TABLE' && !q.group && rows.length > 5) html = '<input type="search" class="dv-filter" placeholder="' + (en ? 'Filter rows…' : 'Filtrează rândurile…') + '">' + html;
      return html + '<div class="dv-foot">' + total + (en ? (total === 1 ? ' result' : ' results') : (total === 1 ? ' rezultat' : ' rezultate')) + (total > rows.length ? (en ? ' (showing ' : ' (afișate ') + rows.length + ')' : '') + '</div>';
    } catch (e) {
      // mesajele au forma „română|english: detaliu”
      var msg = String(e && e.message || e), m = /^([^|:]+)\|([^:]+)(:.*)?$/.exec(msg);
      if (m) msg = (en ? m[2] : m[1]) + (m[3] || '');
      return '<div class="dv-error">Dataview: ' + esc(msg) + '</div>';
    }
  }

  var api = { run: run, parse: parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgDataview = api;
})(typeof window !== 'undefined' ? window : globalThis);
