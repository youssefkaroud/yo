/**
 * engine/sky.mjs
 * Procedural Mediterranean Sky, Celestial Bodies, Coastal Horizon & Weather Particle Shader
 */

const SKY_PALETTES = {
  DAWN: {
    top: '#1e1b4b', mid: '#701a75', horizon: '#fb923c',
    seaTop: '#312e81', seaBot: '#0f172a',
    sunColor: '#fde047', sunGlow: '#f97316',
    cloudMain: '#fbcfe8', cloudShadow: '#831843', starOpacity: 0.35
  },
  DAY: {
    top: '#0284c7', mid: '#38bdf8', horizon: '#bae6fd',
    seaTop: '#0369a1', seaBot: '#0c4a6e',
    sunColor: '#fef08a', sunGlow: '#fde047',
    cloudMain: '#ffffff', cloudShadow: '#cbd5e1', starOpacity: 0
  },
  GOLDEN_HOUR: {
    top: '#1e3a8a', mid: '#c2410c', horizon: '#facc15',
    seaTop: '#9a3412', seaBot: '#1e1b4b',
    sunColor: '#fef08a', sunGlow: '#ea580c',
    cloudMain: '#fed7aa', cloudShadow: '#9a3412', starOpacity: 0.15
  },
  DUSK: {
    top: '#090d16', mid: '#311042', horizon: '#be185d',
    seaTop: '#1e1b4b', seaBot: '#020617',
    sunColor: '#f43f5e', sunGlow: '#881337',
    cloudMain: '#86198f', cloudShadow: '#3b0764', starOpacity: 0.65
  },
  NIGHT: {
    top: '#02040a', mid: '#090f1f', horizon: '#172554',
    seaTop: '#081226', seaBot: '#020409',
    sunColor: '#f8fafc', sunGlow: '#94a3b8',
    cloudMain: '#1e293b', cloudShadow: '#090d16', starOpacity: 1.0
  },
  STORM: {
    top: '#090a0f', mid: '#181c26', horizon: '#2d3545',
    seaTop: '#111827', seaBot: '#030712',
    sunColor: '#64748b', sunGlow: '#334155',
    cloudMain: '#334155', cloudShadow: '#0f172a', starOpacity: 0.05
  }
};

function el(tag, attrs = {}, children = '') {
  const attrStr = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ' ' + k + '="' + v + '"')
    .join('');
  return children === '' || children === null
    ? '\x3c' + tag + attrStr + '/\x3e'
    : '\x3c' + tag + attrStr + '\x3e' + children + '\x3c/' + tag + '\x3e';
}

function createSeededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildSkyDefs(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);

  return [
    el('linearGradient', { id: 'skyGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.top }),
      el('stop', { offset: '55%', 'stop-color': pal.mid }),
      el('stop', { offset: '100%', 'stop-color': pal.horizon })
    ].join('')),
    el('linearGradient', { id: 'seaGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.seaTop }),
      el('stop', { offset: '100%', 'stop-color': pal.seaBot })
    ].join('')),
    el('radialGradient', { id: 'celestialGlow', cx: '50%', cy: '50%', r: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.75' }),
      el('stop', { offset: '45%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.22' }),
      el('stop', { offset: '100%', 'stop-color': pal.sunGlow, 'stop-opacity': '0' })
    ].join('')),
    el('linearGradient', { id: 'lighthouseBeam', x1: '0%', y1: '50%', x2: '100%', y2: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': '0.65' }),
      el('stop', { offset: '100%', 'stop-color': '#fef08a', 'stop-opacity': '0' })
    ].join('')),
    el('clipPath', { id: 'windowViewport' },
      el('rect', { x: 64, y: 48, width: 532, height: 312, rx: 6 })
    )
  ].join('\n');
}

export function buildSkyStyles() {
  return [
    '@keyframes twinkle { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.2; } }',
    '@keyframes shootStar { 0% { transform: translate(0, 0); opacity: 0; } 5% { opacity: 1; } 18% { transform: translate(-220px, 110px); opacity: 0; } 100% { transform: translate(-220px, 110px); opacity: 0; } }',
    '@keyframes driftSlow { 0% { transform: translateX(-140px); } 100% { transform: translateX(640px); } }',
    '@keyframes driftFast { 0% { transform: translateX(-180px); } 100% { transform: translateX(660px); } }',
    '@keyframes rainFall { 0% { transform: translate(0, -40px); opacity: 0; } 15% { opacity: 0.75; } 85% { opacity: 0.75; } 100% { transform: translate(-45px, 340px); opacity: 0; } }',
    '@keyframes lightningFlash { 0%, 91%, 95%, 100% { opacity: 0; } 92%, 94% { opacity: 0.85; } 93% { opacity: 0.15; } }',
    '@keyframes waveShimmer { 0%, 100% { transform: translateX(0px); opacity: 0.7; } 50% { transform: translateX(8px); opacity: 0.25; } }',
    '@keyframes beamSweep { 0%, 100% { opacity: 0.55; } 50% { opacity: 0.12; } }'
  ].join('\n');
}

export function renderSkyAndHorizon(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);
  const rng = createSeededRandom(20261224 + env.weatherCode * 17);
  const layers = new Array();

  layers.push(el('rect', { x: 64, y: 48, width: 532, height: 225, fill: 'url(#skyGrad)' }));

  if (pal.starOpacity > 0) {
    layers.push(renderStarfield(rng, pal.starOpacity));
    if (env.solarPhase === 'NIGHT' && !isStorm) {
      layers.push(renderShootingStars());
    }
  }

  if (!isStorm) {
    if (env.isDay || env.solarPhase === 'DAWN' || env.solarPhase === 'GOLDEN_HOUR') {
      layers.push(renderPixelSun(env.solarPhase, pal));
    } else {
      layers.push(renderPixelMoon(env.moonPhase, pal));
    }
  }

  if (env.cloudDensity > 0.08) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'BACK'));
  }

  layers.push(renderMediterraneanSea(rng, pal, env));
  layers.push(renderSousseCoastline(env));

  if (env.cloudDensity > 0.25) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'FRONT'));
  }

  if (env.rainIntensity > 0) {
    layers.push(renderRainParticles(rng, env.rainIntensity));
  }
  if (env.hasLightning) {
    layers.push(renderLightningBolts());
  }

  return el('g', { id: 'exterior-world', 'clip-path': 'url(#windowViewport)' }, layers.join('\n'));
}

function renderStarfield(rng, opacityMultiplier) {
  const starColors = ['#ffffff', '#bae6fd', '#fef08a', '#e9d5ff'];
  const stars = new Array();

  for (let i = 0; i < 85; i++) {
    const x = Math.floor(70 + rng() * 520);
    const y = Math.floor(54 + rng() * 195);
    const size = rng() > 0.82 ? 3 : 2;
    const color = starColors[Math.floor(rng() * starColors.length)];
    const dur = (2.2 + rng() * 3.8).toFixed(2);
    const delay = (rng() * 4).toFixed(2);
    const baseOp = ((0.4 + rng() * 0.6) * opacityMultiplier).toFixed(2);
    const animStyle = 'animation: twinkle ' + dur + 's infinite ' + delay + 's;';

    if (size === 3) {
      stars.push(el('g', { opacity: baseOp, style: animStyle },
        el('rect', { x: x, y: y - 2, width: 2, height: 6, fill: color }) +
        el('rect', { x: x - 2, y: y, width: 6, height: 2, fill: color })
      ));
    } else {
      stars.push(el('rect', {
        x: x, y: y, width: size, height: size, fill: color, opacity: baseOp, style: animStyle
      }));
    }
  }
  return el('g', { id: 'starfield' }, stars.join(''));
}

function renderShootingStars() {
  return el('g', { id: 'shooting-stars' }, [
    el('g', { style: 'animation: shootStar 11s infinite 2s;' }, [
      el('rect', { x: 520, y: 75, width: 4, height: 4, fill: '#ffffff' }),
      el('rect', { x: 524, y: 73, width: 6, height: 2, fill: '#bae6fd', opacity: '0.8' }),
      el('rect', { x: 530, y: 70, width: 8, height: 2, fill: '#38bdf8', opacity: '0.4' })
    ].join('')),
    el('g', { style: 'animation: shootStar 17s infinite 9s;' }, [
      el('rect', { x: 410, y: 64, width: 4, height: 4, fill: '#fef08a' }),
      el('rect', { x: 414, y: 62, width: 8, height: 2, fill: '#fde047', opacity: '0.6' })
    ].join(''))
  ].join(''));
}

function renderPixelSun(solarPhase, pal) {
  let cx = 460;
  let cy = 115;
  if (solarPhase === 'DAWN') { cx = 490; cy = 235; }
  else if (solarPhase === 'GOLDEN_HOUR') { cx = 165; cy = 232; }

  return el('g', { id: 'pixel-sun' }, [
    el('circle', { cx: cx, cy: cy, r: 72, fill: 'url(#celestialGlow)' }),
    el('rect', { x: cx - 14, y: cy - 22, width: 28, height: 44, fill: pal.sunColor }),
    el('rect', { x: cx - 22, y: cy - 14, width: 44, height: 28, fill: pal.sunColor }),
    el('rect', { x: cx - 18, y: cy - 18, width: 36, height: 36, fill: pal.sunColor }),
    el('rect', { x: cx - 12, y: cy - 12, width: 24, height: 24, fill: '#ffffff', opacity: '0.55' })
  ].join(''));
}

function renderPixelMoon(moonPhase, pal) {
  const cx = 485;
  const cy = 104;
  const illum = 1 - Math.abs(moonPhase - 0.5) * 2;
  const shadowShift = Math.round((moonPhase < 0.5 ? -1 : 1) * illum * 34);

  return el('g', { id: 'pixel-moon' }, [
    el('circle', { cx: cx, cy: cy, r: 58, fill: 'url(#celestialGlow)' }),
    el('rect', { x: cx - 12, y: cy - 20, width: 24, height: 40, fill: '#f8fafc' }),
    el('rect', { x: cx - 20, y: cy - 12, width: 40, height: 24, fill: '#f8fafc' }),
    el('rect', { x: cx - 16, y: cy - 16, width: 32, height: 32, fill: '#f8fafc' }),
    el('rect', { x: cx - 8, y: cy - 8, width: 6, height: 6, fill: '#cbd5e1' }),
    el('rect', { x: cx + 4, y: cy + 2, width: 8, height: 6, fill: '#cbd5e1' }),
    el('rect', { x: cx - 4, y: cy + 8, width: 4, height: 4, fill: '#94a3b8' }),
    illum < 0.92
      ? el('rect', { x: cx - 22 + shadowShift, y: cy - 22, width: 44, height: 44, fill: pal.top, opacity: '0.92' })
      : ''
  ].join(''));
}

function renderClouds(rng, density, pal, depth) {
  const count = Math.max(2, Math.round(density * (depth === 'FRONT' ? 5 : 4)));
  const clouds = new Array();

  for (let i = 0; i < count; i++) {
    const startX = Math.floor(rng() * 480);
    const y = depth === 'FRONT' ? Math.floor(85 + rng() * 95) : Math.floor(62 + rng() * 85);
    const w = depth === 'FRONT' ? Math.floor(96 + rng() * 64) : Math.floor(68 + rng() * 48);
const h = depth === 'FRONT' ? 22 : 14;
const dur = depth === 'FRONT' ? Math.floor(42 + rng() * 24) : Math.floor(75 + rng() * 35);
const anim = depth === 'FRONT' ? 'driftFast' : 'driftSlow';
const op = depth === 'FRONT' ? '0.92' : '0.62';
const delaySec = Math.floor(rng() * dur);
const styleStr = 'animation: ' + anim + ' ' + dur + 's linear infinite -' + delaySec + 's;';
clouds.push(el('g', { opacity: op, style: styleStr }, [
el('rect', { x: startX, y: y + Math.floor(h * 0.45), width: w, height: Math.floor(h * 0.55), fill: pal.cloudShadow }),
el('rect', { x: startX + 6, y: y + Math.floor(h * 0.2), width: w - 12, height: Math.floor(h * 0.65), fill: pal.cloudMain }),
el('rect', { x: startX + Math.floor(w * 0.18), y: y, width: Math.floor(w * 0.34), height: Math.floor(h * 0.45), fill: pal.cloudMain }),
el('rect', { x: startX + Math.floor(w * 0.48), y: y + 3, width: Math.floor(w * 0.28), height: Math.floor(h * 0.4), fill: pal.cloudMain })
].join('')));
}
return el('g', { id: 'clouds-' + depth.toLowerCase() }, clouds.join('\n'));
}
function renderMediterraneanSea(rng, pal, env) {
const waves = new Array();
const shimmerColor = env.isDay ? '#e0f2fe' : '#38bdf8';
for (let i = 0; i < 36; i++) {
const wx = Math.floor(72 + rng() * 500);
const wy = Math.floor(274 + rng() * 80);
const ww = Math.floor(12 + rng() * 26);
const dur = (2.4 + rng() * 2.6).toFixed(2);
const delay = (rng() * 3).toFixed(2);
const styleStr = 'animation: waveShimmer ' + dur + 's ease-in-out infinite ' + delay + 's;';
waves.push(el('rect', {
x: wx, y: wy, width: ww, height: 2, fill: shimmerColor, style: styleStr
}));
}
const refX = env.solarPhase === 'GOLDEN_HOUR' ? 155 : 472;
const refColor = env.isDay ? pal.sunColor : '#bae6fd';
const reflections = new Array();
for (let row = 0; row < 12; row++) {
const ry = 272 + row * 7;
const rw = Math.max(8, 38 - row * 2 + (row % 2 === 0 ? 6 : -4));
const rx = refX - Math.floor(rw / 2) + (row % 2 === 0 ? 3 : -3);
reflections.push(el('rect', {
x: rx, y: ry, width: rw, height: 3, fill: refColor,
opacity: (0.55 - row * 0.035).toFixed(2)
}));
}
return el('g', { id: 'mediterranean-sea' }, [
el('rect', { x: 64, y: 268, width: 532, height: 92, fill: 'url(#seaGrad)' }),
el('rect', { x: 64, y: 268, width: 532, height: 2, fill: pal.horizon, opacity: '0.65' }),
reflections.join('\n'),
waves.join('\n')
].join('\n'));
}
function renderSousseCoastline(env) {
const silhouette = env.isDay ? '#1e293b' : '#050811';
const windowLight = env.isDay ? '#334155' : '#fde047';
return el('g', { id: 'sousse-coastline' }, [
el('rect', { x: 64, y: 262, width: 210, height: 8, fill: silhouette }),
el('rect', { x: 274, y: 265, width: 45, height: 5, fill: silhouette }),
el('rect', { x: 256, y: 232, width: 12, height: 30, fill: '#e2e8f0' }),
el('rect', { x: 256, y: 240, width: 12, height: 6, fill: '#ef4444' }),
el('rect', { x: 256, y: 252, width: 12, height: 6, fill: '#ef4444' }),
el('rect', { x: 254, y: 224, width: 16, height: 8, fill: '#0f172a' }),
el('rect', { x: 258, y: 226, width: 8, height: 4, fill: '#fef08a' }),
el('polygon', { points: '252,224 262,217 272,224', fill: '#ef4444' }),
!env.isDay
? el('polygon', {
points: '266,227 596,185 596,255',
fill: 'url(#lighthouseBeam)',
style: 'transform-origin: 266px 227px; animation: beamSweep 7s ease-in-out infinite;'
})
: '',
el('rect', { x: 64, y: 246, width: 68, height: 16, fill: silhouette }),
el('rect', { x: 68, y: 242, width: 8, height: 4, fill: silhouette }),
el('rect', { x: 84, y: 242, width: 8, height: 4, fill: silhouette }),
el('rect', { x: 100, y: 242, width: 8, height: 4, fill: silhouette }),
el('rect', { x: 116, y: 242, width: 8, height: 4, fill: silhouette }),
el('rect', { x: 136, y: 224, width: 22, height: 24, fill: silhouette }),
el('rect', { x: 141, y: 214, width: 12, height: 10, fill: silhouette }),
el('rect', { x: 78, y: 253, width: 3, height: 3, fill: windowLight }),
el('rect', { x: 96, y: 255, width: 3, height: 3, fill: windowLight }),
el('rect', { x: 122, y: 252, width: 3, height: 3, fill: windowLight }),
el('rect', { x: 145, y: 232, width: 4, height: 4, fill: windowLight }),
el('rect', { x: 184, y: 232, width: 4, height: 16, fill: silhouette }),
el('rect', { x: 174, y: 228, width: 24, height: 3, fill: silhouette }),
el('rect', { x: 176, y: 225, width: 20, height: 3, fill: silhouette }),
el('rect', { x: 172, y: 231, width: 6, height: 3, fill: silhouette }),
el('rect', { x: 194, y: 231, width: 6, height: 3, fill: silhouette })
].join('\n'));
}
function renderRainParticles(rng, intensity) {
const dropCount = Math.floor(35 + intensity * 85);
const drops = new Array();
for (let i = 0; i < dropCount; i++) {
const x = Math.floor(70 + rng() * 560);
const len = Math.floor(10 + rng() * 14);
const dur = (0.55 + rng() * 0.45).toFixed(2);
const delay = (rng() * 1.5).toFixed(2);
const styleStr = 'animation: rainFall ' + dur + 's linear infinite ' + delay + 's;';
drops.push(el('line', {
x1: x, y1: 40, x2: x - 5, y2: 40 + len,
stroke: '#93c5fd', 'stroke-width': '1.5', style: styleStr
}));
}
return el('g', { id: 'rain-layer', opacity: '0.75' }, drops.join(''));
}
function renderLightningBolts() {
return el('g', { id: 'lightning-layer', style: 'animation: lightningFlash 8s infinite;' }, [
el('rect', { x: 64, y: 48, width: 532, height: 225, fill: '#e0f2fe', opacity: '0.35' }),
el('polyline', {
points: '420,48 402,105 424,112 392,185 412,190 385,255',
fill: 'none', stroke: '#ffffff', 'stroke-width': '3'
})
].join('\n'));
}
