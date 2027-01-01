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

  /* ---------------- helpers: entități, matematică, evidențiere cod ---------------- */
  var ENTITIES = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π',
    rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Pi: 'Π',
    rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔', rArr: '⇒', lArr: '⇐', hArr: '⇔',
    leq: '≤', geq: '≥', neq: '≠', approx: '≈', equiv: '≡', infty: '∞',
    times: '×', div: '÷', pm: '±', deg: '°', cdot: '·', ldots: '…', hellip: '…',
    mdash: '—', ndash: '–', copy: '©', reg: '®', trade: '™', euro: '€', pound: '£', sum: '∑',
    vert: '|', sqrt: '√', forall: '∀', exists: '∃', cup: '∪', cap: '∩', checkmark: '✓', nbsp: ' '
  };
  // În matematică (în interiorul $…$) sunt sigure și numele scurte, ambigue în text obișnuit (căi Windows).
  var MATH_ENTITIES = Object.assign({ in: '∈', to: '→', le: '≤', ge: '≥', ne: '≠', dots: '…' }, ENTITIES);
  function entityHtml(name, whole) {
    return Object.prototype.hasOwnProperty.call(ENTITIES, name) ? ENTITIES[name] : escapeHtml(whole);
  }

  // Matematică LaTeX simplă, fără bibliotecă: entități + indici/exponenți.
  function mathHtml(src) {
    return escapeHtml(src)
      .replace(/\\([A-Za-z]+)/g, function (w, n) { return Object.prototype.hasOwnProperty.call(MATH_ENTITIES, n) ? MATH_ENTITIES[n] : w; })
      .replace(/\^\{([^}]*)\}|\^(\w)/g, function (w, a, b) { return '<sup>' + (a != null ? a : b) + '</sup>'; })
      .replace(/_\{([^}]*)\}|_(\w)/g, function (w, a, b) { return '<sub>' + (a != null ? a : b) + '</sub>'; });
  }

  var KEYWORDS = {};
  ('if else elif for while return function def class import from as in not and or let const var fn lambda then end do ' +
   'begin nil null true false None True False self this new try catch except finally switch case break continue defun ' +
   'defvar setq progn when unless require use pub impl struct enum async await yield with interface type package ' +
   'public private static void int string bool select where insert update delete create table').split(' ')
    .forEach(function (k) { KEYWORDS[k] = 1; });

  function highlight(lang, code) {
    var l = String(lang || '').toLowerCase();
    if (!l || /^(text|txt|org|html|xml|json|csv)$/.test(l)) return escapeHtml(code);
    var lc = /^(py|python|sh|shell|bash|zsh|yaml|yml|ruby|rb|r|toml|conf|makefile|powershell|ps1|perl)$/.test(l) ? '#'
      : /^(el|elisp|emacs-lisp|lisp|clojure|clj|scheme|ini)$/.test(l) ? ';'
      : /^(sql|lua|haskell|hs)$/.test(l) ? '--'
      : /^(tex|latex)$/.test(l) ? '%' : '//';
    var lisp = lc === ';';
    var re = new RegExp(
      '("(?:\\\\.|[^"\\\\\\n])*"' + (lisp ? '' : "|'(?:\\\\.|[^'\\\\\\n])*'") + ')' +
      '|(' + lc.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '[^\\n]*' + (lc === '//' ? '|/\\*[\\s\\S]*?\\*/' : '') + ')' +
      '|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_][\\w-]*\\b)', 'g');
    var out = '', last = 0, m;
    while ((m = re.exec(code)) !== null) {
      out += escapeHtml(code.slice(last, m.index));
      var cls = m[1] ? 'str' : m[2] ? 'com' : m[3] ? 'num' : KEYWORDS[m[4]] ? 'kw' : null;
      out += cls ? '<span class="tok-' + cls + '">' + escapeHtml(m[0]) + '</span>' : escapeHtml(m[0]);
      last = m.index + m[0].length;
      if (m[0] === '') re.lastIndex++;
    }
    return out + escapeHtml(code.slice(last));
  }

  // Cache mic pentru parsere: același text e analizat de mai multe panouri la fiecare tastare.
  // Rezultatele nu trebuie modificate de apelant.
  // chars: cât text ținem în cache în loc de ultimele 8 (pentru funcțiile apelate pe tot vaultul)
  function memo(fn, chars) {
    var cache = new Map(), size = 0;
    return function (text) {
      var key = String(text == null ? '' : text);
      if (cache.has(key)) return cache.get(key);
      var val = fn(key);
      cache.set(key, val);
      size += key.length;
      while (chars ? size > chars && cache.size > 1 : cache.size > 8) {
        var old = cache.keys().next().value;
        size -= old.length; cache.delete(old);
      }
      return val;
    };
  }

  /* ---------------- inline ---------------- */
  function renderInline(text, depth, options) {
    if (depth == null) depth = 0;
    var src = String(text == null ? '' : text);
    // Ordinea contează: linkuri, cod, timestamp, autolink, apoi emphasis. La sfârșit: embeds ![[…]] (grupurile 13/14).
    var re = /\[\[([^\]]+)\]\[([^\]]+)\]\]|\[\[([^\]]+)\]\]|([~=`])((?:(?!\4)[^\n])+?)\4|\*([^*\n]+)\*|\/([^\/\n]+)\/|_([^_\n{][^_\n]*)_|\+([^+\n]+)\+|(https?:\/\/[^\s<]+)|<(\d{4}-\d{2}-\d{2}[^>\n]*)>|\[(\d{4}-\d{2}-\d{2}[^\]\n]*)\]|!\[\[([^\]]+)\]\[[^\]]+\]\]|!\[\[([^\]]+)\]\]|\[fn:([^\]\s]+)\]|\[(\d*\/\d*|\d*%)\]|\\\\(?=\s|$)|(?:(?<![\w:\\])\\|\\(?=[A-Za-z]+\{\}))([A-Za-z]+)(?:\{\}|(?![A-Za-z]))|([_^])\{([^}\n]+)\}|\\\(([^\n]+?)\\\)|\$([^\s$](?:[^$\n]*[^\s$])?)\$(?![\w$])/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src)) !== null) {
      var before = src.slice(last, m.index);
      // „a = b = c”: marcajul nu începe și nu se termină cu spațiu
      var marked = [m[5], m[6], m[7], m[8], m[9]].filter(function (x) { return x != null; })[0];
      if (marked != null && /^\s|\s$/.test(marked)) { re.lastIndex = m.index + 1; continue; }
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
      } else if (m[15] != null) {   // [fn:1] — referință la notă de subsol
        out += '<sup class="org-fnref"><a href="#fn-' + escapeHtml(m[15]) + '" id="fnref-' + escapeHtml(m[15]) + '">' + escapeHtml(m[15]) + '</a></sup>';
      } else if (m[16] != null) {   // [2/5] sau [40%] — cookie de statistică
        out += '<span class="org-cookie">' + escapeHtml(m[16]) + '</span>';
      } else if (m[0] === '\\\\') {   // \\ — rupere de linie
        out += '<br>';
      } else if (m[17] != null) {   // \alpha, \rarr … (necunoscut rămâne text)
        out += entityHtml(m[17], m[0]);
      } else if (m[18] != null) {   // a_{i}, x^{2}
        out += (m[18] === '^' ? '<sup>' : '<sub>') + renderInline(m[19], depth + 1, options) + (m[18] === '^' ? '</sup>' : '</sub>');
      } else if (m[20] != null || m[21] != null) {   // \(…\) și $…$
        out += '<span class="org-math">' + mathHtml(m[20] != null ? m[20] : m[21]) + '</span>';
      }
      last = m.index + m[0].length;
      if (m[0] === '') re.lastIndex++;
    }
    out += escapeHtml(src.slice(last));
    return out;
  }

  // Desface ținta unui link intern: fișier, titlu sau :ID:.
  function parseLink(target) {
    var t = String(target || '').trim(), out = { file: '', heading: '', id: '' };
    var id = /^id:(.+)$/i.exec(t);
    if (id) { out.id = id[1].trim(); return out; }
    t = t.replace(/^file:/i, '').replace(/^(\.{1,2}\/)+/, '').split('|')[0];
    if (t.charAt(0) === '*') { out.heading = t; return out; }
    var sep = t.indexOf('::'), hash = t.indexOf('#');
    if (sep > -1) { out.file = t.slice(0, sep); out.heading = t.slice(sep + 2); }
    else if (hash > 0) { out.file = t.slice(0, hash); out.heading = t.slice(hash + 1); }
    else out.file = t;
    return out;
  }

  // Video: YouTube / Vimeo din link, sau fișier video din vault.
  function videoInfo(url) {
    var u = String(url || '').trim();
    var yt = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])([^#]*)/i.exec(u);
    if (yt) {
      var t = /[?&](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/.exec(yt[2]);
      var start = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0;
      return { kind: 'youtube', id: yt[1], embed: 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1' + (start ? '&start=' + start : ''), thumb: 'https://i.ytimg.com/vi/' + yt[1] + '/hqdefault.jpg' };
    }
    var vm = /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/i.exec(u);
    if (vm) return { kind: 'vimeo', id: vm[1], embed: 'https://player.vimeo.com/video/' + vm[1] + '?autoplay=1', thumb: '' };
    if (/\.(mp4|webm|ogv|mov|m4v)$/i.test(u) && !/^(https?:|mailto:)/i.test(u)) return { kind: 'file', src: u.replace(/^file:/i, '') };
    return null;
  }
  function videoHtml(url, desc, attrs) {
    var v = videoInfo(url);
    if (!v) return '';
    if (v.kind === 'file') {
      return '<figure class="org-video"' + attrs + '><video controls preload="metadata" data-asset="' + escapeHtml(v.src) + '" src="' + escapeHtml(v.src) + '"></video>' + (desc ? '<figcaption>' + escapeHtml(desc) + '</figcaption>' : '') + '</figure>';
    }
    return '<figure class="org-video"' + attrs + '><button type="button" class="org-video-play" data-embed="' + escapeHtml(v.embed) + '" aria-label="Play">' +
      (v.thumb ? '<img src="' + escapeHtml(v.thumb) + '" alt="">' : '') + '<span class="org-video-icon">▶</span></button>' +
      '<figcaption><a href="' + escapeHtml(url) + '" target="_blank" rel="noopener">' + escapeHtml(desc || url) + '</a></figcaption></figure>';
  }

  function linkHtml(target, desc, depth, options) {
    var label = desc;
    var bar = String(target).indexOf('|');
    if (label == null && bar > 0 && !isExternal(target)) { label = String(target).slice(bar + 1); }
    if (label == null) {
      // [[fișier.org::*Titlu]] → eticheta este titlul
      label = String(target).indexOf('::') > -1
        ? String(target).split('::').pop().replace(/^\*+\s*/, '')
        : target;
    }
    if (/^file:(?!\/\/).+\.(png|jpe?g|gif|svg|webp)$/i.test(target)) target = target.slice(5);
    if (/\.(png|jpe?g|gif|svg|webp)$/i.test(target) && !isExternal(target)) {
      return '<img class="org-image" data-asset="' + escapeHtml(target) + '" alt="' + escapeHtml(label) + '" src="' + escapeHtml(target) + '">';
    }
    var fm = /^file:(?!\/\/)(.+\.org(?:::.*)?)$/i.exec(target);
    if (fm) target = fm[1].replace(/^\.\//, '');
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
          render(String(sub), { embed: options.embed, dataview: options.dataview, _depth: (options._depth || 0) + 1 }) + '</div>';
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
  var TODO_RE = new RegExp('^(' + TODO_KEYWORDS.join('|') + ')\\s+');
  function parseHeadline(line) {
    var m = /^(\*+)\s+(.*)$/.exec(line);
    if (!m) return null;
    var level = Math.min(m[1].length, 6);
    var rest = m[2], keyword = null, priority = null, tags = [];
    var km = TODO_RE.exec(rest);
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
        var rePlan = /(SCHEDULED|DEADLINE|CLOSED):\s*[<\[]([^>\]]+)[>\]]/g, sm;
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

  /* ---------------- date și repetări (+1w, ++1m, .+1d) ---------------- */
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoOf(y, m, d) { return y + '-' + pad2(m) + '-' + pad2(d); }
  function parseTimestamp(s) {
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    if (!m) return null;
    var r = /(?:^|\s)(\+\+|\.\+|\+)(\d+)([dwmy])(?=[\s>\]]|$)/.exec(s);
    return { y: +m[1], m: +m[2], d: +m[3], repeater: r ? { kind: r[1], n: +r[2], unit: r[3] } : null };
  }
  function stepDate(p, rep) { // p = [y, m, d]; returnează [y, m, d] avansat cu un interval
    var y = p[0], mo = p[1], d = p[2];
    if (rep.unit === 'd' || rep.unit === 'w') {
      var dt = new Date(Date.UTC(y, mo - 1, d + rep.n * (rep.unit === 'w' ? 7 : 1)));
      return [dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()];
    }
    var total = (rep.unit === 'm' ? mo - 1 + rep.n : mo - 1 + rep.n * 12);
    y += Math.floor(total / 12); mo = total % 12 + 1;
    var last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    return [y, mo, Math.min(d, last)];
  }
  function dowOf(p) { return DOW[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  // Mută un timestamp repetitiv la următoarea apariție (Org: + de la dată, ++ după azi, .+ de la azi).
  function shiftTimestamp(ts, todayIso) {
    var p = parseTimestamp(ts);
    if (!p || !p.repeater) return ts;
    var today = /(\d{4})-(\d{2})-(\d{2})/.exec(todayIso || '');
    var t = today ? [+today[1], +today[2], +today[3]] : [p.y, p.m, p.d];
    var r = p.repeater, from = r.kind === '.+' ? t : [p.y, p.m, p.d], k = 1, next = stepDate(from, r);
    if (r.kind === '++') while (isoOf(next[0], next[1], next[2]) <= isoOf(t[0], t[1], t[2]) && k < 1e5) next = stepDate(from, { n: r.n * ++k, unit: r.unit });
    return ts.replace(/(\d{4}-\d{2}-\d{2})(\s+[A-Za-z]{2,}\.?)?/, function (all, d, w) {
      return isoOf(next[0], next[1], next[2]) + (w ? ' ' + dowOf(next) : '');
    });
  }
  // Datele (ISO) ale unui timestamp în intervalul [from, to]; repetările se extind.
  function expandRepeats(ts, fromIso, toIso) {
    var p = parseTimestamp(ts), out = [];
    if (!p) return out;
    var first = [p.y, p.m, p.d], cur = first, n = 0, k = 0, r = p.repeater;
    // zilele și săptămânile sar direct la interval: o repetare zilnică veche de ani ar depăși limita de pași
    if (r && r.n && (r.unit === 'd' || r.unit === 'w')) {
      var gap = (Date.parse(fromIso) - Date.UTC(p.y, p.m - 1, p.d)) / 864e5;
      if (gap > 0) k = Math.ceil(gap / (r.n * (r.unit === 'w' ? 7 : 1)));
    }
    do {
      // mereu de la prima dată: pas cu pas, 31 ianuarie ar rămâne pe 28 după februarie
      if (k) cur = stepDate(first, { n: r.n * k, unit: r.unit });
      var iso = isoOf(cur[0], cur[1], cur[2]);
      if (iso > toIso) break;
      if (iso >= fromIso) out.push(iso);
      if (!r || !r.n) break;
      k++;
    } while (++n < 800);
    return out;
  }

  /* ---------------- mementouri (sarcini cu oră) ---------------- */
  function timeOf(ts) {
    var m = /(?:^|\s)(\d{1,2}):(\d{2})(?=$|[\s>\]-])/.exec(ts || '');
    return m ? [+m[1], +m[2]] : null;
  }
  // Aparițiile cu oră din intervalul (sinceMs, untilMs], pentru titluri neterminate.
  function dueReminders(text, sinceMs, untilMs) {
    var out = [], a = new Date(sinceMs), b = new Date(untilMs);
    var from = isoOf(a.getFullYear(), a.getMonth() + 1, a.getDate()), to = isoOf(b.getFullYear(), b.getMonth() + 1, b.getDate());
    parseAgendaItems(text).forEach(function (it) {
      if (it.keyword && DONE_KEYWORDS.indexOf(it.keyword) !== -1) return;
      [['SCHEDULED', it.scheduled], ['DEADLINE', it.deadline]].forEach(function (pair) {
        var hm = timeOf(pair[1]);
        if (!hm) return;
        expandRepeats(pair[1], from, to).forEach(function (iso) {
          var p = iso.split('-'), at = new Date(+p[0], p[1] - 1, +p[2], hm[0], hm[1]).getTime();
          if (at > sinceMs && at <= untilMs) out.push({ title: it.title, line: it.line, kind: pair[0], at: at });
        });
      });
    });
    return out;
  }
  // Pune SCHEDULED: sub titlul de la (sau de deasupra) liniei date; fără titlu, creează unul.
  function setScheduled(text, lineIndex, date, fallbackTitle) {
    var lines = String(text || '').split('\n');
    var iso = isoOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
    var stamp = iso + ' ' + dowOf([date.getFullYear(), date.getMonth() + 1, date.getDate()]) + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    var h = Math.min(lineIndex, lines.length - 1);
    while (h >= 0 && !/^\*+\s/.test(lines[h])) h--;
    if (h < 0) {
      var head = '* TODO ' + (fallbackTitle || 'Memento') + '\nSCHEDULED: <' + stamp + '>\n';
      return text ? String(text).replace(/\n*$/, '\n') + head : head;
    }
    var next = lines[h + 1] || '';
    if (/^\s*(SCHEDULED|DEADLINE|CLOSED):/.test(next)) {
      var re = /SCHEDULED:\s*<([^>]*)>/, old = re.exec(next);
      var rep = old && /(\+\+|\.\+|\+)\d+[dwmy]/.exec(old[1]);
      var item = 'SCHEDULED: <' + stamp + (rep ? ' ' + rep[0] : '') + '>';
      lines[h + 1] = old ? next.replace(re, item) : next + ' ' + item;
    } else lines.splice(h + 1, 0, 'SCHEDULED: <' + stamp + '>');
    return lines.join('\n');
  }

  // Data planificată (fără oră impusă): păstrează ora și repetarea existente; iso = null o scoate.
  function planTask(text, lineIndex, iso) {
    var lines = String(text || '').split('\n'), h = lineIndex;
    var next = lines[h + 1] || '';
    var has = /^\s*(SCHEDULED|DEADLINE|CLOSED):/.test(next);
    var re = /SCHEDULED:\s*<([^>]*)>/, old = has ? re.exec(next) : null;
    if (!iso) {
      if (!old) return lines.join('\n');
      var left = next.replace(re, '').replace(/ {2,}/g, ' ').trim();
      if (left) lines[h + 1] = left; else lines.splice(h + 1, 1);
      return lines.join('\n');
    }
    var p = iso.split('-').map(Number);
    var keep = old ? (old[1].match(/\d{1,2}:\d{2}(-\d{1,2}:\d{2})?|(\+\+|\.\+|\+|--?)\d+[hdwmy]/g) || []) : [];
    var item = 'SCHEDULED: <' + [iso, dowOf(p)].concat(keep).join(' ') + '>';
    if (old) lines[h + 1] = next.replace(re, item);
    else if (has) lines[h + 1] = next + ' ' + item;
    else lines.splice(h + 1, 0, item);
    return lines.join('\n');
  }

  /* ---------------- mutare / arhivare de subarbori ---------------- */
  // Titlul de la (sau de deasupra) liniei, cu tot ce ține de el. rest = textul fără el.
  function extractSubtree(text, lineIndex) {
    var lines = String(text || '').split('\n'), h = Math.min(lineIndex, lines.length - 1);
    while (h >= 0 && !/^\*+\s/.test(lines[h])) h--;
    if (h < 0) return null;
    var level = /^\*+/.exec(lines[h])[0].length, end = h + 1;
    while (end < lines.length) {
      var m = /^(\*+)\s/.exec(lines[end]);
      if (m && m[1].length <= level) break;
      end++;
    }
    var block = lines.slice(h, end).map(function (l) { return /^\*+\s/.test(l) ? l.slice(level - 1) : l; }).join('\n').replace(/\n*$/, '\n');
    var rest = lines.slice(0, h).concat(lines.slice(end)).join('\n').replace(/\n*$/, '\n');
    var head = parseHeadline(lines[h]);
    return { block: block, rest: rest === '\n' ? '' : rest, title: head.plainTitle || plainText(head.title), line: h };
  }
  function appendBlock(text, block) {
    var base = String(text || '').replace(/\n+$/, '');
    return (base ? base + '\n' : '') + block;
  }
  function markArchived(block, from, isoDate) {
    var lines = block.split('\n'), i = 1;
    while (i < lines.length && /^\s*(SCHEDULED|DEADLINE|CLOSED):/.test(lines[i])) i++;
    var props = [':ARCHIVED_FROM: ' + from, ':ARCHIVED_AT: ' + isoDate];
    if (/^\s*:PROPERTIES:\s*$/.test(lines[i] || '')) lines.splice.apply(lines, [i + 1, 0].concat(props));
    else lines.splice.apply(lines, [i, 0, ':PROPERTIES:'].concat(props, ':END:'));
    return lines.join('\n');
  }
  // Liniile sarcinilor terminate care pot fi arhivate (fără subsarcini încă deschise).
  function finishedSubtrees(text) {
    var hs = parseHeadings(text), out = [], skipBelow = 0;
    hs.forEach(function (h, i) {
      if (skipBelow && h.level > skipBelow) return;
      skipBelow = 0;
      if (DONE_KEYWORDS.indexOf(h.keyword) === -1) return;
      for (var j = i + 1; j < hs.length && hs[j].level > h.level; j++)
        if (hs[j].keyword && DONE_KEYWORDS.indexOf(hs[j].keyword) === -1) return;
      out.push(h.line); skipBelow = h.level;
    });
    return out;
  }

  /* ---------------- blocuri ---------------- */
  function isSpecial(line) {
    return /^(\*+\s|\s*(?:[-+*]|\d+[.)])\s|\||#\+|:[\w-]+:\s*$|SCHEDULED:|DEADLINE:|-{5,}\s*$|\s*:(?:\s|$)|\s*\\begin\{)/.test(line);
  }

  function render(text, options) {
    var lines = String(text == null ? '' : text).split('\n');
    var html = [], i = 0, pending = {}, taken = {}, footnotes = [];
    var TBL_FLAGS = ['striped', 'compact', 'borderless', 'grid', 'accent', 'wide', 'narrow'];
    var LI = /^(?:\s*(?:[-+]|\d+[.)])|\s+\*)\s+/;
    var HIDDEN = /^(NAME|OPTIONS|STARTUP|TODO|SEQ_TODO|TYP_TODO|SETUPFILE|PROPERTY|LATEX_\w*|HTML_\w*|TBLFM|LANGUAGE|CATEGORY|ARCHIVE|SELECT_TAGS|EXCLUDE_TAGS|TAGS|PRIORITIES|CONSTANTS|MACRO|TOC|INCLUDE|ATTR_\w+)$/;
    var CALLOUTS = { NOTE: 'Note', TIP: 'Tip', WARNING: 'Warning', IMPORTANT: 'Important', CAUTION: 'Caution' };
    // Directivele #+CAPTION / #+ATTR_* se aplică doar blocului care urmează imediat.
    function caption(kind, startLine) {
      var p = pending.end === startLine - 1 ? pending : {}; pending = {}; taken = p;
      return p.caption ? '<div class="org-caption org-caption-' + kind + '">' + ri(p.caption) + '</div>' : '';
    }
    // Progres pentru cookie-uri [x/y]: subtitluri TODO dacă există, altfel casete bifabile.
    function progress(idx, level) {
      var total = 0, done = 0, sub = 0, subDone = 0;
      for (var j = idx + 1; j < lines.length; j++) {
        var hh = parseHeadline(lines[j]);
        if (hh) {
          if (hh.level <= level) break;
          if (hh.level === level + 1 && hh.keyword) { sub++; if (DONE_KEYWORDS.indexOf(hh.keyword) > -1) subDone++; }
          continue;
        }
        var cb = /^\s*(?:[-+*]|\d+[.)])\s+\[([\sXx-])\]/.exec(lines[j]);
        if (cb) { total++; if (/[Xx]/.test(cb[1])) done++; }
      }
      return sub ? { done: subDone, total: sub } : { done: done, total: total };
    }
    // breaks: rândurile unui paragraf rămân rânduri (cardurile de pe canvas)
    var glue = options && options.breaks ? '\n' : ' ';
    function ri(t) { var out = renderInline(t, 0, options); return glue === ' ' ? out : out.replace(/\n/g, '<br>'); }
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
      var kw = /^#\+([A-Za-z_]+):\s*(.*)$/.exec(line);
      if (kw) {
        var key = kw[1].toUpperCase(), val = kw[2];
        if (key === 'CAPTION' || key === 'ATTR_TABLE' || key === 'ATTR_ORG' || key === 'ATTR_HTML') {
          if (pending.end !== lineNo - 1) pending = {};
          if (key === 'CAPTION') pending.caption = val; else if (key === 'ATTR_TABLE') pending.attr = val; else pending.img = val;
          pending.end = lineNo; i++; continue;
        }
        if (HIDDEN.test(key)) { if (pending.end === lineNo - 1) pending.end = lineNo; i++; continue; }
        if (key === 'RESULTS') { html.push('<div class="org-results-label"' + rng(lineNo, lineNo + 1) + '>results</div>'); i++; continue; }
        if (key === 'TITLE') html.push('<h1 class="org-title"' + rng(lineNo, lineNo + 1) + '>' + ri(val || (options && options.untitled) || 'Fără titlu') + '</h1>');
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
        var bodyText = body.join('\n');
        if (kind === 'DATAVIEW' || (kind === 'SRC' && /^dataview$/i.test(arg.split(/\s+/)[0]))) {
          if (options && typeof options.dataview === 'function') html.push('<div class="org-dataview"' + rng(lineNo, i) + '>' + options.dataview(bodyText) + '</div>');
          else html.push('<pre class="org-example"' + rng(lineNo, i) + '><code>' + escapeHtml(bodyText) + '</code></pre>');
        } else if (kind === 'SRC') {
          var lang = (arg.split(/\s+/)[0] || '').toLowerCase();
          html.push(caption('src', lineNo) + '<div class="org-src-block"' + rng(lineNo, i) + '><div class="org-src-header">' + escapeHtml(lang || 'code') + '</div><pre><code>' + highlight(lang, bodyText) + '</code></pre></div>');
        } else if (kind === 'QUOTE') {
          html.push('<blockquote class="org-quote"' + rng(lineNo, i) + '>' + render(bodyText, options) + '</blockquote>');
        } else if (kind === 'CENTER') {
          html.push('<div class="org-center"' + rng(lineNo, i) + '>' + render(bodyText, options) + '</div>');
        } else if (kind === 'VERSE') {
          html.push('<div class="org-verse"' + rng(lineNo, i) + '>' + ri(bodyText).replace(/\n/g, '<br>') + '</div>');
        } else if (CALLOUTS[kind]) {
          html.push('<div class="org-callout callout-' + kind.toLowerCase() + '"' + rng(lineNo, i) + '><div class="org-callout-title">' + CALLOUTS[kind] + '</div>' + render(bodyText, options) + '</div>');
        } else if (kind === 'COMMENT' || kind === 'EXPORT') {
          // comentariile și exporturile brute nu se randează (EXPORT html ar permite injecție)
        } else {
          html.push('<pre class="org-example"' + rng(lineNo, i) + '><code>' + escapeHtml(bodyText) + '</code></pre>');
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
        var ck = /\s*\[(\d*\/\d*|\d*%)\]/.exec(h.title), prog = '';
        if (ck) {
          var pr = progress(lineNo, h.level);
          if (pr.total) {
            var pct = Math.round(pr.done * 100 / pr.total);
            prog = '<span class="org-progress" title="' + pr.done + '/' + pr.total + '"><span style="width:' + pct + '%"></span></span><span class="org-cookie">' + pr.done + '/' + pr.total + '</span>';
          } else prog = '<span class="org-cookie">' + escapeHtml(ck[1]) + '</span>';
        }
        inner += '<span class="org-heading-title">' + ri(ck ? h.title.replace(ck[0], '') : h.title) + '</span>' + prog;
        if (h.tags.length) inner += '<span class="org-tags">' + h.tags.map(function (t) { return '<span class="org-tag">' + escapeHtml(t) + '</span>'; }).join('') + '</span>';
        html.push('<h' + h.level + ' id="line-' + lineNo + '" class="' + cls + '" data-level="' + h.level + '" data-line="' + lineNo + '" data-start-line="' + lineNo + '" data-end-line="' + (lineNo + 1) + '">' + inner + '</h' + h.level + '>');
        i++; continue;
      }

      // Linie de planificare
      if (/^(SCHEDULED|DEADLINE|CLOSED):/.test(line)) {
        var plan = escapeHtml(line)
          .replace(/(SCHEDULED|DEADLINE|CLOSED):/g, '<span class="org-planning-label">$1</span>')
          .replace(/&lt;([^&]+?)&gt;/g, '<span class="org-timestamp">$1</span>')
          .replace(/\[(\d{4}-[^\]]+?)\]/g, '<span class="org-timestamp closed">$1</span>');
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
        var ncols = 0, aligns = [];
        parsed.forEach(function (r) { ncols = Math.max(ncols, r.cells.length); });
        for (var ac = 0; ac < ncols; ac++) aligns.push('left');
        if (sepRow) {
          sepRow.cells.forEach(function (c, ci) {
            var s0 = c.charAt(0) === ':', s1 = c.charAt(c.length - 1) === ':';
            aligns[ci] = (s0 && s1) ? 'center' : (s1 ? 'right' : 'left');
          });
        }
        // Coloanele numerice fără aliniere explicită se aliniază la dreapta, ca în Org.
        for (var nc = 0; nc < ncols; nc++) {
          if (sepRow && /:/.test(sepRow.cells[nc] || '')) continue;
          var vals = [];
          parsed.forEach(function (r, idx) {
            if (r.sep || (hasHeader && idx === 0)) return;
            if (r.cells[nc]) vals.push(r.cells[nc]);
          });
          if (vals.length && vals.every(function (v) { return /^[-+]?[\d\s.,]*\d%?$/.test(v); })) aligns[nc] = 'right';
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
        html.push(caption('table', lineNo));
        var tcls = (taken.attr || '').split(/\s+/).filter(function (x) { return TBL_FLAGS.indexOf(x) > -1; }).map(function (x) { return ' tbl-' + x; }).join('');
        html.push('<div class="org-table-wrap' + tcls + '"' + rng(lineNo, i) + '><table class="org-table">' + thead + '<tbody>' + tbody + '</tbody></table></div>');
        continue;
      }

      // Liste: task-uri [ ] / [X] / [-], liste de descriere "termen :: text", linii de continuare
      if (LI.test(line)) {
        var startLine = i, items = [];
        while (i < lines.length) {
          if (LI.test(lines[i])) { items.push({ text: lines[i], line: i, cont: [] }); i++; }
          else if (items.length && /^\s+\S/.test(lines[i]) && !/^\s*(\||#\+|:\s)/.test(lines[i])) { items[items.length - 1].cont.push(lines[i].trim()); i++; }
          else break;
        }
        var ordered = /^\s*\d+[.)]\s+/.test(items[0].text);
        var lis = items.map(function (it) {
          var mX = /^(\s*)(?:[-+*]|\d+[.)])\s+(.*)$/.exec(it.text);
          var indent = mX ? mX[1].replace(/\t/g, '  ').length : 0;
          var depth = Math.max(0, Math.floor(indent / 2));
          var body = (mX ? mX[2] : it.text) + (it.cont.length ? glue + it.cont.join(glue) : '');
          var cb = /^\[([\sXx-])\]\s+(.*)$/.exec(body);
          var text = cb ? cb[2] : body;
          var dm = /^(.+?)\s+::(?:\s+(.*))?$/.exec(text);
          var inner2 = dm ? '<span class="org-dt">' + ri(dm[1]) + '</span> <span class="org-dd">' + ri(dm[2] || '') + '</span>' : ri(text);
          var liCls = '', content;
          if (cb) {
            var checked = /[Xx]/.test(cb[1]);
            liCls = ' class="org-task' + (checked ? ' done' : '') + (cb[1] === '-' ? ' partial' : '') + '"';
            content = '<input type="checkbox" class="org-checkbox" data-line="' + it.line + '"' + (checked ? ' checked' : '') + '> <span>' + inner2 + '</span>';
          } else {
            content = inner2;
          }
          return '<li' + liCls + ' style="--depth:' + depth + '">' + content + '</li>';
        }).join('');
        html.push('<' + (ordered ? 'ol' : 'ul') + ' class="org-list" data-start-line="' + startLine + '" data-end-line="' + i + '">' + lis + '</' + (ordered ? 'ol' : 'ul') + '>');
        continue;
      }

      if (/^-{5,}\s*$/.test(line)) { html.push('<hr class="org-hr"' + rng(lineNo, lineNo + 1) + '>'); i++; continue; }

      // Text cu lățime fixă: linii care încep cu ": "
      if (/^\s*:(?:\s|$)/.test(line)) {
        var fw = [];
        while (i < lines.length && /^\s*:(?:\s|$)/.test(lines[i])) { fw.push(lines[i].replace(/^\s*: ?/, '')); i++; }
        html.push('<pre class="org-example"' + rng(lineNo, i) + '><code>' + escapeHtml(fw.join('\n')) + '</code></pre>');
        continue;
      }

      // Definiție de notă de subsol: [fn:1] text
      var fd = /^\[fn:([^\]\s]+)\]\s*(.*)$/.exec(line);
      if (fd && (lineNo === 0 || /^\s*$/.test(lines[lineNo - 1]) || /^\*+\s/.test(lines[lineNo - 1]))) {
        var fb = [fd[2]]; i++;
        while (i < lines.length && !/^\s*$/.test(lines[i]) && !isSpecial(lines[i])) { fb.push(lines[i]); i++; }
        footnotes.push({ id: fd[1], text: fb.join(' ') });
        continue;
      }

      // Matematică: $$…$$ pe o linie și medii \begin{…}…\end{…}
      var dd = /^\s*\$\$(.+)\$\$\s*$/.exec(line);
      if (dd) { html.push('<div class="org-math org-math-block"' + rng(lineNo, ++i) + '>' + mathHtml(dd[1]) + '</div>'); continue; }
      var me = /^\s*\\begin\{([A-Za-z*]+)\}/.exec(line);
      if (me) {
        var endTok = '\\end{' + me[1] + '}', mb = [line]; i++;
        if (line.indexOf(endTok) === -1) {
          while (i < lines.length) { mb.push(lines[i]); i++; if (lines[i - 1].indexOf(endTok) > -1) break; }
        }
        var mtxt = mb.join('\n').replace(/\\(?:begin|end)\{[^}]*\}/g, '').trim();
        html.push('<div class="org-math org-math-block"' + rng(lineNo, i) + '>' + mathHtml(mtxt).replace(/\n/g, '<br>') + '</div>');
        continue;
      }

      // Paragraf: liniile consecutive până la un bloc special
      var para = [line]; i++;
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !isSpecial(lines[i])) { para.push(lines[i]); i++; }
      // Paragraf care e doar o imagine [[cale.png]] → figură, cu legendă (#+CAPTION) și lățime (#+ATTR_ORG: :width 300)
      // un link video singur pe rând devine player / previzualizare
      var only = para.length === 1 && /^\s*!?(?:\[\[([^\]]+)\](?:\[([^\]]*)\])?\]|(https?:\/\/\S+))\s*$/.exec(para[0]);
      if (only && videoInfo(only[1] || only[3])) {
        html.push(videoHtml(only[1] || only[3], only[2] || '', rng(lineNo, i)));
        continue;
      }
      var fig = para.length === 1 && /^\s*\[\[(?:file:(?!\/\/))?([^\]]+\.(?:png|jpe?g|gif|svg|webp))\](?:\[([^\]]*)\])?\]\s*$/i.exec(para[0]);
      if (fig && !isExternal(fig[1])) {
        var obsidianWidth = /^\d{2,4}$/.test(fig[2] || '') ? fig[2] : ''; // [[poza.png][300]], ca ![[poza.png|300]]
        if (obsidianWidth) fig[2] = '';
        caption('figure', lineNo);
        var wd = /:width\s+(\d{2,4})/.exec(taken.img || '') || (obsidianWidth ? [0, obsidianWidth] : null);
        html.push('<figure class="org-figure"' + rng(lineNo, i) + '><img class="org-image" data-asset="' + escapeHtml(fig[1]) + '" alt="' + escapeHtml(fig[2] || fig[1]) + '" src="' + escapeHtml(fig[1]) + '"' + (wd ? ' style="width:' + wd[1] + 'px"' : '') + '>' +
          (taken.caption ? '<figcaption>' + ri(taken.caption) + '</figcaption>' : '') + '</figure>');
        continue;
      }
      html.push('<p' + rng(lineNo, i) + '>' + ri(para.join(glue)) + '</p>');
    }
    if (footnotes.length) {
      html.push('<section class="org-footnotes"><hr class="org-hr"><ol>' + footnotes.map(function (f) {
        return '<li id="fn-' + escapeHtml(f.id) + '"><span>' + ri(f.text) + '</span> <a class="org-fnback" href="#fnref-' + escapeHtml(f.id) + '">↩</a></li>';
      }).join('') + '</ol></section>');
    }
    return html.join('\n');
  }

  var api = {
    render: render,
    renderInline: renderInline,
    parseHeadings: memo(parseHeadings),
    planTask: planTask, parseLink: parseLink, videoHtml: function (url) { return videoHtml(url, '', ''); }, extractSubtree: extractSubtree, appendBlock: appendBlock, markArchived: markArchived, finishedSubtrees: finishedSubtrees,
    dueReminders: dueReminders, setScheduled: setScheduled,
    parseAgendaItems: memo(parseAgendaItems, 2e7),
    parseTasks: memo(parseTasks),
    parseHeadline: parseHeadline,
    parseTimestamp: parseTimestamp,
    shiftTimestamp: shiftTimestamp,
    expandRepeats: expandRepeats,
    isoOf: isoOf,
    dowOf: dowOf,
    plainText: plainText,
    escapeHtml: escapeHtml,
    TODO_KEYWORDS: TODO_KEYWORDS,
    DONE_KEYWORDS: DONE_KEYWORDS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgModern = api;
})(typeof window !== 'undefined' ? window : globalThis);
