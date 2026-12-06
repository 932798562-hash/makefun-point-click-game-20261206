// Mouse and keyboard input. The pointer is mapped from the window onto the fixed
// 1280x800 playfield, so a hotspot answers wherever the canvas is scaled to. Hovering a
// hotspot shows the pointer cursor and its verb; Tab cycles the hotspots, Enter uses the
// selected one, 1/2/3 pick one directly, and Esc closes the dialogue bar.

import { HOTSPOTS } from './world.js';
import { VIEW_WIDTH, VIEW_HEIGHT } from './render.js';

export function createInput(canvas, world, hooks) {
  const state = world.state;

  /** Window pixels to playfield pixels, using the canvas's on-screen box. */
  function toPlayfield(clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width) * VIEW_WIDTH,
      y: ((clientY - box.top) / box.height) * VIEW_HEIGHT,
    };
  }

  function hotspotAt(point) {
    for (const spot of HOTSPOTS) {
      if (point.x >= spot.x && point.x <= spot.x + spot.w && point.y >= spot.y && point.y <= spot.y + spot.h) {
        return spot;
      }
    }
    return null;
  }

  function useSelected() {
    const spot = HOTSPOTS[state.selected];
    if (spot) hooks.onUse(spot.id);
  }

  canvas.addEventListener('pointermove', (event) => {
    const spot = hotspotAt(toPlayfield(event.clientX, event.clientY));
    state.hovered = spot === null ? null : spot.id;
    canvas.style.cursor = spot === null ? 'default' : 'pointer';
    if (spot !== null) state.selected = HOTSPOTS.indexOf(spot);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toPlayfield(event.clientX, event.clientY);
    const spot = hotspotAt(point);
    if (state.flags.ended) {
      hooks.onRestart();
      return;
    }
    if (spot !== null) hooks.onUse(spot.id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Tab') {
      event.preventDefault();
      state.selected = (state.selected + 1) % HOTSPOTS.length;
      state.hovered = HOTSPOTS[state.selected].id;
    } else if (event.code === 'Enter' || event.code === 'NumpadEnter') {
      event.preventDefault();
      useSelected();
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      const index = Number(event.code.slice(-1)) - 1;
      state.selected = index;
      state.hovered = HOTSPOTS[index].id;
      useSelected();
    } else if (event.code === 'Escape') {
      state.dialogue.visible = false;
      state.toast = '';
    }
  });

  return { hotspotAt, toPlayfield };
}
