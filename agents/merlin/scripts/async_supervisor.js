const fs = require('fs');
const path = require('path');

const BASE = path.resolve(__dirname, '..');
const SNAP = path.join(BASE, 'standards', 'workspace-snapshots');
const MONITOR = path.join(BASE, 'standards', 'monitor-tasks.json');

if (!fs.existsSync(SNAP)) fs.mkdirSync(SNAP, { recursive: true });

function loadTasks() {
  if (!fs.existsSync(MONITOR)) return [];
  try { return JSON.parse(fs.readFileSync(MONITOR, 'utf8')); } catch (e) { return []; }
}

function saveTasks(tasks) { fs.writeFileSync(MONITOR, JSON.stringify(tasks, null, 2), 'utf8'); }

function writeSnapshot(name, payload) {
  const out = path.join(SNAP, `${name}-supervisor.json`);
  fs.writeFileSync(out, JSON.stringify(payload, null, 2), 'utf8');
}

async function runDetect(task) {
  const telemetryFile = path.join(BASE, 'standards', 'workspace-snapshots', `${task.workspace}-vgm9-telemetry.json`);
  if (fs.existsSync(telemetryFile)) {
    const payload = JSON.parse(fs.readFileSync(telemetryFile, 'utf8'));
    task.status = 'cleared';
    task.lastSeen = new Date().toISOString();
    writeSnapshot(task.name, { detected: true, payload, timestamp: task.lastSeen });
    return true;
  }
  return false;
}

async function tick(tasks) {
  let changed = false;
  for (const task of tasks) {
    if (task.status === 'cleared' || task.status === 'failed') continue;
    task.attempts = (task.attempts || 0) + 1;
    const ok = await (task.type === 'detect' ? runDetect(task) : false);
    if (ok) {
      changed = true;
    } else {
      if ((task.attempts || 0) >= (task.maxAttempts || 5)) {
        task.status = 'failed';
        task.lastAttempt = new Date().toISOString();
        writeSnapshot(task.name, { detected: false, attempts: task.attempts, timestamp: task.lastAttempt });
        changed = true;
      } else {
        task.status = 'pending';
        task.lastAttempt = new Date().toISOString();
        changed = true;
      }
    }
  }
  if (changed) saveTasks(tasks);
}

async function main() {
  let tasks = loadTasks();
  if (!tasks || tasks.length === 0) {
    // seed default polyaleph detect task
    tasks = [
      {
        id: 'polyaleph-detect', name: 'polyaleph', type: 'detect', workspace: 'polyaleph',
        intervalSec: 5, attempts: 0, maxAttempts: 12, status: 'pending'
      }
    ];
    saveTasks(tasks);
  }

  console.log('Supervisor started. Monitoring', tasks.map(t => t.name).join(', '));

  // run until all done or daemon flag
  const daemon = process.argv.includes('--daemon');

  while (true) {
    await tick(tasks);
    const unfinished = tasks.filter(t => t.status !== 'cleared' && t.status !== 'failed');
    if (!daemon && unfinished.length === 0) break;
    await new Promise(r => setTimeout(r, 1000 * (tasks[0].intervalSec || 5)));
    // reload tasks in case external updates
    tasks = loadTasks();
  }

  console.log('Supervisor finished. Final task states:');
  console.log(JSON.stringify(loadTasks(), null, 2));
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(2); });
