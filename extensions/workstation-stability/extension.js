'use strict';
const vscode = require('vscode');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFile } = require('node:child_process');

function resumePendingSetup(output, options = {}) {
  const directory = options.directory || path.join(os.homedir(), '.gemini', 'config', 'workstation-setup', 'automation-v2');
  const request = path.join(directory, 'request.json'), script = path.join(directory, 'setup-status.js');
  if (!fs.existsSync(request)) return Promise.resolve({ skipped: 'no pending setup request' });
  return new Promise(resolve => {
    function finish(result) { output.appendLine('Pending setup recovery: ' + JSON.stringify(result)); resolve(result); }
    try {
      for (let current = request; current !== path.dirname(current); current = path.dirname(current)) {
        if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) throw new Error('Linked pending setup path is unsupported');
      }
      if (!fs.existsSync(script) || fs.lstatSync(script).isSymbolicLink()) throw new Error('Persistent setup recovery module is missing or linked; rerun the current setup');
      const job = JSON.parse(fs.readFileSync(request, 'utf8'));
      let executable = options.nodeExecutable || 'node';
      if (typeof job.env?.nodeExe === 'string' && path.isAbsolute(job.env.nodeExe) && /(?:^|[\\/])node(?:\.exe)?$/i.test(job.env.nodeExe) && fs.existsSync(job.env.nodeExe)) executable = job.env.nodeExe;
      else if (process.platform === 'win32') {
        const installed = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe');
        if (fs.existsSync(installed)) executable = installed;
      }
      (options.execFile || execFile)(executable, [script, '--resume', request], { cwd: directory, encoding: 'utf8', windowsHide: true,
        env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 6000, maxBuffer: 128 * 1024 }, (error, stdout) => {
        let result;
        try { result = JSON.parse(stdout); } catch {   }
        if (error || !result || typeof result.state !== 'string') finish({ state: 'failed', resumed: false, applied: false,
          reason: 'Pending setup recovery could not run; rerun setup or use workstation-setup status', errorCode: error?.code || 'invalid-recovery-output' });
        else finish(result);
      });
    } catch (error) { finish({ state: 'failed', resumed: false, applied: false, reason: error.message }); }
  });
}

function activate(context) {
  const output = vscode.window.createOutputChannel('Workstation Antigravity Stability');
  let alive = true;
  let reconnecting = false;
  context.subscriptions.push(output, { dispose() { alive = false; } });
  require('./questions.cjs').registerQuestions(vscode, context);
  require('./import-suggestions.cjs').registerImportSuggestions(vscode, context);
  require('./ai-assistant.cjs').registerAiCommands(vscode, context, output);
  require('./profile.cjs').watchEditorProfile(vscode, context, output);
  require('./inline-diff-guard.cjs').watchInlineDiffUndo(vscode, context, output);
  require('./workbench-ui.cjs').scheduleInIde(vscode, context, output);
  const repairChat = require('./repair-chat.cjs');
  const repairDirectory = path.join(os.homedir(), '.gemini/config/workstation-setup/repair-chat');
  repairChat.watchRepairChat(vscode, context, output, { directory: repairDirectory });
  context.subscriptions.push(vscode.commands.registerCommand('workstationStability.retrySetupRepair', async () => {
    const result = repairChat.retryRepair(repairDirectory);
    output.appendLine('Setup repair explicitly requeued: ' + JSON.stringify(result));
    return result;
  }));
  void resumePendingSetup(output).then(result => context.globalState.update('pendingSetupRecoveryStatus', result))
    .catch(() => { if (alive) output.appendLine('Pending setup recovery status could not be saved.'); });
  context.subscriptions.push(vscode.commands.registerCommand('workstationStability.reconnectMcp', async () => {
    if (reconnecting) return;
    reconnecting = true;
    try {
      const mcpTabs = vscode.window.tabGroups.all.flatMap(group => group.tabs)
        .filter(tab => tab.label === 'Manage MCPs' && !tab.isDirty);
      if (mcpTabs.length && !await vscode.window.tabGroups.close(mcpTabs, true)) {
        throw new Error('MCP status tab did not close');
      }
      await vscode.commands.executeCommand('antigravity.killLanguageServerAndReloadWindow');
    }
    catch { await vscode.window.showWarningMessage('Workstation: MCP не переподключился. Подробности — в Output «Antigravity».'); }
    finally { reconnecting = false; }
  }));
}

module.exports = { activate, resumePendingSetup };
