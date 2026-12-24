/**
 * engine/sky.mjs
 * Procedural Mediterranean Sky, Celestial Bodies, Coastal Horizon & Weather Particle Shader
 * Renders the panoramic window world visible outside the developer's Sousse studio.
 */

const SKY_PALETTES = {
  DAWN: {
    top: '#1e1b4b',
    mid: '#701a75',
    horizon: '#fb923c',
    seaTop: '#312e81',
    seaBot: '#0f172a',
    sunColor: '#fde047',
    sunGlow: '#f97316',
    cloudMain: '#fbcfe8',
    cloudShadow: '#831843',
    starOpacity: 0.35
  },
  DAY: {
    top: '#0284c7',
    mid: '#38bdf8',
    horizon: '#bae6fd',
    seaTop: '#0369a1',
    seaBot: '#0c4a6e',
    sunColor: '#fef08a',
    sunGlow: '#fde047',
    cloudMain: '#ffffff',
    cloudShadow: '#cbd5e1',
    starOpacity: 0
  },
  GOLDEN_HOUR: {
    top: '#1e3a8a',
    mid: '#c2410c',
    horizon: '#facc15',
    seaTop: '#9a3412',
    seaBot: '#1e1b4b',
    sunColor: '#fef08a',
    sunGlow: '#ea580c',
    cloudMain: '#fed7aa',
    cloudShadow: '#9a3412',
    starOpacity: 0.15
  },
  DUSK: {
    top: '#090d16',
    mid: '#311042',
    horizon: '#be185d',
    seaTop: '#1e1b4b',
    seaBot: '#020617',
    sunColor: '#f43f5e',
    sunGlow: '#881337',
    cloudMain: '#86198f',
    cloudShadow: '#3b0764',
    starOpacity: 0.65
  },
  NIGHT: {
    top: '#02040a',
    mid: '#090f1f',
    horizon: '#172554',
    seaTop: '#081226',
    seaBot: '#020409',
    sunColor: '#f8fafc',
    sunGlow: '#94a3b8',
    cloudMain: '#1e293b',
    cloudShadow: '#090d16',
    starOpacity: 1.0
  },
  STORM: {
    top: '#090a0f',
    mid: '#181c26',
    horizon: '#2d3545',
    seaTop: '#111827',
    seaBot: '#030712',
    sunColor: '#64748b',
    sunGlow: '#334155',
    cloudMain: '#334155',
    cloudShadow: '#0f172a',
    starOpacity: 0.05
  }
};

/**
 * Deterministic pseudo-random generator for consistent star & wave placement
 */
function createSeededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Builds SVG <defs> required by the sky, sea, and weather shaders
 */
export function buildSkyDefs(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);

  return `
    <!-- Panoramic Sky Gradient -->
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.top}"/>
      <stop offset="55%" stop-color="${pal.mid}"/>
      <stop offset="100%" stop-color="${pal.horizon}"/>
    </linearGradient>

    <!-- Mediterranean Sea Gradient -->
    <linearGradient id="seaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.seaTop}"/>
      <stop offset="100%" stop-color="${pal.seaBot}"/>
    </linearGradient>

    <!-- Celestial Radial Glow -->
    <radialGradient id="celestialGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.sunGlow}" stop-opacity="0.75"/>
      <stop offset="45%" stop-color="${pal.sunGlow}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${pal.sunGlow}" stop-opacity="0"/>
    </radialGradient>

    <!-- Lighthouse Rotating Beam Gradient -->
    <linearGradient id="lighthouseBeam" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
    </linearGradient>

    <!-- Window Viewport Clip Path -->
    <clipPath id="windowViewport">
      <rect x="64" y="48" width="532" height="312" rx="6"/>
    </clipPath>
  `;
}

/**
 * Builds CSS animations specific to sky elements (clouds, stars, rain, lightning, waves)
 */
export function buildSkyStyles() {
  return `
    @keyframes twinkle {
      0%, 100% { opacity: 0.95; transform: scale(1); }
      50% { opacity: 0.2; transform: scale(0.75); }
    }
    @keyframes shootStar {
      0% { transform: translate(0, 0); opacity: 0; }
      5% { opacity: 1; }
      18% { transform: translate(-220px, 110px); opacity: 0; }
      100% { transform: translate(-220px, 110px); opacity: 0; }
    }
    @keyframes driftSlow {
      0% { transform: translateX(-140px); }
      100% { transform: translateX(640px); }
    }
    @keyframes driftFast {
      0% { transform: translateX(-180px); }
      100% { transform: translateX(660px); }
    }
    @keyframes rainFall {
      0% { transform: translate(0, -40px); opacity: 0; }
      15% { opacity: 0.75; }
      85% { opacity: 0.75; }
      100% { transform: translate(-45px, 340px); opacity: 0; }
    }
    @keyframes lightningFlash {
      0%, 91%, 95%, 100% { opacity: 0; }
      92%, 94% { opacity: 0.85; }
      93% { opacity: 0.15; }
    }
    @keyframes waveShimmer {
      0%, 100% { transform: translateX(0px); opacity: 0.7; }
      50% { transform: translateX(8px); opacity: 0.25; }
    }
    @keyframes beamSweep {
      0%, 100% { opacity: 0.55; transform: scaleX(1); }
      50% { opacity: 0.12; transform: scaleX(0.35); }
    }
  `;
}

/**
 * Renders the complete exterior scene inside the studio window (x: 64..596, y: 48..360)
 */
export function renderSkyAndHorizon(env) {
  const isStorm = env.hasLightning || env.rainIntensity > 0.6;
  const pal = isStorm ? SKY_PALETTES.STORM : (SKY_PALETTES[env.solarPhase] || SKY_PALETTES.NIGHT);
  const rng = createSeededRandom(20261224 + env.weatherCode * 17);

  const layers = [];

  // 1. Base Sky Backdrop
  layers.push(`<rect x="64" y="48" width="532" height="225" fill="url(#skyGrad)"/>`);

  // 2. Twinkling Starfield & Shooting Stars (Visible at Dusk/Night/Dawn)
  if (pal.starOpacity > 0) {
    layers.push(renderStarfield(rng, pal.starOpacity));
    if (env.solarPhase === 'NIGHT' && !isStorm) {
      layers.push(renderShootingStars());
    }
  }

  // 3. Sun or Phase-Accurate Pixel Moon
  if (!isStorm) {
    if (env.isDay || env.solarPhase === 'DAWN' || env.solarPhase === 'GOLDEN_HOUR') {
      layers.push(renderPixelSun(env.solarPhase, pal));
    } else {
      layers.push(renderPixelMoon(env.moonPhase, pal));
    }
  }

  // 4. Distant Parallax Cloud Layer (Back)
  if (env.cloudDensity > 0.08) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'BACK'));
  }

  // 5. Mediterranean Sea & Horizon Reflection (y: 268..360)
  layers.push(renderMediterraneanSea(rng, pal, env));

  // 6. Sousse Coastal Silhouette & Historic Medina / Lighthouse
  layers.push(renderSousseCoastline(env, pal));

  // 7. Foreground Parallax Cloud Layer (Front)
  if (env.cloudDensity > 0.25) {
    layers.push(renderClouds(rng, env.cloudDensity, pal, 'FRONT'));
  }

  // 8. Rain & Thunderstorm Particle Layer
  if (env.rainIntensity > 0) {
    layers.push(renderRainParticles(rng, env.rainIntensity));
  }
  if (env.hasLightning) {
    layers.push(renderLightningBolts());
  }

  return `
    <g id="exterior-world" clip-path="url(#windowViewport)">
      ${layers.join('\n      ')}
    </g>
  `;
}

/**
 * Generates 85 pixel stars with randomized sizes, tints, and twinkle frequencies
 */
function renderStarfield(rng, opacityMultiplier) {
  const starColors = ['#ffffff', '#bae6fd', '#fef08a', '#e9d5ff'];
  const stars = [];

  for (let i = 0; i < 85; i++) {
    const x = Math.floor(70 + rng() * 520);
    const y = Math.floor(54 + rng() * 195);
    const size = rng() > 0.82 ? 3 : 2;
    const color = starColors[Math.floor(rng() * starColors.length)];
    const dur = (2.2 + rng() * 3.8).toFixed(2);
    const delay = (rng() * 4).toFixed(2);
    const baseOp = (0.4 + rng() * 0.6) * opacityMultiplier;

    if (size === 3) {
      // 4-point cross pixel star
      stars.push(
        `<g opacity="${baseOp.toFixed(2)}" style="animation: twinkle ${dur}s infinite ${delay}s;">` +
        `<rect x="${x}" y="${y - 2}" width="2" height="6" fill="${color}"/>` +
        `<rect x="${x - 2}" y="${y}" width="6" height="2" fill="${color}"/>` +
        `</g>`
      );
    } else {
      stars.push(
        `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${color}" opacity="${baseOp.toFixed(2)}" ` +
        `style="animation: twinkle ${dur}s infinite ${delay}s;"/>`
      );
    }
  }

  return `<g id="starfield">${stars.join('')}</g>`;
}

/**
 * Renders periodic diagonal shooting stars streaking across the night sky
 */
function renderShootingStars() {
  return `
    <g id="shooting-stars">
      <g style="animation: shootStar 11s infinite 2s;">
        <rect x="520" y="75" width="4" height="4" fill="#ffffff"/>
        <rect x="524" y="73" width="6" height="2" fill="#bae6fd" opacity="0.8"/>
        <rect x="530" y="70" width="8" height="2" fill="#38bdf8" opacity="0.4"/>
      </g>
      <g style="animation: shootStar 17s infinite 9s;">
        <rect x="410" y="64" width="4" height="4" fill="#fef08a"/>
        <rect x="414" y="62" width="8" height="2" fill="#fde047" opacity="0.6"/>
      </g>
    </g>
  `;
}

/**
 * Renders a stepped pixel sun positioned according to solar elevation
 */
function renderPixelSun(solarPhase, pal) {
  let cx = 460;
  let cy = 115;
  if (solarPhase === 'DAWN') {
    cx = 490;
    cy = 235;
  } else if (solarPhase === 'GOLDEN_HOUR') {
    cx = 165;
    cy = 232;
  }

  return `
    <g id="pixel-sun">
      <circle cx="${cx}" cy="${cy}" r="72" fill="url(#celestialGlow)"/>
      <!-- Pixel stepped sun disc -->
      <rect x="${cx - 14}" y="${cy - 22}" width="28" height="44" fill="${pal.sunColor}"/>
      <rect x="${cx - 22}" y="${cy - 14}" width="44" height="28" fill="${pal.sunColor}"/>
      <rect x="${cx - 18}" y="${cy - 18}" width="36" height="36" fill="${pal.sunColor}"/>
      <!-- Inner bright core -->
      <rect x="${cx - 12}" y="${cy - 12}" width="24" height="24" fill="#ffffff" opacity="0.55"/>
    </g>
  `;
}

/**
 * Renders a phase-accurate pixel moon with craters (New, Crescent, Quarter, Gibbous, Full)
 */
function renderPixelMoon(moonPhase, pal) {
  const cx = 485;
  const cy = 104;

// Determine shadow offset based on lunar cycle (0 = new, 0.5 = full)
const illum = 1 - Math.abs(moonPhase - 0.5) * 2; // 0.0 (new) to 1.0 (full)
const shadowShift = Math.round((moonPhase < 0.5 ? -1 : 1) * illum * 34);
return `







${illum < 0.92 ? <rect x="${cx - 22 + shadowShift}" y="${cy - 22}" width="44" height="44" fill="${pal.top}" opacity="0.92"/> : ''}


`;
}
/**
• Generates layered pixel-art cumulus clouds drifting smoothly across the window
*/
function renderClouds(rng, density, pal, depth) {
const count = Math.max(2, Math.round(density * (depth === 'FRONT' ? 5 : 4)));
const clouds = [];
for (let i = 0; i < count; i++) {
const startX = Math.floor(rng() * 480);
const y = depth === 'FRONT'
? Math.floor(85 + rng() * 95)
: Math.floor(62 + rng() * 85);
const w = depth === 'FRONT' ? Math.floor(96 + rng() * 64) : Math.floor(68 + rng() * 48);
const h = depth === 'FRONT' ? 22 : 14;
const dur = depth === 'FRONT'
? Math.floor(42 + rng() * 24)
: Math.floor(75 + rng() * 35);
const anim = depth === 'FRONT' ? 'driftFast' : 'driftSlow';
const op = depth === 'FRONT' ? '0.92' : '0.62';
clouds.push(`
`);
}
return <g id="clouds-${depth.toLowerCase()}">${clouds.join('')}</g>;
}
/**
• Renders the Mediterranean Sea with animated pixel wave highlights and celestial reflections
*/
function renderMediterraneanSea(rng, pal, env) {
const waves = [];
const shimmerColor = env.isDay ? '#e0f2fe' : '#38bdf8';
for (let i = 0; i < 36; i++) {
const wx = Math.floor(72 + rng() * 500);
const wy = Math.floor(274 + rng() * 80);
const ww = Math.floor(12 + rng() * 26);
const dur = (2.4 + rng() * 2.6).toFixed(2);
const delay = (rng() * 3).toFixed(2);
waves.push(
<rect x="${wx}" y="${wy}" width="${ww}" height="2" fill="${shimmerColor}"  +
style="animation: waveShimmer ${dur}s ease-in-out infinite ${delay}s;"/>
);
}
// Sun/Moon water reflection column
const refX = env.solarPhase === 'GOLDEN_HOUR' ? 155 : 472;
const refColor = env.isDay ? pal.sunColor : '#bae6fd';
const reflections = [];
for (let row = 0; row < 12; row++) {
const ry = 272 + row * 7;
const rw = Math.max(8, 38 - row * 2 + (row % 2 === 0 ? 6 : -4));
const rx = refX - Math.floor(rw / 2) + (row % 2 === 0 ? 3 : -3);
reflections.push(
<rect x="${rx}" y="${ry}" width="${rw}" height="3" fill="${refColor}" opacity="${(0.55 - row * 0.035).toFixed(2)}"/>
);
}
return <g id="mediterranean-sea"> <rect x="64" y="268" width="532" height="92" fill="url(#seaGrad)"/> <rect x="64" y="268" width="532" height="2" fill="${pal.horizon}" opacity="0.65"/> ${reflections.join('')} ${waves.join('')} </g>;
}
/**
• Renders Sousse's coastal promenade silhouette, palm trees, and a harbor lighthouse
*/
function renderSousseCoastline(env, pal) {
const silhouette = env.isDay ? '#1e293b' : '#050811';
const windowLight = env.isDay ? '#334155' : '#fde047';
return `
${!env.isDay ? <polygon points="266,227 596,185 596,255" fill="url(#lighthouseBeam)" style="transform-origin: 266px 227px; animation: beamSweep 7s ease-in-out infinite;"/> : ''}
`;
}
/**
• Generates diagonal pixel rain streaks across the window glass
*/
function renderRainParticles(rng, intensity) {
const dropCount = Math.floor(35 + intensity * 85);
const drops = [];
for (let i = 0; i < dropCount; i++) {
const x = Math.floor(70 + rng() * 560);
const len = Math.floor(10 + rng() * 14);
const dur = (0.55 + rng() * 0.45).toFixed(2);
const delay = (rng() * 1.5).toFixed(2);
drops.push(
<line x1="${x}" y1="40" x2="${x - 5}" y2="${40 + len}" stroke="#93c5fd" stroke-width="1.5"  +
style="animation: rainFall ${dur}s linear infinite ${delay}s;"/>
);
}
return <g id="rain-layer" opacity="0.75">${drops.join('')}</g>;
}
/**
• Renders branching pixel lightning bolts and sky flash overlay during thunderstorms
*/
function renderLightningBolts() {
return `
`;
}

---

<FollowUp>
Ready for **Part 3 (`engine/studio.mjs` — ~750 lines of detailed pixel studio interior, dynamic desk-lamp lighting shaders, dual-monitor live IDE animations, swaying monstera plant, steaming coffee mug, bookshelf easter eggs, and lo-fi radio visualizer)**? Say **"next"** or **"continue"** and I'll drop the complete module.</FollowUp>
