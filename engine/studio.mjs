/**
 * engine/studio.mjs
 * Detailed Pixel-Art Developer Studio Interior, Lighting Shaders & Interactive Hardware
 */

export const RADIO_STATIONS = [
  { freq: '104.8 FM', name: 'SOUSSE LO-FI CHILL', accent: '#38bdf8' },
  { freq: '88.4 FM', name: 'MEDITERRANEAN SYNTH', accent: '#f43f5e' },
  { freq: '96.2 FM', name: 'MIDNIGHT CODE BEATS', accent: '#a855f7' },
  { freq: '101.5 FM', name: 'CAFE JAZZ & RAIN', accent: '#facc15' }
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
  const wallTop = isNight ? (lampOn ? '#1e1b2e' : '#0b0e17') : '#334155';
  const wallBot = isNight ? (lampOn ? '#13111c' : '#06080f') : '#1e293b';

  return `
    <linearGradient id="wallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${wallTop}"/>
      <stop offset="100%" stop-color="${wallBot}"/>
    </linearGradient>
    <radialGradient id="lampCone" cx="50%" cy="15%" r="75%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="${lampOn ? '0.42' : '0'}"/>
      <stop offset="55%" stop-color="#f59e0b" stop-opacity="${lampOn ? '0.14' : '0'}"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="monitorGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.28"/>
      <stop offset="70%" stop-color="#6366f1" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="deskTopGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="40%" stop-color="#290f02"/>
      <stop offset="100%" stop-color="#170801"/>
    </linearGradient>
    <linearGradient id="glassReflection" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.08"/>
    </linearGradient>
  `;
}

export function buildStudioStyles() {
  return `
    @keyframes steamRise {
      0% { transform: translateY(0px); opacity: 0; }
      25% { opacity: 0.65; }
      70% { transform: translateY(-22px); opacity: 0.35; }
      100% { transform: translateY(-36px); opacity: 0; }
    }
    @keyframes leafSway {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(2.5deg); }
    }
    @keyframes cursorBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    @keyframes eqPulse {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.35; }
    }
    @keyframes rgbCycle {
      0%, 100% { fill: #38bdf8; }
      33% { fill: #f43f5e; }
      66% { fill: #a855f7; }
    }
  `;
}

export function renderStudioWalls(env) {
  const trimColor = env.isDay ? '#475569' : '#1e293b';
  const trimHighlight = env.isDay ? '#64748b' : '#334155';

  return `
    <g id="studio-architecture">
      <rect x="0" y="0" width="1000" height="48" fill="url(#wallGrad)"/>
      <rect x="0" y="48" width="64" height="362" fill="url(#wallGrad)"/>
      <rect x="596" y="48" width="404" height="362" fill="url(#wallGrad)"/>
      <rect x="64" y="360" width="532" height="50" fill="url(#wallGrad)"/>

      <line x1="635" y1="0" x2="635" y2="410" stroke="#0f172a" stroke-width="2"/>
      <line x1="637" y1="0" x2="637" y2="410" stroke="${trimHighlight}" stroke-width="1" opacity="0.35"/>

      <rect x="56" y="40" width="548" height="328" rx="8" fill="none" stroke="${trimColor}" stroke-width="10"/>
      <rect x="62" y="46" width="536" height="316" rx="6" fill="none" stroke="${trimHighlight}" stroke-width="2"/>

      <rect x="238" y="48" width="6" height="312" fill="${trimColor}"/>
      <rect x="418" y="48" width="6" height="312" fill="${trimColor}"/>
      <rect x="64" y="212" width="532" height="5" fill="${trimColor}"/>

      <polygon points="64,48 210,48 120,360 64,360" fill="url(#glassReflection)"/>
      <polygon points="430,48 520,48 440,360 390,360" fill="url(#glassReflection)"/>

      <rect x="48" y="362" width="564" height="12" rx="3" fill="#451a03"/>
      <rect x="48" y="362" width="564" height="3" fill="#78350f"/>
      <rect x="52" y="374" width="556" height="6" fill="#1c0a00"/>
    </g>
  `;
}

export function renderWallDecorAndBookshelf(env, energy) {
  return `
    <g id="wall-decor">
      <rect x="660" y="136" width="305" height="10" rx="2" fill="#451a03"/>
      <rect x="660" y="136" width="305" height="3" fill="#78350f"/>
      <rect x="680" y="146" width="8" height="16" fill="#1e293b"/>
      <rect x="935" y="146" width="8" height="16" fill="#1e293b"/>

      <rect x="674" y="96" width="12" height="40" rx="1" fill="#dc2626"/>
      <rect x="676" y="102" width="8" height="3" fill="#fef08a"/>
      <rect x="688" y="102" width="14" height="34" rx="1" fill="#2563eb"/>
      <rect x="690" y="108" width="10" height="2" fill="#93c5fd"/>
      <rect x="704" y="92" width="11" height="44" rx="1" fill="#059669"/>
      <rect x="717" y="104" width="13" height="32" rx="1" fill="#7c3aed"/>

      <g transform="rotate(-12 742 120)">
        <rect x="736" y="98" width="12" height="38" rx="1" fill="#f59e0b"/>
        <rect x="738" y="104" width="8" height="4" fill="#0f172a"/>
      </g>

      <g id="star-trophy">
        <rect x="780" y="128" width="24" height="8" fill="#334155"/>
        <rect x="789" y="118" width="6" height="10" fill="#eab308"/>
        <rect x="782" y="102" width="20" height="16" rx="2" fill="#facc15"/>
        <rect x="778" y="105" width="4" height="9" fill="#eab308"/>
        <rect x="802" y="105" width="4" height="9" fill="#eab308"/>
        <text x="792" y="113" text-anchor="middle" font-family="monospace" font-size="8" font-weight="bold" fill="#422006">★</text>
      </g>

      <rect x="832" y="118" width="22" height="18" rx="3" fill="#bae6fd" opacity="0.45"/>
      <rect x="832" y="130" width="22" height="6" fill="#78350f"/>
      <circle cx="843" cy="124" r="6" fill="#22c55e"/>
      <circle cx="840" cy="121" r="4" fill="#4ade80"/>

      <rect x="882" y="114" width="26" height="22" rx="2" fill="#1e293b"/>
      <rect x="886" y="118" width="18" height="11" fill="#0f172a"/>
      <rect x="890" y="121" width="4" height="4" fill="#38bdf8"/>
      <rect x="897" y="123" width="3" height="3" fill="#f43f5e"/>

      <rect x="926" y="124" width="16" height="12" rx="3" fill="#facc15"/>
      <rect x="932" y="116" width="10" height="10" rx="3" fill="#facc15"/>
      <rect x="941" y="120" width="5" height="3" fill="#f97316"/>
      <rect x="937" y="118" width="2" height="2" fill="#0f172a"/>

      <rect x="660" y="20" width="305" height="58" rx="8" fill="#090d16" stroke="#1e293b" stroke-width="1.5"/>
      <circle cx="678" cy="38" r="4" fill="#10b981"/>
      <text x="690" y="42" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="#f8fafc">
        ${env.city} • ${env.localTimeStr} CET
      </text>
      <text x="950" y="42" text-anchor="end" font-family="Courier New, monospace" font-size="12" font-weight="bold" fill="#38bdf8">
        ${env.tempC}°C
      </text>
      <text x="674" y="62" font-family="Courier New, monospace" font-size="10" fill="#94a3b8">
        ${env.label.toUpperCase()} | WIND ${env.windKmh}KM/H | ★ ${energy.totalStars}
      </text>
    </g>
  `;
}

export function renderDeskAndEquipment(env, energy, state) {
  const lampOn = Boolean(state.lampOn);
  const station = RADIO_STATIONS[state.radioIndex % RADIO_STATIONS.length];

  return `
    <g id="studio-desk-setup">
      <ellipse cx="340" cy="320" rx="220" ry="120" fill="url(#monitorGlow)"/>
      ${lampOn ? `<ellipse cx="145" cy="340" rx="185" ry="145" fill="url(#lampCone)"/>` : ''}

      <rect x="0" y="406" width="1000" height="16" fill="#78350f"/>
      <rect x="0" y="406" width="1000" height="3" fill="#b45309"/>
      <rect x="0" y="422" width="1000" height="102" fill="url(#deskTopGrad)"/>

      <rect x="92" y="396" width="44" height="10" rx="3" fill="#334155"/>
      <rect x="110" y="330" width="6" height="66" fill="#475569"/>
      <polygon points="90,330 136,330 152,302 106,302" fill="${lampOn ? '#facc15' : '#475569'}"/>
      ${lampOn ? `<ellipse cx="122" cy="332" rx="18" ry="6" fill="#fef08a"/>` : ''}

      <rect x="295" y="388" width="60" height="18" fill="#1e293b"/>
      <rect x="275" y="402" width="100" height="6" rx="2" fill="#334155"/>
      <rect x="195" y="242" width="260" height="150" rx="8" fill="#0f172a" stroke="#334155" stroke-width="3"/>
      <rect x="203" y="250" width="244" height="130" rx="4" fill="#050811"/>

      <rect x="203" y="250" width="244" height="16" fill="#0f172a"/>
      <circle cx="213" cy="258" r="3" fill="#ef4444"/>
      <circle cx="223" cy="258" r="3" fill="#eab308"/>
      <circle cx="233" cy="258" r="3" fill="#22c55e"/>
      <text x="246" y="261" font-family="Courier New, monospace" font-size="8.5" fill="#94a3b8">
        'main.${energy.topLanguage === 'TypeScript' ? 'ts' : energy.topLanguage === 'JavaScript' ? 'js' : energy.topLanguage.toLowerCase().slice(0, 3)}`

      </text>

      <rect x="214" y="276" width="54" height="5" rx="2" fill="#f43f5e"/>
      <rect x="274" y="276" width="82" height="5" rx="2" fill="#38bdf8"/>
      <rect x="226" y="288" width="96" height="5" rx="2" fill="#a855f7"/>
      <rect x="328" y="288" width="44" height="5" rx="2" fill="#facc15"/>
      <rect x="226" y="300" width="68" height="5" rx="2" fill="#10b981"/>
      <rect x="300" y="300" width="110" height="5" rx="2" fill="#64748b"/>
      <rect x="238" y="312" width="88" height="5" rx="2" fill="#38bdf8"/>
      <rect x="238" y="324" width="124" height="5" rx="2" fill="#f43f5e"/>
      <rect x="368" y="323" width="6" height="8" fill="#38bdf8" style="animation: cursorBlink 1s infinite;"/>

      <text x="214" y="352" font-family="Courier New, monospace" font-size="8" fill="#10b981">
        ✓ BUILD PASSING • ${energy.commitsToday} COMMITS TODAY
      </text>
      <text x="214" y="366" font-family="Courier New, monospace" font-size="7.5" fill="#64748b">
        $ state: ${energy.energyLevel}
      </text>

      <rect x="506" y="376" width="16" height="30" fill="#1e293b"/>
      <rect x="490" y="402" width="48" height="6" rx="2" fill="#334155"/>
      <rect x="462" y="224" width="104" height="152" rx="7" fill="#0f172a" stroke="#334155" stroke-width="3"/>
      <rect x="468" y="230" width="92" height="138" rx="3" fill="#050811"/>
      <text x="474" y="243" font-family="Courier New, monospace" font-size="8" font-weight="bold" fill="#38bdf8">
        SYS_MONITOR
      </text>
      ${renderMiniMonitorGrid()}
      <text x="474" y="328" font-family="Courier New, monospace" font-size="7" fill="#94a3b8">LAST VISITOR:</text>
      <text x="474" y="339" font-family="Courier New, monospace" font-size="8" font-weight="bold" fill="#f43f5e">
        @${String(state.lastVisitor || 'GUEST').slice(0, 12)}
      </text>
      <text x="474" y="354" font-family="Courier New, monospace" font-size="7" fill="#10b981">
        CAT PETS: ♥ ${state.catPets || 0}
      </text>

      <rect x="235" y="428" width="180" height="26" rx="4" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
      <rect x="242" y="433" width="166" height="4" rx="1" fill="#64748b"/>
      <rect x="242" y="440" width="166" height="4" rx="1" fill="#64748b"/>
      <rect x="262" y="447" width="126" height="4" rx="1" fill="#38bdf8" style="animation: rgbCycle 6s infinite;"/>

      <rect x="435" y="431" width="22" height="16" rx="7" fill="#334155" stroke="#64748b" stroke-width="1"/>
      <line x1="446" y1="431" x2="446" y2="438" stroke="#38bdf8" stroke-width="1.5"/>

      <rect x="165" y="420" width="26" height="30" rx="3" fill="#f8fafc"/>
      <rect x="165" y="428" width="26" height="8" fill="#38bdf8"/>
      <path d="M191,426 H198 V442 H191" stroke="#f8fafc" stroke-width="3" fill="none"/>
      <path d="M173,412 Q169,402 175,392" stroke="#e2e8f0" stroke-width="2" fill="none" stroke-linecap="round" style="animation: steamRise 3.2s infinite ease-out;"/>
      <path d="M183,414 Q187,403 181,393" stroke="#e2e8f0" stroke-width="2" fill="none" stroke-linecap="round" style="animation: steamRise 3.2s infinite ease-out 1.4s;"/>

      <!-- Lo-Fi Radio Stereo Deck (Shifted right to x: 685 so Cat has breathing room) -->
      <rect x="685" y="352" width="118" height="54" rx="5" fill="#1e293b" stroke="#475569" stroke-width="2"/>
      <circle cx="707" cy="382" r="16" fill="#090d16" stroke="#334155" stroke-width="2"/>
      <circle cx="707" cy="382" r="6" fill="#334155"/>
      <rect x="731" y="360" width="64" height="22" rx="2" fill="#050811"/>
      <text x="735" y="370" font-family="Courier New, monospace" font-size="7" font-weight="bold" fill="${station.accent}">
        ${station.freq}
      </text>
      <text x="735" y="379" font-family="Courier New, monospace" font-size="5.8" fill="#cbd5e1">
        ${station.name.slice(0, 14)}
      </text>
      <rect x="737" y="388" width="4" height="12" fill="${station.accent}" style="animation: eqPulse 0.7s infinite;"/>
      <rect x="744" y="385" width="4" height="15" fill="${station.accent}" style="animation: eqPulse 0.55s infinite;"/>
      <rect x="751" y="390" width="4" height="10" fill="${station.accent}" style="animation: eqPulse 0.8s infinite;"/>
      <rect x="758" y="386" width="4" height="14" fill="${station.accent}" style="animation: eqPulse 0.65s infinite 0.2s;"/>
      <rect x="765" y="389" width="4" height="11" fill="${station.accent}" style="animation: eqPulse 0.75s infinite 0.1s;"/>
      <rect x="772" y="385" width="4" height="15" fill="${station.accent}" style="animation: eqPulse 0.6s infinite 0.3s;"/>
      <line x1="793" y1="352" x2="817" y2="314" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="817" cy="314" r="2.5" fill="${station.accent}"/>

    </g>
  `;
}
function renderMiniMonitorGrid() {
  const colors = ['#0f172a', '#064e3b', '#059669', '#10b981', '#34d399'];
  const rects = new Array();
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      const idx = (row * 7 + col * 3) % colors.length;
      const x = 475 + col * 11;
      const y = 256 + row * 11;
      rects.push(el('rect', { x: x, y: y, width: 8, height: 8, rx: '1.5', fill: colors[idx] }));
    }
  }
  return el('g', { id: 'mini-contrib-grid' }, rects.join(''));
}
