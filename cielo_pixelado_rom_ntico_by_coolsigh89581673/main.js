/* main.js (updated) */
import chroma from "chroma-js";

// Canvas setup
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
let DPR = Math.max(1, window.devicePixelRatio || 1);

function resize(){
  DPR = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * DPR);
  canvas.height = Math.floor(innerHeight * DPR);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);
resize();

// Utility - pixel draw helpers
function rect(x,y,w,h,color){
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function px(x){ return Math.round(x * DPR); }

// Scene params
const W = () => canvas.width;
const H = () => canvas.height;

const palette = {
  deep: '#071428',
  mid: '#0b1530',
  dusk: '#2b0f3a',
  glow: '#f6f0ff',
  star: '#fff2d9',
  cloud: 'rgba(220,220,235,0.08)'
};

/* Romantic phrase pool that will appear after the splash start */
const romanticPhrases = [
  "Por eso eres tan especial.",
  "Eres única en cada mirada.",
  "Tu sonrisa cambia el cielo.",
  "Nunca había visto algo tan tierno.",
  "Todo se detiene cuando apareces."
];

const secretMessages = [
  "Recuerdo esa noche: el viento, tus manos y la promesa de volver.",
  "Si juntas las estrellas rotas, forman la primera carta que te escribí."
];

// Generate layers
const layers = [
  {speed: 0.06, density: 0.0005, stars: []}, // far
  {speed: 0.12, density: 0.0009, stars: []}, // mid
  {speed: 0.25, density: 0.0016, stars: []}, // near
];

function rand(a,b){ return a + Math.random()*(b-a); }
function choose(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

// Create stars (no per-star phrases assigned)
function seedStars(){
  layers.forEach((layer, li) => {
    layer.stars = [];
    const count = Math.floor(W()*H()*layer.density / DPR);
    for(let i=0;i<count;i++){
      const x = Math.random() * W();
      const y = Math.random() * H();
      const size = Math.random() < 0.1 ? (li===2?4:3) : (Math.random()<0.6?1:2);
      const twinklePhase = Math.random()*Math.PI*2;
      const phrase = ''; // per-star phrases disabled
      const special = Math.random() < 0.035; // special star (secret)
      layer.stars.push({x,y,size,phase:twinklePhase,phrase,special,found:false,scale:1});
    }
  });
}
seedStars();

// Particles from mouse move
const particles = [];
canvas.addEventListener('pointermove', (e)=>{
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * DPR;
  const my = (e.clientY - rect.top) * DPR;
  for(let i=0;i<3;i++){
    particles.push({
      x: mx + rand(-6,6),
      y: my + rand(-6,6),
      vx: rand(-0.2,0.2),
      vy: rand(-0.6,-0.1),
      life: rand(600,1200),
      age: 0,
      size: Math.random() < 0.5 ? 1 : 2,
      glow: Math.random()*0.6 + 0.4
    });
  }
});

// Shooting stars (meteorites)
const meteors = [];
setInterval(()=>{
  if(Math.random() < 0.36){
    const startX = Math.random() * W();
    const startY = Math.random()*H()*0.28;
    const speed = rand(2.2,4.2) * DPR;
    const vx = speed * (0.9 + Math.random()*0.6);
    const vy = speed * (0.2 + Math.random()*0.6);
    meteors.push({
      x: startX,
      y: startY,
      vx,
      vy,
      life: rand(900,1700),
      age:0,
      size: Math.random()*2 + 2,
      trail: []
    });
  }
}, 700);

// Clouds as semi-transparent pixel blocks
const clouds = [];
function seedClouds(){
  clouds.length = 0;
  const count = 5 + Math.floor(Math.random()*4);
  for(let i=0;i<count;i++){
    clouds.push({
      x: Math.random() * W(),
      y: Math.random() * H() * 0.5,
      w: rand(120,420) * DPR,
      h: rand(36,120) * DPR,
      speed: rand(0.02,0.12) * DPR
    });
  }
}
seedClouds();

// GALAXY: subtle spiral made of many faint pixel stars to add depth
const galaxy = {arms: [], density: 0.00006, armsCount: 3, radius: Math.min(W(), H()) * 0.28, angleOffset: Math.random()*Math.PI*2};
function seedGalaxy(){
  galaxy.arms = [];
  const total = Math.floor(W()*H()*galaxy.density / DPR);
  for(let i=0;i<total;i++){
    const arm = Math.floor(Math.random()*galaxy.armsCount);
    const t = Math.random();
    const r = t * galaxy.radius * (0.6 + Math.random()*0.8);
    const baseAngle = (arm / galaxy.armsCount) * Math.PI*2;
    const jitter = (Math.random()-0.5) * 0.6;
    const angle = baseAngle + t*4.0 + jitter + galaxy.angleOffset;
    const x = W()/2 + Math.cos(angle) * r;
    const y = H()/2 + Math.sin(angle) * r * 0.9;
    const size = Math.random() < 0.06 ? 2 : 1;
    const bright = 0.12 + Math.random()*0.6;
    galaxy.arms.push({x,y,size,bright,angle,arm});
  }
}
seedGalaxy();
addEventListener('resize', ()=> seedGalaxy());

function drawGalaxy(t){
  const baseCol = chroma('#e9e1ff').alpha(0.06).hex();
  for(let i=0;i<galaxy.arms.length;i++){
    const g = galaxy.arms[i];
    const tw = 0.5 + 0.5 * Math.sin((g.x+g.y)*0.001 + t*0.0008 + g.arm);
    const alpha = Math.min(1, g.bright * tw);
    const col = chroma(baseCol).alpha(alpha*0.9).hex();
    rect(Math.round(g.x), Math.round(g.y), g.size, g.size, col);
    if(Math.random() < 0.0009){
      rect(Math.round(g.x)+1, Math.round(g.y), 1,1, chroma('#fff7d6').alpha(0.6).hex());
    }
  }
}

// Moon pixel art
const moon = {x: W()*0.8, y: H()*0.22, r: 46 * DPR, phase:0};

// Dialogue state
let dialogues = []; // {x,y,text,progress,starRef,secret}
const dialogTTL = 4500;

// Constellations
let constellationSequence = [];
let discoveredConstellations = [];
function makeConstellations(){
  constellationSequence = [];
  const specials = [];
  layers.forEach(layer => {
    layer.stars.forEach(s => {
      if(s.special) specials.push(s);
    });
  });
  if(specials.length >= 4){
    for(let i=0;i<2;i++){
      const pick = [];
      const start = Math.floor(Math.random()*(specials.length-3));
      for(let j=0;j<3 + Math.floor(Math.random()*2); j++){
        pick.push(specials[(start+j)%specials.length]);
      }
      constellationSequence.push({stars:pick, revealed:false, message: choose(secretMessages)});
    }
  }
}
makeConstellations();

// Silhouette
let showSilhouette = true;
document.getElementById('silhouetteToggle').addEventListener('click', ()=>{
  showSilhouette = !showSilhouette;
});

// Music: procedural ambient lo-fi using WebAudio
let audioCtx, masterGain, isMusicOn = true;
function initAudio(){
  try{
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(audioCtx.destination);

    const padOsc1 = audioCtx.createOscillator();
    const padOsc2 = audioCtx.createOscillator();
    padOsc1.type = 'sine';
    padOsc2.type = 'sine';
    padOsc1.frequency.value = 220;
    padOsc2.frequency.value = 220 * 1.01;

    const padGain = audioCtx.createGain();
    padGain.gain.value = 0.0;

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;

    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.18;

    padOsc1.connect(padGain);
    padOsc2.connect(padGain);
    padGain.connect(lp);
    lp.connect(masterGain);

    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);

    padOsc1.start();
    padOsc2.start();
    lfo.start();

    const notes = [220, 262, 196, 185];
    function scheduleArp(){
      const now = audioCtx.currentTime;
      for(let i=0;i<notes.length;i++){
        const t = now + i * 0.8;
        const o = audioCtx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = notes[i] * (Math.random()*0.02 + 0.99);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.06, t+0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t+0.9 + Math.random()*0.3);
        o.connect(g);
        const lpf = audioCtx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 1200;
        g.connect(lpf);
        lpf.connect(masterGain);
        o.start(t);
        o.stop(t + 1.4);
      }
    }
    const arpLoop = setInterval(()=>{
      if(!isMusicOn) return;
      scheduleArp();
    }, 3200);

    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random()*2-1) * 0.12;
    }
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.03;
    const noiseLp = audioCtx.createBiquadFilter();
    noiseLp.type = 'lowpass';
    noiseLp.frequency.value = 1200;
    noiseSource.connect(noiseGain);
    noiseGain.connect(noiseLp);
    noiseLp.connect(masterGain);
    noiseSource.start();

    padGain.gain.linearRampToValueAtTime(0.24, audioCtx.currentTime + 4);

    audioCtx._extras = {padGain, arpLoop, noiseSource};
  }catch(e){
    console.warn('Audio not available', e);
  }
}

document.getElementById('musicToggle').addEventListener('click', async ()=>{
  if(!audioCtx) await resumeAudio();
  isMusicOn = !isMusicOn;
  if(masterGain) masterGain.gain.value = isMusicOn ? 0.6 : 0.0;
  document.getElementById('musicToggle').textContent = isMusicOn ? '♫' : '▢';
});

async function resumeAudio(){
  if(!audioCtx){
    initAudio();
  }
  if(audioCtx && audioCtx.state === 'suspended') await audioCtx.resume();
}

// Retro click sound
function playClick(){
  if(!audioCtx) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'square';
  o.frequency.value = 1000;
  g.gain.value = 0.0;
  o.connect(g);
  g.connect(masterGain);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(0.06,t+0.005);
  g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);
  o.start(t);
  o.stop(t+0.16);
}

// Click handling on canvas for stars and particle bursts
canvas.addEventListener('pointerdown', async (e)=>{
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * DPR;
  const my = (e.clientY - rect.top) * DPR;
  let found = null;
  for(const layer of layers){
    for(const s of layer.stars){
      const dx = s.x - mx;
      const dy = s.y - my;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < (s.size*4 + 14) * DPR){
        found = s;
        break;
      }
    }
    if(found) break;
  }
  if(found){
    await resumeAudio();
    playClick();
    found.scale = 1.6;
    if(found.phrase){
      dialogues.push({x: found.x, y: found.y - 30*DPR, text: found.phrase, start: performance.now(), star: found, secret: found.special && Math.random()<0.35});
    }
    if(found.special) found.found = true;
    constellationSequence.forEach((c, idx)=>{
      if(!c.revealed){
        const hit = c.stars.every(s=>s.found);
        if(hit){
          c.revealed = true;
          discoveredConstellations.push(c);
        }
      }
    });
  } else {
    for(let i=0;i<8;i++){
      particles.push({
        x: mx,
        y: my,
        vx: rand(-1.2,1.2),
        vy: rand(-2.2,-0.4),
        life: rand(300,700),
        age:0,
        size: Math.random()<0.5?1:2,
        glow: 0.6 + Math.random()*0.6
      });
    }
  }
});

// Dawn transition
let dayProgress = 0;
setInterval(()=>{
  dayProgress = Math.min(1, Math.max(0, dayProgress + (Math.random()-0.49)*0.002));
}, 2500);

// Animation loop
let last = performance.now();
function animate(t){
  const dt = t - last;
  last = t;
  const gradSteps = 8;
  for(let i=0;i<gradSteps;i++){
    const g = i/(gradSteps-1);
    const col = chroma.scale([palette.deep, palette.mid, palette.dusk]).mode('lab')(g * (1 - dayProgress) + dayProgress*0.6);
    rect(0, i * H()/gradSteps, W(), H()/gradSteps, col.hex());
  }

  drawGalaxy(t);

  layers.forEach((layer, idx) => {
    const speed = layer.speed;
    layer.stars.forEach(s => {
      s.x -= speed * dt * (0.07 * (idx+1));
      if(s.x < -40*DPR) s.x = W() + Math.random()*120*DPR;
      s.phase += 0.008 * dt * (1 + idx*0.2);
      const tw = (Math.sin(s.phase) + 1)/2;
      const size = s.size * (0.8 + tw*0.6) * (s.scale || 1);
      drawStar(Math.round(s.x), Math.round(s.y), Math.round(size), s.special && !s.found ? '#ffd7ff' : palette.star, Math.max(0.5, tw));
      s.scale = Math.max(1, s.scale - dt*0.002);
    });
  });

  for(let i=meteors.length-1;i>=0;i--){
    const m = meteors[i];
    m.x -= m.vx * dt*0.03;
    m.y += m.vy * dt*0.03;
    m.age += dt;

    if(Math.random() < 0.6){
      m.trail.push({x: m.x + rand(-1,1), y: m.y + rand(-1,1), life: 240 + Math.random()*360});
      if(m.trail.length > 18) m.trail.shift();
    }
    for(let ti = 0; ti < m.trail.length; ti++){
      const s = m.trail[ti];
      const tAlpha = 0.12 + (ti / m.trail.length) * 0.7;
      rect(Math.round(s.x), Math.round(s.y), Math.max(1, Math.round(m.size - ti*0.08)), 1, chroma('#fff7d6').alpha(Math.max(0.05, tAlpha)).hex());
      s.life -= dt;
    }
    const lifeRatio = 1 - (m.age / m.life);
    drawMeteor(m.x, m.y, m.size, lifeRatio);

    if(m.age > m.life || m.x < -150 || m.y > H()+150) meteors.splice(i,1);
  }

  clouds.forEach(c=>{
    c.x -= c.speed * dt * 0.02;
    if(c.x + c.w < -100*DPR) c.x = W() + Math.random()*200*DPR;
    drawCloud(c);
  });

  moon.x = W()*0.78 + Math.sin(t*0.00012) * 40 * DPR;
  moon.y = H()*0.18 + Math.cos(t*0.00009) * 12 * DPR;
  drawMoon(moon.x, moon.y, moon.r, dayProgress);

  drawPlanets(t);

  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.0006 * dt;
    const alpha = 1 - p.age/p.life;
    if(alpha <= 0) particles.splice(i,1);
    else drawParticle(p.x,p.y,p.size,p.glow*alpha);
  }

  for(let i=dialogues.length-1;i>=0;i--){
    const d = dialogues[i];
    const since = performance.now() - d.start;
    if(since > dialogTTL + (d.secret?2000:0)){
      dialogues.splice(i,1);
      continue;
    }
    drawDialog(d.x, d.y, d.text, Math.min(1, since/400), d.secret);
  }

  if(showSilhouette) drawSilhouette();

  // draw small scene credit if splash hidden
  const splash = document.getElementById('splash');
  if(splash && splash.style.display === 'none'){
    ctx.save();
    ctx.textBaseline = 'bottom';
    ctx.font = `${Math.max(10, Math.round(12*DPR))}px monospace`;
    ctx.fillStyle = 'rgba(255,200,210,0.9)';
    ctx.fillText('para vivi de paul', 12*DPR, H() - 8*DPR);
    ctx.restore();
  }

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Drawing primitives to preserve pixel art feel
function drawStar(x,y,size,color,brightness){
  const b = Math.floor(4*brightness);
  const base = color;
  for(let ix = -size; ix<=size; ix++){
    for(let iy=-size; iy<=size; iy++){
      if(Math.abs(ix)+Math.abs(iy) <= size){
        rect(x+ix, y+iy, 1,1, base);
      }
    }
  }
  if(b>0){
    const glowCol = chroma(base).brighten(1.4).alpha(0.6).hex();
    rect(x+size+1,y,1,1, glowCol);
    rect(x-size-1,y,1,1, glowCol);
    rect(x,y+size+1,1,1, glowCol);
    rect(x,y-size-1,1,1, glowCol);
  }
}

function drawMeteor(x,y,size,alpha){
  const col = chroma('#fff7d6').alpha(Math.max(0.06, alpha*0.9)).hex();
  for(let i=0;i<6;i++){
    rect(x - i*2*DPR, y + i*1*DPR, Math.max(1,size - i*0.4), 1, col);
  }
  rect(x,y, Math.max(1, size),1, '#fff');
}

function drawCloud(c){
  ctx.globalCompositeOperation = 'lighter';
  const baseAlpha = 0.08 + 0.06 * Math.cos(c.x*0.001);
  for(let i=0;i<6;i++){
    const rx = c.x + i* (c.w/6) + Math.sin(c.x*0.0008 + i)*8*DPR;
    const ry = c.y + Math.sin(c.x*0.0007 + i)*6*DPR;
    const rw = c.w/3 + (i%2?20*DPR:0);
    const rh = c.h/6 + i*2*DPR;
    ctx.fillStyle = `rgba(220,220,235,${(baseAlpha*(1 - i*0.08)).toFixed(3)})`;
    const step = Math.max(1, Math.round(4*DPR));
    for(let sx=0;sx<rw;sx+=step){
      for(let sy=0;sy<rh;sy+=step){
        rect(rx+sx, ry+sy, step-1, step-1, ctx.fillStyle);
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function drawMoon(x,y,r,day){
  const moonCol = chroma('#fff6e6').darken(day*0.4).hex();
  for(let dy = -r; dy <= r; dy++){
    for(let dx = -r; dx <= r; dx++){
      if(dx*dx + dy*dy <= r*r){
        const pxX = Math.round(x+dx);
        const pxY = Math.round(y+dy);
        rect(pxX, pxY, 1,1, moonCol);
      }
    }
  }
  const glow = chroma(moonCol).alpha(0.12 + (1-day)*0.12).hex();
  const gR = Math.round(r * 1.6);
  for(let a = 0; a < 10; a++){
    const ang = a / 10 * Math.PI*2;
    rect(x + Math.round(Math.cos(ang)*gR), y + Math.round(Math.sin(ang)*gR), 1,1, glow);
  }
}

function drawPlanets(t){
  const baseY = H()*0.6;
  const p1x = W()*0.16 + Math.cos(t*0.0003)*120*DPR;
  const p1y = baseY + Math.sin(t*0.00021)*40*DPR;
  drawPlanet(p1x,p1y, 10*DPR, '#ffccaa');
  const p2x = W()*0.33 + Math.cos(t*0.00043 + 2)*80*DPR;
  const p2y = baseY*0.28 + Math.sin(t*0.00011 + 1)*26*DPR;
  drawPlanet(p2x,p2y, 7*DPR, '#aaddff');
}

function drawPlanet(x,y,r,color){
  for(let dy = -r; dy<=r; dy++){
    for(let dx = -r; dx<=r; dx++){
      if(dx*dx + dy*dy <= r*r){
        rect(x+dx, y+dy, 1,1, color);
      }
    }
  }
  rect(x - r - 2, y, r*2 + 4, 1, chroma(color).darken(0.6).hex());
}

function drawParticle(x,y,size,alpha){
  const col = chroma('#fff2d9').alpha(alpha).hex();
  rect(Math.round(x), Math.round(y), size, size, col);
}

function drawDialog(x,y,text,fade, secret){
  const pad = 8 * DPR;
  const maxWidth = Math.min(W()*0.72, W() * 0.7);
  const estW = Math.min(maxWidth, Math.max(160*DPR, text.length * 8 * DPR + pad*2));
  const w = Math.round(estW);
  const h = Math.round((secret ? 72 : 48) * DPR);
  const left = Math.round(x - w/2);
  const top = Math.round(y - h - 6*DPR);

  ctx.globalAlpha = Math.min(1, 0.98 * fade);
  rect(left, top, w, h, '#0c1730');

  const border = '#222b46';
  rect(left-2, top-2, w+4, 2, border);
  rect(left-2, top+h, w+4, 2, border);
  rect(left-2, top, 2, h, border);
  rect(left+w, top, 2, h, border);
  rect(left+2, top+2, w-4, 1, '#20304a');

  const txtCol = chroma('#fff7ea').hex();
  ctx.fillStyle = txtCol;
  ctx.textBaseline = 'top';
  const fontSize = Math.max(12, Math.round(14 * DPR));
  ctx.font = `${fontSize}px monospace`;
  ctx.imageSmoothingEnabled = false;

  const maxTextWidth = w - pad*2;
  const lines = wrapText(text, Math.floor(maxTextWidth / (fontSize * 0.6)));
  const lineH = Math.round(fontSize * 1.15);

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for(let i=0;i<lines.length;i++){
    ctx.fillText(lines[i], left + pad + 1*DPR, top + pad + i*lineH + 1*DPR);
  }
  ctx.fillStyle = txtCol;
  for(let i=0;i<lines.length;i++){
    ctx.fillText(lines[i], left + pad, top + pad + i*lineH);
  }

  if(secret){
    ctx.fillStyle = '#ffccd5';
    ctx.fillText('❤', left + w - pad - (12 * DPR), top + h - pad - (12 * DPR));
  }

  ctx.globalAlpha = 1;
}

function wrapText(txt, maxChars){
  if(txt.length <= maxChars) return [txt];
  const words = txt.split(' ');
  const lines = [];
  let cur = '';
  words.forEach(w=>{
    if((cur + ' ' + w).trim().length <= maxChars){
      cur = (cur + ' ' + w).trim();
    } else {
      if(cur) lines.push(cur);
      cur = w;
    }
  });
  if(cur) lines.push(cur);
  return lines;
}

function drawTextPixel(x,y,text,color){
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  const fontSize = Math.max(12, Math.round(14 * DPR));
  ctx.font = `${fontSize}px monospace`;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillText(text, x + 1*DPR, y + 1*DPR);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// Silhouette drawing (two people)
function drawSilhouette(){
  const baseX = W()/2;
  const baseY = H() - 28*DPR;
  ctx.globalCompositeOperation = 'source-over';
  const col = '#0b0610';
  rect(baseX - 44*DPR, baseY - 30*DPR, 10*DPR, 10*DPR, col);
  rect(baseX - 50*DPR, baseY - 20*DPR, 20*DPR, 8*DPR, col);
  rect(baseX - 52*DPR, baseY - 12*DPR, 10*DPR, 18*DPR, col);
  rect(baseX + 28*DPR, baseY - 36*DPR, 12*DPR, 12*DPR, col);
  rect(baseX + 20*DPR, baseY - 24*DPR, 24*DPR, 10*DPR, col);
  rect(baseX + 26*DPR, baseY - 12*DPR, 10*DPR, 22*DPR, col);
  rect(baseX - 80*DPR, baseY + 6*DPR, 160*DPR, 6*DPR, '#112030');
  rect(baseX - 80*DPR, baseY + 12*DPR, 160*DPR, 4*DPR, '#0d1a2a');
}

// Start audio on first interaction (mobile)
window.addEventListener('pointerdown', async function once(){
  await resumeAudio();
  window.removeEventListener('pointerdown', once);
});

// Re-seed stars on orientation change
window.matchMedia('(orientation: portrait)').addEventListener('change', ()=>{
  seedStars();
  seedClouds();
  makeConstellations();
});

/* Splash and start-control logic */
const splash = document.getElementById('splash');
const startBtn = document.getElementById('startBtn');
let sceneStarted = false;
let phraseTimer = null;

if(startBtn){
  startBtn.addEventListener('click', async ()=>{
    // hide splash, start audio and phrase emissions
    splash.style.display = 'none';
    await resumeAudio();
    playClick();
    sceneStarted = true;

    // initial highlight/dialog like ViVi did
    const x = W()*0.5;
    const y = H()*0.26;
    dialogues.push({x, y: y - 30*DPR, text: "Es imposible describir lo especial que eres, pero para que entiendas, esta es una pequeña muestra de los que la gente siente cuando te ve", start: performance.now(), star: null, secret: false});
    for(let i=0;i<36;i++){
      particles.push({
        x: x + rand(-80,80)*DPR,
        y: y + rand(-24,24)*DPR,
        vx: rand(-0.6,0.6),
        vy: rand(-1.6,-0.2),
        life: rand(500,1100),
        age:0,
        size: Math.random()<0.6?1:2,
        glow: 0.6 + Math.random()*0.6
      });
    }
    const origR = moon.r;
    moon.r = Math.round(origR * 1.22);
    setTimeout(()=> moon.r = origR, 900);

    // start periodic romantic phrases showing up
    if(phraseTimer) clearInterval(phraseTimer);
    phraseTimer = setInterval(()=>{
      if(Math.random() < 0.9){ // frequent but slightly random
        const px = rand(0.12*W(), 0.88*W());
        const py = rand(0.18*H(), 0.62*H());
        dialogues.push({x: px, y: py, text: choose(romanticPhrases), start: performance.now(), star: null, secret: Math.random() < 0.18});
      }
    }, 2800 + Math.random()*1600);
  });
}

// Keep ViVi button as quick trigger for the message if needed
const viviText = "Es imposible describir lo especial que eres, pero para que entiendas, esta es una pequeña muestra de cielo muestra de como te ves";
const viviBtn = document.getElementById('viviBtn');
if(viviBtn){
  viviBtn.addEventListener('click', async ()=>{
    if(splash && splash.style.display !== 'none'){
      // if splash still visible, simulate pressing start
      startBtn.click();
      return;
    }
    await resumeAudio();
    playClick();
    const x = W()*0.5;
    const y = H()*0.26;
    dialogues.push({x, y: y - 30*DPR, text: viviText, start: performance.now(), star: null, secret: false});
    for(let i=0;i<36;i++){
      particles.push({
        x: x + rand(-80,80)*DPR,
        y: y + rand(-24,24)*DPR,
        vx: rand(-0.6,0.6),
        vy: rand(-1.6,-0.2),
        life: rand(500,1100),
        age:0,
        size: Math.random()<0.6?1:2,
        glow: 0.6 + Math.random()*0.6
      });
    }
    const origR = moon.r;
    moon.r = Math.round(origR * 1.22);
    setTimeout(()=> moon.r = origR, 900);
  });
}

// Resize-aware: if canvas dims change, reposition seeds
addEventListener('resize', ()=>{
  seedStars();
  seedClouds();
  makeConstellations();
});

// End of file.