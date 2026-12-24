/**
 * engine/main.mjs
 * Master Scene Compiler & Visitor Interaction State Machine
 * Combines live Sousse meteorology, GitHub GraphQL telemetry, and visitor commands into assets/world.svg.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fetchSousseEnvironment, fetchCodingEnergy } from './weather.mjs';
import { buildSkyDefs, buildSkyStyles, renderSkyAndHorizon } from './sky.mjs';
import {
  RADIO_STATIONS,
  buildStudioDefs,
  buildStudioStyles,
  renderStudioWalls,
  renderWallDecorAndBookshelf,
  renderDeskAndEquipment
} from './studio.mjs';
import {
  buildCreatureStyles,
  renderStickyNoteWall,
  renderPixelCat
} from './creatures.mjs';

const STATE_PATH = path.resolve('assets/state.json');
const OUTPUT_SVG_PATH = path.resolve('assets/world.svg');

const STICKY_COLORS = ['#fef08a', '#bae6fd', '#fbcfe8', '#bbf7d0', '#fed7aa', '#e9d5ff'];

/**
 * Loads persistent studio state from assets/state.json
 */
function loadWorldState() {
  try {
    const raw = fs.readFileSync(STATE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {
      lampOn: true,
      radioIndex: 0,
      catPets: 12,
      lastInteraction: 'SYSTEM_BOOT',
      lastVisitor: 'BUILDER',
      notes: [
        { author: 'system', text: 'WELCOME TO SOUSSE!', color: '#fef08a' },
        { author: 'dev', text: 'SHIPPING CODE...', color: '#bae6fd' }
      ]
    };
  }
}

/**
 * Mutates studio state when a visitor triggers a GitHub Issue command
 */
function applyVisitorInteraction(state) {
  const eventName = process.env.EVENT_NAME || '';
  const issueTitle = (process.env.ISSUE_TITLE || '').trim();
  const visitor = (process.env.VISITOR || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');

  if (eventName !== 'issues' || !issueTitle) {
    return state;
  }

  const upper = issueTitle.toUpperCase();
  state.lastVisitor = visitor || 'guest';

  if (upper.startsWith('TOGGLE_LAMP')) {
    state.lampOn = !state.lampOn;
    state.lastInteraction = 'TOGGLE_LAMP';
  } else if (upper.startsWith('PET_CAT')) {
    state.catPets = (Number(state.catPets) || 0) + 1;
    state.lastInteraction = 'PET_CAT';
  } else if (upper.startsWith('SWITCH_RADIO')) {
    state.radioIndex = ((Number(state.radioIndex) || 0) + 1) % RADIO_STATIONS.length;
    state.lastInteraction = 'SWITCH_RADIO';
  } else if (upper.startsWith('PIN_NOTE:')) {
    const message = issueTitle.slice(9).trim();
    if (message.length > 0) {
      const color = STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)];
      state.notes = Array.isArray(state.notes) ? state.notes : [];
      state.notes.push({
        author: visitor || 'guest',
        text: message.slice(0, 28),
        color
      });
      if (state.notes.length > 6) {
        state.notes = state.notes.slice(-6);
      }
      state.lastInteraction = 'PIN_NOTE';
    }
  }

  return state;
}

/**
 * Renders the Bottom HUD Status Bar beneath the Walnut Desk (y: 524..560)
 */
function renderBottomHudBar(env, energy, state) {
  const station = RADIO_STATIONS[state.radioIndex % RADIO_STATIONS.length];
  const syncStamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  return `
    <g id="bottom-status-bar">
      <rect x="0" y="524" width="1000" height="36" fill="#050811"/>
      <line x1="0" y1="524" x2="1000" y2="524" stroke="#1e293b" stroke-width="1.5"/>

      <!-- Left: Studio Owner & Energy Status -->
      <circle cx="22" cy="542" r="4" fill="#10b981"/>
      <text x="34" y="546" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="#f8fafc">
        @${energy.username.toUpperCase()} // ${energy.energyLevel}
      </text>

      <!-- Center: Active Lo-Fi Station -->
      <text x="500" y="546" text-anchor="middle" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="${station.accent}">
        ♫ ${station.freq} [${station.name}] • LAMP: ${state.lampOn ? 'ON' : 'OFF'}
      </text>

      <!-- Right: Last Sync Timestamp -->
      <text x="980" y="546" text-anchor="end" font-family="Courier New, monospace" font-size="10" fill="#64748b">
        SYNC: ${syncStamp}
      </text>
    </g>
  `;
}

/**
 * Compiles the complete 1000x560 SVG diorama
 */
async function compileWorld() {
  const token = process.env.GITHUB_TOKEN || '';
  const username = process.env.GITHUB_REPOSITORY_OWNER || 'YOUR_USERNAME';

  let state = loadWorldState();
  state = applyVisitorInteraction(state);

  const [env, energy] = await Promise.all([
    fetchSousseEnvironment(),
    fetchCodingEnergy(token, username)
  ]);

  const svgDocument = `
<svg width="1000" height="560" viewBox="0 0 1000 560" fill="none" xmlns="http://w3.org">
  <defs>
    ${buildSkyDefs(env)}
    ${buildStudioDefs(env, state)}
  </defs>

  <style>
    svg { shape-rendering: geometricPrecision; }
    ${buildSkyStyles()}
    ${buildStudioStyles()}
    ${buildCreatureStyles()}
  </style>

  <!-- LAYER 1: Exterior Sousse Sky, Sea, Coastline & Weather Shaders -->
  ${renderSkyAndHorizon(env)}

  <!-- LAYER 2: Studio Walls, Window Frame, Glass Reflections & Sill -->
  ${renderStudioWalls(env, state)}

  <!-- LAYER 3: Bookshelf Collectibles & Sousse Weather Plaque -->
  ${renderWallDecorAndBookshelf(env, energy)}

  <!-- LAYER 4: Visitor Sticky-Note Corkboard -->
  ${renderStickyNoteWall(state)}

  <!-- LAYER 5: Developer Desk, Dual Monitors, Lamp, Coffee, Plant & Radio -->
  ${renderDeskAndEquipment(env, energy, state)}

  <!-- LAYER 6: State-Machine Pixel Cat Companion -->
  ${renderPixelCat(energy, state)}

  <!-- LAYER 7: Bottom Telemetry Status Bar -->
  ${renderBottomHudBar(env, energy, state)}
</svg>
  `.trim();

  fs.mkdirSync(path.dirname(OUTPUT_SVG_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
  fs.writeFileSync(OUTPUT_SVG_PATH, svgDocument, 'utf8');

  console.log(
    `[WORLD ENGINE] Rendered Sousse (${env.solarPhase}, ${env.tempC}°C, ${env.condition}) | ` +
    `Cat: ${energy.energyLevel} | Lamp: ${state.lampOn ? 'ON' : 'OFF'}`
  );
}

compileWorld().catch((err) => {
  console.error('[WORLD ENGINE ERROR]', err);
  process.exit(1);
});
