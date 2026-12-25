// Beam signaling server — relays WebRTC offer/answer/ICE between peers in a room.
// It never sees your screen; the media goes peer-to-peer. Run: node server.js
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8099;
const rooms = new Map(); // room -> Map(id -> ws)

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Beam signaling server is running.');
});
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.id = null; ws.room = null;
  ws.on('message', (data) => {
    let m; try { m = JSON.parse(data); } catch { return; }

    if (m.join) {
      ws.room = m.join; ws.id = m.id || Math.random().toString(36).slice(2);
      if (!rooms.has(ws.room)) rooms.set(ws.room, new Map());
      rooms.get(ws.room).set(ws.id, ws);
      return;
    }
    const peers = rooms.get(m.room || ws.room);
    if (!peers) return;
    const raw = JSON.stringify(m);
    if (m.to) {                       // deliver to one peer
      const target = peers.get(m.to);
      if (target && target.readyState === 1) target.send(raw);
    } else {                          // broadcast to the rest of the room
      peers.forEach((peer, id) => {
        if (id !== ws.id && peer.readyState === 1) peer.send(raw);
      });
    }
  });
  ws.on('close', () => {
    const peers = rooms.get(ws.room);
    if (peers) {
      peers.delete(ws.id);
      if (peers.size === 0) rooms.delete(ws.room);
    }
  });
});

server.listen(PORT, () => console.log('Beam signaling server on :' + PORT));
