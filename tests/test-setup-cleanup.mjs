import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

// Setup 3.19: backups stop growing, the downloaded setup files leave the PC
// after a successful run, and the setup archive carries only what an install needs.
const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const { pruneBackups, PRUNED_KINDS } = require('../lib/backup');
const bootstrap = fs.readFileSync(path.join(root, 'scripts/bootstrap.ps1'), 'utf8');
const functionBody = name => {
  const start = bootstrap.indexOf('function ' + name);
  assert.ok(start >= 0, name + ' exists');
  return bootstrap.slice(start, bootstrap.indexOf('\n}\n', start));
};

test('pruneBackups keeps the newest automatic copies, protects the current backup and never touches user copies or other folders', t => {
  const backupsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workstation-prune-'));
  t.after(() => fs.rmSync(backupsDir, { recursive: true, force: true }));
  const make = (name, minutesAgo) => {
    const dir = path.join(backupsDir, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'file.txt'), name);
    const time = new Date(Date.now() - minutesAgo * 60000);
    fs.utimesSync(dir, time, time);
  };
  for (let i = 1; i <= 6; i++) make('full-reset-2026-0' + i, 60 - i);
  for (let i = 1; i <= 5; i++) make('setup-backup-pre-install-' + i, 50 - i);
  for (let i = 1; i <= 5; i++) make('setup-backup-manual-' + i, 40 - i);
  for (let i = 1; i <= 4; i++) make('retired-extensions-' + i, 30 - i);
  make('extension-stale-1', 5);
  make('antigravity-extension-maintenance', 1);
  make('agent-permissions-1', 100);
  make('my-own-folder', 200);
  const protectedDir = path.join(backupsDir, 'setup-backup-pre-install-1');
  const result = pruneBackups({ backupsDir }, { protect: [protectedDir] });
  assert.equal(result.keep, 3);
  const left = fs.readdirSync(backupsDir).sort();
  assert.equal(left.filter(name => name.startsWith('full-reset-')).length, 6, 'the profiles command 1 moved away (chats, sign-in) are never pruned');
  assert.equal(left.filter(name => name.startsWith('setup-backup-manual-')).length, 5, 'backups the user made are never pruned');
  assert.deepEqual(left.filter(name => name.startsWith('setup-backup-pre-install-')),
    ['setup-backup-pre-install-1', 'setup-backup-pre-install-3', 'setup-backup-pre-install-4', 'setup-backup-pre-install-5'], 'the backup of this run is never removed');
  assert.deepEqual(left.filter(name => name.startsWith('retired-extensions-')), ['retired-extensions-2', 'retired-extensions-3', 'retired-extensions-4']);
  assert.ok(left.includes('extension-stale-1'));
  assert.ok(left.includes('agent-permissions-1'), 'permission snapshots are small and stay for rollback');
  assert.ok(left.includes('my-own-folder'), 'a folder the setup did not make stays');
  assert.ok(!left.includes('antigravity-extension-maintenance'), 'the retired maintenance backups go');
  assert.equal(pruneBackups({ backupsDir }, { keep: 1 }).keep, 1);
  assert.deepEqual(fs.readdirSync(backupsDir).filter(name => name.startsWith('setup-backup-pre-install-')), ['setup-backup-pre-install-5']);
  assert.equal(fs.readdirSync(backupsDir).filter(name => name.startsWith('full-reset-') || name.startsWith('setup-backup-manual-')).length, 11);
  assert.ok(!PRUNED_KINDS.some(kind => 'full-reset-x'.startsWith(kind) || 'setup-backup-manual-x'.startsWith(kind)), 'user copies are not a pruned kind');
  for (const invalid of [0, -1, 1.5, 'many']) assert.equal(pruneBackups({ backupsDir }, { keep: invalid }).keep, 3, 'invalid keep falls back to 3');
  assert.deepEqual(pruneBackups({ backupsDir: path.join(backupsDir, 'missing') }).removed, []);
  assert.ok(PRUNED_KINDS.every(kind => kind.endsWith('-')), 'kinds are prefixes');
});

test('A real install prunes old setup backups after it succeeds and a dry run prunes nothing', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'workstation-prune-install-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const customRoots = { userProfile: path.join(home, 'User'), gitBashPath: process.execPath };
  const env = require('../lib/paths').getEnvironmentPaths(customRoots);
  for (const kind of ['setup-backup-pre-install-old-', 'setup-backup-manual-old-']) {
    for (let i = 1; i <= 5; i++) {
      const dir = path.join(env.backupsDir, kind + i);
      fs.mkdirSync(dir, { recursive: true });
      const time = new Date(Date.now() - (60 - i) * 60000); fs.utimesSync(dir, time, time);
    }
  }
  const options = { customRoots, skipExtensions: true, skipAgentBrowser: true, skipFont: true, skipPermissions: true, log() {} };
  const { runInstaller } = require('../lib/installer');
  assert.equal(runInstaller({ ...options, dryRun: true }).success, true);
  assert.equal(fs.readdirSync(env.backupsDir).filter(name => name.startsWith('setup-backup-pre-install-old-')).length, 5, 'a dry run removes nothing');
  const result = runInstaller(options);
  assert.equal(result.success, true, result.failures?.join('; '));
  const left = fs.readdirSync(env.backupsDir).filter(name => name.startsWith('setup-backup-pre-install-'));
  assert.equal(left.length, 3, 'three automatic setup backups stay: ' + left.join(', '));
  assert.ok(left.some(name => !name.startsWith('setup-backup-pre-install-old-')), 'the backup this run made is one of them');
  assert.equal(fs.readdirSync(env.backupsDir).filter(name => name.startsWith('setup-backup-manual-old-')).length, 5, 'manual backups stay');
});

test('The downloaded setup files are removed only after a successful run, only from the expected folder and never through a link', () => {
  const remove = functionBody('Remove-DownloadedSetup([string]$Base)');
  assert.match(remove, /\(Split-Path \$fullBase -Leaf\) -ne \(\$RepoSlug -replace '\/', '-'\)/, 'only the folder named after the repository');
  assert.match(remove, /ReparsePoint/, 'a linked folder is kept');
  assert.match(remove, /Remove-Item -LiteralPath \$fullBase -Recurse -Force/);
  const done = bootstrap.indexOf('$freed = Remove-DownloadedSetup $base');
  assert.ok(done > bootstrap.indexOf("Write-Step ($next + 1) 'Doctor'"), 'the files go after Doctor passed');
  assert.ok(done > bootstrap.indexOf("return (Complete-Failure 'doctor' $doctor $true)"), 'a failed run keeps them for the repair task');
  assert.equal(bootstrap.split('Remove-DownloadedSetup $').length, 2, 'called once, on the success path');
});

test('Setup asks nothing in the terminal: the IDE closes itself and GitHub sign-in never prompts', () => {
  assert.doesNotMatch(bootstrap, /Read-Host|ReadKey\(|\(Y\/N\)|\[1\] Keep|\[2\] Switch/);
  assert.match(bootstrap, /\$env:GH_PROMPT_DISABLED = '1'/);
  assert.match(bootstrap, /'1 - Clean install \(cache cleared\)'/);
  assert.match(bootstrap, /'2 - Update'/);
  assert.equal(/[^\x00-\x7f]/.test(bootstrap), false, 'Windows PowerShell 5.1 needs an ASCII-only bootstrap');
});

test('The setup archive leaves out tests, docs and font sources but keeps everything an install reads', () => {
  // git archive leaves out a path when the path itself or one of its folders is export-ignore.
  const prefixes = file => file.split('/').map((_, index, parts) => parts.slice(0, index + 1).join('/'));
  const attribute = file => execFileSync('git', ['check-attr', 'export-ignore', '--', ...prefixes(file)], { cwd: root, encoding: 'utf8' })
    .split('\n').some(line => line.endsWith(': set'));
  for (const file of ['tests/test-installer.mjs', 'docs/SETTINGS-GUIDE.md', '.github/workflows/native-windows-smoke.yml', 'services/x',
    'extensions/aster-appearance/media/open-ru.png', 'extensions/aster-appearance/fonts/firacode/OFL.txt', 'scripts/build-aster-guide.cjs',
    // The Aster build scripts need the color registry and the full media/fonts, which the archive leaves out.
    'scripts/build-aster.cjs', 'scripts/build-aster-icon.cjs', 'scripts/package-aster.cjs', 'scripts/aster-color-registry.json',
    // The panel packager borrows the zip writer of package-aster.cjs.
    'scripts/package-git-panel.cjs']) {
    assert.equal(attribute(file), true, file + ' is not downloaded by setup');
  }
  const asterManifest = JSON.parse(fs.readFileSync(path.join(root, 'extensions/aster-appearance/manifest.json'), 'utf8'));
  const asterVsix = 'extensions/aster-appearance/aster-appearance-' + asterManifest.version + '.vsix';
  assert.ok(fs.existsSync(path.join(root, asterVsix)), asterVsix + ' exists');
  for (const file of ['bin/workstation-setup.js', 'lib/installer.js', 'config/settings.json', 'config/extensions.json', 'scripts/bootstrap.ps1',
    'scripts/queue-repair-chat.cjs', 'scripts/practice-engine.mjs', 'scripts/package-stability.cjs', 'scripts/vsix-zip.cjs',
    'scripts/install-gallery-extension.cjs', 'rules/GEMINI.template.md', 'resources/guides/design.md',
    'extensions/aster-appearance/fonts/jetbrainsmono/OFL.txt', asterVsix,
    'extensions/workstation-stability/package.json', 'package.json']) {
    assert.equal(attribute(file), false, file + ' must stay in the setup archive');
  }
  // Dev scripts never become part of the profile payload copied to the user.
  const { collectPayload } = require('../lib/owned-files');
  const scripts = collectPayload(root, 'Test').map(item => item.key).filter(key => key.startsWith('scripts/'));
  assert.deepEqual(scripts, ['scripts/practice-engine.mjs']);
});
