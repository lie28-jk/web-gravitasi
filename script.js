const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth - 500;
canvas.height = window.innerHeight;

const chartCanvas = document.getElementById("chartCanvas");
const chartCtx = chartCanvas.getContext("2d");

const G = 6.674e-11;

const m1Slider = document.getElementById("m1");
const m2Slider = document.getElementById("m2");
const rSlider = document.getElementById("r");
const output = document.getElementById("output");
const dataBody = document.getElementById("dataBody");

let mode = "orbit";
let isRunning = true;

let planet = {x:0,y:0,m:200};
let obj = {x:0,y:0,vx:0,vy:0,m:20};

let trail = [];
let dataPoints = [];

// IMAGE
const earthImg = new Image();
earthImg.src = "https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg";

// AUDIO
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(freq){
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.value = freq;
  gain.gain.value = 0.05;
  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
}

// MODE
function toggleOrbit(){ mode = "orbit"; playSound(500); }
function freeFallMode(){ mode = "freefall"; resetSim(); playSound(300); }
function blackHoleMode(){ mode = "blackhole"; resetSim(); playSound(100); }

function toggleRun(){ isRunning = !isRunning; }

function resetSim(){
  planet.x = canvas.width/2;
  planet.y = canvas.height/2;
  obj.x = canvas.width/2 + Number(rSlider.value);
  obj.y = canvas.height/2;
  obj.vx = 0;
  obj.vy = 0;
  trail = [];
}

// DATA RECORD
function recordData(){
  let m1 = Number(m1Slider.value);
  let m2 = Number(m2Slider.value);
  let r = Number(rSlider.value);
  let F = (G*m1*m2)/(r*r);

  let row = `<tr>
    <td>${m1}</td>
    <td>${m2}</td>
    <td>${r}</td>
    <td>${F.toExponential(2)}</td>
  </tr>`;

  dataBody.innerHTML += row;
  dataPoints.push({r,F});
}

// GRAPH
function drawGraph(){
  chartCtx.clearRect(0,0,chartCanvas.width,chartCanvas.height);

  chartCtx.strokeStyle = "cyan";
  chartCtx.beginPath();

  dataPoints.forEach((p,i)=>{
    let x = i * 40;
    let y = chartCanvas.height - p.F * 1e12;
    if(i===0) chartCtx.moveTo(x,y);
    else chartCtx.lineTo(x,y);
  });

  chartCtx.stroke();
}

// PHYSICS
function updatePhysics(){
  let dx = planet.x - obj.x;
  let dy = planet.y - obj.y;
  let dist = Math.sqrt(dx*dx + dy*dy);

  let m1 = Number(m1Slider.value);
  let m2 = Number(m2Slider.value);

  let force = (G*m1*m2)/(dist*dist);

  let ax = force * dx/dist;
  let ay = force * dy/dist;

  if(mode === "blackhole"){
    ax *= 5;
    ay *= 5;
  }

  obj.vx += ax;
  obj.vy += ay;

  obj.x += obj.vx;
  obj.y += obj.vy;

  trail.push({x:obj.x,y:obj.y});
  if(trail.length > 150) trail.shift();
}

// DRAW
function draw(){
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  planet.x = canvas.width/2;
  planet.y = canvas.height/2;

  if(isRunning) updatePhysics();

  // TRAIL
  ctx.beginPath();
  trail.forEach(p=>ctx.lineTo(p.x,p.y));
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.stroke();

  // PLANET
  ctx.save();
  ctx.beginPath();
  ctx.arc(planet.x,planet.y,40,0,Math.PI*2);
  ctx.clip();
  ctx.drawImage(earthImg, planet.x-40, planet.y-40, 80, 80);
  ctx.restore();

  // OBJECT
  ctx.beginPath();
  ctx.arc(obj.x,obj.y,10,0,Math.PI*2);
  ctx.fillStyle = "red";
  ctx.fill();

  // BLACK HOLE EFFECT
  if(mode === "blackhole"){
    ctx.beginPath();
    ctx.arc(planet.x,planet.y,60,0,Math.PI*2);
    ctx.strokeStyle = "purple";
    ctx.stroke();
  }

  let r = Math.sqrt((planet.x-obj.x)**2 + (planet.y-obj.y)**2);
  let F = (G*Number(m1Slider.value)*Number(m2Slider.value))/(r*r);

  output.innerHTML = `
    🌌 Gaya: ${F.toExponential(2)} N<br>
    Mode: ${mode}<br>
    Jarak: ${r.toFixed(1)}
  `;

  drawGraph();

  requestAnimationFrame(draw);
}

// INIT
resetSim();
draw();
