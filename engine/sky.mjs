/**
 * engine/sky.mjs
 * Gulf of Tunis & Sidi Bou Said Cliffside Panorama, Celestial Bodies & Maritime Traffic
 */

const SKY_PALETTES = {
  DAWN: {
    top: '#17153b', mid: '#581c87', horizon: '#f97316',
    seaTop: '#1e1b4b', seaBot: '#090d16',
    mountainFar: '#2e1065', mountainNear: '#1e1b4b',
    sunColor: '#fef08a', sunGlow: '#fb923c',
    cloudMain: '#fbcfe8', cloudShadow: '#701a75', starOpacity: 0.35
  },
  DAY: {
    top: '#0369a1', mid: '#0ea5e9', horizon: '#bae6fd',
    seaTop: '#0284c7', seaBot: '#082f49',
    mountainFar: '#38bdf8', mountainNear: '#0369a1',
    sunColor: '#fef9c3', sunGlow: '#fde047',
    cloudMain: '#f8fafc', cloudShadow: '#cbd5e1', starOpacity: 0
  },
  GOLDEN_HOUR: {
    top: '#1e3a8a', mid: '#b45309', horizon: '#fde047',
    seaTop: '#9a3412', seaBot: '#0f172a',
    mountainFar: '#7c2d12', mountainNear: '#451a03',
    sunColor: '#fef08a', sunGlow: '#ea580c',
    cloudMain: '#fed7aa', cloudShadow: '#9a3412', starOpacity: 0.15
  },
  DUSK: {
    top: '#060913', mid: '#2e1065', horizon: '#9d174d',
    seaTop: '#172554', seaBot: '#02040a',
    mountainFar: '#1e1b4b', mountainNear: '#090d16',
    sunColor: '#f43f5e', sunGlow: '#881337',
    cloudMain: '#701a75', cloudShadow: '#2e1065', starOpacity: 0.65
  },
  NIGHT: {
    top: '#020308', mid: '#070d1c', horizon: '#1e3a8a',
    seaTop: '#060f21', seaBot: '#010308',
    mountainFar: '#0f172a', mountainNear: '#050811',
    sunColor: '#f8fafc', sunGlow: '#94a3b8',
    cloudMain: '#1e293b', cloudShadow: '#090d16', starOpacity: 1.0
  },
  STORM: {
    top: '#07090e', mid: '#141822', horizon: '#283040',
    seaTop: '#0f172a', seaBot: '#02040a',
    mountainFar: '#1e293b', mountainNear: '#090d16',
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
      el('stop', { offset: '58%', 'stop-color': pal.mid }),
      el('stop', { offset: '100%', 'stop-color': pal.horizon })
    ].join('')),
    el('linearGradient', { id: 'seaGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.seaTop }),
      el('stop', { offset: '100%', 'stop-color': pal.seaBot })
    ].join('')),
    el('radialGradient', { id: 'celestialGlow', cx: '50%', cy: '50%', r: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.7' }),
      el('stop', { offset: '45%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.2' }),
      el('stop', { offset: '100%', 'stop-color': pal.sunGlow, 'stop-opacity': '0' })
    ].join('')),
    el('linearGradient', { id: 'lighthouseBeam', x1: '0%', y1: '50%', x2: '100%', y2: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': '0.55' }),
      el('stop', { offset: '100%', 'stop-color': '#fef08a', 'stop-opacity': '0' })
    ].join('')),
    el('clipPath', { id: 'windowViewport' },
      el('rect', { x: 56, y: 44, width: 544, height: 320, rx: 4 })
    )
  ].join('\n');
}

export function buildSkyStyles() {
  return [
    '@keyframes twinkle { 0%, 100% { opacity: 0.9; } 50% { opacity: 0.15; } }',
    '@keyframes shootStar { 0% { transform: translate(0, 0); opacity: 0; } 4% { opacity: 1; } 16% { transform: translate(-240px, 115px); opacity: 0; } 100% { transform: translate(-240px, 115px); opacity: 0; } }',
    '@keyframes driftSlow { 0% { transform: translateX(-160px); } 100% { transform: translateX(640px); } }',
    '@keyframes driftFast { 0% { transform: translateX(-190px); } 100% { transform: translateX(660px); } }',
    '@keyframes shipSailRight { 0% { transform: translateX(40px); } 100% { transform: translateX(630px); } }',
    '@keyframes yachtSailLeft { 0% { transform: translateX(610px); } 100% { transform: translateX(30px); } }',
    '@keyframes navBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.15; } }',
    '@keyframes rainFall { 0% { transform: translate(0, -40px); opacity: 0; } 15% { opacity: 0.7; } 85% { opacity: 0.7; } 100% { transform: translate(-45px, 340px); opacity: 0; } }',
    '@keyframes lightningFlash { 0%, 91%, 95%, 100% { opacity: 0; } 92%, 94% { opacity: 0.8; } 93% { opacity: 0.15; } }',
    '@keyframes waveShimmer { 0%, 100% { transform: translateX(0px); opacity: 0.65; } 50% { transform: translateX(7px); opacity: 0.2; } }',
    '@keyframes beamSweep { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.08; } }'
  ].join('\n');
}

export function renderSkyAndHorizon(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);
  const rng = createSeededRandom(368065 + env.weatherCode * 19);
  const layers = new Array();

  layers.push(el('rect', { x: 56, y: 44, width: 544, height: 226, fill: 'url(#skyGrad)' }));

  if (pal.starOpacity > 0) {
    layers.push(renderStarfield(rng, pal.starOpacity));
    if (env.solarPhase === 'NIGHT' && !isStorm) {
      layers.push(renderShootingStars());
    }
  }

  if (!isStorm) {
    if (env.isDay || env.solarPhase === 'DAWN' || env.solarPhase === 'GOLDEN_HOUR') {
      layers.push(renderCelestialSun(env.solarPhase, pal));
    } else {
      layers.push(renderCelestialMoon(env.moonPhase, pal));
    }
  }

  if (env.cloudDensity > 0.08) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'BACK'));
  }

  // Distant Jebel Boukornine mountain silhouette across the Gulf of Tunis
  layers.push(renderBoukornineMountains(pal));

  // Gulf of Tunis Sea & Animated Maritime Traffic (Container Ship + Sailboat)
  layers.push(renderGulfOfTunisSea(rng, pal, env));
  layers.push(renderMaritimeVessels(env, isStorm));

  // Foreground Sidi Bou Said Cliffside & Lighthouse
  layers.push(renderSidiBouSaidCliff(env));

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

  for (let i = 0; i < 90; i++) {
    const x = Math.floor(62 + rng() * 530);
    const y = Math.floor(48 + rng() * 192);
    const size = rng() > 0.85 ? 2 : 1.5;
    const color = starColors[Math.floor(rng() * starColors.length)];
    const dur = (2.4 + rng() * 3.8).toFixed(2);
    const delay = (rng() * 4).toFixed(2);
    const baseOp = ((0.35 + rng() * 0.65) * opacityMultiplier).toFixed(2);
    const animStyle = 'animation: twinkle ' + dur + 's infinite ' + delay + 's;';

    stars.push(el('rect', {
      x: x, y: y, width: size, height: size, fill: color, opacity: baseOp, style: animStyle
    }));
  }
  return el('g', { id: 'starfield' }, stars.join(''));
}

function renderShootingStars() {
  return el('g', { id: 'shooting-stars' }, [
    el('g', { style: 'animation: shootStar 12s infinite 2.5s;' }, [
      el('rect', { x: 530, y: 72, width: 3, height: 3, fill: '#ffffff' }),
      el('rect', { x: 533, y: 70, width: 7, height: 1.5, fill: '#bae6fd', opacity: '0.75' }),
      el('rect', { x: 540, y: 68, width: 9, height: 1, fill: '#38bdf8', opacity: '0.35' })
    ].join(''))
  ].join(''));
}

function renderCelestialSun(solarPhase, pal) {
  let cx = 465;
  let cy = 112;
  if (solarPhase === 'DAWN') { cx = 495; cy = 228; }
  else if (solarPhase === 'GOLDEN_HOUR') { cx = 175; cy = 225; }

  return el('g', { id: 'celestial-sun' }, [
    el('circle', { cx: cx, cy: cy, r: 68, fill: 'url(#celestialGlow)' }),
    el('circle', { cx: cx, cy: cy, r: 18, fill: pal.sunColor }),
    el('circle', { cx: cx, cy: cy, r: 13, fill: '#ffffff', opacity: '0.45' })
  ].join(''));
}

function renderCelestialMoon(moonPhase, pal) {
  const cx = 492;
  const cy = 98;
  const illum = 1 - Math.abs(moonPhase - 0.5) * 2;
  const shadowShift = Math.round((moonPhase < 0.5 ? -1 : 1) * illum * 28);

  return el('g', { id: 'celestial-moon' }, [
    el('circle', { cx: cx, cy: cy, r: 52, fill: 'url(#celestialGlow)' }),
    el('circle', { cx: cx, cy: cy, r: 14, fill: '#f8fafc' }),
    el('circle', { cx: cx - 4, cy: cy - 3, r: 2.5, fill: '#cbd5e1' }),
    el('circle', { cx: cx + 4, cy: cy + 3, r: 3, fill: '#cbd5e1' }),
    el('circle', { cx: cx - 2, cy: cy + 6, r: 1.8, fill: '#94a3b8' }),
    illum < 0.92/**
 * engine/sky.mjs
 * Gulf of Tunis & Sidi Bou Said Cliffside Panorama, Celestial Bodies & Maritime Traffic
 */

const SKY_PALETTES = {
  DAWN: {
    top: '#17153b', mid: '#581c87', horizon: '#f97316',
    seaTop: '#1e1b4b', seaBot: '#090d16',
    mountainFar: '#2e1065', mountainNear: '#1e1b4b',
    sunColor: '#fef08a', sunGlow: '#fb923c',
    cloudMain: '#fbcfe8', cloudShadow: '#701a75', starOpacity: 0.35
  },
  DAY: {
    top: '#0369a1', mid: '#0ea5e9', horizon: '#bae6fd',
    seaTop: '#0284c7', seaBot: '#082f49',
    mountainFar: '#38bdf8', mountainNear: '#0369a1',
    sunColor: '#fef9c3', sunGlow: '#fde047',
    cloudMain: '#f8fafc', cloudShadow: '#cbd5e1', starOpacity: 0
  },
  GOLDEN_HOUR: {
    top: '#1e3a8a', mid: '#b45309', horizon: '#fde047',
    seaTop: '#9a3412', seaBot: '#0f172a',
    mountainFar: '#7c2d12', mountainNear: '#451a03',
    sunColor: '#fef08a', sunGlow: '#ea580c',
    cloudMain: '#fed7aa', cloudShadow: '#9a3412', starOpacity: 0.15
  },
  DUSK: {
    top: '#060913', mid: '#2e1065', horizon: '#9d174d',
    seaTop: '#172554', seaBot: '#02040a',
    mountainFar: '#1e1b4b', mountainNear: '#090d16',
    sunColor: '#f43f5e', sunGlow: '#881337',
    cloudMain: '#701a75', cloudShadow: '#2e1065', starOpacity: 0.65
  },
  NIGHT: {
    top: '#020308', mid: '#070d1c', horizon: '#1e3a8a',
    seaTop: '#060f21', seaBot: '#010308',
    mountainFar: '#0f172a', mountainNear: '#050811',
    sunColor: '#f8fafc', sunGlow: '#94a3b8',
    cloudMain: '#1e293b', cloudShadow: '#090d16', starOpacity: 1.0
  },
  STORM: {
    top: '#07090e', mid: '#141822', horizon: '#283040',
    seaTop: '#0f172a', seaBot: '#02040a',
    mountainFar: '#1e293b', mountainNear: '#090d16',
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
      el('stop', { offset: '58%', 'stop-color': pal.mid }),
      el('stop', { offset: '100%', 'stop-color': pal.horizon })
    ].join('')),
    el('linearGradient', { id: 'seaGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.seaTop }),
      el('stop', { offset: '100%', 'stop-color': pal.seaBot })
    ].join('')),
    el('radialGradient', { id: 'celestialGlow', cx: '50%', cy: '50%', r: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.7' }),
      el('stop', { offset: '45%', 'stop-color': pal.sunGlow, 'stop-opacity': '0.2' }),
      el('stop', { offset: '100%', 'stop-color': pal.sunGlow, 'stop-opacity': '0' })
    ].join('')),
    el('linearGradient', { id: 'lighthouseBeam', x1: '0%', y1: '50%', x2: '100%', y2: '50%' }, [
      el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': '0.55' }),
      el('stop', { offset: '100%', 'stop-color': '#fef08a', 'stop-opacity': '0' })
    ].join('')),
    el('clipPath', { id: 'windowViewport' },
      el('rect', { x: 56, y: 44, width: 544, height: 320, rx: 4 })
    )
  ].join('\n');
}

export function buildSkyStyles() {
  return [
    '@keyframes twinkle { 0%, 100% { opacity: 0.9; } 50% { opacity: 0.15; } }',
    '@keyframes shootStar { 0% { transform: translate(0, 0); opacity: 0; } 4% { opacity: 1; } 16% { transform: translate(-240px, 115px); opacity: 0; } 100% { transform: translate(-240px, 115px); opacity: 0; } }',
    '@keyframes driftSlow { 0% { transform: translateX(-160px); } 100% { transform: translateX(640px); } }',
    '@keyframes driftFast { 0% { transform: translateX(-190px); } 100% { transform: translateX(660px); } }',
    '@keyframes shipSailRight { 0% { transform: translateX(40px); } 100% { transform: translateX(630px); } }',
    '@keyframes yachtSailLeft { 0% { transform: translateX(610px); } 100% { transform: translateX(30px); } }',
    '@keyframes navBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.15; } }',
    '@keyframes rainFall { 0% { transform: translate(0, -40px); opacity: 0; } 15% { opacity: 0.7; } 85% { opacity: 0.7; } 100% { transform: translate(-45px, 340px); opacity: 0; } }',
    '@keyframes lightningFlash { 0%, 91%, 95%, 100% { opacity: 0; } 92%, 94% { opacity: 0.8; } 93% { opacity: 0.15; } }',
    '@keyframes waveShimmer { 0%, 100% { transform: translateX(0px); opacity: 0.65; } 50% { transform: translateX(7px); opacity: 0.2; } }',
    '@keyframes beamSweep { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.08; } }'
  ].join('\n');
}

export function renderSkyAndHorizon(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);
  const rng = createSeededRandom(368065 + env.weatherCode * 19);
  const layers = new Array();

  layers.push(el('rect', { x: 56, y: 44, width: 544, height: 226, fill: 'url(#skyGrad)' }));

  if (pal.starOpacity > 0) {
    layers.push(renderStarfield(rng, pal.starOpacity));
    if (env.solarPhase === 'NIGHT' && !isStorm) {
      layers.push(renderShootingStars());
    }
  }

  if (!isStorm) {
    if (env.isDay || env.solarPhase === 'DAWN' || env.solarPhase === 'GOLDEN_HOUR') {
      layers.push(renderCelestialSun(env.solarPhase, pal));
    } else {
      layers.push(renderCelestialMoon(env.moonPhase, pal));
    }
  }

  if (env.cloudDensity > 0.08) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'BACK'));
  }

  // Distant Jebel Boukornine mountain silhouette across the Gulf of Tunis
  layers.push(renderBoukornineMountains(pal));

  // Gulf of Tunis Sea & Animated Maritime Traffic (Container Ship + Sailboat)
  layers.push(renderGulfOfTunisSea(rng, pal, env));
  layers.push(renderMaritimeVessels(env, isStorm));

  // Foreground Sidi Bou Said Cliffside & Lighthouse
  layers.push(renderSidiBouSaidCliff(env));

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

  for (let i = 0; i < 90; i++) {
    const x = Math.floor(62 + rng() * 530);
    const y = Math.floor(48 + rng() * 192);
    const size = rng() > 0.85 ? 2 : 1.5;
    const color = starColors[Math.floor(rng() * starColors.length)];
    const dur = (2.4 + rng() * 3.8).toFixed(2);
    const delay = (rng() * 4).toFixed(2);
    const baseOp = ((0.35 + rng() * 0.65) * opacityMultiplier).toFixed(2);
    const animStyle = 'animation: twinkle ' + dur + 's infinite ' + delay + 's;';

    stars.push(el('rect', {
      x: x, y: y, width: size, height: size, fill: color, opacity: baseOp, style: animStyle
    }));
  }
  return el('g', { id: 'starfield' }, stars.join(''));
}

function renderShootingStars() {
  return el('g', { id: 'shooting-stars' }, [
    el('g', { style: 'animation: shootStar 12s infinite 2.5s;' }, [
      el('rect', { x: 530, y: 72, width: 3, height: 3, fill: '#ffffff' }),
      el('rect', { x: 533, y: 70, width: 7, height: 1.5, fill: '#bae6fd', opacity: '0.75' }),
      el('rect', { x: 540, y: 68, width: 9, height: 1, fill: '#38bdf8', opacity: '0.35' })
    ].join(''))
  ].join(''));
}

function renderCelestialSun(solarPhase, pal) {
  let cx = 465;
  let cy = 112;
  if (solarPhase === 'DAWN') { cx = 495; cy = 228; }
  else if (solarPhase === 'GOLDEN_HOUR') { cx = 175; cy = 225; }

  return el('g', { id: 'celestial-sun' }, [
    el('circle', { cx: cx, cy: cy, r: 68, fill: 'url(#celestialGlow)' }),
    el('circle', { cx: cx, cy: cy, r: 18, fill: pal.sunColor }),
    el('circle', { cx: cx, cy: cy, r: 13, fill: '#ffffff', opacity: '0.45' })
  ].join(''));
}

function renderCelestialMoon(moonPhase, pal) {
  const cx = 492;
  const cy = 98;
  const illum = 1 - Math.abs(moonPhase - 0.5) * 2;
  const shadowShift = Math.round((moonPhase < 0.5 ? -1 : 1) * illum * 28);

  return el('g', { id: 'celestial-moon' }, [
    el('circle', { cx: cx, cy: cy, r: 52, fill: 'url(#celestialGlow)' }),
    el('circle', { cx: cx, cy: cy, r: 14, fill: '#f8fafc' }),
    el('circle', { cx: cx - 4, cy: cy - 3, r: 2.5, fill: '#cbd5e1' }),
    el('circle', { cx: cx + 4, cy: cy + 3, r: 3, fill: '#cbd5e1' }),
    el('circle', { cx: cx - 2, cy: cy + 6, r: 1.8, fill: '#94a3b8' }),
    illum < 0.92? el('circle', { cx: cx + shadowShift, cy: cy, r: 15, fill: pal.top, opacity: '0.92' })
: ''
].join(''));
}
function renderBoukornineMountains(pal) {
return el('g', { id: 'boukornine-ridge' }, [
// Far ridge across the Gulf of Tunis
el('polygon', {
points: '260,268 320,248 365,254 415,236 452,244 485,239 545,256 600,262 600,268',
fill: pal.mountainFar, opacity: '0.75'
}),
// Near twin-peaked Jebel Boukornine silhouette
el('polygon', {
points: '330,268 395,244 422,251 446,241 510,263 565,268',
fill: pal.mountainNear, opacity: '0.9'
})
].join('\n'));
}
function renderGulfOfTunisSea(rng, pal, env) {
const waves = new Array();
const shimmerColor = env.isDay ? '#e0f2fe' : '#38bdf8';
for (let i = 0; i < 42; i++) {
const wx = Math.floor(64 + rng() * 515);
const wy = Math.floor(272 + rng() * 88);
const ww = Math.floor(10 + rng() * 24);
const dur = (2.5 + rng() * 2.8).toFixed(2);
const delay = (rng() * 3).toFixed(2);
const styleStr = 'animation: waveShimmer ' + dur + 's ease-in-out infinite ' + delay + 's;';
waves.push(el('rect', {
x: wx, y: wy, width: ww, height: 1.5, fill: shimmerColor, style: styleStr
}));
}
const refX = env.solarPhase === 'GOLDEN_HOUR' ? 165 : 485;
const refColor = env.isDay ? pal.sunColor : '#bae6fd';
const reflections = new Array();
for (let row = 0; row < 12; row++) {
const ry = 271 + row * 7;
const rw = Math.max(6, 34 - row * 2 + (row % 2 === 0 ? 5 : -3));
const rx = refX - Math.floor(rw / 2) + (row % 2 === 0 ? 2 : -2);
reflections.push(el('rect', {
x: rx, y: ry, width: rw, height: 2.5, fill: refColor,
opacity: (0.5 - row * 0.032).toFixed(2)
}));
}
return el('g', { id: 'gulf-of-tunis-sea' }, [
el('rect', { x: 56, y: 268, width: 544, height: 96, fill: 'url(#seaGrad)' }),
el('rect', { x: 56, y: 268, width: 544, height: 1.5, fill: pal.horizon, opacity: '0.6' }),
reflections.join('\n'),
waves.join('\n')
].join('\n'));
}
function renderMaritimeVessels(env, isStorm) {
if (isStorm) return '';
const hullDark = env.isDay ? '#0f172a' : '#020617';
const sailColor = env.isDay ? '#f8fafc' : '#94a3b8';
return el('g', { id: 'maritime-traffic' }, [
// 1. Distant Cargo Ship / Rades Ferry moving right along horizon (y: 265)
el('g', { style: 'animation: shipSailRight 110s linear infinite -25s;' }, [
el('polygon', { points: '0,268 4,263 44,263 48,268', fill: hullDark }),
el('rect', { x: 8, y: 259, width: 10, height: 4, fill: '#991b1b' }),
el('rect', { x: 19, y: 259, width: 10, height: 4, fill: '#1d4ed8' }),
el('rect', { x: 32, y: 256, width: 7, height: 7, fill: '#cbd5e1' }),
// Deck & Navigation Lights
el('rect', { x: 10, y: 265, width: 2, height: 1.5, fill: '#fef08a' }),
el('rect', { x: 22, y: 265, width: 2, height: 1.5, fill: '#fef08a' }),
el('rect', { x: 34, y: 265, width: 2, height: 1.5, fill: '#fef08a' }),
el('circle', { cx: 35, cy: 254, r: 1.5, fill: '#ef4444', style: 'animation: navBlink 1.8s infinite;' })
].join('')),
// 2. Closer Mediterranean Sailboat gliding left across the bay (y: 292)
el('g', { style: 'animation: yachtSailLeft 85s linear infinite -15s;' }, [
// Sleek Hull & Water Wake
el('polygon', { points: '0,296 5,300 32,300 36,296', fill: '#f8fafc' }),
el('polygon', { points: '2,298 34,298 32,300 5,300', fill: '#0284c7' }),
el('rect', { x: 35, y: 299, width: 14, height: 1.5, fill: '#bae6fd', opacity: '0.5' }),
// Mast & Twin Sails
el('line', { x1: 17, y1: 274, x2: 17, y2: 296, stroke: '#cbd5e1', 'stroke-width': 1.5 }),
el('polygon', { points: '16,276 4,294 16,294', fill: sailColor }),
el('polygon', { points: '18,278 29,294 18,294', fill: sailColor, opacity: '0.85' }),
el('circle', { cx: 17, cy: 273, r: 1.2, fill: '#22c55e', style: 'animation: navBlink 2.2s infinite;' })
].join(''))
].join('\n'));
}
function renderSidiBouSaidCliff(env) {
const cliffDark = env.isDay ? '#334155' : '#060913';
const cliffMid = env.isDay ? '#475569' : '#0f172a';
const wallWhite = env.isDay ? '#f8fafc' : '#64748b';
const domeBlue = env.isDay ? '#0284c7' : '#1d4ed8';
const windowGlow = env.isDay ? '#0f172a' : '#fde047';
return el('g', { id: 'sidi-bou-said-cliff' }, [
// Rocky Promontory Cliff (Left Side: x=56..255)
el('polygon', {
points: '56,364 56,262 115,266 175,274 225,286 248,304 210,364',
fill: cliffDark
}),
el('polygon', {
points: '56,262 115,266 165,284 125,310 56,305',
fill: cliffMid
}),
// Iconic White & Blue Cliffside Architecture
el('rect', { x: 64, y: 244, width: 32, height: 20, fill: wallWhite }),
el('rect', { x: 64, y: 244, width: 32, height: 3, fill: domeBlue }),
el('rect', { x: 70, y: 250, width: 4, height: 6, rx: 1, fill: windowGlow }),
el('rect', { x: 82, y: 250, width: 4, height: 6, rx: 1, fill: windowGlow }),
el('rect', { x: 98, y: 248, width: 28, height: 18, fill: wallWhite }),
el('path', { d: 'M104 248 A8 8 0 0 1 120 248 Z', fill: domeBlue }),
el('rect', { x: 108, y: 254, width: 5, height: 5, fill: windowGlow }),
el('rect', { x: 130, y: 255, width: 24, height: 16, fill: wallWhite }),
el('rect', { x: 136, y: 260, width: 4, height: 5, fill: windowGlow }),
// Harbor Lighthouse at the Tip of the Cape (x: 182)
el('rect', { x: 178, y: 244, width: 10, height: 32, fill: wallWhite }),
el('rect', { x: 178, y: 252, width: 10, height: 5, fill: domeBlue }),
el('rect', { x: 176, y: 237, width: 14, height: 7, fill: '#090d16' }),
el('rect', { x: 180, y: 239, width: 6, height: 4, fill: '#fef08a' }),
el('polygon', { points: '175,237 183,231 191,237', fill: domeBlue }),
!env.isDay
? el('polygon', {
points: '186,240 600,192 600,264',
fill: 'url(#lighthouseBeam)',
style: 'transform-origin: 186px 240px; animation: beamSweep 8s ease-in-out infinite;'
})
: ''
].join('\n'));
}
function renderClouds(rng, density, pal, depth) {
const count = Math.max(2, Math.round(density * (depth === 'FRONT' ? 4 : 3)));
const clouds = new Array();
for (let i = 0; i < count; i++) {
const startX = Math.floor(rng() * 480);
const y = depth === 'FRONT' ? Math.floor(82 + rng() * 90) : Math.floor(58 + rng() * 80);
const w = depth === 'FRONT' ? Math.floor(92 + rng() * 58) : Math.floor(64 + rng() * 44);
const h = depth === 'FRONT' ? 20 : 12;
const dur = depth === 'FRONT' ? Math.floor(48 + rng() * 24) : Math.floor(82 + rng() * 35);
const anim = depth === 'FRONT' ? 'driftFast' : 'driftSlow';
const op = depth === 'FRONT' ? '0.88' : '0.55';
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
function renderRainParticles(rng, intensity) {
const dropCount = Math.floor(35 + intensity * 85);
const drops = new Array();
for (let i = 0; i < dropCount; i++) {
const x = Math.floor(65 + rng() * 560);
const len = Math.floor(10 + rng() * 14);
const dur = (0.55 + rng() * 0.45).toFixed(2);
const delay = (rng() * 1.5).toFixed(2);
const styleStr = 'animation: rainFall ' + dur + 's linear infinite ' + delay + 's;';
drops.push(el('line', {
x1: x, y1: 40, x2: x - 5, y2: 40 + len,
stroke: '#93c5fd', 'stroke-width': '1.2', style: styleStr
}));
}
return el('g', { id: 'rain-layer', opacity: '0.7' }, drops.join(''));
}
function renderLightningBolts() {
return el('g', { id: 'lightning-layer', style: 'animation: lightningFlash 8s infinite;' }, [
el('rect', { x: 56, y: 44, width: 544, height: 226, fill: '#e0f2fe', opacity: '0.35' }),
el('polyline', {
points: '420,44 402,105 424,112 392,185 412,190 385,255',
fill: 'none', stroke: '#ffffff', 'stroke-width': '2.5'
})
].join('\n'));
}
