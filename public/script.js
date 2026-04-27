const ws = new WebSocket(
  location.protocol === "https:" 
    ? "wss://" + location.host 
    : "ws://" + location.host
);

let t = 0;

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  drawWave("raw", data.raw, "#00f0ff");
  drawWave("filtered", data.filtered, "#00ff88");
  drawFFT("fft", data.freq);

  // simulate 3 mic visuals
  drawWave("mic1", data.raw, "#ff0055");
  drawWave("mic2", data.filtered, "#00ff88");
  drawWave("mic3", data.raw.map(v => v * Math.sin(t += 0.05)), "#0088ff");
};

function drawWave(id, data, color) {
  let canvas = document.getElementById(id);
  let ctx = canvas.getContext("2d");

  canvas.width = canvas.offsetWidth;
  canvas.height = 150;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.shadowBlur = 15;
  ctx.shadowColor = color;

  for (let i = 0; i < data.length; i++) {
    let x = i * (canvas.width / data.length);
    let y = (data[i] / 10000) + canvas.height / 2;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.stroke();
}

function drawFFT(id, data) {
  let canvas = document.getElementById(id);
  let ctx = canvas.getContext("2d");

  canvas.width = canvas.offsetWidth;
  canvas.height = 150;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  data.forEach((v, i) => {
    let x = i * 3;
    let height = v / 1000;

    ctx.fillStyle = `hsl(${i*3},100%,50%)`;
    ctx.fillRect(x, canvas.height, 2, -height);
  });
}