import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { getEnvironmentPaths } = require('../lib/paths.js');
const { expectedSettings, homeTemplate, workbenchHtmlPath } = require('../lib/profile-settings.js');
const { runInstaller } = require('../lib/installer.js');
const { installCustomGithubPanel } = require('../lib/extensions.js');
const repoRoot = path.resolve(import.meta.dirname, '..');

function windows(files, { located = [], running = [], registered = [], env = {}, product, gitWhere = 'D:\\Tools\\Git\\mingw64\\bin\\git.exe', gitExecPath = '', gitRegistry = '' } = {}) {
  const normalize = file => path.win32.normalize(file).toLowerCase();
  const present = new Set(files.map(normalize));
  for (const file of files) {
    const parent = path.win32.dirname(file);
    const root = path.win32.basename(parent) === 'bin' ? path.win32.dirname(parent) : parent;
    if (/^Antigravity(?: IDE)?$/i.test(path.win32.basename(root))) present.add(normalize(path.win32.join(root, 'resources/app/product.json')));
  }
  return {
    platform: 'win32',
    env: { USERPROFILE: 'C:\\Users\\Test User', APPDATA: 'C:\\Users\\Test User\\AppData\\Roaming', LOCALAPPDATA: 'C:\\Users\\Test User\\AppData\\Local', ProgramFiles: 'C:\\Program Files', ...env },
    existsSync: file => present.has(normalize(file)),
    readFileSync() { if (!product) throw new Error('No product metadata'); return JSON.stringify(product); },
    execFileSync(command, args) {
      if (command === 'where.exe') return args[0] === 'git.exe' ? gitWhere : located.join('\r\n');
      if (args?.[0] === '--exec-path') {
        if (gitExecPath) return gitExecPath;
        throw new Error('no exec-path');
      }
      if (command === 'reg.exe') {
        if (gitRegistry) return `\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\GitForWindows\r\n    InstallPath    REG_SZ    ${gitRegistry}\r\n`;
        throw new Error('registry key not found');
      }
      assert.equal(command, 'powershell.exe');
      return JSON.stringify(args.at(-1).includes('Get-Process') ? running : registered);
    },
  };
}

for (const drive of ['C', 'D']) {
  for (const launcher of ['bin/antigravity-ide.cmd', 'bin/antigravity.cmd', 'bin/agy.cmd', 'Antigravity IDE.exe']) {
    test(`Windows ${drive}: discovers ${launcher} and keeps the user profile separate`, () => {
      const root = `${drive}:\\Custom Apps\\Antigravity IDE`;
      const cli = path.win32.join(root, launcher);
      const gitBash = 'D:\\Tools\\Git\\bin\\bash.exe';
      const io = windows([cli, gitBash], { located: [cli] });
      const env = getEnvironmentPaths({}, io);
      assert.equal(env.cliPath, cli);
      assert.equal(env.ideRoot, root);
      assert.equal(env.settingsJson, 'C:\\Users\\Test User\\AppData\\Roaming\\Antigravity IDE\\User\\settings.json');
      assert.equal(env.gitBashPath, gitBash);
      assert.equal(env.nativeHooksJson, path.win32.join(io.env.USERPROFILE, '.gemini', 'antigravity-ide', 'hooks.json'));
      const settings = expectedSettings(env);
      assert.equal(workbenchHtmlPath(env).replace(/\\/g, '/'), root.replace(/\\/g, '/') + '/resources/app/out/vs/code/electron-browser/workbench/workbench.html');
      assert.ok(!Object.keys(settings).some(key => key.startsWith('jellyCursor.')), 'Jelly Cursor (retired in 3.19) gets no settings');
      assert.equal(settings['terminal.integrated.profiles.windows']['Git Bash'].path, gitBash);
      const mcp = JSON.parse(homeTemplate({ ...env, nodeExe: 'D:\\Node Runtime\\node.exe' }, 'config/mcp/active.template.json'));
      assert.equal(mcp.mcpServers['chrome-devtools-mcp'].command, 'D:/Node Runtime/node.exe');
    });
  }
}

test('The running D: editor wins over an older C: installation on PATH', () => {
  const current = 'D:\\Apps\\Antigravity IDE', old = 'C:\\Program Files\\Antigravity IDE';
  const executable = path.win32.join(current, 'Antigravity IDE.exe');
  const cli = path.win32.join(current, 'bin/antigravity-ide.cmd');
  const previous = path.win32.join(old, 'bin/antigravity-ide.cmd');
  const env = getEnvironmentPaths({}, windows([executable, cli, previous], { running: [executable], located: [previous] }));
  assert.equal(env.ideRoot, current);
  assert.equal(env.cliPath, cli);
});

test('A registered D: installation is found without PATH or the default C: directory', () => {
  const root = 'D:\\Installed Apps\\Antigravity IDE';
  const cli = path.win32.join(root, 'bin/antigravity.cmd');
  const env = getEnvironmentPaths({}, windows([cli], { registered: ['"' + path.win32.join(root, 'Antigravity IDE.exe') + '",0'] }));
  assert.equal(env.ideRoot, root);
  assert.equal(env.cliPath, cli);
});

test('A cold Windows registry probe retries only its timeout with a bounded budget', () => {
  const root = 'D:\\Apps\\Antigravity IDE';
  const cli = path.win32.join(root, 'bin/antigravity.cmd');
  for (const permanent of [false, true]) {
    const io = windows([cli], { registered: [root] });
    const original = io.execFileSync;
    const budgets = [];
    io.execFileSync = (command, args, options) => {
      if (command === 'powershell.exe' && !args.at(-1).includes('Get-Process')) {
        budgets.push(options.timeout);
        if (permanent || budgets.length === 1) throw Object.assign(new Error('cold registry'), { code: 'ETIMEDOUT' });
      }
      return original(command, args, options);
    };
    const result = getEnvironmentPaths({}, io);
    assert.deepEqual(budgets, [5000, 30000]);
    assert.equal(result.ideRoot, permanent ? null : root);
  }
});

test('An unrelated agy wrapper on PATH is not mistaken for the registered IDE on D:', () => {
  const wrapper = 'C:\\Tools\\bin\\agy.cmd';
  const root = 'D:\\Apps\\Antigravity IDE';
  const cli = path.win32.join(root, 'bin/antigravity-ide.cmd');
  const env = getEnvironmentPaths({}, windows([wrapper, cli], { located: [wrapper], registered: [root] }));
  assert.equal(env.cliPath, cli);
  assert.equal(env.ideRoot, root);
});

test('A registered nested D: editor wins over an abandoned C: copy in the default folder and PATH', () => {
  const current = 'D:\\Барномаҳои ман\\Tools (current)\\My editor';
  const cli = path.win32.join(current, 'bin/antigravity-ide.cmd');
  const previous = 'C:\\Program Files\\Antigravity IDE\\bin\\antigravity-ide.cmd';
  const metadata = path.win32.join(current, 'resources/app/product.json');
  const env = getEnvironmentPaths({}, windows([cli, metadata, previous], { registered: [current], located: [previous] }));
  assert.equal(env.ideRoot, current);
  assert.equal(env.cliPath, cli);
});

test('Standard Program Files detection works on a relocated system drive', () => {
  const cli = 'D:\\Program Files\\Antigravity IDE\\bin\\antigravity-ide.cmd';
  const env = getEnvironmentPaths({}, windows([cli], { env: { ProgramFiles: 'D:\\Program Files', SystemDrive: 'D:' } }));
  assert.equal(env.cliPath, cli);
  assert.equal(env.ideRoot, 'D:\\Program Files\\Antigravity IDE');
});

test('A D: user profile and redirected APPDATA are honored with the IDE on C:', () => {
  const cli = 'C:\\Apps\\Antigravity IDE\\bin\\antigravity-ide.cmd';
  const env = getEnvironmentPaths({}, windows([cli], { located: [cli], env: { USERPROFILE: 'D:\\Users\\Test User', APPDATA: 'D:\\Roaming', LOCALAPPDATA: 'D:\\Local' } }));
  assert.equal(env.settingsJson, 'D:\\Roaming\\Antigravity IDE\\User\\settings.json');
  assert.equal(env.extensionsDir, 'D:\\Users\\Test User\\.antigravity-ide\\extensions');
  assert.equal(env.backupsDir, 'D:\\Users\\Test User\\.gemini\\backups');
  assert.equal(env.ideRoot, 'C:\\Apps\\Antigravity IDE');
});

test('An unregistered installation can use an explicit root without falling back to another drive', () => {
  const cli = 'D:\\Portable Apps\\Antigravity IDE\\bin\\agy.cmd';
  const io = windows([cli], { env: { ANTIGRAVITY_INSTALL_DIR: 'D:\\Portable Apps\\Antigravity IDE' } });
  assert.equal(getEnvironmentPaths({}, io).cliPath, cli);
  io.env.ANTIGRAVITY_INSTALL_DIR = 'D:\\Missing App';
  assert.throws(() => getEnvironmentPaths({}, io), /Antigravity executable not found/);
});

for (const drive of ['C', 'D', 'E']) {
  for (const discovery of ['running', 'located', 'registered', 'explicit']) {
    test(`${discovery} discovery accepts an arbitrary nested ${drive}: installation with Tajik letters and spaces`, () => {
      const root = `${drive}:\\Барномаҳои ман\\Tools (current)\\Editor build\\My editor`;
      const cli = path.win32.join(root, 'bin/antigravity-ide.cmd');
      const executable = path.win32.join(root, 'Antigravity IDE.exe');
      const metadata = path.win32.join(root, 'resources/app/product.json');
      const options = { product: { nameShort: 'Antigravity IDE', dataFolderName: '.antigravity-ide' } };
      if (discovery === 'running') options.running = [executable];
      if (discovery === 'located') options.located = [cli];
      if (discovery === 'registered') options.registered = ['"' + executable + '",0'];
      if (discovery === 'explicit') options.env = { ANTIGRAVITY_INSTALL_DIR: root };
      const env = getEnvironmentPaths({}, windows([cli, executable, metadata], options));
      assert.equal(env.ideRoot, root);
      assert.equal(env.cliPath, cli);
      assert.equal(env.settingsJson, 'C:\\Users\\Test User\\AppData\\Roaming\\Antigravity IDE\\User\\settings.json');
      assert.equal(env.extensionsDir, 'C:\\Users\\Test User\\.antigravity-ide\\extensions');
      assert.equal(env.argvJson, 'C:\\Users\\Test User\\.antigravity-ide\\argv.json');
    });
  }
}

test('An explicit relative or missing IDE folder never silently selects another installation', () => {
  const cli = 'C:\\Program Files\\Antigravity IDE\\bin\\antigravity-ide.cmd';
  for (const invalid of ['relative/IDE', 'D:Editor', '\\Apps\\IDE']) {
    assert.throws(() => getEnvironmentPaths({}, windows([cli], { env: { ANTIGRAVITY_INSTALL_DIR: invalid } })), /absolute installation folder/);
  }
  assert.throws(() => getEnvironmentPaths({}, windows([cli], { env: { ANTIGRAVITY_INSTALL_DIR: 'D:\\Absent IDE' } })), /executable not found/);
});

test('Closed editor discovery also queries Windows App Paths registration', () => {
  const root = 'D:\\Custom nested apps\\Муҳит\\My editor';
  const cli = path.win32.join(root, 'bin/antigravity.cmd');
  const metadata = path.win32.join(root, 'resources/app/product.json');
  const io = windows([cli, metadata]);
  const original = io.execFileSync;
  io.execFileSync = (command, args, options) => {
    if (command === 'powershell.exe' && !args.at(-1).includes('Get-Process')) {
      assert.ok(args.at(-1).includes('App Paths'));
      assert.ok(args.at(-1).includes("$key.GetValue('')"));
      return JSON.stringify([path.win32.join(root, 'Antigravity IDE.exe')]);
    }
    return original(command, args, options);
  };
  assert.equal(getEnvironmentPaths({}, io).cliPath, cli);
});

test('Profile directory names follow the detected product metadata', () => {
  const cli = 'D:\\Apps\\Antigravity\\bin\\antigravity.cmd';
  const env = getEnvironmentPaths({}, windows([cli], { located: [cli], product: { nameShort: 'Antigravity', dataFolderName: '.antigravity', applicationName: 'antigravity' } }));
  assert.equal(env.settingsJson, 'C:\\Users\\Test User\\AppData\\Roaming\\Antigravity\\User\\settings.json');
  assert.equal(env.extensionsDir, 'C:\\Users\\Test User\\.antigravity\\extensions');
  assert.equal(env.argvJson, 'C:\\Users\\Test User\\.antigravity\\argv.json');
  assert.equal(env.nativeHooksJson, path.win32.join('C:\\Users\\Test User', '.gemini', 'antigravity', 'hooks.json'));
});

for (const drive of ['C', 'D']) test(`Real filesystem install uses an IDE root on drive-${drive} and user files on drive-C`, t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'workstation-install-drive-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const ide = path.join(base, 'drive-' + drive, 'Барномаҳои ман', 'Tools (current)', 'My editor');
  const userProfile = path.join(base, 'drive-C', 'Users', 'Test User');
  const cliPath = path.join(ide, 'Antigravity IDE.exe');
  const gitBashPath = path.join(base, 'Git with spaces', 'bin', 'bash.exe');
  const workbench = path.join(ide, 'resources/app/out/vs/code/electron-sandbox/workbench/workbench.html');
  for (const [file, text] of [[cliPath, 'fixture'], [gitBashPath, 'fixture'], [workbench, '<html></html>'], [path.join(ide, 'resources/app/package.json'), '{"version":"fixture"}']]) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  const customRoots = { userProfile, cliPath, gitBashPath };
  const env = getEnvironmentPaths(customRoots);
  assert.equal(env.ideRoot, ide);
  const options = { customRoots, skipExtensions: true, skipAgentBrowser: true, skipFont: true, skipPermissions: true, log() {} };
  const result = runInstaller(options);
  assert.equal(result.success, true, result.failures.join('; '));
  const settings = JSON.parse(fs.readFileSync(env.settingsJson, 'utf8'));
  assert.equal(workbenchHtmlPath(env), workbench, 'the interface addon targets the renderer this IDE actually ships');
  assert.ok(!Object.keys(settings).some(key => key.startsWith('jellyCursor.')));
  assert.equal(settings['typescript.validate.enable'], true);
  assert.ok(fs.existsSync(path.join(userProfile, '.gemini/GEMINI.md')));
  assert.equal(fs.existsSync(path.join(env.localAppData, 'Programs/Antigravity IDE')), false);
  assert.equal(runInstaller(options).success, true);
});

test('GitHub Panel installation receives the resolved D: CLI and C: extension directory', () => {
  const cli = 'D:\\Apps\\Antigravity IDE\\bin\\antigravity-ide.cmd';
  const destination = 'C:\\Users\\Test User\\.antigravity-ide\\extensions';
  const source = path.join(repoRoot, 'extensions/git-branch-panel');
  const manifest = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  let launched = false;
  const result = installCustomGithubPanel(cli, destination, source, {
    platform: 'win32', log() {},
    run(command, args) {
      launched = true;
      assert.equal(command, 'powershell.exe');
      assert.equal(args[args.indexOf('-CliPath') + 1], cli);
      assert.equal(args[args.indexOf('-ExtensionsDir') + 1], destination);
      return { status: 0 };
    },
    listInstalled(received) {
      assert.equal(received, cli);
      return [{ id: manifest.publisher + '.' + manifest.name, version: manifest.version }];
    },
  });
  assert.equal(launched, true);
  assert.equal(result.success, true);
});

test('README has exactly two Windows PowerShell commands for IDE 2.9.0/2.8.0+ and both turn AI suggestions off', () => {
  const readme = fs.readFileSync(path.join(repoRoot, 'README.md'), 'utf8');
  const entry = fs.readFileSync(path.join(repoRoot, 'bin/workstation-setup.js'), 'utf8');
  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  assert.match(entry, /autoApprove:\s*false/);
  assert.match(entry, /quietCompletion:\s*false/);
  assert.equal([...readme.matchAll(/^```powershell$/gm)].length, 2, 'README offers exactly commands 1 and 2');
  assert.match(readme, /Windows PowerShell/);
  assert.match(readme, /Antigravity IDE 2\.9\.0/);
  assert.match(readme, /2\.8\.0/);
  assert.match(readme, /2\.7\.0 и 2\.6\.0 больше не поддерживаются/, 'README tells owners of 2.7.0/2.6.0 to update');
  assert.doesNotMatch(readme, /2\.5\.5|2\.5\.2|2\.1\.1|более новая|QuietCompletion|## 3\./);
  const commandOne = readme.split('## КОД 1 — чистая установка')[1]?.split('## КОД 2 — обновление')[0];
  const commandTwo = readme.split('## КОД 2 — обновление')[1]?.split('## Что происходит в окне')[0];
  assert.ok(commandOne && commandTwo, 'Both README Windows setup commands must exist');
  assert.match(commandOne, /-File \$file -CleanExtensions\n/);
  assert.match(commandTwo, /-File \$file\n/);
  for (const command of [commandOne, commandTwo]) {
    assert.match(command, /'https:\/\/raw\.githubusercontent\.com\/m-safarov\/antigravity-workstation\/main\/scripts\/bootstrap\.ps1'/);
    assert.match(command, /powershell\.exe -NoProfile -ExecutionPolicy Bypass -File \$file/);
    assert.match(command, /finally \{ Remove-Item -LiteralPath \$file/);
    assert.doesNotMatch(command, /-(?:AutoApprove|QuietCompletion|RulesOnly)\b/i);
  }
  // Both modes disable AI suggestions, let the agent work without asking, support future IDE fallback and require Windows PowerShell with the IDE closed.
  assert.match(bootstrap, /'install', '--quiet-completion', '--auto-approve', '--allow-portable-fallback'/);
  // Command 1 starts from an empty profile; command 2 sets every profile value again and keeps personal appearance.
  assert.match(bootstrap, /if \(\$CleanExtensions\) \{ '--clean-extensions', '--reset-profile' \} else \{ '--apply-profile' \}/);
  assert.match(bootstrap, /TERM_PROGRAM/);
  assert.doesNotMatch(bootstrap, /\[switch\]\$(?:QuietCompletion|RulesOnly)/);
  // macOS is served only by the AI prompt; no macOS bootstrap command exists.
  assert.doesNotMatch(readme, /bootstrap-macos|bootstrap\.sh/);
  assert.match(readme, /\(docs\/prompts\/MAC-AI-SETUP\.md\)/);
});

test('README step 0 sets the GitHub identity and both AI prompts are self-contained downloads', () => {
  const readme = fs.readFileSync(path.join(repoRoot, 'README.md'), 'utf8');
  const zip = 'https://github.com/m-safarov/antigravity-workstation/archive/refs/heads/main.zip';
  assert.ok(readme.includes('git config --global user.name'), 'README documents git user.name');
  assert.match(readme, /git config --global user\.email/);
  assert.ok(readme.indexOf('## КОД 1 — чистая установка') < readme.indexOf('## КОД 2 — обновление'), 'CODE 1 comes before CODE 2 at the top of README');
  assert.ok(readme.includes(zip));
  for (const name of ['WINDOWS-AI-SETUP.md', 'MAC-AI-SETUP.md']) {
    const prompt = fs.readFileSync(path.join(repoRoot, 'docs/prompts', name), 'utf8');
    assert.ok(readme.includes('https://raw.githubusercontent.com/m-safarov/antigravity-workstation/main/docs/prompts/' + name), name + ' has a download link');
    assert.ok(prompt.includes(zip) && prompt.includes('https://github.com/m-safarov/antigravity-workstation'), name + ' names the ZIP and the repository');
    assert.match(prompt, /Не задавай вопросов посередине/);
    assert.match(prompt, /git config --global user\.name "Имя Фамилия"/);
    assert.match(prompt, /резервн/i);
  }
  const windows = fs.readFileSync(path.join(repoRoot, 'docs/prompts/WINDOWS-AI-SETUP.md'), 'utf8');
  assert.match(windows, /scripts\/bootstrap\.ps1/);
  assert.match(windows, /\$mode = ' -CleanExtensions'/);
  // The editor-terminal guard sees variables a Start-Process child inherits, so the prompt launches through explorer.exe.
  assert.match(windows, /explorer\.exe "\$t\\workstation-launch\.cmd"/);
  assert.match(windows, /-ResultFile/);
  assert.match(windows, /installerSha256/);
  const mac = fs.readFileSync(path.join(repoRoot, 'docs/prompts/MAC-AI-SETUP.md'), 'utf8');
  assert.match(mac, /на Mac его НЕ запускай/);
  for (const key of ['scripts/macos-setup.cjs" --app', '--mode 2', 'workstation-ui:start', 'config/extensions.json', 'rules/GEMINI.template.md',
    'npm ci', 'agent-browser@<version>', 'Tab to Jump', 'full-reset'])
    assert.ok(mac.includes(key), 'macOS prompt covers ' + key);
  for (const prompt of [windows, mac]) {
    // The IDE version lives in product.json (ideVersion); package.json carries the VS Code version.
    assert.match(prompt, /ideVersion/);
    assert.match(prompt, /Команда 1/);
  }
});

test('Command 1 moves everything into a backup, starts the IDE once and then installs from nothing', () => {
  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  const entry = fs.readFileSync(path.join(repoRoot, 'bin/workstation-setup.js'), 'utf8');
  assert.match(bootstrap, /\$reset = Invoke-Logged 'reset' @\(\$entry, 'full-reset', '--confirm-full-reset'\)/);
  assert.ok(bootstrap.indexOf("'full-reset'") < bootstrap.indexOf('Initialize-Ide\n') && bootstrap.indexOf('Initialize-Ide\n') < bootstrap.indexOf("Write-Step $next 'Install profile"),
    'reset, then the first start, then the install');
  assert.match(entry, /--confirm-full-reset/);
  assert.match(entry, /isIdeRunning\(\)\) throw new Error\('Close every Antigravity window first/);
});

test('The first start after the reset closes the IDE the normal way and stops it only after its deadline', () => {
  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  const functionBody = name => {
    const start = bootstrap.indexOf('function ' + name);
    assert.ok(start >= 0, name + ' exists');
    return bootstrap.slice(start, bootstrap.indexOf('\n}\n', start));
  };
  const initialize = functionBody('Initialize-Ide {'), stopIde = functionBody('Stop-Ide(');
  // A single close request before the wait was lost when the window was not shown yet; the forced stop
  // then left the profile's -wal file and the agent permissions waited for the next normal close.
  const wait = stopIde.indexOf('while (@(Get-IdeProcesses).Count)');
  const close = stopIde.indexOf('.CloseMainWindow()');
  const stop = stopIde.indexOf('Stop-Process -Force');
  assert.ok(wait > 0 && close > wait && stop > wait, 'close requests repeat inside the wait loop');
  assert.equal(stopIde.split('.CloseMainWindow()').length, 2, 'the only close request is the repeated one');
  assert.match(stopIde, /\$nextRequest = \$now\.AddSeconds\(5\)/);
  assert.match(stopIde, /if \(\$now -ge \$deadline\) \{[\s\S]*?Stop-Process -Force[\s\S]*?return 'stopped'/);
  assert.match(initialize, /\$closed = Stop-Ide 120/);
  assert.doesNotMatch(initialize, /CloseMainWindow|Stop-Process/, 'the first start closes the IDE only through Stop-Ide');
  assert.match(initialize, /Agent permissions are applied the next time Antigravity is closed normally/);
  // Only this Windows session counts, for the first start and for the pause before any change.
  assert.match(functionBody('Get-IdeProcesses {'), /\$_\.SessionId -eq \$session/);
  assert.equal(bootstrap.split('Get-Process -Name $IdeNames').length, 2, 'every check goes through Get-IdeProcesses');
});

test('A running Antigravity IDE is closed without a question: normal close first, a forced stop only at the deadline', () => {
  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  assert.doesNotMatch(bootstrap, /[^\x00-\x7f]/, 'Windows PowerShell 5.1 reads the BOM-less script in the ANSI code page');
  assert.doesNotMatch(bootstrap, /Read-Host|ReadKey\(|\(Y\/N\)|CloseQuestion/, 'setup asks nothing in the terminal');
  const body = name => { const start = bootstrap.indexOf('function ' + name + ' {'); assert.ok(start >= 0, name); return bootstrap.slice(start, bootstrap.indexOf('\n}\n', start)); };
  const ready = body('Test-ReadyToRun');
  assert.match(ready, /\$running = @\(Get-IdeProcesses\)/);
  assert.match(ready, /\$closed = Stop-Ide 20/);
  assert.match(ready, /TERM_PROGRAM/, 'setup still refuses to run inside the editor terminal');
  assert.match(ready, /PAUSED: Antigravity IDE is still running and could not be closed\. Nothing was changed\./);
  const stop = body('Stop-Ide([int]$Seconds)');
  assert.ok(stop.indexOf('CloseMainWindow()') > 0 && stop.indexOf('CloseMainWindow()') > stop.indexOf('if ($now -ge $deadline)'), 'windows are asked to close the normal way');
  assert.match(stop, /Stop-Process -Force/, 'only what still runs at the deadline is stopped');
});

test('Bootstrap, README and the native catalog name the same IDE 2.9.0 and 2.8.0 official installers', () => {
  const readme = fs.readFileSync(path.join(repoRoot, 'README.md'), 'utf8');
  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, 'config/native-compatibility.json'), 'utf8'));
  assert.match(bootstrap, /\$IdeVersions = @\('2\.9\.0', '2\.8\.0'\)/);
  // 2.7.0 and 2.6.0 are no longer supported: they are only recognized, so the user is told to update.
  assert.match(bootstrap, /\$RecognizedUntestedVersions = @\('2\.7\.0', '2\.6\.0'/);
  const template = bootstrap.match(/\$IdeDownload = '([^']+)'/)[1];
  assert.deepEqual([...new Set(catalog.builds.map(build => build.ideVersion))].sort(), ['2.8.0', '2.9.0']);
  for (const old of ['2.7.0', '2.6.0']) assert.ok(!readme.includes('/stable/' + old + '-'), 'README no longer links IDE ' + old);
  for (const build of catalog.builds) {
    if (build.ideVersion === '2.9.0') assert.equal(template.replace('{0}', build.architecture), build.source.installerUrl, 'Bootstrap recommends the newest audited installer');
    assert.ok(readme.includes(build.source.installerUrl), 'README links the official ' + build.architecture + ' installer');
  }
  assert.equal(/[^\x00-\x7f]/.test(bootstrap), false, 'Windows PowerShell 5.1 needs an ASCII-only bootstrap');
});

test('Standalone Antigravity.exe is ignored during discovery and in bootstrap.ps1 for both commands 1 and 2', () => {
  const standalone = 'C:\\Users\\Test User\\AppData\\Local\\Programs\\antigravity\\Antigravity.exe';
  const standaloneCli = 'C:\\Users\\Test User\\AppData\\Local\\Programs\\antigravity\\bin\\antigravity.cmd';
  const ideRoot = 'C:\\Users\\Test User\\AppData\\Local\\Programs\\Antigravity IDE';
  const ideCli = path.win32.join(ideRoot, 'bin\\antigravity-ide.cmd');
  const ideExe = path.win32.join(ideRoot, 'Antigravity IDE.exe');
  const io = windows([standalone, standaloneCli, ideCli, ideExe], { running: [standalone], located: [standaloneCli, ideCli] });
  const env = getEnvironmentPaths({}, io);
  assert.equal(env.ideRoot, ideRoot, 'standalone Antigravity.exe must not shadow Antigravity IDE');
  assert.equal(env.cliPath, ideCli);

  const bootstrap = fs.readFileSync(path.join(repoRoot, 'scripts/bootstrap.ps1'), 'utf8');
  assert.match(bootstrap, /\$IdeNames = @\('Antigravity IDE', 'antigravity-ide'\)/, 'bootstrap process check excludes standalone Antigravity');
  assert.doesNotMatch(bootstrap, /\$IdeNames\s*=.*'Antigravity'/, 'standalone Antigravity must not be in $IdeNames');
  assert.doesNotMatch(bootstrap, /Join-Path \$env:APPDATA 'Antigravity'\)/, 'Mode 1 existing-profile check must not include standalone AppData\\Antigravity');
});

test('Windows Git Bash discovery handles per-user Git, Scoop/shim --exec-path, deep git-core, registry, and GIT_BASH_PATH', () => {
  // 1. Per-user Git for Windows (%LOCALAPPDATA%\Programs\Git\bin\bash.exe) when PATH only has MinGit
  const perUserBash = 'C:\\Users\\Test User\\AppData\\Local\\Programs\\Git\\bin\\bash.exe';
  assert.equal(getEnvironmentPaths({}, windows([perUserBash], { gitWhere: 'C:\\MinGit\\cmd\\git.exe' })).gitBashPath, perUserBash);

  // 2. Scoop/Chocolatey/WinGet shim resolved through git.exe --exec-path
  const shim = 'C:\\Users\\Test User\\scoop\\shims\\git.exe';
  const scoopBash = 'C:\\Users\\Test User\\scoop\\apps\\git\\2.47.1\\bin\\bash.exe';
  assert.equal(getEnvironmentPaths({}, windows([shim, scoopBash], {
    gitWhere: shim,
    gitExecPath: 'C:/Users/Test User/scoop/apps/git/2.47.1/mingw64/libexec/git-core',
  })).gitBashPath, scoopBash);

  // 3. Deep mingw64\libexec\git-core\git.exe (4 levels below Git root)
  const deepGit = 'D:\\Dev\\Git\\mingw64\\libexec\\git-core\\git.exe';
  const deepBash = 'D:\\Dev\\Git\\usr\\bin\\bash.exe';
  assert.equal(getEnvironmentPaths({}, windows([deepGit, deepBash], { gitWhere: deepGit })).gitBashPath, deepBash);

  // 4. Git for Windows registry fallback when PATH has MinGit without bash.exe
  const regBash = 'E:\\CustomTools\\Git\\bin\\bash.exe';
  assert.equal(getEnvironmentPaths({}, windows([regBash], {
    gitWhere: 'C:\\VisualStudio\\MinGit\\cmd\\git.exe',
    gitRegistry: 'E:\\CustomTools\\Git',
  })).gitBashPath, regBash);

  // 5. Explicit GIT_BASH_PATH environment variable (exported by bootstrap.ps1 or user)
  const explicitBash = 'D:\\My Custom Shell\\bin\\bash.exe';
  assert.equal(getEnvironmentPaths({}, windows([explicitBash], {
    gitWhere: '',
    env: { GIT_BASH_PATH: explicitBash },
  })).gitBashPath, explicitBash);
});
