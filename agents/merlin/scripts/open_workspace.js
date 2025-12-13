const { spawnSync } = require('child_process');
const path = require('path');

const workspaceArg = process.argv[2] || 'polyaleph';
const workspacePath = path.resolve(__dirname, '..', workspaceArg, `${workspaceArg}.comb-browser.code-workspace`);

function commandExists(cmd) {
  try {
    const res = spawnSync(cmd, ['--version'], { stdio: 'ignore' });
    return res.status === 0 || res.status === null;
  } catch (e) {
    return false;
  }
}

let cli = 'code';
if (commandExists('code-insiders')) cli = 'code-insiders';

console.log(`Opening workspace ${workspacePath} with ${cli}`);
const r = spawnSync(cli, [workspacePath], { stdio: 'inherit' });
if (r.error) {
  console.error('Failed to launch VS Code CLI:', r.error.message);
  process.exit(2);
}
process.exit(r.status || 0);
