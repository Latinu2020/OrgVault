/* OrgVault — sarcini cu dată -> calendar iCalendar (.ics), pentru Outlook, Google Calendar etc. */
(function (global) {
  'use strict';
  var FREQ = { d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  // Linii de cel mult 75 de octeți (RFC 5545), fără să taie un caracter în două.
  function fold(line) {
    var out = '', size = 0;
    Array.from(line).forEach(function (ch) {
      var cp = ch.codePointAt(0), bytes = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
      if (size + bytes > 75) { out += '\r\n '; size = 1; }
      out += ch; size += bytes;
    });
    return out;
  }
  function stampLocal(d) { return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00'; }
  function addDays(date, n) { var p = date.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); }

  // items: { uid, title, date:'YYYY-MM-DD', time:'HH:MM'|'', deadline, note, repeat:{n,unit} }
  function build(items, now, lang) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OrgVault//Tasks//RO', 'CALSCALE:GREGORIAN'];
    var created = stampLocal(now || new Date()) + 'Z';
    items.forEach(function (it) {
      var title = (it.deadline ? (lang === 'en' ? 'Deadline: ' : 'Termen: ') : '') + it.title;
      lines.push('BEGIN:VEVENT', 'UID:' + it.uid + '@orgvault', 'DTSTAMP:' + created);
      if (it.time) {
        var p = it.date.split('-'), t = it.time.split(':');
        var start = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]));
        lines.push('DTSTART:' + stampLocal(start), 'DTEND:' + stampLocal(new Date(start.getTime() + 30 * 60000)));
      } else {
        lines.push('DTSTART;VALUE=DATE:' + it.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + stampLocal(addDays(it.date, 1)).slice(0, 8));
      }
      if (it.repeat && FREQ[it.repeat.unit]) lines.push('RRULE:FREQ=' + FREQ[it.repeat.unit] + ';INTERVAL=' + it.repeat.n);
      lines.push('SUMMARY:' + esc(title), 'DESCRIPTION:' + esc('OrgVault: ' + it.note));
      if (it.time) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:PT0M', 'END:VALARM');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  var api = { build: build };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.OrgIcs = api;
})(typeof window !== 'undefined' ? window : globalThis);
