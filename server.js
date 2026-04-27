const express = require('express');
const WebSocket = require('ws');
const FFT = require('fft-js').fft;

const app = express();
const port = process.env.PORT || 3000;

// serve frontend
app.use(express.static('public'));

const server = app.listen(port, () => {
  console.log("Server running on port " + port);
});

// WebSocket server
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log("ESP32 Connected");

  ws.on('message', (data) => {

    // ESP sends int16
    let samples = new Int16Array(data.buffer);

    // FFT
    let phasors = FFT(samples.slice(0, 128));
    let magnitudes = phasors.map(p =>
      Math.sqrt(p[0]*p[0] + p[1]*p[1])
    );

    // simple filter
    let filtered = samples.map(s =>
      Math.abs(s) < 500 ? 0 : s
    );

    // send to frontend
    const response = JSON.stringify({
      raw: samples,
      filtered: filtered,
      freq: magnitudes
    });

    // broadcast to ALL clients (browser + ESP safe)
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(response);
      }
    });

  });
});