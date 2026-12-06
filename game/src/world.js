// The game's rules and state: Milo the keeper, the three hotspots, and the puzzle chain
// (unlock the door with the brass key, look through the telescope, oil the lamp, light it).
// No drawing and no browser in here: step() moves Milo and fires the action he walked to,
// so the same state is reachable by playing and by staging a screenshot.

export const HOTSPOT_DOOR = 'door';
export const HOTSPOT_TELESCOPE = 'telescope';
export const HOTSPOT_BOAT = 'boat';

export const GROUND_Y = 560;
export const WALK_SPEED = 300;

/** The three hotspots, in the order Tab and keys 1/2/3 visit them. */
export const HOTSPOTS = [
  { id: HOTSPOT_DOOR, label: 'Lighthouse Door', verb: 'Use', x: 318, y: 452, w: 96, h: 108, walkTo: 430 },
  { id: HOTSPOT_TELESCOPE, label: 'Brass Telescope', verb: 'Look', x: 742, y: 448, w: 130, h: 112, walkTo: 700 },
  { id: HOTSPOT_BOAT, label: 'Rowboat', verb: 'Talk', x: 948, y: 606, w: 236, h: 96, walkTo: 940 },
];

/** Milo starts on the cliff path, between the lighthouse and the telescope. */
const MILO_START_X = 560;

/** The two objects Milo carries from the first frame. */
export const STARTING_ITEMS = [
  { id: 'key', name: 'Brass Key' },
  { id: 'oil', name: 'Oil Can' },
];

export function createWorld() {
  const state = {
    time: 0,
    flags: { doorOpen: false, seenShip: false, oilUsed: false, lampLit: false, ended: false },
    milo: { x: MILO_START_X, y: GROUND_Y, targetX: null, walking: false, facing: 1, bob: 0 },
    dialogue: { speaker: 'Milo', text: '', visible: true },
    items: STARTING_ITEMS.map((item) => ({ ...item, used: false })),
    hovered: null,
    selected: 0,
    /** The hotspot Milo is walking to; set on arrival. */
    pending: null,
    /** How many hotspots Milo has used: the keeper's memory, read by dialogue. */
    usedCount: 0,
    /** A short-lived caption over the scene when something changes (e.g. "Door unlocked"). */
    toast: '',
  };

  function reset() {
    state.time = 0;
    state.flags = { doorOpen: false, seenShip: false, oilUsed: false, lampLit: false, ended: false };
    state.milo = { x: MILO_START_X, y: GROUND_Y, targetX: null, walking: false, facing: 1, bob: 0 };
    state.dialogue = { speaker: 'Milo', text: '', visible: true };
    state.items = STARTING_ITEMS.map((item) => ({ ...item, used: false }));
    state.hovered = null;
    state.selected = 0;
    state.pending = null;
    state.usedCount = 0;
    state.toast = '';
  }

  function hotspotById(id) {
    return HOTSPOTS.find((spot) => spot.id === id) ?? null;
  }

  /** Send Milo walking to a hotspot; the action fires when he arrives. */
  function useHotspot(id) {
    const spot = hotspotById(id);
    if (spot === null || state.flags.ended) return false;
    state.pending = id;
    state.milo.targetX = spot.walkTo;
    state.milo.walking = true;
    state.milo.facing = spot.walkTo >= state.milo.x ? 1 : -1;
    return true;
  }

  /** Run the hotspot's effect now that Milo has arrived, and say what happened. */
  function arriveAt(id, say) {
    const flags = state.flags;
    state.usedCount += 1;
    if (id === HOTSPOT_DOOR) {
      if (!flags.doorOpen) {
        flags.doorOpen = true;
        markUsed('key');
        state.toast = 'Door unlocked';
        say('doorUnlocked');
      } else if (!flags.oilUsed) {
        flags.oilUsed = true;
        markUsed('oil');
        state.toast = 'Lamp oiled';
        say('lampOiled');
      } else if (!flags.lampLit) {
        flags.lampLit = true;
        flags.ended = true;
        state.toast = 'The light is lit!';
        say('lampLit');
      } else {
        say('doorLit');
      }
    } else if (id === HOTSPOT_TELESCOPE) {
      if (!flags.seenShip) {
        flags.seenShip = true;
        state.toast = 'A ship in the fog';
        say('shipSeen');
      } else {
        say('shipAgain');
      }
    } else if (id === HOTSPOT_BOAT) {
      say(flags.lampLit ? 'boatSafe' : flags.seenShip ? 'boatReady' : 'boatFirst');
    }
  }

  function markUsed(itemId) {
    const item = state.items.find((entry) => entry.id === itemId);
    if (item) item.used = true;
  }

  /**
   * One fixed step: walk Milo toward his target, and when he arrives, run the hotspot.
   * `say` is the dialogue hook the caller supplies (world never touches the DOM).
   */
  function step(dt, say) {
    state.time += dt;
    const milo = state.milo;
    if (milo.walking && milo.targetX !== null) {
      const gap = milo.targetX - milo.x;
      const stride = WALK_SPEED * dt;
      if (Math.abs(gap) <= stride) {
        milo.x = milo.targetX;
        milo.walking = false;
        milo.targetX = null;
        milo.bob = 0;
        if (state.pending !== null) {
          const id = state.pending;
          state.pending = null;
          arriveAt(id, say);
        }
      } else {
        milo.x += Math.sign(gap) * stride;
        milo.bob += dt * 10;
      }
    }
  }

  reset();
  return { state, reset, useHotspot, arriveAt, step, hotspotById };
}
