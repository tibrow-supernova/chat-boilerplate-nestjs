const WebSocket = require('ws');

// Test WebSocket connection
const ws = new WebSocket('ws://localhost:3000');

ws.on('open', function open() {
  console.log('Connected to WebSocket server');

  // Send a test message to join a room
  ws.send(JSON.stringify({
    event: 'joinRoom',
    data: 'general'
  }));
});

ws.on('message', function incoming(data) {
  console.log('Received message:', data.toString());
});

ws.on('error', function error(err) {
  console.error('WebSocket error:', err);
});

ws.on('close', function close() {
  console.log('Disconnected from WebSocket server');
});