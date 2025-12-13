const fs = require('fs');
const path = require('path');

const workspaceArg = process.argv[2] || 'polyaleph';
const timeoutSec = parseInt(process.argv[3] || '30', 10);
const outDir = path.resolve(__dirname, '..', 'standards', 'workspace-snapshots');
const telemetryFile = path.join(outDir, `${workspaceArg}-vgm9-telemetry.json`);

const start = Date.now();
const deadline = start + timeoutSec * 1000;

function check() {
  if (fs.existsSync(telemetryFile)) {
    try {
      const payload = fs.readFileSync(telemetryFile, 'utf8');
      console.log('DETECTED: telemetry file present:', telemetryFile);
      console.log(payload);
      process.exit(0);
    } catch (e) {
      console.error('Found telemetry file but failed to read:', e.message);
      process.exit(2);
    }
  }

  if (Date.now() > deadline) {
    console.error('Timed out waiting for telemetry file:', telemetryFile);
    process.exit(2);
  }

  setTimeout(check, 1000);
}

console.log(`Waiting up to ${timeoutSec}s for telemetry file: ${telemetryFile}`);
check();
