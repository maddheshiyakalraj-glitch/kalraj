
(() => {
  if (document.getElementById("foc-simulation")) return;

  const panel = document.createElement("section");
  panel.id = "foc-simulation";

  panel.innerHTML = `
    <style>
      #foc-simulation {
        background:#1e293b;
        color:#f8fafc;
        padding:20px;
        margin:20px auto;
        border-radius:14px;
        max-width:1200px;
        font-family:Arial,sans-serif;
      }
      #foc-simulation h2 {
        color:#38bdf8;
        margin-bottom:8px;
      }
      #foc-simulation .graph-box {
        background:#111827;
        padding:12px;
        border-radius:10px;
        margin:18px 0;
      }
      #foc-simulation canvas {
        display:block;
        width:100%;
        height:180px;
      }
      #foc-simulation .values {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px;
      }
      #foc-simulation .value {
        background:#334155;
        padding:14px;
        border-radius:9px;
      }
      #foc-simulation button {
        background:#0284c7;
        color:white;
        border:0;
        border-radius:8px;
        padding:12px 20px;
        font-size:16px;
        margin:8px 5px 12px 0;
      }
      #foc-simulation input {
        width:100%;
      }
    </style>

    <h2>Advanced PMSM FOC Simulation</h2>
    <p>Real-Time Motor Parameters</p>

    <button id="foc-start">Start Simulation</button>
    <button id="foc-stop">Stop Simulation</button>

    <label>Reference Speed (RPM)</label>
    <input id="foc-speed" type="range"
           min="0" max="3000" value="1500" step="50">

    <div class="values">
      <div class="value">RPM: <b id="foc-rpm">0</b></div>
      <div class="value">Torque: <b id="foc-torque">0</b> Nm</div>
      <div class="value">Id: <b id="foc-id">0</b> A</div>
      <div class="value">Iq: <b id="foc-iq">0</b> A</div>
      <div class="value">Phase A: <b id="foc-a">0</b> A</div>
      <div class="value">Phase B: <b id="foc-b">0</b> A</div>
      <div class="value">Phase C: <b id="foc-c">0</b> A</div>
      <div class="value">Status: <b id="foc-status">Stopped</b></div>
    </div>

    <div class="graph-box">
      <h3>Three Phase Current (Ia, Ib, Ic)</h3>
      <canvas id="foc-current"></canvas>
    </div>

    <div class="graph-box">
      <h3>Motor Speed (RPM)</h3>
      <canvas id="foc-speed-graph"></canvas>
    </div>

    <div class="graph-box">
      <h3>Motor Torque (Nm)</h3>
      <canvas id="foc-torque-graph"></canvas>
    </div>

    <div class="graph-box">
      <h3>Id and Iq Current</h3>
      <canvas id="foc-dq"></canvas>
    </div>
  `;

  document.body.appendChild(panel);

  const get = id => panel.querySelector("#" + id);

  let running = false;
  let angle = 0;
  let rpm = 0;
  let time = 0;

  const history = {
    current: [[], [], []],
    speed: [],
    torque: [],
    dq: [[], []]
  };

  function addData(arr, value) {
    arr.push(value);
    if (arr.length > 100) arr.shift();
  }

  function drawGraph(id, datasets, labels) {
    const canvas = get(id);
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);

    const colors = ["#38bdf8", "#f87171", "#4ade80"];

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1;

    for (let i = 1; i < 5; i++) {
      const y = (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(35, y);
      ctx.lineTo(width - 10, y);
      ctx.stroke();
    }

    const all = datasets.flat();
    const max = Math.max(1, ...all.map(Math.abs)) * 1.2;

    datasets.forEach((data, index) => {
      if (data.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = colors[index];
      ctx.lineWidth = 2;

      data.forEach((value, i) => {
        const x = 35 + (i / 99) * (width - 45);
        const y = height / 2 -
          (value / max) * (height / 2 - 10);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });

      ctx.stroke();
    });

    ctx.font = "12px Arial";
    labels.forEach((label, i) => {
      ctx.fillStyle = colors[i];
      ctx.fillText(label, 38 + i * 75, 15);
    });
  }

  function update() {
    const target = running ? Number(get("foc-speed").value) : 0;

    rpm += (target - rpm) * 0.025;

    const torque = running
      ? 5 * (target > rpm ? 1 : 0.7)
      : 0;

    const electricalAngle = angle;
    const ia = 5 * Math.sin(electricalAngle);
    const ib = 5 * Math.sin(electricalAngle - 2 * Math.PI / 3);
    const ic = 5 * Math.sin(electricalAngle + 2 * Math.PI / 3);

    const id = 0;
    const iq = running ? torque : 0;

    get("foc-rpm").textContent = rpm.toFixed(0);
    get("foc-torque").textContent = torque.toFixed(2);
    get("foc-id").textContent = id.toFixed(2);
    get("foc-iq").textContent = iq.toFixed(2);

    get("foc-a").textContent = ia.toFixed(2);
    get("foc-b").textContent = ib.toFixed(2);
    get("foc-c").textContent = ic.toFixed(2);

    get("foc-status").textContent = running
      ? "Running" : "Stopped";

    addData(history.current[0], running ? ia : 0);
    addData(history.current[1], running ? ib : 0);
    addData(history.current[2], running ? ic : 0);
    addData(history.speed, rpm);
    addData(history.torque, torque);
    addData(history.dq[0], id);
    addData(history.dq[1], iq);

    drawGraph("foc-current", history.current, ["Ia", "Ib", "Ic"]);
    drawGraph("foc-speed-graph", [history.speed], ["RPM"]);
    drawGraph("foc-torque-graph", [history.torque], ["Torque"]);
    drawGraph("foc-dq", history.dq, ["Id", "Iq"]);

    angle += 0.12;
    time++;
  }

  get("foc-start").addEventListener("click", () => {
    running = true;
  });

  get("foc-stop").addEventListener("click", () => {
    running = false;
  });

  setInterval(update, 50);
  update();

})();
// PMSM Advanced Simulation
