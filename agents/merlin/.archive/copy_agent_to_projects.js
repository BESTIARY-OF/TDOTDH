// Archived: copy_agent_to_projects.js
// This script was used to copy agent folders into `projects/implementations/`.
// It has been archived to avoid accidental repeated usage. To restore, move
// back to `agents/merlin/scripts/`.

const fs = require('fs');
const path = require('path');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) throw new Error('source not found: ' + src);
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const e of entries) {
    if (e.name === '.git') continue;
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) {
      copyRecursive(s, d);
    } else if (e.isSymbolicLink()) {
      const link = fs.readlinkSync(s);
      try { fs.symlinkSync(link, d); } catch (e) {}
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

const ROOT = path.resolve(__dirname, '..', '..', '..');
const src = path.resolve(ROOT, 'agents', 'merlin-comb-browser');
const dst = path.resolve(ROOT, 'projects', 'implementations', 'polyalep h-comb-browser');

console.log('Copying', src, '→', dst);
copyRecursive(src, dst);
console.log('Done');
