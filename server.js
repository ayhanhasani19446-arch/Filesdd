const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const pty = require('node-pty');
const path = require('path');
const os = require('os');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

const workingDir = process.env.MIMO_WORKDIR || path.join(os.homedir(), 'mimo-workspace');
require('fs').mkdirSync(workingDir, { recursive: true });

wss.on('connection', (ws) => {
  const mimoPath = path.join(os.homedir(), '.mimocode', 'bin', 'mimo');

  let ptyProcess;
  try {
    ptyProcess = pty.spawn(mimoPath, ['--trust', '--never-ask'], {
      name: 'xterm-256color',
      cols: 120,
      rows: 40,
      cwd: workingDir,
      env: { ...process.env, TERM: 'xterm-256color' }
    });
  } catch (e) {
    ws.send(JSON.stringify({ type: 'error', message: 'Failed to start mimo: ' + e.message }));
    return;
  }

  ptyProcess.onData((data) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'output', data }));
    }
  });

  ptyProcess.onExit(({ exitCode }) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'exit', code: exitCode }));
    }
  });

  ws.on('message', (msg) => {
    try {
      const parsed = JSON.parse(msg);
      if (parsed.type === 'input') {
        ptyProcess.write(parsed.data);
      } else if (parsed.type === 'resize') {
        ptyProcess.resize(parsed.cols || 120, parsed.rows || 40);
      } else if (parsed.type === 'restart') {
        try { ptyProcess.kill(); } catch (e) {}
        setTimeout(() => {
          try {
            const fresh = pty.spawn(mimoPath, ['--trust', '--never-ask'], {
              name: 'xterm-256color',
              cols: 120,
              rows: 40,
              cwd: workingDir,
              env: { ...process.env, TERM: 'xterm-256color' }
            });
            ptyProcess = fresh;
            fresh.onData((data) => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'output', data }));
              }
            });
            fresh.onExit(({ exitCode }) => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'exit', code: exitCode }));
              }
            });
          } catch (e) {
            ws.send(JSON.stringify({ type: 'error', message: 'Restart failed: ' + e.message }));
          }
        }, 500);
      }
    } catch (e) {}
  });

  ws.on('close', () => {
    try { ptyProcess.kill(); } catch (e) {}
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`mimo-web running on http://0.0.0.0:${PORT}`);
  console.log(`working dir: ${workingDir}`);
});
