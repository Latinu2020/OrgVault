/* OrgVault — planul de import al unui folder (ex. vault Obsidian): păstrează subfolderele și atașamentele. */
(function (global) {
  'use strict';
  var NOTE = /\.(org|md|markdown|mkd|txt)$/i;
  var ASSET = /\.(png|jpe?g|gif|svg|webp|bmp|pdf|docx|xlsx|pptx|odt|ods|odp|csv|mp3|wav|m4a|ogg|mp4|webm|mov|zip)$/i;

  function clean(seg) { return seg.trim().replace(/\[/g, '(').replace(/\]/g, ')').replace(/[:*?"<>|#]/g, '-').trim(); }
  function isAsset(name) { return ASSET.test(String(name || '')); }

  // paths: căile relative din folderul ales; existing: notițe și foldere deja în vault.
  function plan(paths, existing) {
    var tops = {};
    function topName(top) {
      if (tops[top]) return tops[top];
      var name = top, k = 2;
      function taken(n) { return (existing || []).some(function (e) { return (e + '/').toLowerCase().indexOf(n.toLowerCase() + '/') === 0; }); }
      while (taken(name)) name = top + '-' + (k++);
      return (tops[top] = name);
    }
    var used = {}, out = [];
    paths.forEach(function (src, index) {
      var parts = String(src).replace(/\\/g, '/').split('/').filter(Boolean);
      if (!parts.length || parts.some(function (p) { return p.charAt(0) === '.' || p === 'node_modules'; })) return;
      var file = parts[parts.length - 1];
      var kind = NOTE.test(file) ? 'note' : (ASSET.test(file) ? 'asset' : null);
      if (!kind) return;
      var segs = parts.map(clean).filter(Boolean);
      if (segs.length > 1) segs[0] = topName(segs[0]);
      var dest = segs.join('/');
      if (kind === 'note') dest = dest.replace(NOTE, '') + '.org';
      var dot = dest.lastIndexOf('.'), base = dest.slice(0, dot), ext = dest.slice(dot), n = 2;
      while (used[dest.toLowerCase()]) dest = base + '-' + (n++) + ext;
      used[dest.toLowerCase()] = true;
      out.push({ index: index, kind: kind, src: parts.join('/'), dest: dest });
    });
    return out;
  }

  function join(dir, rel) {
    var out = dir ? dir.split('/') : [];
    rel.split('/').forEach(function (p) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); });
    return out.join('/');
  }

  // Rescrie linkurile spre atașamente cu calea lor din vault.
  function relink(org, noteSrc, items) {
    var assets = items.filter(function (i) { return i.kind === 'asset'; });
    var bySrc = {}, byName = {};
    assets.forEach(function (a) {
      bySrc[a.src.toLowerCase()] = a.dest;
      var name = a.src.split('/').pop().toLowerCase();
      if (!byName[name]) byName[name] = a.dest;
    });
    var dir = noteSrc.indexOf('/') > -1 ? noteSrc.slice(0, noteSrc.lastIndexOf('/')) : '';
    var top = noteSrc.indexOf('/') > -1 ? noteSrc.split('/')[0] : '';
    function find(target) {
      var t = target.replace(/^file:/i, '');
      if (/^[a-z][a-z0-9+.-]+:/i.test(t)) return null;
      try { t = decodeURIComponent(t); } catch (e) { /* nume cu % literal */ }
      if (!isAsset(t)) return null;
      return bySrc[join(dir, t).toLowerCase()] || bySrc[join(top, t).toLowerCase()] || byName[t.split('/').pop().toLowerCase()] || null;
    }
    return String(org)
      .replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, function (all, target) {
        var dest = find(target);
        return dest ? '[[' + dest + '][' + dest.split('/').pop() + ']]' : all;
      })
      .replace(/\[\[([^\]]+)\](?=\]|\[)/g, function (all, target) {
        var dest = find(target);
        return dest ? '[[' + dest + ']' : all;
      });
  }

  var api = { plan: plan, relink: relink, isAsset: isAsset };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgImport = api;
})(typeof window !== 'undefined' ? window : globalThis);
