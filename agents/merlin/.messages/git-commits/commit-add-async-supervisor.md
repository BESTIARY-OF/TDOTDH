Add async supervisor and monitor tasks

Adds:
- scripts/async_supervisor.js: supervises asynchronous monitoring tasks, persists statuses and writes snapshots
- standards/monitor-tasks.json: initial monitor task for polyaleph detection
- package.json script `supervisor:start`
