/**
 * engine/studio.mjs
 * Mature Developer Loft Interior, Ergonomic Chair, Pixel Developer Avatar & Spotify Vinyl Turntable
 */

export const RADIO_STATIONS = [
  { freq: '104.8 FM', name: 'TUNIS LO-FI CHILL', accent: '#38bdf8' },
  { freq: '88.4 FM', name: 'SIDI BOU SAID SYNTH', accent: '#f43f5e' },
  { freq: '96.2 FM', name: 'MIDNIGHT CODE BEATS', accent: '#a855f7' },
  { freq: '101.5 FM', name: 'MEDINA JAZZ & RAIN', accent: '#facc15' }
];

function el(tag, attrs = {}, children = '') {
  const attrStr = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ' ' + k + '="' + v + '"')
    .join('');
  return children === '' || children === null
    ? '\x3c' + tag + attrStr + '/\x3e'
    : '\x3c' + tag + attrStr + '\x3e' + children + '\x3c/' + tag + '\x3e';
}

export function buildStudioDefs(env, state) {
  const isNight = !env.isDay;
  const lampOn = Boolean(state.lampOn);
  const wallTop = isNight ? (lampOn ? '#181626' : '#090c14') : '#293548';
  const wallBot = isNight ? (lampOn ? '#100e1a' : '#05070d') : '#172033';

  return [
    el('linearGradient', { id: 'wallGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': wallTop }),
      el('stop', { offset: '100%', 'stop-color': wallBot })
    ].join('')),
    el('radialGradient', { id: 'lampCone', cx: '50%', cy: '15%', r: '75%' }, [
      el('stop', { offset: '0%', 'stop-color': '#fde047', 'stop-opacity': lampOn ? '0.35' : '0' }),
      el('stop', { offset: '55%', 'stop-color': '#f59e0b', 'stop-opacity': lampOn ? '0.12' : '0' }),
      el('stop', { offset: '100%', 'stop-color': '#f59e0b', 'stop-opacity': '0' })
    ].join('')),
    el('radialGradient', { id: 'monitorGlow', cx: '50%', cy: '50%', r: '55%' }, [
      el('stop', { offset: '0%', 'stop-color': '#38bdf8', 'stop-opacity': '0.32' }),
      el('stop', { offset: '65%', 'stop-color': '#6366f1', 'stop-opacity': '0.1' }),
      el('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': '0' })
    ].join('')),
    el('linearGradient', { id: 'deskTopGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': '#3b1704' }),
      el('stop', { offset: '45%', 'stop-color': '#230d02' }),
      el('stop', { offset: '100%', 'stop-color': '#120601' })
    ].join('')),
    el('linearGradient', { id: 'glassReflection', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
      el('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.11' }),
      el('stop', { offset: '40%', 'stop-color': '#ffffff', 'stop-opacity': '0.01' }),
      el('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': '0.06' })
    ].join(''))
  ].join('\n');
}

export function buildStudioStyles() {
  return [
    '@keyframes steamRise { 0% { transform: translateY(0px); opacity: 0; } 25% { opacity: 0.6; } 70% { transform: translateY(-20px); opacity: 0.3; } 100% { transform: translateY(-32px); opacity: 0; } }',
    '@keyframes leafSway { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(2deg); } }',
    '@keyframes cursorBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }',
    '@keyframes vinylSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }',
    '@keyframes avatarTypeLeft { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.5px); } }',
    '@keyframes avatarTypeRight { 0%, 100% { transform: translateY(-2.5px); } 50% { transform: translateY(0px); } }',
    '@keyframes avatarHeadBob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(1.5px); } }',
    '@keyframes rgbCycle { 0%, 100% { fill: #38bdf8; } 33% { fill: #f43f5e; } 66% { fill: #a855f7; } }'
  ].join('\n');
}

export function renderStudioWalls(env) {
  const frameDark = env.isDay ? '#334155' : '#0f172a';
  const frameEdge = env.isDay ? '#475569' : '#1e293b';

  return el('g', { id: 'studio-architecture' }, [
    el('rect', { x: 0, y: 0, width: 1000, height: 44, fill: 'url(#wallGrad)' }),
    el('rect', { x: 0, y: 44, width: 56, height: 366, fill: 'url(#wallGrad)' }),
    el('rect', { x: 600, y: 44, width: 400, height: 366, fill: 'url(#wallGrad)' }),
    el('rect', { x: 56, y: 364, width: 544, height: 46, fill: 'url(#wallGrad)' }),

    el('line', { x1: 632, y1: 0, x2: 632, y2: 410, stroke: '#090d16', 'stroke-width': 2 }),
    el('line', { x1: 634, y1: 0, x2: 634, y2: 410, stroke: frameEdge, 'stroke-width': 1, opacity: '0.4' }),

    // Sleek Floor-to-Desk Loft Window Frame
    el('rect', { x: 52, y: 40, width: 552, height: 328, rx: 4, fill: 'none', stroke: frameDark, 'stroke-width': 8 }),
    el('rect', { x: 56, y: 44, width: 544, height: 320, rx: 3, fill: 'none', stroke: frameEdge, 'stroke-width': 1.5 }),
    el('rect', { x: 236, y: 44, width: 4, height: 320, fill: frameDark }),
    el('rect', { x: 418, y: 44, width: 4, height: 320, fill: frameDark }),

    // Subtle Glass Glare
    el('polygon', { points: '56,44 195,44 110,364 56,364', fill: 'url(#glassReflection)' }),
    el('polygon', { points: '422,44 510,44 435,364 385,364', fill: 'url(#glassReflection)' }),

    // Architectural Window Sill
    el('rect', { x: 46, y: 364, width: 564, height: 10, rx: 2, fill: '#3b1704' }),
    el('rect', { x: 46, y: 364, width: 564, height: 2.5, fill: '#78350f' })
  ].join('\n'));
}

export function renderWallDecorAndBookshelf(env, energy) {
  return el('g', { id: 'wall-decor' }, [
    // Floating Walnut Shelf
    el('rect', { x: 660, y: 136, width: 305, height: 9, rx: 2, fill: '#3b1704' }),
    el('rect', { x: 660, y: 136, width: 305, height: 2.5, fill: '#78350f' }),
    el('rect', { x: 682, y: 145, width: 6, height: 14, fill: '#1e293b' }),
    el('rect', { x: 938, y: 145, width: 6, height: 14, fill: '#1e293b' }),

    // Technical Books & Vinyl Sleeves on Shelf
    el('rect', { x: 674, y: 96, width: 11, height: 40, rx: 1, fill: '#991b1b' }),
    el('rect', { x: 676, y: 102, width: 7, height: 2.5, fill: '#fde047' }),
    el('rect', { x: 687, y: 102, width: 13, height: 34, rx: 1, fill: '#1d4ed8' }),
    el('rect', { x: 702, y: 92, width: 11, height: 44, rx: 1, fill: '#065f46' }),
    el('rect', { x: 715, y: 104, width: 12, height: 32, rx: 1, fill: '#5b21b6' }),

    el('g', { transform: 'rotate(-11 740 120)' },
      el('rect', { x: 734, y: 98, width: 11, height: 38, rx: 1, fill: '#d97706' }) +
      el('rect', { x: 736, y: 104, width: 7, height: 3, fill: '#0f172a' })
    ),

    // GitHub Star Trophy
    el('g', { id: 'star-trophy' }, [
      el('rect', { x: 780, y: 128, width: 22, height: 8, fill: '#1e293b' }),
      el('rect', { x: 788, y: 118, width: 6, height: 10, fill: '#ca8a04' }),
      el('rect', { x: 781, y: 102, width: 20, height: 16, rx: 2, fill: '#eab308' }),
      el('text', { x: 791, y: 113, 'text-anchor': 'middle', 'font-family': 'monospace', 'font-size': 8, 'font-weight': 'bold', fill: '#422006' }, '★')
    ].join('')),

    // Mini Terrarium & Studio Monitor Speaker
    el('rect', { x: 830, y: 116, width: 22, height: 20, rx: 3, fill: '#bae6fd', opacity: '0.35' }),
    el('rect', { x: 830, y: 129, width: 22, height: 7, fill: '#451a03' }),
    el('circle', { cx: 841, cy: 123, r: 6, fill: '#16a34a' }),

    // Bookshelf Studio Speaker
    el('rect', { x: 886, y: 98, width: 32, height: 38, rx: 3, fill: '#0f172a', stroke: '#334155', 'stroke-width': '1.5' }),
    el('circle', { cx: 902, cy: 110, r: 4, fill: '#334155' }),
    el('circle', { cx: 902, cy: 125, r: 8, fill: '#1e293b', stroke: '#475569', 'stroke-width': 1 }),
    el('circle', { cx: 902, cy: 125, r: 3, fill: '#090d16' }),

    // Tunis Telemetry Plaque (Top Right)
    el('rect', { x: 660, y: 20, width: 305, height: 58, rx: 6, fill: '#070a12', stroke: '#1e293b', 'stroke-width': '1.5' }),
    el('circle', { cx: 678, cy: 38, r: 4, fill: '#10b981' }),
    el('text', { x: 690, y: 42, 'font-family': 'Courier New, monospace', 'font-size': 11, 'font-weight': 'bold', fill: '#f8fafc' },
      env.city + ' • ' + env.localTimeStr + ' CET'
    ),
    el('text', { x: 950, y: 42, 'text-anchor': 'end', 'font-family': 'Courier New, monospace', 'font-size': 12, 'font-weight': 'bold', fill: '#38bdf8' },
      env.tempC + '°C'
    ),
    el('text', { x: 674, y: 62, 'font-family': 'Courier New, monospace', 'font-size': 10, fill: '#94a3b8' },
      env.label.toUpperCase() + ' | WIND ' + env.windKmh + 'KM/H | ★ ' + energy.totalStars
    )
  ].join('\n'));
}

export function renderDeskAndEquipment(env, energy, state, spotify) {
  const lampOn = Boolean(state.lampOn);
  const station = RADIO_STATIONS[state.radioIndex % RADIO_STATIONS.length];
  const ext = energy.topLanguage === 'TypeScript'
    ? 'ts'
    : (energy.topLanguage === 'JavaScript' ? 'js' : energy.topLanguage.toLowerCase().slice(0, 3));

  const trackTitle = spotify ? spotify.title : station.freq;
  const trackSub = spotify ? spotify.artist : station.name;
  const vinylAccent = spotify ? spotify.accent : station.accent;
  const isSpinning = spotify ? spotify.isPlaying : true;

  return el('g', { id: 'studio-desk-setup' }, [
    // Ambient Screen & Desk Lamp Light Pools
    el('ellipse', { cx: 345, cy: 320, rx: 230, ry: 125, fill: 'url(#monitorGlow)' }),
    lampOn ? el('ellipse', { cx: 135, cy: 340, rx: 185, ry: 145, fill: 'url(#lampCone)' }) : '',

    // Walnut Desk Surface
    el('rect', { x: 0, y: 406, width: 1000, height: 15, fill: '#5c2406' }),
    el('rect', { x: 0, y: 406, width: 1000, height: 2.5, fill: '#92400e' }),
    el('rect', { x: 0, y: 421, width: 1000, height: 103, fill: 'url(#deskTopGrad)' }),

    // Architect Desk Lamp (Left)
    el('rect', { x: 84, y: 396, width: 42, height: 10, rx: 3, fill: '#1e293b' }),
    el('line', { x1: 105, y1: 396, x2: 88, y2: 344, stroke: '#475569', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    el('circle', { cx: 88, cy: 344, r: 4, fill: '#94a3b8' }),
el('line', { x1: 88, y1: 344, x2: 124, y2: 304, stroke: '#475569', 'stroke-width': 4, 'stroke-linecap': 'round' }),
el('polygon', { points: '104,318 144,318 136,296 112,296', fill: lampOn ? '#facc15' : '#334155' }),
lampOn ? el('ellipse', { cx: 124, cy: 320, rx: 16, ry: 5, fill: '#fef08a' }) : '',
// Primary Ultrawide IDE Monitor (Behind Avatar)
el('rect', { x: 295, y: 388, width: 60, height: 18, fill: '#0f172a' }),
el('rect', { x: 192, y: 238, width: 266, height: 154, rx: 7, fill: '#090d16', stroke: '#334155', 'stroke-width': 3 }),
el('rect', { x: 200, y: 246, width: 250, height: 134, rx: 4, fill: '#04060c' }),
// IDE Titlebar
el('rect', { x: 200, y: 246, width: 250, height: 16, fill: '#0f172a' }),
el('circle', { cx: 210, cy: 254, r: 3, fill: '#ef4444' }),
el('circle', { cx: 220, cy: 254, r: 3, fill: '#eab308' }),
el('circle', { cx: 230, cy: 254, r: 3, fill: '#22c55e' }),
el('text', { x: 244, y: 257, 'font-family': 'Courier New, monospace', 'font-size': '8.5', fill: '#94a3b8' },
'main.' + ext + ' — ' + energy.username
),
// Syntax-Highlighted Code Lines
el('rect', { x: 212, y: 272, width: 54, height: 4.5, rx: 2, fill: '#f43f5e' }),
el('rect', { x: 272, y: 272, width: 84, height: 4.5, rx: 2, fill: '#38bdf8' }),
el('rect', { x: 224, y: 284, width: 98, height: 4.5, rx: 2, fill: '#a855f7' }),
el('rect', { x: 328, y: 284, width: 46, height: 4.5, rx: 2, fill: '#facc15' }),
el('rect', { x: 224, y: 296, width: 70, height: 4.5, rx: 2, fill: '#10b981' }),
el('rect', { x: 300, y: 296, width: 112, height: 4.5, rx: 2, fill: '#64748b' }),
el('rect', { x: 236, y: 308, width: 88, height: 4.5, rx: 2, fill: '#38bdf8' }),
el('rect', { x: 236, y: 320, width: 124, height: 4.5, rx: 2, fill: '#f43f5e' }),
el('rect', { x: 224, y: 332, width: 74, height: 4.5, rx: 2, fill: '#a855f7' }),
el('rect', { x: 304, y: 331, width: 7, height: 8, fill: '#38bdf8', style: 'animation: cursorBlink 1s infinite;' }),
el('text', { x: 212, y: 356, 'font-family': 'Courier New, monospace', 'font-size': 8, fill: '#10b981' },
'✓ BUILD PASSING • ' + energy.commitsToday + ' COMMITS TODAY'
),
el('text', { x: 212, y: 369, 'font-family': 'Courier New, monospace', 'font-size': '7.5', fill: '#64748b' },
'$ state: ' + energy.energyLevel
),
// Vertical Secondary Telemetry Monitor
el('rect', { x: 506, y: 376, width: 16, height: 30, fill: '#0f172a' }),
el('rect', { x: 490, y: 402, width: 48, height: 6, rx: 2, fill: '#1e293b' }),
el('rect', { x: 464, y: 224, width: 102, height: 152, rx: 6, fill: '#090d16', stroke: '#334155', 'stroke-width': 3 }),
el('rect', { x: 470, y: 230, width: 90, height: 138, rx: 3, fill: '#04060c' }),
el('text', { x: 476, y: 243, 'font-family': 'Courier New, monospace', 'font-size': 8, 'font-weight': 'bold', fill: '#38bdf8' },
'SYS_MONITOR'
),
renderMiniMonitorGrid(),
el('text', { x: 476, y: 328, 'font-family': 'Courier New, monospace', 'font-size': 7, fill: '#94a3b8' }, 'LAST VISITOR:'),
el('text', { x: 476, y: 339, 'font-family': 'Courier New, monospace', 'font-size': 8, 'font-weight': 'bold', fill: '#f43f5e' },
'@' + String(state.lastVisitor || 'youssefkaroud').slice(0, 12)
),
el('text', { x: 476, y: 354, 'font-family': 'Courier New, monospace', 'font-size': 7, fill: '#10b981' },
'CAT PETS: ♥ ' + (state.catPets || 0)
),
// Steaming Espresso Mug
el('rect', { x: 162, y: 420, width: 26, height: 30, rx: 3, fill: '#f8fafc' }),
el('rect', { x: 162, y: 428, width: 26, height: 8, fill: '#0284c7' }),
el('path', { d: 'M188,426 H195 V442 H188', stroke: '#f8fafc', 'stroke-width': 3, fill: 'none' }),
el('path', { d: 'M170,412 Q166,402 172,392', stroke: '#e2e8f0', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round', style: 'animation: steamRise 3.2s infinite ease-out;' }),
el('path', { d: 'M180,414 Q184,403 178,393', stroke: '#e2e8f0', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round', style: 'animation: steamRise 3.2s infinite ease-out 1.4s;' }),
// Walnut Vinyl Turntable & Spotify Now-Playing Deck (x: 685..855)
renderVinylTurntable(trackTitle, trackSub, vinylAccent, isSpinning),
// Swaying Monstera Plant (Far Right)
el('g', { style: 'transform-origin: 925px 410px; animation: leafSway 4.5s ease-in-out infinite;' }, [
el('ellipse', { cx: 905, cy: 368, rx: 18, ry: 10, transform: 'rotate(-25 905 368)', fill: '#15803d' }),
el('ellipse', { cx: 945, cy: 364, rx: 18, ry: 10, transform: 'rotate(25 945 364)', fill: '#16a34a' }),
el('ellipse', { cx: 925, cy: 350, rx: 14, ry: 20, fill: '#14532d' }),
el('rect', { x: 922, y: 365, width: 6, height: 25, fill: '#14532d' })
].join('')),
el('polygon', { points: '905,388 945,388 939,432 911,432', fill: '#7c2d12' }),
el('rect', { x: 902, y: 384, width: 46, height: 7, rx: 2, fill: '#9a3412' }),
// Ergonomic Gaming Chair & Pixel Developer Avatar (Foreground Center: x=260..410)
renderDeveloperAndGamingChair(energy)
].join('\n'));
}
/**
• Renders the Walnut Vinyl Turntable with Spinning Record, Tonearm & Track Display
*/
function renderVinylTurntable(title, artist, accent, isSpinning) {
const spinStyle = isSpinning
? 'transform-origin: 726px 395px; animation: vinylSpin 4s linear infinite;'
: '';
return el('g', { id: 'vinyl-turntable' }, [
// Walnut Plinth Base
el('rect', { x: 682, y: 366, width: 176, height: 56, rx: 6, fill: '#451a03', stroke: '#78350f', 'stroke-width': 2 }),
el('rect', { x: 686, y: 370, width: 168, height: 48, rx: 4, fill: '#0f172a' }),
// Spinning Vinyl Record Platter (cx: 726, cy: 395)
el('circle', { cx: 726, cy: 395, r: 24, fill: '#1e293b' }),
el('g', { style: spinStyle }, [
el('circle', { cx: 726, cy: 395, r: 22, fill: '#050811', stroke: '#1e293b', 'stroke-width': 1 }),
el('circle', { cx: 726, cy: 395, r: 16, fill: 'none', stroke: '#1e293b', 'stroke-width': '0.8' }),
el('circle', { cx: 726, cy: 395, r: 11, fill: 'none', stroke: '#1e293b', 'stroke-width': '0.8' }),
// Colored Center Record Label + Spin Marker
el('circle', { cx: 726, cy: 395, r: 7, fill: accent }),
el('rect', { x: 725, y: 389, width: 2, height: 4, fill: '#050811' }),
el('circle', { cx: 726, cy: 395, r: 2, fill: '#f8fafc' })
].join('')),
// Articulated Tonearm
el('circle', { cx: 756, cy: 377, r: 4, fill: '#64748b' }),
el('polyline', {
points: isSpinning ? '756,377 752,394 742,401' : '756,377 760,395 760,406',
fill: 'none', stroke: '#cbd5e1', 'stroke-width': 2, 'stroke-linecap': 'round'
}),
// OLED Now-Playing Display Screen
el('rect', { x: 768, y: 376, width: 80, height: 36, rx: 3, fill: '#04060c', stroke: '#1e293b' }),
el('text', { x: 773, y: 387, 'font-family': 'Courier New, monospace', 'font-size': 7, 'font-weight': 'bold', fill: accent },
(isSpinning ? '▶ ' : '❚❚ ') + String(title).toUpperCase().slice(0, 11)
),
el('text', { x: 773, y: 397, 'font-family': 'Courier New, monospace', 'font-size': '6.5', fill: '#94a3b8' },
String(artist).slice(0, 13)
),
el('rect', { x: 773, y: 404, width: 70, height: 2.5, rx: 1, fill: '#1e293b' }),
el('rect', { x: 773, y: 404, width: isSpinning ? 46 : 18, height: 2.5, rx: 1, fill: accent })
].join('\n'));
}
/**
• Renders the Pixel Developer Avatar (Seen from Rear-3/4 Angle) in an Ergonomic Gaming Chair
• Features cyan/blue rim-lighting from the monitors, studio headphones, and typing hands.
*/
function renderDeveloperAndGamingChair(energy) {
const isTyping = energy.energyLevel === 'CODING_FLOW' || energy.energyLevel === 'ACTIVE';
const leftArmStyle = isTyping ? 'animation: avatarTypeLeft 0.45s infinite;' : '';
const rightArmStyle = isTyping ? 'animation: avatarTypeRight 0.45s infinite;' : '';
const headStyle = isTyping ? 'animation: avatarHeadBob 1.8s ease-in-out infinite;' : '';
return el('g', { id: 'developer-avatar-chair' }, [
// Chair Pneumatic Base & 5-Star Caster Legs
el('rect', { x: 325, y: 486, width: 12, height: 26, fill: '#1e293b' }),
el('polygon', { points: '286,518 331,508 376,518 376,522 331,514 286,522', fill: '#0f172a' }),
el('circle', { cx: 288, cy: 522, r: 4, fill: '#334155' }),
el('circle', { cx: 331, cy: 522, r: 4, fill: '#334155' }),
el('circle', { cx: 374, cy: 522, r: 4, fill: '#334155' }),
// Developer Shoulders & Dark Tech Hoodie (with Monitor Rim Light)
el('path', { d: 'M284,424 Q284,394 331,394 Q378,394 378,424 L384,458 H278 Z', fill: '#1e293b' }),
// Cyan Rim Light along Top of Shoulders from Monitor Glow
el('path', { d: 'M288,408 Q331,392 374,408', fill: 'none', stroke: '#38bdf8', 'stroke-width': 2, opacity: '0.65' }),
// Hoodie Back Seam & Hood Fold
el('path', { d: 'M304,394 Q331,412 358,394', fill: 'none', stroke: '#0f172a', 'stroke-width': 3 }),
// Typing Forearms & Hands reaching toward Keyboard
el('g', { style: leftArmStyle },
el('rect', { x: 274, y: 416, width: 16, height: 28, rx: 6, fill: '#1e293b' }) +
el('rect', { x: 277, y: 410, width: 10, height: 8, rx: 3, fill: '#d97706' })
),
el('g', { style: rightArmStyle },
el('rect', { x: 372, y: 416, width: 16, height: 28, rx: 6, fill: '#1e293b' }) +
el('rect', { x: 375, y: 410, width: 10, height: 8, rx: 3, fill: '#d97706' })
),
// Developer Head, Dark Textured Hair & Studio Headphones
el('g', { style: headStyle }, [
// Neck
el('rect', { x: 322, y: 382, width: 18, height: 14, fill: '#b45309' }),
// Head / Hair Silhouette
el('rect', { x: 309, y: 344, width: 44, height: 42, rx: 14, fill: '#090d16' }),
el('path', { d: 'M312,354 Q331,340 350,354', fill: 'none', stroke: '#38bdf8', 'stroke-width': '1.5', opacity: '0.6' }),
// Over-Ear Studio Headphones
el('path', { d: 'M305,364 C305,338 357,338 357,364', fill: 'none', stroke: '#475569', 'stroke-width': 4 }),
el('rect', { x: 301, y: 356, width: 8, height: 18, rx: 3, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': '1.2' }),
el('rect', { x: 353, y: 356, width: 8, height: 18, rx: 3, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': '1.2' })
].join('')),
// High-Back Ergonomic Gaming Chair Backrest (Overlaps lower torso cleanly)
el('polygon', { points: '296,406 366,406 374,484 288,484', fill: '#090d16', stroke: '#1e293b', 'stroke-width': 2 }),
// Racing Bolster Accent Stripes
el('line', { x1: 303, y1: 410, x2: 297, y2: 480, stroke: '#0284c7', 'stroke-width': 2.5 }),
el('line', { x1: 359, y1: 410, x2: 365, y2: 480, stroke: '#0284c7', 'stroke-width': 2.5 }),
// Lumbar Support Cushion
el('rect', { x: 306, y: 454, width: 50, height: 22, rx: 5, fill: '#1e293b' }),
// T-Shaped Armrests
el('rect', { x: 268, y: 448, width: 22, height: 6, rx: 2, fill: '#334155' }),
el('rect', { x: 276, y: 454, width: 6, height: 28, fill: '#1e293b' }),
el('rect', { x: 372, y: 448, width: 22, height: 6, rx: 2, fill: '#334155' }),
el('rect', { x: 380, y: 454, width: 6, height: 28, fill: '#1e293b' })
].join('\n'));
}
function renderMiniMonitorGrid() {
const colors = ['#0f172a', '#064e3b', '#059669', '#10b981', '#34d399'];
const rects = new Array();
for (let row = 0; row < 5; row++) {
for (let col = 0; col < 7; col++) {
const idx = (row * 7 + col * 3) % colors.length;
const x = 477 + col * 11;
const y = 256 + row * 11;
rects.push(el('rect', { x: x, y: y, width: 8, height: 8, rx: '1.5', fill: colors[idx] }));
}
}
return el('g', { id: 'mini-contrib-grid' }, rects.join(''));
}
