// Boot and the one loop: the world advances in fixed 1/60 s steps, the renderer paints
// what is there, and input answers at once — Milo sets off the moment a hotspot is clicked.
//
// ?seed=N fixes the scene. ?shot=start|play|end stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot. ?autotest=click:door
// (or telescope, boat) loads the game, walks Milo to that hotspot and uses it, so a test
// can read the changed dialogue and flags from the page's text and window.__game.

import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { openingLine, lineFor, walkingLine } from './dialogue.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autotest = params.get('autotest');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();
const state = world.state;

/** Say a line: in the dialogue bar, and in the page's text for screen readers and tests. */
function say(event) {
  const line = lineFor(event, state);
  state.dialogue = { speaker: line.speaker, text: line.text, visible: true };
  status.textContent = `${line.speaker}: ${line.text}`;
  if (event === 'lampLit') audio.fanfare();
  else if (event === 'doorUnlocked' || event === 'shipSeen') audio.chime();
}

/** What a hotspot click does: Milo walks, and the world answers when he arrives. */
function onUse(id) {
  if (state.flags.ended) return;
  if (world.useHotspot(id)) {
    state.dialogue = { speaker: walkingLine().speaker, text: walkingLine().text, visible: true };
    status.textContent = `Milo: ${walkingLine().text}`;
    audio.click();
  }
}

function onRestart() {
  world.reset();
  state.dialogue = openingLine();
  status.textContent = `Milo: ${openingLine().text}`;
}

function runShot(name) {
  stageShot(name, world);
  status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, world, { onUse, onRestart });
  state.dialogue = openingLine();
  status.textContent = `Milo: ${openingLine().text}`;
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP, say);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  // ?autotest=click:door,telescope,door,door walks Milo through a whole chain of
  // hotspots and uses each, so a test can read the changed flags and dialogue.
  if (autotest && autotest.startsWith('click:')) {
    const ids = autotest.slice('click:'.length).split(',').map((part) => part.trim()).filter(Boolean);
    for (const id of ids) {
      onUse(id);
      // Walk instantly: the test wants the arrival, not the stroll.
      state.milo.x = state.milo.targetX ?? state.milo.x;
      state.milo.walking = false;
      state.milo.targetX = null;
      const pending = state.pending;
      state.pending = null;
      if (pending !== null) world.arriveAt(pending, say);
      if (state.flags.ended) break;
    }
    window.__autotestDone = true;
  }

  requestAnimationFrame(frame);
}

// For tests and for anyone watching the game: the live state (flags, dialogue, Milo).
// The getters read the current objects, since dialogue is replaced when Milo speaks.
window.__game = {
  state,
  get flags() { return state.flags; },
  get dialogue() { return state.dialogue; },
  get milo() { return state.milo; },
};

if (shot) runShot(shot);
else runGame();
