const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 3000;

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    }
  });
});

const wss = new WebSocket.Server({ server });

const players = new Map();
let nextId = 1;
const colors = ['#ff0000', '#0000ff', '#00ff00', '#ffff00', '#800080', '#ffa500'];

wss.on('connection', (ws) => {
  const id = nextId++;
  const color = colors[(id - 1) % colors.length];
  let joined = false;

  ws.on('message', (rawData) => {
    try {
      const msg = JSON.parse(rawData);

      if (msg.type === 'join') {
        joined = true;
        const playerData = {
          ws,
          id,
          name: msg.name || `玩家${id}`,
          color,
          state: null
        };
        players.set(id, playerData);

        const playerList = [];
        for (const [pid, p] of players) {
          if (pid !== id) {
            playerList.push({ id: pid, name: p.name, color: p.color });
          }
        }
        ws.send(JSON.stringify({ type: 'playerList', players: playerList }));

        broadcast({
          type: 'playerJoined',
          id,
          name: playerData.name,
          color
        }, id);
      }

      if (msg.type === 'update') {
        const player = players.get(id);
        if (player && joined) {
          player.state = {
            position: msg.position,
            rotation: msg.rotation,
            velocity: msg.velocity
          };
          broadcast({
            type: 'state',
            id,
            position: msg.position,
            rotation: msg.rotation,
            velocity: msg.velocity
          }, id);
        }
      }
    } catch (err) {
      console.error('Message error:', err.message);
    }
  });

  ws.on('close', () => {
    if (joined) {
      players.delete(id);
      broadcast({ type: 'playerLeft', id });
    }
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
  });
});

function broadcast(msg, excludeId) {
  const data = JSON.stringify(msg);
  for (const [pid, player] of players) {
    if (pid !== excludeId && player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(data);
    }
  }
}

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket ready on ws://localhost:${PORT}`);
});