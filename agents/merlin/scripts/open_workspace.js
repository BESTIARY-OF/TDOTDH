const { spawnSync } = require('child_process');
const path = require('path');

const workspaceArg = process.argv[2] || 'polyaleph';
const workspacePath = path.resolve(__dirname, '..', workspaceArg, `${workspaceArg}.comb-browser.code-workspace`);

function trySpawn(cmd, args, opts = {}) {
  try {
    const res = spawnSync(cmd, args, Object.assign({ stdio: 'inherit', shell: true }, opts));
    if (res && res.status === 0) return true;
  } catch (e) {
    // ignore and return false
  }
  return false;
}

const preferred = process.env.CODE_CLI;
if (preferred) console.log('Using CODE_CLI from env:', preferred);

console.log('Opening workspace', workspacePath);

// Try explicit choices in order: env, code-insiders, code, Windows start
if (preferred && trySpawn(preferred, [workspacePath])) process.exit(0);
if (trySpawn('code-insiders', [workspacePath])) process.exit(0);
if (trySpawn('code', [workspacePath])) process.exit(0);

// On Windows, 'start' can open files using default associated app
if (process.platform === 'win32' && trySpawn('cmd', ['/c', 'start', '""', workspacePath])) process.exit(0);

console.error('Could not find or launch VS Code CLI (code-insiders/code).');
console.error('You can set CODE_CLI environment variable to the preferred CLI.');
process.exit(2);
