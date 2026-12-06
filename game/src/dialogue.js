// Every line anyone says, chosen by what Milo has already done: the keeper remembers.
// The dialogue box shows one line at a time; each hotspot event picks a fresh line here,
// so a second visit never repeats the first visit's words.

const LINES = {
  opening: {
    speaker: 'Milo',
    text: 'The lamp is dark and the fog is coming in. That ship out there cannot see the rocks — I have to light the lamp before night falls.',
  },
  doorLocked: {
    speaker: 'Milo',
    text: 'Locked. The sea air rusted the lock again — good thing I still carry the brass key.',
  },
  doorUnlocked: {
    speaker: 'Milo',
    text: 'The brass key turns! The door is open. But the lamp is dry — it will need oil before it can burn.',
  },
  lampOiled: {
    speaker: 'Milo',
    text: 'Oil in the lamp, wick trimmed. One spark and the light will be back. The ship is still waiting out there.',
  },
  lampLit: {
    speaker: 'Milo',
    text: 'There it is — the light! Dawn is breaking and the ship is turning for the harbour. The last light is lit.',
  },
  doorLit: {
    speaker: 'Milo',
    text: 'The lamp is burning bright and steady. My watch is done — for tonight, at least.',
  },
  shipSeen: {
    speaker: 'Milo',
    text: 'Through the telescope: a ship, holding off in the fog, waiting for my light. I must hurry — the dark is coming fast.',
  },
  shipAgain: {
    speaker: 'Milo',
    text: 'The ship is still there, waiting. No more looking — I have to get that lamp lit.',
  },
  boatFirst: {
    speaker: 'Milo',
    text: 'My old rowboat. She leaks a little, but she floats. First, let me look through the telescope and see who is out there.',
  },
  boatReady: {
    speaker: 'Milo',
    text: 'If the lamp fails, I could row out to warn the ship myself. But the lamp is the safer light — oil it, then light it.',
  },
  boatSafe: {
    speaker: 'Milo',
    text: 'The ship is safe in the harbour now. The old boat can rest — tonight, the light did the work.',
  },
  walking: {
    speaker: 'Milo',
    text: 'On my way.',
  },
};

/** Pick the line for an event, given the keeper's memory (what he has already done). */
export function lineFor(event, state) {
  if (event === 'doorLocked') return { ...LINES.doorLocked, visible: true };
  if (event === 'boatFirst' && state.usedCount > 2) return { ...LINES.boatReady, visible: true };
  return { ...(LINES[event] ?? LINES.opening), visible: true };
}

/** The opening line, shown before Milo has done anything. */
export function openingLine() {
  return { ...LINES.opening, visible: true };
}

/** A short line while Milo walks, so the game answers at once instead of waiting. */
export function walkingLine() {
  return { ...LINES.walking, visible: true };
}
