// Stars background
(function(){
  const c = document.getElementById('stars'), ctx = c.getContext('2d');
  let stars = [];
  function resize(){
    c.width = innerWidth; c.height = innerHeight;
    stars = Array.from({length:200},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.3+0.15,a:Math.random()*0.55+0.08,sp:Math.random()*0.4+0.05}));
  }
  function draw(){
    ctx.clearRect(0,0,c.width,c.height);
    stars.forEach(s=>{
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(180,205,255,${s.a})`; ctx.fill();
      s.a += Math.sin(Date.now()*s.sp*0.001)*0.003;
      s.a = Math.max(0.04,Math.min(0.75,s.a));
    });
    requestAnimationFrame(draw);
  }
  resize(); addEventListener('resize',resize); draw();
})();

// Simulator
let running=false,timer=null,t=0,dt=0.25;
let massData=[],velData=[],timeData=[],mChart,vChart;

function getP(){
  return {
    m0: +document.getElementById('m0').value,
    mf: +document.getElementById('mf').value,
    ve: +document.getElementById('ve').value,
    md: +document.getElementById('md').value
  };
}

function updateLabel(id, val){
  document.getElementById(id).textContent = val;
}

function makeCharts(){
  if(mChart) mChart.destroy();
  if(vChart) vChart.destroy();
  const gc='rgba(99,140,255,0.07)', tc='#3d4566', tk='#7a85b0';
  const opts = (label) => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { color: gc },
        ticks: { color: tk, font: { family: "'Space Mono',monospace", size: 9 }, maxTicksLimit: 5 },
        title: { display: true, text: 'Tiempo (s)', color: tc, font: { family: "'Space Mono',monospace", size: 9 } }
      },
      y: {
        grid: { color: gc },
        ticks: { color: tk, font: { family: "'Space Mono',monospace", size: 9 }, maxTicksLimit: 5 },
        title: { display: true, text: label, color: tc, font: { family: "'Space Mono',monospace", size: 9 } }
      }
    }
  });
  mChart = new Chart(document.getElementById('massChart'), {
    type: 'line',
    data: { labels: [], datasets: [{ data: [], borderColor: '#ff6b2b', backgroundColor: 'rgba(255,107,43,0.05)', borderWidth: 1.5, pointRadius: 0, fill: true, tension: 0.4 }] },
    options: opts('Masa (kg)')
  });
  vChart = new Chart(document.getElementById('velChart'), {
    type: 'line',
    data: { labels: [], datasets: [{ data: [], borderColor: '#00e5ff', backgroundColor: 'rgba(0,229,255,0.05)', borderWidth: 1.5, pointRadius: 0, fill: true, tension: 0.4 }] },
    options: opts('Δv (m/s)')
  });
}

function reset(){
  running = false; clearInterval(timer);
  document.getElementById('startBtn').textContent = '▶ INICIAR';
  document.getElementById('flameGroup').className = '';
  document.getElementById('engineGlow').className = '';
  t = 0; massData = []; velData = []; timeData = [];
  const p = getP();
  document.getElementById('cv').textContent = '0';
  document.getElementById('cd').textContent = '0';
  document.getElementById('cm').textContent = p.m0.toLocaleString();
  document.getElementById('ct').textContent = Math.round(p.md * p.ve).toLocaleString();
  document.getElementById('fuelFill').style.height = '100%';
  document.getElementById('fuelPct').textContent = '100%';
  document.getElementById('burnBar').style.width = '0%';
  document.getElementById('burnPct').textContent = '0%';
  makeCharts();
}

function step(){
  const {m0,mf,ve,md} = getP();
  const burnTime = mf / md;
  if(t > burnTime){ stopSim(); return; }
  const m = Math.max(m0 - md * t, m0 - mf);
  const v = ve * Math.log(m0 / m);
  const ff = 1 - (t / burnTime), bf = t / burnTime;
  document.getElementById('cv').textContent = Math.round(v).toLocaleString();
  document.getElementById('cd').textContent = Math.round(0.5 * v * t).toLocaleString();
  document.getElementById('cm').textContent = Math.round(m).toLocaleString();
  document.getElementById('fuelFill').style.height = (ff * 100).toFixed(1) + '%';
  document.getElementById('fuelPct').textContent = Math.round(ff * 100) + '%';
  document.getElementById('burnBar').style.width = (bf * 100).toFixed(1) + '%';
  document.getElementById('burnPct').textContent = Math.round(bf * 100) + '%';
  const every = Math.max(1, Math.floor(burnTime / 40));
  if(Math.round(t / dt) % every === 0){
    timeData.push(t.toFixed(1)); massData.push(Math.round(m)); velData.push(Math.round(v));
    mChart.data.labels = timeData; mChart.data.datasets[0].data = massData;
    vChart.data.labels = timeData; vChart.data.datasets[0].data = velData;
    mChart.update('none'); vChart.update('none');
  }
  t += dt;
}

function stopSim(){
  running = false; clearInterval(timer);
  document.getElementById('startBtn').textContent = '▶ INICIAR';
  document.getElementById('flameGroup').className = '';
  document.getElementById('engineGlow').className = '';
}

function toggleSim(){
  if(running){ stopSim(); return; }
  running = true;
  document.getElementById('startBtn').textContent = '⏸ PAUSAR';
  document.getElementById('flameGroup').className = 'on';
  document.getElementById('engineGlow').className = 'on';
  timer = setInterval(step, 80);
}

// Expose functions globally for HTML onclick attributes
window.updateLabel = updateLabel;
window.reset = reset;
window.toggleSim = toggleSim;

reset();
