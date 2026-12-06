// Everything the eye sees, drawn by hand on one canvas: the dusk cliff, the lighthouse,
// the sea and the ship, Milo the keeper, the hotspots, the dialogue bar and the inventory.
// The playfield is a fixed 1280x800; the canvas element scales it to the window.

import { HOTSPOTS, GROUND_Y } from './world.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

const FONT = 'Georgia, "Times New Roman", serif';
const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

const INVENTORY_Y = 720;
const DIALOGUE = { x: 40, y: 600, w: 720, h: 112 };

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The sky, the sun and the first stars: dusk at the start, dawn when the lamp is lit. */
function drawSky(ctx, state) {
  const lit = state.flags.lampLit;
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  if (lit) {
    sky.addColorStop(0, '#ffe9b8');
    sky.addColorStop(0.55, '#f7b98a');
    sky.addColorStop(1, '#e58a7a');
  } else {
    sky.addColorStop(0, '#2b2350');
    sky.addColorStop(0.55, '#6b3a6e');
    sky.addColorStop(1, '#e0784f');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 470);

  if (lit) {
    // Dawn sun rising over the sea.
    const glow = ctx.createRadialGradient(1080, 430, 8, 1080, 430, 190);
    glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
    glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(880, 230, 400, 240);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 430, 42, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // The last of the setting sun, sinking behind the lighthouse.
    const glow = ctx.createRadialGradient(330, 430, 8, 330, 430, 200);
    glow.addColorStop(0, 'rgba(255, 170, 90, 0.9)');
    glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(120, 220, 420, 250);
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath();
    ctx.arc(330, 435, 46, 0, Math.PI * 2);
    ctx.fill();
    // Early stars pricking through the upper dusk.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    const stars = [[80, 60], [180, 110], [520, 50], [700, 90], [900, 55], [1150, 120], [1010, 150], [420, 140]];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The sea, the rocks it breaks on, and the ship waiting in the fog. */
function drawSea(ctx, state) {
  const lit = state.flags.lampLit;
  const sea = ctx.createLinearGradient(0, 460, 0, VIEW_HEIGHT);
  if (lit) {
    sea.addColorStop(0, '#e8a06a');
    sea.addColorStop(0.4, '#7fa8b8');
    sea.addColorStop(1, '#3f6d84');
  } else {
    sea.addColorStop(0, '#c96a4e');
    sea.addColorStop(0.35, '#5d4a72');
    sea.addColorStop(1, '#2c3350');
  }
  ctx.fillStyle = sea;
  ctx.fillRect(0, 460, VIEW_WIDTH, VIEW_HEIGHT - 460);

  // Rolling waves, drawn as pale crests.
  ctx.strokeStyle = lit ? 'rgba(255, 240, 200, 0.55)' : 'rgba(255, 190, 140, 0.45)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const y = 500 + row * 52;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 16) {
      const wave = Math.sin((x + state.time * 40 + row * 90) / 90) * 7;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // The ship: a faint shape in the fog until the telescope finds it, bright and
  // sailing home once the lamp is lit.
  const seen = state.flags.seenShip || lit;
  const shipX = 1000;
  const shipY = 470;
  ctx.save();
  ctx.globalAlpha = lit ? 1 : seen ? 0.9 : 0.35;
  ctx.fillStyle = lit ? '#3a2a1c' : '#241c2e';
  ctx.beginPath();
  ctx.moveTo(shipX - 55, shipY + 22);
  ctx.lineTo(shipX + 55, shipY + 22);
  ctx.lineTo(shipX + 42, shipY + 38);
  ctx.lineTo(shipX - 42, shipY + 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 42, 7, 66);
  ctx.fillStyle = lit ? '#fff2cf' : '#d8c9a8';
  ctx.beginPath();
  ctx.moveTo(shipX + 3, shipY - 40);
  ctx.lineTo(shipX + 44, shipY - 6);
  ctx.lineTo(shipX + 3, shipY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shipX - 3, shipY - 34);
  ctx.lineTo(shipX - 38, shipY - 6);
  ctx.lineTo(shipX - 3, shipY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The cliff the lighthouse stands on, with grass tufts and a worn path. */
function drawCliff(ctx) {
  ctx.fillStyle = '#4a3a4e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.lineTo(820, VIEW_HEIGHT);
  ctx.lineTo(760, 560);
  ctx.lineTo(700, 540);
  ctx.lineTo(520, 552);
  ctx.lineTo(340, 545);
  ctx.lineTo(180, 560);
  ctx.lineTo(0, 545);
  ctx.closePath();
  ctx.fill();
  // Rocky face shading.
  ctx.fillStyle = '#3a2c3e';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(820, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Grass tufts along the cliff top.
  ctx.strokeStyle = '#7a8a4a';
  ctx.lineWidth = 3;
  for (const gx of [60, 150, 240, 480, 600, 690]) {
    ctx.beginPath();
    ctx.moveTo(gx, 556);
    ctx.lineTo(gx - 6, 540);
    ctx.moveTo(gx + 4, 556);
    ctx.lineTo(gx + 6, 538);
    ctx.moveTo(gx + 10, 556);
    ctx.lineTo(gx + 14, 544);
    ctx.stroke();
  }
  // The worn path Milo walks.
  ctx.strokeStyle = 'rgba(214, 186, 140, 0.5)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(430, 566);
  ctx.lineTo(940, 566);
  ctx.stroke();
}

/** The lighthouse itself: striped tower, gallery, and the lamp room (dark, half, or lit). */
function drawLighthouse(ctx, state) {
  const lit = state.flags.lampLit;
  const half = state.flags.oilUsed && !lit;
  // Tower: red and cream stripes.
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(310, 220, 110, 340);
  ctx.fillStyle = '#b23a2e';
  ctx.fillRect(310, 300, 110, 52);
  ctx.fillRect(310, 420, 110, 52);
  // Tower shading on the right edge.
  ctx.fillStyle = 'rgba(60, 20, 30, 0.25)';
  ctx.fillRect(390, 220, 30, 340);
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2e2438';
  ctx.fillRect(292, 200, 146, 20);
  ctx.fillRect(300, 150, 130, 50);
  // Lamp room glass: dark, warm half-light, or blazing.
  if (lit) {
    const glow = ctx.createRadialGradient(365, 175, 6, 365, 175, 260);
    glow.addColorStop(0, 'rgba(255, 230, 140, 0.95)');
    glow.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(100, -90, 530, 530);
    ctx.fillStyle = '#ffe98a';
    ctx.fillRect(306, 156, 118, 38);
    // The beam sweeping out to sea.
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffe98a';
    const sweep = Math.sin(state.time * 0.7) * 0.12;
    ctx.beginPath();
    ctx.moveTo(420, 175);
    ctx.lineTo(1280, 120 + sweep * 400);
    ctx.lineTo(1280, 260 + sweep * 400);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (half) {
    const glow = ctx.createRadialGradient(365, 175, 4, 365, 175, 90);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.8)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(270, 80, 190, 190);
    ctx.fillStyle = '#e8a54b';
    ctx.fillRect(306, 156, 118, 38);
  } else {
    ctx.fillStyle = '#1c1626';
    ctx.fillRect(306, 156, 118, 38);
  }
  // Lamp room roof.
  ctx.fillStyle = '#2e2438';
  ctx.beginPath();
  ctx.moveTo(292, 150);
  ctx.lineTo(365, 108);
  ctx.lineTo(438, 150);
  ctx.closePath();
  ctx.fill();
  // The door: shut and locked, or open with warm light inside.
  if (state.flags.doorOpen) {
    ctx.fillStyle = '#f7c65c';
    ctx.fillRect(330, 470, 70, 90);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(330, 470, 10, 90);
    ctx.fillRect(390, 470, 10, 90);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(336, 470, 8, 90);
  } else {
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(330, 470, 70, 90);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(330, 470, 70, 8);
    ctx.fillStyle = '#d8b25c';
    ctx.beginPath();
    ctx.arc(392, 516, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Small round window above the door.
  ctx.fillStyle = lit || half ? '#ffe98a' : '#1c1626';
  ctx.beginPath();
  ctx.arc(365, 420, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 4;
  ctx.stroke();
}

/** The brass telescope on its tripod, pointing out to sea. */
function drawTelescope(ctx, state) {
  const seen = state.flags.seenShip;
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(807, 500);
  ctx.lineTo(780, 560);
  ctx.moveTo(807, 500);
  ctx.lineTo(834, 560);
  ctx.moveTo(807, 500);
  ctx.lineTo(807, 560);
  ctx.stroke();
  // Brass tube, catching the last light.
  ctx.save();
  ctx.translate(807, 492);
  ctx.rotate(-0.28);
  const brass = ctx.createLinearGradient(0, -14, 0, 14);
  brass.addColorStop(0, '#f7d774');
  brass.addColorStop(0.5, '#b98a2e');
  brass.addColorStop(1, '#7a5a18');
  ctx.fillStyle = brass;
  roundedRect(ctx, -78, -13, 132, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#2e2438';
  ctx.beginPath();
  ctx.arc(58, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = seen ? '#bfe8ff' : '#1c1626';
  ctx.beginPath();
  ctx.arc(58, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The old rowboat beached at the cliff's foot. */
function drawRowboat(ctx) {
  ctx.save();
  ctx.translate(1066, 660);
  ctx.rotate(0.03);
  ctx.fillStyle = '#6e3b22';
  ctx.beginPath();
  ctx.moveTo(-118, -18);
  ctx.quadraticCurveTo(-118, 34, -70, 40);
  ctx.lineTo(70, 40);
  ctx.quadraticCurveTo(118, 34, 118, -18);
  ctx.lineTo(96, -18);
  ctx.lineTo(88, 22);
  ctx.lineTo(-88, 22);
  ctx.lineTo(-96, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5232';
  ctx.fillRect(-70, -6, 140, 10);
  ctx.fillRect(-40, 8, 80, 8);
  // Oars shipped inside.
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-100, -14);
  ctx.lineTo(100, -14);
  ctx.stroke();
  ctx.restore();
}

/** Milo: yellow oilskin coat, flat cap, readable by silhouette, walking with a bob. */
function drawMilo(ctx, state) {
  const milo = state.milo;
  const bob = milo.walking ? Math.abs(Math.sin(milo.bob)) * 4 : 0;
  const x = milo.x;
  const baseY = milo.y - bob;
  ctx.save();
  ctx.translate(x, baseY);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping while he walks.
  const step = milo.walking ? Math.sin(milo.bob) * 10 : 0;
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-8 + step, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(8 - step, 0);
  ctx.stroke();
  // Yellow oilskin coat.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(20, -30);
  ctx.lineTo(-20, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8a520';
  ctx.fillRect(-16, -56, 32, 5);
  // Arms.
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-24, -44);
  ctx.moveTo(14, -72);
  ctx.lineTo(24, -44);
  ctx.stroke();
  // Head and flat cap.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5a2e';
  ctx.beginPath();
  ctx.arc(0, -92, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-16, -94, 32, 5);
  // Beard: the old keeper.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(-9, -82);
  ctx.lineTo(9, -82);
  ctx.lineTo(0, -68);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The pulsing glow and label over each hotspot; the hovered one names its verb. */
function drawHotspots(ctx, state) {
  const pulse = 0.55 + Math.sin(state.time * 3) * 0.25;
  for (let index = 0; index < HOTSPOTS.length; index += 1) {
    const spot = HOTSPOTS[index];
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const active = state.hovered === spot.id || state.selected === index;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : pulse;
    const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, spot.w * 0.75);
    glow.addColorStop(0, 'rgba(255, 214, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(spot.x - 40, spot.y - 40, spot.w + 80, spot.h + 80);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = active ? '#ffe98a' : 'rgba(255, 233, 138, 0.75)';
    ctx.lineWidth = active ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    roundedRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.restore();
    // Label tag above the hotspot.
    ctx.font = `bold 20px ${UI_FONT}`;
    const label = active ? `${spot.verb} — ${spot.label}` : spot.label;
    const textWidth = ctx.measureText(label).width;
    const tagX = Math.max(8, Math.min(VIEW_WIDTH - textWidth - 28, cx - textWidth / 2 - 14));
    const tagY = Math.max(8, spot.y - 40);
    ctx.fillStyle = active ? 'rgba(30, 20, 40, 0.95)' : 'rgba(30, 20, 40, 0.8)';
    roundedRect(ctx, tagX, tagY, textWidth + 28, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.fillText(label, tagX + 14, tagY + 21);
  }
}

/** A brass key, drawn small enough for the inventory slot. */
function drawKeyIcon(ctx, x, y, dim) {
  ctx.save();
  ctx.globalAlpha = dim ? 0.35 : 1;
  ctx.strokeStyle = '#d8b25c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 8, y + 14, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 14);
  ctx.lineTo(x + 40, y + 14);
  ctx.moveTo(x + 32, y + 14);
  ctx.lineTo(x + 32, y + 24);
  ctx.moveTo(x + 40, y + 14);
  ctx.lineTo(x + 40, y + 24);
  ctx.stroke();
  ctx.restore();
}

/** An oil can, drawn small enough for the inventory slot. */
function drawOilIcon(ctx, x, y, dim) {
  ctx.save();
  ctx.globalAlpha = dim ? 0.35 : 1;
  ctx.fillStyle = '#b8bcc4';
  roundedRect(ctx, x + 6, y + 12, 30, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#8a8e96';
  ctx.fillRect(x + 14, y + 6, 14, 8);
  ctx.strokeStyle = '#b8bcc4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 16);
  ctx.lineTo(x + 48, y + 4);
  ctx.stroke();
  ctx.fillStyle = '#e8a54b';
  ctx.beginPath();
  ctx.arc(x + 48, y + 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The inventory strip: the two objects Milo carries, dimmed once used. */
function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20, 14, 30, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, VIEW_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = '#8b93a3';
  ctx.font = `bold 18px ${UI_FONT}`;
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 50);
  const slots = [
    { item: state.items[0], draw: drawKeyIcon },
    { item: state.items[1], draw: drawOilIcon },
  ];
  for (let index = 0; index < slots.length; index += 1) {
    const slotX = 180 + index * 260;
    const { item, draw } = slots[index];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundedRect(ctx, slotX, INVENTORY_Y + 14, 240, 52, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 233, 138, 0.5)';
    ctx.lineWidth = 2;
    roundedRect(ctx, slotX, INVENTORY_Y + 14, 240, 52, 10);
    ctx.stroke();
    draw(ctx, slotX + 10, INVENTORY_Y + 16, item.used);
    ctx.font = `20px ${UI_FONT}`;
    ctx.fillStyle = item.used ? '#8b93a3' : '#f2ead8';
    ctx.fillText(item.name + (item.used ? '  ✓' : ''), slotX + 70, INVENTORY_Y + 48);
  }
  ctx.fillStyle = '#8b93a3';
  ctx.font = `16px ${UI_FONT}`;
  ctx.fillText('Click a hotspot, or press Tab then Enter.  1 / 2 / 3 pick a hotspot.', 760, INVENTORY_Y + 50);
}

/** The dialogue bar: speaker, one wrapped line, large enough to read when shrunk. */
function drawDialogue(ctx, state) {
  if (!state.dialogue.visible || state.dialogue.text === '') return;
  const box = DIALOGUE;
  ctx.fillStyle = 'rgba(18, 12, 28, 0.92)';
  roundedRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe98a';
  ctx.lineWidth = 2;
  roundedRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.font = `bold 22px ${UI_FONT}`;
  ctx.fillText(state.dialogue.speaker, box.x + 22, box.y + 32);
  ctx.fillStyle = '#f2ead8';
  ctx.font = `22px ${FONT}`;
  const lines = wrapText(ctx, state.dialogue.text, box.w - 44);
  for (let index = 0; index < lines.length; index += 1) {
    ctx.fillText(lines[index], box.x + 22, box.y + 62 + index * 28);
  }
  // A small toast above the dialogue when something just changed.
  if (state.toast !== '') {
    ctx.font = `bold 20px ${UI_FONT}`;
    const toastWidth = ctx.measureText(state.toast).width;
    ctx.fillStyle = 'rgba(30, 20, 40, 0.9)';
    roundedRect(ctx, box.x, box.y - 40, toastWidth + 28, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.fillText(state.toast, box.x + 14, box.y - 19);
  }
}

/** The title, and the keeper's task, so the shot reads at a glance. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(18, 12, 28, 0.55)';
  roundedRect(ctx, 300, 12, 680, 76, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe98a';
  ctx.font = `bold 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText("The Lighthouse Keeper's Last Light", 640, 44);
  ctx.fillStyle = '#f2ead8';
  ctx.font = `19px ${UI_FONT}`;
  const goal = state.flags.lampLit
    ? 'The light is lit — the ship is safe.'
    : state.flags.oilUsed
      ? 'The lamp is oiled. Light it before night falls.'
      : state.flags.doorOpen
        ? 'The door is open. The lamp needs oil.'
        : 'The lamp is dark. Light it before night falls.';
  ctx.fillText(goal, 640, 72);
  ctx.textAlign = 'left';
}

/** "The End" over the dawn scene, with the invitation to play again. */
function drawEndOverlay(ctx, state) {
  if (!state.flags.ended) return;
  ctx.fillStyle = 'rgba(20, 14, 30, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffe98a';
  ctx.font = `bold 64px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('The End', 640, 280);
  ctx.fillStyle = '#f2ead8';
  ctx.font = `26px ${FONT}`;
  ctx.fillText('Dawn breaks. The ship is safe in the harbour.', 640, 330);
  ctx.font = `22px ${UI_FONT}`;
  ctx.fillText('Click anywhere to play again', 640, 375);
  ctx.textAlign = 'left';
}

/** Paint one frame of the game. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawCliff(ctx);
  drawLighthouse(ctx, state);
  drawTelescope(ctx, state);
  drawRowboat(ctx);
  drawMilo(ctx, state);
  drawHotspots(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawTitle(ctx, state);
  drawEndOverlay(ctx, state);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state) {
      drawGame(ctx, state);
    },
  };
}
