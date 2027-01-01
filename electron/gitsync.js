'use strict';
/* Sincronizare automată a vaultului: commit local, preluare, trimitere.
   Nu rezolvă singură conflictele și nu folosește niciodată push forțat. */
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

function git(cwd, args) {
  return new Promise((resolve, reject) => {
    execFile('git', ['-c', 'core.quotepath=false', ...args], {
      cwd, timeout: 120000, windowsHide: true, maxBuffer: 10 * 1024 * 1024,
      // fără ferestre sau întrebări de parolă în fundal
      env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' })
    }, (err, stdout, stderr) => {
      if (err) { err.output = (stdout || '') + (stderr || ''); reject(err); } else resolve(stdout || '');
    });
  });
}
const tryGit = (cwd, args) => git(cwd, args).then((o) => o.trim(), () => null);

async function conflicts(cwd) {
  return ((await tryGit(cwd, ['diff', '--name-only', '--diff-filter=U'])) || '').split('\n').filter(Boolean);
}

async function autoSync(cwd) {
  const result = { state: 'ok', pulled: false, pushed: false, files: [], message: '' };
  const stop = (state, message, files) => Object.assign(result, { state, message: String(message || '').trim().slice(-300), files: files || [] });
  if (!cwd || (await tryGit(cwd, ['rev-parse', '--is-inside-work-tree'])) !== 'true') return stop('norepo');
  if (!(await tryGit(cwd, ['remote', 'get-url', 'origin']))) return stop('noremote');
  const branch = await tryGit(cwd, ['symbolic-ref', '--short', 'HEAD']);
  if (!branch) return stop('error', 'HEAD detașat / Detached HEAD');
  try {
    const mergeHead = path.resolve(cwd, await git(cwd, ['rev-parse', '--git-path', 'MERGE_HEAD']).then((o) => o.trim()));
    // o îmbinare începută așteaptă decizia utilizatorului
    if (fs.existsSync(mergeHead) || (await conflicts(cwd)).length) return stop('conflict', '', await conflicts(cwd));

    await git(cwd, ['add', '-A']);
    if (await git(cwd, ['status', '--porcelain'])) {
      await git(cwd, ['commit', '-m', 'OrgVault auto ' + new Date().toISOString().slice(0, 16).replace('T', ' ')]);
    }
    try { await git(cwd, ['fetch', 'origin']); }
    catch (e) { return stop('offline', e.output); }

    const upstream = 'origin/' + branch;
    const hasRemoteBranch = !!(await tryGit(cwd, ['rev-parse', '--verify', '--quiet', upstream]));
    const head = await tryGit(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    if (hasRemoteBranch) {
      try { await git(cwd, ['merge', '--no-edit', upstream]); }
      catch (e) {
        const files = await conflicts(cwd);
        return files.length ? stop('conflict', '', files) : stop('error', e.output);
      }
      result.pulled = (await tryGit(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD'])) !== head;
    }
    const ahead = hasRemoteBranch ? await tryGit(cwd, ['rev-list', '--count', upstream + '..HEAD']) : (head ? '1' : '0');
    if (Number(ahead) > 0) {
      try { await git(cwd, ['push', '-u', 'origin', branch]); result.pushed = true; }
      catch (e) { return stop('offline', e.output); }
    }
    return result;
  } catch (e) { return stop('error', e.output || e.message); }
}

module.exports = { autoSync };
