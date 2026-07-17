const WebSocket = require('ws');

const ws = new WebSocket('ws://127.0.0.1:3000');

let output = '';
let timeout = setTimeout(() => {
  console.log('\n---END (8s timeout)---');
  process.exit(0);
}, 8000);

ws.on('open', () => console.log('WS connected'));

ws.on('message', (data) => {
  const msg = JSON.parse(data);
  if (msg.type === 'output') {
    output += msg.data;
    process.stdout.write(msg.data.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, ''));
  } else if (msg.type === 'exit') {
    console.log('\n[exited code=' + msg.code + ']');
  } else if (msg.type === 'error') {
    console.log('\n[error] ' + msg.message);
  }
});

ws.on('error', (e) => {
  console.log('WS error:', e.message);
  clearTimeout(timeout);
  process.exit(1);
});
