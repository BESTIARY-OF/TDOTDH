const fs = require('fs');
const path = require('path');

const workspaceArg = process.argv[2] || 'polyaleph';
const outDir = path.resolve(__dirname, '..', 'standards', 'workspace-snapshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const outFile = path.join(outDir, `${workspaceArg}-vgm9-telemetry.json`);
const payload = {
  workspace: workspaceArg,
  mode: 'vgm9',
  status: 'loaded',
  timestamp: new Date().toISOString(),
  pid: process.pid
};

fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
console.log('Wrote telemetry to', outFile);
