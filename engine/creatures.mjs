/**
 * engine/creatures.mjs
 * State-Machine Pixel Cat Companion & Interactive Visitor Sticky-Note Corkboard
 */

function escapeXml(unsafe) {
  return String(unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildCreatureStyles() {
  return `
    @keyframes tailWag {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(14deg); }
    }
    @keyframes catBreathe {
      0%, 100% { transform: scaleY(1); }
      50% { transform: scaleY(1.04); }
    }
    @keyframes floatZzz {
      0% { transform: translate(0, 0); opacity: 0; }
      30% { opacity: 0.85; }
      100% { transform: translate(12px, -24px); opacity: 0; }
    }
    @keyframes floatHeart {
      0% { transform: translateY(0) scale(0.8); opacity: 0; }
      25% { opacity: 1; transform: translateY(-6px) scale(1.1); }
      100% { transform: translateY(-28px) scale(0.9); opacity: 0; }
    }
    @keyframes earTwitch {
      0%, 92%, 100% { transform: rotate(0deg); }
      95% { transform: rotate(-8deg); }
      98% { transform: rotate(4deg); }
    }
  `;
}

export function renderStickyNoteWall(state) {
  const notes = Array.isArray(state.notes) ? state.notes.slice(-6) : [];

  const slots = [
    { x: 676, y: 205, rot: -3 },
    { x: 772, y: 202, rot: 2 },
    { x: 868, y: 207, rot: -2 },
    { x: 678, y: 292, rot: 2.5 },
    { x: 774, y: 295, rot: -2.5 },
    { x: 866, y: 290, rot: 3 }
  ];

  const renderedNotes = notes.map((note, idx) => {
    const slot = slots[idx % slots.length];
    const bg = note.color || '#fef08a';
    const author = escapeXml(String(note.author || 'guest').slice(0, 11));
        const words = String(note.text || 'HELLO!').toUpperCase().slice(0, 28).split(' ');
    let l1 = '';
    let l2 = '';
    for (const w of words) {
      if ((l1 + ' ' + w).trim().length <= 13 && l2 === '') {
        l1 = (l1 + ' ' + w).trim();
      } else {
        l2 = (l2 + ' ' + w).trim();
      }
    }
    const line1 = escapeXml(l1.slice(0, 13));
    const line2 = escapeXml(l2.slice(0, 13));


    return `
      <g transform="translate(${slot.x}, ${slot.y}) rotate(${slot.rot})">
        <rect x="3" y="4" width="84" height="74" rx="2" fill="#090d16" opacity="0.45"/>
        <rect x="0" y="0" width="84" height="74" rx="2" fill="${bg}"/>
        <rect x="0" y="0" width="84" height="10" fill="#000000" opacity="0.08"/>
        <circle cx="42" cy="5" r="3.5" fill="#ef4444"/>
        <circle cx="41" cy="4" r="1.2" fill="#fecaca"/>
        <text x="7" y="27" font-family="Courier New, monospace" font-size="8.5" font-weight="bold" fill="#0f172a">
          ${line1}
        </text>
        <text x="7" y="40" font-family="Courier New, monospace" font-size="8.5" font-weight="bold" fill="#0f172a">
          ${line2}
        </text>
        <text x="77" y="66" text-anchor="end" font-family="Courier New, monospace" font-size="7.5" font-weight="bold" fill="#334155">
          @${author}
        </text>
      </g>
    `;
  });

  return `
    <g id="corkboard-wall">
      <rect x="660" y="175" width="305" height="212" rx="6" fill="#451a03" stroke="#78350f" stroke-width="2"/>
      <rect x="668" y="183" width="289" height="196" rx="3" fill="#7c2d12"/>
      <rect x="668" y="183" width="289" height="196" rx="3" fill="#9a3412" opacity="0.55"/>

      <rect x="738" y="171" width="148" height="16" rx="3" fill="#090d16" stroke="#334155"/>
      <text x="812" y="182" text-anchor="middle" font-family="Courier New, monospace" font-size="9" font-weight="bold" fill="#fde047">
        VISITOR_WALL (${notes.length}/6)
      </text>

      ${renderedNotes.join('\n      ')}
    </g>
  `;
}

export function renderPixelCat(energy, state) {
  const justPetted = state.lastInteraction === 'PET_CAT';
  const isSleeping = !justPetted && energy.energyLevel === 'SLEEPING';

  const furMain = '#1e293b';
  const furDark = '#0f172a';
  const furWhite = '#f8fafc';
  const eyeColor = justPetted ? '#f43f5e' : '#38bdf8';

  if (isSleeping) {
    return `
      <g id="pixel-cat-sleeping" transform="translate(555, 362)">
        <ellipse cx="38" cy="44" rx="34" ry="6" fill="#090d16" opacity="0.6"/>
        <g style="transform-origin: 38px 40px; animation: catBreathe 3.5s ease-in-out infinite;">
          <rect x="14" y="20" width="48" height="22" rx="10" fill="${furMain}"/>
          <rect x="18" y="24" width="38" height="14" rx="7" fill="${furDark}"/>
          <rect x="8" y="16" width="24" height="20" rx="6" fill="${furMain}"/>
          <polygon points="10,16 14,7 19,16" fill="${furMain}"/>
          <polygon points="22,16 27,7 30,16" fill="${furMain}"/>
          <rect x="12" y="25" width="5" height="2" fill="#94a3b8"/>
          <rect x="21" y="25" width="5" height="2" fill="#94a3b8"/>
          <rect x="28" y="36" width="10" height="5" rx="2" fill="${furWhite}"/>
        </g>
        <text x="14" y="8" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="#bae6fd"
              style="animation: floatZzz 3.2s infinite 0s;">z</text>
        <text x="24" y="0" font-family="Courier New, monospace" font-size="14" font-weight="bold" fill="#38bdf8"
              style="animation: floatZzz 3.2s infinite 1.4s;">Z</text>
      </g>
    `;
  }

  return `
    <g id="pixel-cat-awake" transform="translate(562, 336)">
      <ellipse cx="32" cy="70" rx="26" ry="6" fill="#090d16" opacity="0.65"/>
      <path d="M50 62 Q68 54 64 36" fill="none" stroke="${furMain}" stroke-width="6" stroke-linecap="round"
            style="transform-origin: 50px 62px; animation: tailWag 2.4s ease-in-out infinite;"/>
      <g style="transform-origin: 32px 68px; animation: catBreathe 2.8s ease-in-out infinite;">
        <rect x="16" y="34" width="32" height="34" rx="8" fill="${furMain}"/>
        <polygon points="26,36 38,36 34,54 30,54" fill="${furWhite}"/>
        <rect x="19" y="62" width="10" height="6" rx="2" fill="${furWhite}"/>
        <rect x="35" y="62" width="10" height="6" rx="2" fill="${furWhite}"/>
        <rect x="13" y="12" width="38" height="26" rx="7" fill="${furMain}"/>
        <g style="transform-origin: 18px 12px; animation: earTwitch 5s infinite;">
          <polygon points="14,13 18,1 25,13" fill="${furMain}"/>
          <polygon points="16,12 18,4 22,12" fill="#f43f5e" opacity="0.65"/>
        </g>
        <polygon points="39,13 46,1 50,13" fill="${furMain}"/>
        <polygon points="42,12 46,4 48,12" fill="#f43f5e" opacity="0.65"/>
        <rect x="20" y="21" width="6" height="6" rx="1" fill="${eyeColor}"/>
        <rect x="22" y="22" width="2" height="2" fill="#ffffff"/>
        <rect x="38" y="21" width="6" height="6" rx="1" fill="${eyeColor}"/>
        <rect x="40" y="22" width="2" height="2" fill="#ffffff"/>
        <rect x="30" y="28" width="4" height="3" rx="1" fill="#fb7185"/>
        <line x1="6" y1="26" x2="15" y2="27" stroke="#64748b" stroke-width="1"/>
        <line x1="6" y1="30" x2="15" y2="30" stroke="#64748b" stroke-width="1"/>
        <line x1="49" y1="27" x2="58" y2="26" stroke="#64748b" stroke-width="1"/>
        <line x1="49" y1="30" x2="58" y2="30" stroke="#64748b" stroke-width="1"/>
      </g>
      ${
        justPetted || energy.energyLevel === 'CODING_FLOW'
          ? `
        <g style="animation: floatHeart 2.6s infinite 0.2s;">
          <path d="M24 4 L21 1 A2 2 0 0 1 24 -2 A2 2 0 0 1 27 1 Z" fill="#f43f5e"/>
        </g>
        <g style="animation: floatHeart 2.6s infinite 1.3s;">
          <path d="M42 0 L39 -3 A2 2 0 0 1 42 -6 A2 2 0 0 1 45 -3 Z" fill="#fb7185"/>
        </g>
      `
          : ''
      }
    </g>
  `;
}
