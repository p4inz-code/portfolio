/* Keeps P4INZ_RULES.md the same in every p4inz-code repository (the file says it must be). The master copy is the one in this
   repository's root. `node tools/sync-rules.mjs` shows what would change; add `--apply` to push it. Repositories that have no
   copy are only listed (the owner decides); archived repositories and forks are skipped. Repositories the owner keeps out of
   this are named in `tools/.sync-skip`, one a line; that file stays on this computer (it is ignored by git) and the tool
   will not run without it, so a missing list can never touch a repository by mistake. */
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OWNER = 'p4inz-code',
  apply = process.argv.includes('--apply');
const skipFile = fileURLToPath(new URL('./.sync-skip', import.meta.url));
if (!existsSync(skipFile)) {
  console.error('tools/.sync-skip is missing: it lists the repositories to leave alone. Create it first, then run again.');
  process.exit(2);
}
const NEVER = new Set(readFileSync(skipFile, 'utf8').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean));
const master = readFileSync(fileURLToPath(new URL('../../P4INZ_RULES.md', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const version = (master.match(/\*Version (\d+)/) || [])[1] || '?';
// this repository's own copy travels with its release, so it is not pushed from here
const SELF = (spawnSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).stdout || '').trim().replace(/\.git$/, '').split('/').pop();
const gh = (args, input) => spawnSync('gh', args, { encoding: 'utf8', input, maxBuffer: 20e6, shell: process.platform === 'win32' });
const list = gh(['repo', 'list', OWNER, '--limit', '300', '--json', 'name,isArchived,isFork']);
if (list.status !== 0) throw new Error('gh repo list failed: ' + list.stderr);
const repos = JSON.parse(list.stdout).filter((r) => !NEVER.has(r.name.toLowerCase()) && !r.isArchived && !r.isFork && r.name !== SELF);
const done = { same: [], changed: [], missing: [], failed: [] };
// the master repository goes first
repos.sort((a, b) => (a.name === 'kanvaz' ? -1 : b.name === 'kanvaz' ? 1 : a.name.localeCompare(b.name)));
for (const { name } of repos) {
  const r = gh(['api', `repos/${OWNER}/${name}/contents/P4INZ_RULES.md`]);
  if (r.status !== 0) {
    done.missing.push(name);
    continue;
  }
  const cur = JSON.parse(r.stdout),
    text = Buffer.from(cur.content, 'base64').toString('utf8').replace(/\r\n/g, '\n');
  if (text === master) {
    done.same.push(name);
    continue;
  }
  if (!apply) {
    done.changed.push(name);
    continue;
  }
  const put = gh(
    ['api', '-X', 'PUT', `repos/${OWNER}/${name}/contents/P4INZ_RULES.md`, '--input', '-'],
    JSON.stringify({
      message: `Sync P4INZ_RULES.md to version ${version}\n\nThe shared rules file is the same in every repository.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`,
      content: Buffer.from(master, 'utf8').toString('base64'),
      sha: cur.sha,
    }),
  );
  (put.status === 0 ? done.changed : done.failed).push(put.status === 0 ? name : `${name} (${(put.stderr || '').trim().slice(0, 80)})`);
}
console.log(`${apply ? 'updated' : 'would update'} (${done.changed.length}):`, done.changed.join(', ') || 'none');
console.log(`already the same (${done.same.length}):`, done.same.join(', ') || 'none');
console.log(`no copy (${done.missing.length}), left for the owner:`, done.missing.join(', ') || 'none');
if (done.failed.length) console.log('failed:', done.failed.join(' | '));
// a dry run that finds work to do exits with 1, so the release gate stops until the rules are in every repository
process.exit(done.failed.length || (!apply && done.changed.length) ? 1 : 0);
