/**
 * engine/main.mjs
 * Master Scene Compiler & Visitor Interaction State Machine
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
      lastVisitor: 'youssefkaroud',
      notes: [
        { author: 'system', text: 'WELCOME TO SOUSSE!', color: '#fef08a' },
        { author: 'dev', text: 'SHIPPING CODE...', color: '#bae6fd' }
      ]
    };
  }
}

function applyVisitorInteraction(state) {
  const eventName = process.env.EVENT_NAME || '';
  const issueTitle = (process.env.ISSUE_TITLE || '').trim();
  const visitor = (process.env.VISITOR || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');

  if (eventName !== 'issues' || !issueTitle) {
    return state;
  }

  const lower = issueTitle.toLowerCase();
  state.lastVisitor = visitor || 'guest';

  if (lower.startsWith('world:lamp') || lower.startsWith('toggle_lamp')) {
    state.lampOn = !state.lampOn;
    state.lastInteraction = 'TOGGLE_LAMP';
  } else if (lower.startsWith('world:pet') || lower.startsWith('pet_cat')) {
    state.catPets = (Number(state.catPets) || 0) + 1;
    state.lastInteraction = 'PET_CAT';
  } else if (lower.startsWith('world:radio') || lower.startsWith('switch_radio')) {
    state.radioIndex = ((Number(state.radioIndex) || 0) + 1) % RADIO_STATIONS.length;
    state.lastInteraction = 'SWITCH_RADIO';
  } else if (lower.startsWith('note:') || lower.startsWith('pin_note:')) {
    const colonIdx = issueTitle.indexOf(':');
    const message = issueTitle.slice(colonIdx + 1).trim();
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

function renderBottomHudBar(env, energy, state) {
  const station = RADIO_STATIONS[state.radioIndex % RADIO_STATIONS.length];
  const syncStamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  return `
    <g id="bottom-status-bar">
      <rect x="0" y="524" width="1000" height="36" fill="#050811"/>
      <line x1="0" y1="524" x2="1000" y2="524" stroke="#1e293b" stroke-width="1.5"/>
      <circle cx="22" cy="542" r="4" fill="#10b981"/>
      <text x="34" y="546" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="#f8fafc">
        @${energy.username.toUpperCase()} // ${energy.energyLevel}
      </text>
      <text x="500" y="546" text-anchor="middle" font-family="Courier New, monospace" font-size="11" font-weight="bold" fill="${station.accent}">
        ♫ ${station.freq} [${station.name}] • LAMP: ${state.lampOn ? 'ON' : 'OFF'}
      </text>
      <text x="980" y="546" text-anchor="end" font-family="Courier New, monospace" font-size="10" fill="#64748b">
        SYNC: ${syncStamp}
      </text>
    </g>
  `;
}

async function compileWorld() {
  const token = process.env.GITHUB_TOKEN || '';
  const username = process.env.GITHUB_REPOSITORY_OWNER || 'youssefkaroud';

  let state = loadWorldState();
  state = applyVisitorInteraction(state);

  const [env, energy] = await Promise.all([
    fetchSousseEnvironment(),
    fetchCodingEnergy(token, username)
  ]);

  const svgDocument = `
<svg width="1000" height="560" viewBox="0 0 1000 560" fill="none" xmlns="http://www.w3.org/2000/svg">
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

  ${renderSkyAndHorizon(env)}
  ${renderStudioWalls(env)}
  ${renderWallDecorAndBookshelf(env, energy)}
  ${renderStickyNoteWall(state)}
  ${renderDeskAndEquipment(env, energy, state)}
  ${renderPixelCat(energy, state)}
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
