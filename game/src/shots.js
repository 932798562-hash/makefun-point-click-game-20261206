// The three screenshot scenes behind ?shot=start|play|end. Each one is a state the real
// game reaches by playing: start is the fresh opening, play is part-way through the puzzle
// chain (door unlocked, ship seen through the telescope, lamp oiled), and end is the lit
// lamp at dawn. The scenes set the same flags the hotspot actions set, and Milo stands
// where a player who had just done those things would stand.

import { openingLine, lineFor } from './dialogue.js';

/** Stage `name` on a fresh world and return the dialogue line the scene shows. */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    state.flags.doorOpen = true;
    state.flags.seenShip = true;
    state.flags.oilUsed = true;
    state.items.find((item) => item.id === 'key').used = true;
    state.items.find((item) => item.id === 'oil').used = true;
    state.usedCount = 3;
    state.milo.x = 430;
    state.toast = 'Lamp oiled';
    state.dialogue = lineFor('lampOiled', state);
    return;
  }
  if (name === 'end') {
    state.flags.doorOpen = true;
    state.flags.seenShip = true;
    state.flags.oilUsed = true;
    state.flags.lampLit = true;
    state.flags.ended = true;
    state.items.find((item) => item.id === 'key').used = true;
    state.items.find((item) => item.id === 'oil').used = true;
    state.usedCount = 4;
    state.milo.x = 470;
    state.toast = 'The light is lit!';
    state.dialogue = lineFor('lampLit', state);
    return;
  }
  // start, and anything else: the opening, lamp dark, Milo anxious on the path.
  state.dialogue = openingLine();
}
