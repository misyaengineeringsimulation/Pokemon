import { MinionTrait, PokemonDef, StageDef } from '../types/game';
import { getPokemonCanvasSprite } from './pokemonCanvasSprite';

export interface DefenseRenderState {
  forcefieldLv: number;
  aegisLv: number;
  repulsorLv: number;
  titanLv: number;
  magnetLv: number;
  miniGuardianLv: number;
  thornSpireLv: number;
  chronoFrostLv: number;
  vampiricLv: number;
  guardianMineLv: number;
  aegisFlashTimer: number;
  titanReflectTimer: number;
  counterFlashTimer?: number;
  counterFlashAngle?: number;
  tailwindTimer?: number;
}

export interface RenderablePlayer {
  x: number;
  y: number;
  radius: number;
  facingX: number;
  facingY: number;
  hurtTimer: number;
  shield: number;
  maxShield: number;
  bobPhase: number;
  isMoving: boolean;
  attackPulse: number;
  magmaThrowTimer?: number;
  magmaThrowAngle?: number;
  defenses: DefenseRenderState;
}

export function drawArenaBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  camY: number,
  arenaW: number,
  arenaH: number,
  stage: StageDef
) {
  ctx.fillStyle = stage.arenaBg;
  ctx.fillRect(0, 0, width, height);

  const gridSize = 80;
  const startX = Math.floor(camX / gridSize) * gridSize;
  const startY = Math.floor(camY / gridSize) * gridSize;

  ctx.strokeStyle = stage.arenaGrid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = startX; gx < camX + width + gridSize; gx += gridSize) {
    if (gx < 0 || gx > arenaW) continue;
    const sx = gx - camX;
    ctx.moveTo(sx, Math.max(0, -camY));
    ctx.lineTo(sx, Math.min(height, arenaH - camY));
  }
  for (let gy = startY; gy < camY + height + gridSize; gy += gridSize) {
    if (gy < 0 || gy > arenaH) continue;
    const sy = gy - camY;
    ctx.moveTo(Math.max(0, -camX), sy);
    ctx.lineTo(Math.min(width, arenaW - camX), sy);
  }
  ctx.stroke();

  const tile = 320;
  const txStart = Math.floor(camX / tile) * tile;
  const tyStart = Math.floor(camY / tile) * tile;
  for (let tx = txStart; tx < camX + width + tile; tx += tile) {
    for (let ty = tyStart; ty < camY + height + tile; ty += tile) {
      if (tx <= 80 || ty <= 80 || tx >= arenaW - 80 || ty >= arenaH - 80) continue;
      const sx = tx - camX;
      const sy = ty - camY;
      ctx.fillStyle = stage.arenaGrid;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = stage.arenaAccent;
  ctx.lineWidth = 4;
  ctx.strokeRect(-camX, -camY, arenaW, arenaH);
}

export function drawPlayerPokemon(
  ctx: CanvasRenderingContext2D,
  player: RenderablePlayer,
  pokemon: PokemonDef,
  camX: number,
  camY: number,
  time: number
) {
  const sx = player.x - camX;
  const baseY = player.y - camY;
  const throwTimer = player.magmaThrowTimer ?? 0;
  const throwAngle = player.magmaThrowAngle ?? 0;
  const throwProg = throwTimer > 0 ? 1 - Math.min(1, throwTimer / 0.36) : 0;
  const lungeAmt = throwTimer > 0 ? Math.sin(throwProg * Math.PI) * 5.5 : 0;
  const bobY = Math.sin(player.bobPhase) * (player.isMoving ? 3.2 : 1.5);
  const sy = baseY + bobY + Math.sin(throwAngle) * lungeAmt;
  const pxDraw = sx + Math.cos(throwAngle) * lungeAmt;
  const r = player.radius;
  const def = player.defenses;

  // 1. Mirror Coat Prisms: Floating faceted reflective crystal mirrors (no aura circle)
  if (def.forcefieldLv > 0) {
    const isMega = def.forcefieldLv >= 6;
    const prismCount = isMega ? 4 : def.forcefieldLv >= 3 ? 3 : 2;
    const orbitR = r + 32;
    ctx.save();
    ctx.translate(sx, sy);
    for (let i = 0; i < prismCount; i++) {
      const a = time * (isMega ? 2.1 : 1.45) + (i / prismCount) * Math.PI * 2;
      const mx = Math.cos(a) * orbitR;
      const my = Math.sin(a) * orbitR;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = isMega ? 'rgba(56, 189, 248, 0.35)' : 'rgba(244, 114, 182, 0.35)';
      ctx.strokeStyle = isMega ? '#E0F2FE' : '#F472B6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.lineTo(0, -7);
      ctx.lineTo(11, -3);
      ctx.lineTo(8, 4);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(5, -2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. Magnet & Overclock Defense: Spinning Chrono-Vacuum Energy Arcs
  if (def.magnetLv > 0) {
    const isMega = def.magnetLv >= 6;
    ctx.save();
    ctx.translate(sx, baseY + 6);
    ctx.rotate(time * (isMega ? 3.2 : 1.8));
    ctx.strokeStyle = isMega ? '#34D399' : '#10B981';
    ctx.lineWidth = isMega ? 2.4 : 1.8;
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < 2; i++) {
      const a = i * Math.PI;
      ctx.beginPath();
      ctx.arc(0, 0, r + 14, a + 0.3, a + 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2b. Comfey Tailwind Speed Burst wind streaks beneath player
  if ((def.tailwindTimer ?? 0) > 0) {
    ctx.save();
    ctx.translate(sx, baseY + r * 0.45);
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const phase = (time * 4 + i * 0.33) % 1;
      const wy = -6 + i * 6;
      const wx = -18 - phase * 22;
      ctx.globalAlpha = 1 - phase;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 16, wy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(sx, baseY + r * 0.95, r * 0.95, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Titan Armor Plating: Large Reinforced Armored Shield Dome + Heavy Bastion Plates
  if (def.titanLv > 0) {
    const isMega = def.titanLv >= 6;
    const plateCount = isMega ? 6 : Math.min(5, 2 + Math.floor(def.titanLv / 2));
    const titanR = r + 29 + (isMega ? 6 : 0);
    const plateCol = isMega ? '#FBBF24' : '#94A3B8';
    ctx.save();
    ctx.translate(sx, sy);

    // Large octagonal armored barrier dome encasing the player
    ctx.save();
    ctx.rotate(time * 0.45);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const vx = Math.cos(a) * titanR;
      const vy = Math.sin(a) * titanR;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = def.titanReflectTimer > 0
      ? 'rgba(255, 255, 255, 0.28)'
      : isMega
        ? 'rgba(251, 191, 36, 0.16)'
        : 'rgba(148, 163, 184, 0.18)';
    ctx.fill();
    ctx.strokeStyle = def.titanReflectTimer > 0 ? '#FFFFFF' : plateCol;
    ctx.lineWidth = isMega ? 3.4 : 2.8;
    ctx.stroke();

    // Inner reinforcement ring
    ctx.beginPath();
    ctx.arc(0, 0, titanR - 6, 0, Math.PI * 2);
    ctx.strokeStyle = isMega ? 'rgba(253, 224, 71, 0.45)' : 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Heavy orbiting armored bastion shield plates
    for (let i = 0; i < plateCount; i++) {
      const a = -time * 1.45 + (i / plateCount) * Math.PI * 2;
      const px = Math.cos(a) * titanR;
      const py = Math.sin(a) * titanR;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = def.titanReflectTimer > 0 ? '#FFFFFF' : '#1E293B';
      ctx.strokeStyle = plateCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(10, -4);
      ctx.lineTo(8, 8);
      ctx.lineTo(0, 11);
      ctx.lineTo(-8, 8);
      ctx.lineTo(-10, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = plateCol;
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 3b. Ferro-Seed Summoner Rune (subtle emerald spawn ring beneath player)
  if (def.thornSpireLv > 0) {
    const isMega = def.thornSpireLv >= 6;
    const runeR = r + 18;
    ctx.save();
    ctx.translate(sx, baseY + 4);
    ctx.rotate(time * 1.2);
    ctx.strokeStyle = isMega ? 'rgba(251, 191, 36, 0.55)' : 'rgba(74, 222, 128, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, runeR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3c. Wobbuffet Counter Stance Flash (reactive ghost aura + directional counter impact arc)
  if ((def.counterFlashTimer ?? 0) > 0) {
    const cf = Math.min(1, (def.counterFlashTimer ?? 0) / 0.45);
    const ca = def.counterFlashAngle ?? 0;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = cf * 0.85;
    // Translucent blue Wobbuffet guard spirit behind player
    ctx.fillStyle = 'rgba(96, 165, 250, 0.38)';
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -4, r + 9, r + 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Directional counter arc
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r + 24 + (1 - cf) * 28, ca - 0.85, ca + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Shield Absorption Flash (brief thin ring only when Shield actually absorbs a hit)
  if (player.shield > 0 && def.aegisFlashTimer > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = Math.min(1, def.aegisFlashTimer * 4);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Attack pulse ring when casting signature
  if (player.attackPulse > 0) {
    ctx.beginPath();
    ctx.arc(sx, sy, r + (1 - player.attackPulse) * 22, 0, Math.PI * 2);
    ctx.strokeStyle = pokemon.signature.color;
    ctx.globalAlpha = player.attackPulse * 0.75;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Squash-and-stretch + subtle tilt in movement / throw direction
  ctx.save();
  ctx.translate(pxDraw, sy);
  const throwTilt = throwTimer > 0 ? Math.cos(throwAngle) * Math.sin(throwProg * Math.PI) * 0.22 : 0;
  const tilt = (player.isMoving ? player.facingX * 0.1 : 0) + throwTilt;
  ctx.rotate(tilt);
  const stretch = player.isMoving ? 1 + Math.sin(player.bobPhase * 2) * 0.055 : 1 + Math.sin(time * 3) * 0.025;
  const baseFacesLeft =
    pokemon.id === 'bulbasaur' ||
    pokemon.id === 'charmander' ||
    pokemon.id === 'squirtle' ||
    pokemon.id === 'eevee';
  const flip = baseFacesLeft
    ? player.facingX > 0.15
      ? -1
      : 1
    : player.facingX < -0.15
      ? -1
      : 1;
  ctx.scale(flip / stretch, stretch);

  const flash = player.hurtTimer > 0;
  const sprite = getPokemonCanvasSprite(pokemon.id);

  if (sprite) {
    const drawSize = r * 3.3;
    const drawY = -drawSize * 0.57;
    ctx.drawImage(flash ? sprite.flash : sprite.normal, -drawSize / 2, drawY, drawSize, drawSize);
    ctx.restore();

    if (throwTimer > 0) {
      drawMagmaThrowOverlay(ctx, pxDraw, sy, r, throwProg, throwAngle);
    }

    // Front protective sheen arc when Titan Armor is active so player clearly looks shielded inside
    if (def.titanLv > 0) {
      const isMega = def.titanLv >= 6;
      const titanR = r + 29 + (isMega ? 6 : 0);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.beginPath();
      ctx.arc(0, 0, titanR, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.strokeStyle = def.titanReflectTimer > 0 ? '#FFFFFF' : isMega ? 'rgba(253, 224, 71, 0.75)' : 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // Fallback for the initial decode frame before the SVG finishes rasterizing
  const fillMain = flash ? '#FFFFFF' : pokemon.color;
  const wag = Math.sin(time * (player.isMoving ? 14 : 6)) * 0.22;

  // Back appendages (tails, wings, scarves, wheels)
  if (pokemon.id === 'pikachu') {
    ctx.save();
    ctx.translate(-flip * r * 0.55, r * 0.35);
    ctx.rotate(-flip * (0.4 + wag));
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-flip * 10, -8);
    ctx.lineTo(-flip * 5, -11);
    ctx.lineTo(-flip * 16, -21);
    ctx.lineTo(-flip * 7, -18);
    ctx.lineTo(-flip * 10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pokemon.id === 'charmander' || pokemon.id === 'charizard') {
    ctx.save();
    ctx.translate(-flip * r * 0.65, r * 0.4);
    ctx.rotate(wag);
    ctx.strokeStyle = fillMain;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-flip * 14, 2, -flip * 16, -10);
    ctx.stroke();
    const flameScale = 1 + Math.sin(time * 22) * 0.2;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-flip * 16, -13, 5 * flameScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(-flip * 16, -12, 2.6 * flameScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (pokemon.id === 'greninja') {
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-player.facingX * 6, 4);
    ctx.quadraticCurveTo(
      -player.facingX * 22,
      4 + Math.sin(time * 12) * 5,
      -player.facingX * 30,
      10 + Math.cos(time * 12) * 4
    );
    ctx.lineTo(-player.facingX * 24, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pokemon.id === 'arceus') {
    ctx.save();
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang) => {
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * (r + 9), Math.sin(ang) * (r + 9), 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  } else if (['charizard', 'dragonite', 'zapdos', 'rayquaza'].includes(pokemon.id)) {
    const flap = Math.sin(time * 10) * 5;
    ctx.fillStyle = pokemon.secondaryColor;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.35, -2);
      ctx.lineTo(side * (r * 1.55), -r * 0.9 + flap);
      ctx.lineTo(side * (r * 1.05), r * 0.35 + flap * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  if (pokemon.id === 'bulbasaur') {
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = '#064E3B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-flip * 3, -r * 0.62, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ears / Horns / Crests
  ctx.fillStyle = fillMain;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  if (['pikachu', 'eevee', 'lucario', 'gengar', 'greninja', 'mewtwo', 'tyranitar', 'garchomp'].includes(pokemon.id)) {
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.58, -r * 0.35);
      ctx.lineTo(side * r * 1.05, -r * 1.48);
      ctx.lineTo(side * r * 0.18, -r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (pokemon.id === 'pikachu' && !flash) {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(side * r * 0.88, -r * 1.15);
        ctx.lineTo(side * r * 1.05, -r * 1.48);
        ctx.lineTo(side * r * 0.65, -r * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = fillMain;
      }
    });
  }

  // Main rounded anime body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = fillMain;
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (!flash) {
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.28, r * 0.55, Math.PI * 1.1, Math.PI * 1.7);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  if (!flash) {
    if (pokemon.id === 'pikachu') {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-r * 0.52, r * 0.22, 3.6, 0, Math.PI * 2);
      ctx.arc(r * 0.52, r * 0.22, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (pokemon.id === 'eevee') {
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.62, r * 0.75, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (pokemon.id === 'metagross') {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.55);
      ctx.lineTo(r * 0.55, r * 0.55);
      ctx.moveTo(r * 0.55, -r * 0.55);
      ctx.lineTo(-r * 0.55, r * 0.55);
      ctx.stroke();
    } else if (pokemon.id === 'darkrai') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(-3, -r * 0.45, r * 0.62, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }

  // Expressive Anime Eyes
  const eyeOffX = player.facingX * 3.8;
  const eyeOffY = player.facingY * 2.5;
  const eyeColor =
    pokemon.id === 'gengar' || pokemon.id === 'lucario' || pokemon.id === 'tyranitar' || pokemon.id === 'metagross'
      ? '#EF4444'
      : pokemon.id === 'bulbasaur'
        ? '#DC2626'
        : pokemon.id === 'rayquaza' || pokemon.id === 'garchomp'
          ? '#FACC15'
          : '#0F172A';

  [-5.2, 5.2].forEach((ex) => {
    if (pokemon.id === 'darkrai' && ex < 0) return;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex + eyeOffX, -2 + eyeOffY, 2.7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex + eyeOffX - 0.8, -3.1 + eyeOffY, 1.1, 0, Math.PI * 2);
    ctx.fill();
  });

  if (pokemon.id === 'gengar') {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(eyeOffX, 4 + eyeOffY, 7, 0.1, Math.PI - 0.1);
    ctx.fill();
  }

  ctx.restore();
  if (throwTimer > 0) {
    drawMagmaThrowOverlay(ctx, pxDraw, sy, r, throwProg, throwAngle);
  }
}

function drawMagmaThrowOverlay(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  r: number,
  throwProg: number,
  throwAngle: number
) {
  ctx.save();
  ctx.translate(sx, sy);

  // Fiery swing windup arc sweeping forward toward throwAngle
  const swingDir = Math.cos(throwAngle) >= 0 ? 1 : -1;
  const startA = throwAngle - swingDir * 1.15;
  const curA = throwAngle + swingDir * (-1.15 + throwProg * 1.65);
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.globalAlpha = Math.max(0, 1 - throwProg * 0.9);
  ctx.beginPath();
  ctx.arc(0, -4, r + 13, Math.min(startA, curA), Math.max(startA, curA));
  ctx.stroke();

  // Brief glowing toss burst / hand-held bottle flash right at release
  if (throwProg < 0.35) {
    const handX = Math.cos(curA) * (r + 8);
    const handY = Math.sin(curA) * (r + 8) - 10;
    ctx.globalAlpha = 1 - throwProg / 0.35;
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(handX, handY, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export interface ProjectileVisualInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'bolt' | 'boomerang' | 'rocket' | 'lash' | 'orb' | 'shuriken' | 'flask';
  visualStyle?: 'flame' | 'leaf' | 'water' | 'star' | 'aura' | 'shadow' | 'dragon' | 'stone' | 'laser' | 'cryo' | 'buddy_dart';
  spinAngle?: number;
  startX?: number;
  startY?: number;
  targetX?: number;
  targetY?: number;
  splashRadius?: number;
  trail: Array<{ x: number; y: number }>;
}

export interface BombVisualInput {
  x: number;
  y: number;
  fuse: number;
  maxFuse: number;
  blastRadius: number;
  kind: 'cluster' | 'frost' | 'guardian';
  isMega: boolean;
}

export function drawPlayerProjectile(
  ctx: CanvasRenderingContext2D,
  p: ProjectileVisualInput,
  camX: number,
  camY: number,
  time: number
) {
  const sx = p.x - camX;
  const sy = p.y - camY;

  // Motion trail ribbon (non-flask projectiles; flasks draw their own parabolic airborne arc)
  if (p.kind !== 'flask' && p.trail.length > 1) {
    ctx.save();
    for (let i = 0; i < p.trail.length; i++) {
      const pt = p.trail[i];
      const frac = (i + 1) / p.trail.length;
      ctx.globalAlpha = frac * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(pt.x - camX, pt.y - camY, p.radius * frac * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  if (p.kind === 'flask') {
    const t = Math.min(1, Math.max(0, 1 - Math.max(0, p.life) / p.maxLife));
    const arcPeak = 62;
    const arcY = Math.sin(t * Math.PI) * arcPeak;
    const tx = (p.targetX ?? p.x) - camX;
    const ty = (p.targetY ?? p.y) - camY;
    const stX = (p.startX ?? p.x) - camX;
    const stY = (p.startY ?? p.y) - camY;
    const splashR = p.splashRadius ?? 70;

    // 1. Landing target ring on ground so player sees bottle -> lava impact zone
    ctx.save();
    ctx.strokeStyle = '#FB923C';
    ctx.globalAlpha = 0.28 + t * 0.4;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(tx, ty, splashR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Converging timing ring showing moment of shatter
    ctx.strokeStyle = '#FEF08A';
    ctx.globalAlpha = 0.35 + t * 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(8, splashR * (1 - t * 0.78)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 2. Curved ember trajectory trail along the airborne parabolic arc
    ctx.save();
    const steps = 8;
    for (let s = 0; s < steps; s++) {
      const tau = Math.max(0, t - ((steps - s) / steps) * 0.32);
      const frac = (s + 1) / steps;
      const pxArc = stX + (tx - stX) * tau;
      const pyArc = stY + (ty - stY) * tau - Math.sin(tau * Math.PI) * arcPeak;
      ctx.globalAlpha = frac * 0.55;
      ctx.fillStyle = s % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.beginPath();
      ctx.arc(pxArc, pyArc, 2.2 + frac * 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Ground shadow directly beneath the flying bottle
    ctx.save();
    const heightScale = 1 - Math.sin(t * Math.PI) * 0.35;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, p.radius * 0.9 * heightScale, p.radius * 0.4 * heightScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Spinning glass magma bottle in mid-air
    const bottleScale = 1 + Math.sin(t * Math.PI) * 0.32;
    const br = p.radius * bottleScale;
    ctx.translate(sx, sy - arcY);
    ctx.rotate((p.spinAngle ?? 0) + t * 11.5);

    // Outer molten glow
    ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 2, br * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Round glass bottle belly
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 3, br * 0.96, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing molten lava sloshing inside bottle
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 4, br * 0.72, -0.15, Math.PI + 0.15);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-1, 5.5, br * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Bottle neck & cork
    ctx.fillStyle = '#94A3B8';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-br * 0.3, -br * 0.92, br * 0.6, br * 0.42);
    ctx.strokeRect(-br * 0.3, -br * 0.92, br * 0.6, br * 0.42);

    ctx.fillStyle = '#D97706';
    ctx.fillRect(-br * 0.24, -br * 1.15, br * 0.48, br * 0.28);

    // Burning fuse spark at bottle mouth
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, -br * 1.28, 3.2 + Math.sin(time * 24) * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.arc(0, -br * 1.32, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Glass specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(-br * 0.36, -br * 0.05, br * 0.16, br * 0.3, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  ctx.translate(sx, sy);
  const velAngle = Math.atan2(p.vy, p.vx);

  if (p.kind === 'boomerang') {
    ctx.rotate(p.spinAngle ?? time * 14);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-p.radius, p.radius * 0.7);
    ctx.quadraticCurveTo(-p.radius * 0.5, -p.radius * 0.85, p.radius, -p.radius * 0.65);
    ctx.quadraticCurveTo(0, -p.radius * 0.15, -p.radius * 0.25, p.radius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-p.radius * 0.15, -p.radius * 0.15, p.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'rocket') {
    if (p.visualStyle === 'star') {
      // Swift Star Volley (5-point glowing anime star)
      ctx.rotate((p.spinAngle ?? 0) + time * 8);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rad = i % 2 === 0 ? p.radius * 1.25 : p.radius * 0.52;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.32, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.visualStyle === 'shadow') {
      // Gengar Shadow Curse Crescent
      ctx.rotate(velAngle);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 1.15, -1.2, 1.2);
      ctx.quadraticCurveTo(-2, 0, Math.cos(-1.2) * p.radius * 1.15, Math.sin(-1.2) * p.radius * 1.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(2, 0, p.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Homing Rocket Pod missile matching Rockets emblem
      ctx.rotate(velAngle + Math.PI / 2);
      const r = p.radius;
      // Exhaust flame
      const flameLen = r * (1.2 + Math.sin(time * 40) * 0.3);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.7);
      ctx.lineTo(0, r * 0.7 + flameLen);
      ctx.lineTo(r * 0.45, r * 0.7);
      ctx.closePath();
      ctx.fill();
      // Fins
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, r * 0.1);
      ctx.lineTo(-r * 1.25, r * 0.8);
      ctx.lineTo(-r * 0.5, r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.65, r * 0.1);
      ctx.lineTo(r * 1.25, r * 0.8);
      ctx.lineTo(r * 0.5, r * 0.7);
      ctx.closePath();
      ctx.fill();
      // Fuselage
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.45);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.4, r * 0.65, r * 0.75);
      ctx.lineTo(-r * 0.65, r * 0.75);
      ctx.quadraticCurveTo(-r * 0.85, -r * 0.4, 0, -r * 1.45);
      ctx.fill();
      ctx.stroke();
      // Window
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.kind === 'shuriken') {
    ctx.rotate(p.spinAngle ?? time * 18);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * p.radius * 1.35, Math.sin(a) * p.radius * 1.35);
      ctx.lineTo(Math.cos(a + 0.45) * (p.radius * 0.42), Math.sin(a + 0.45) * (p.radius * 0.42));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'lash') {
    ctx.rotate(velAngle);
    const r = p.radius;
    // Outer crescent slash
    ctx.beginPath();
    ctx.arc(0, 0, r, -0.95, 0.95);
    ctx.lineWidth = 7;
    ctx.strokeStyle = p.color;
    ctx.lineCap = 'round';
    ctx.stroke();
    // Bright white inner razor edge
    ctx.beginPath();
    ctx.arc(2, 0, r * 0.92, -0.75, 0.75);
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  } else if (p.kind === 'bolt') {
    ctx.rotate(velAngle);
    if (p.visualStyle === 'flame') {
      // Animated fireball / ember stream
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(p.radius * 1.4, 0);
      ctx.quadraticCurveTo(0, -p.radius * 1.1, -p.radius * 1.6, 0);
      ctx.quadraticCurveTo(0, p.radius * 1.1, p.radius * 1.4, 0);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(p.radius * 0.25, 0, p.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.visualStyle === 'cryo') {
      // Chilling Cryo Ice Shard Bolt
      const r = p.radius;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.85, 0);
      ctx.lineTo(0, -r * 0.78);
      ctx.lineTo(-r * 1.5, 0);
      ctx.lineTo(0, r * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(r * 1.35, 0);
      ctx.lineTo(0, -r * 0.35);
      ctx.lineTo(-r * 0.85, 0);
      ctx.lineTo(0, r * 0.35);
      ctx.closePath();
      ctx.fill();
    } else {
      // Twin Laser Repeater energy lance (matches Twin Laser emblem)
      const len = p.radius * 3.4;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.radius * 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len * 0.6, 0);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = p.radius * 0.52;
      ctx.beginPath();
      ctx.moveTo(-len * 0.8, 0);
      ctx.lineTo(len * 0.55, 0);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(len * 0.55, 0, p.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 'orb': Multi-ring swirling aura sphere (Aura Sphere / Hydro Cannon / Psystrike Lance)
    const r = p.radius;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner orbital swirl + specular shine
    ctx.rotate(time * 9);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawOrbitalBlades(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  camX: number,
  camY: number,
  orbLv: number,
  orbitalAngle: number
) {
  if (orbLv <= 0) return;
  const isMega = orbLv >= 6;
  const bladeCount = isMega ? 6 : Math.min(5, 1 + orbLv);
  const orbitR = isMega ? 112 : 76 + orbLv * 6;
  const bladeCol = isMega ? '#22D3EE' : '#38BDF8';

  // Faint circular orbit path matching Orbital Shuriken emblem
  ctx.save();
  ctx.beginPath();
  ctx.arc(px - camX, py - camY, orbitR, 0, Math.PI * 2);
  ctx.strokeStyle = bladeCol;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < bladeCount; i++) {
    const a = orbitalAngle + (i / bladeCount) * Math.PI * 2;
    const bx = px + Math.cos(a) * orbitR - camX;
    const by = py + Math.sin(a) * orbitR - camY;
    ctx.save();
    ctx.translate(bx, by);
    // Spin each shuriken rapidly around its own axis while orbiting player!
    ctx.rotate(orbitalAngle * 4.2 + i * 1.1);

    // Glow halo + spin blur ring
    const s = isMega ? 17 : 13;
    ctx.strokeStyle = bladeCol;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 4-point curved ninja shuriken
    ctx.fillStyle = bladeCol;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.7;
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k / 4) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.45, s * 0.24, -s * 0.14);
      ctx.lineTo(0, -s * 0.28);
      ctx.lineTo(-s * 0.26, -s * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White gleaming razor edge
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.02);
      ctx.quadraticCurveTo(s * 0.34, -s * 0.5, s * 0.16, -s * 0.24);
      ctx.stroke();
      ctx.restore();
    }

    // Center hub ring
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawArenaBomb(
  ctx: CanvasRenderingContext2D,
  bomb: BombVisualInput,
  camX: number,
  camY: number,
  time: number
) {
  const sx = bomb.x - camX;
  const sy = bomb.y - camY;
  const progress = 1 - Math.max(0, bomb.fuse) / Math.max(0.1, bomb.maxFuse);
  const pulse = 1 + Math.sin(time * (8 + progress * 24)) * 0.12;

  ctx.save();
  ctx.translate(sx, sy);

  // Proximity / blast perimeter indicator
  ctx.beginPath();
  ctx.arc(0, 0, bomb.blastRadius, 0, Math.PI * 2);
  ctx.strokeStyle =
    bomb.kind === 'frost'
      ? 'rgba(103, 232, 249, 0.35)'
      : bomb.kind === 'guardian'
        ? 'rgba(56, 189, 248, 0.35)'
        : 'rgba(239, 68, 68, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Filling danger/countdown circle inside bomb radius
  ctx.beginPath();
  ctx.arc(0, 0, bomb.blastRadius * progress, 0, Math.PI * 2);
  ctx.fillStyle =
    bomb.kind === 'frost'
      ? 'rgba(103, 232, 249, 0.14)'
      : bomb.kind === 'guardian'
        ? 'rgba(56, 189, 248, 0.15)'
        : 'rgba(239, 68, 68, 0.18)';
  ctx.fill();

  ctx.scale(pulse, pulse);

  if (bomb.kind === 'cluster') {
    // Voltorb-style Poké-Bomb
    const r = bomb.isMega ? 15 : 12;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bomb.isMega ? '#FACC15' : '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    // Anime eyes
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-4, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Fuse spark on top
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(r * 0.45, -r * 0.9, 3.5 + Math.sin(time * 30) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (bomb.kind === 'frost') {
    const r = bomb.isMega ? 14 : 11;
    ctx.rotate(time * 2.4);
    ctx.fillStyle = '#67E8F9';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? r * 1.2 : r * 0.55;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stasis Guardian Mine
    const r = bomb.isMega ? 13 : 10;
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = bomb.isMega ? '#818CF8' : '#38BDF8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bomb.isMega ? '#C4B5FD' : '#7DD3FC';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawHelperBuddies(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  camX: number,
  camY: number,
  attackerLv: number,
  guardianLv: number,
  cryoBuddyLv: number,
  time: number
) {
  // 1. Mini Attack Companion Pokémon (Pichu / Raichu Striker — +1 per level)
  if (attackerLv > 0) {
    const isMega = attackerLv >= 6;
    const count = attackerLv;
    const orbitR = 48 + Math.min(10, (count - 1) * 2);
    for (let i = 0; i < count; i++) {
      const angle = time * 2.2 + (i / count) * Math.PI * 2;
      const bx = px + Math.cos(angle) * orbitR - camX;
      const by = py + Math.sin(angle) * orbitR - 8 + Math.sin(time * 7 + i) * 3 - camY;
      ctx.save();
      ctx.translate(bx, by);

      // Soft aura
      ctx.fillStyle = isMega ? 'rgba(249, 115, 22, 0.25)' : 'rgba(253, 224, 71, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 16 : 13, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = isMega ? '#FB923C' : '#FDE047';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 4, -5);
        ctx.lineTo(side * 9, -14);
        ctx.lineTo(side * 1, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Head / Body
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 10 : 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cheeks
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-4.8, 2, 2.1, 0, Math.PI * 2);
      ctx.arc(4.8, 2, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-3, -1.5, 1.5, 0, Math.PI * 2);
      ctx.arc(3, -1.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-3.4, -2, 0.6, 0, Math.PI * 2);
      ctx.arc(2.6, -2, 0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // 2. Mini Guardian Companion Pokémon (Togepi Sentinel)
  if (guardianLv > 0) {
    const isMega = guardianLv >= 6;
    const count = isMega ? 2 : 1;
    const orbitR = 56;
    for (let i = 0; i < count; i++) {
      const angle = -time * 1.9 + Math.PI * 0.5 + i * Math.PI;
      const bx = px + Math.cos(angle) * orbitR - camX;
      const by = py + Math.sin(angle) * orbitR - 6 + Math.cos(time * 6 + i) * 3 - camY;
      ctx.save();
      ctx.translate(bx, by);

      // Guardian halo
      ctx.strokeStyle = isMega ? '#FDE047' : '#F472B6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -12, 7.5, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Protective bubble shimmer
      ctx.fillStyle = 'rgba(244, 114, 182, 0.2)';
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 15 : 12.5, 0, Math.PI * 2);
      ctx.fill();

      // Crown spikes + head
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -1, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eggshell bottom
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(0, 1, 8.5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny triangles on shell
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-4, 3, 2.5, 2.5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(1.5, 3, 2.5, 2.5);

      // Cute eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-2.8, -2.5, 1.3, 0, Math.PI * 2);
      ctx.arc(2.8, -2.5, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // 3. Mini Cryo Companion Pokémon (Snorunt Cryo Buddy — +1 per level)
  if (cryoBuddyLv > 0) {
    const isMega = cryoBuddyLv >= 6;
    const count = cryoBuddyLv;
    const orbitR = 58 + Math.min(10, (count - 1) * 2);
    for (let i = 0; i < count; i++) {
      const angle = -time * 1.85 + Math.PI * 0.95 + (i / count) * Math.PI * 2;
      const bx = px + Math.cos(angle) * orbitR - camX;
      const by = py + Math.sin(angle) * orbitR - 6 + Math.sin(time * 6.5 + i) * 3 - camY;
      ctx.save();
      ctx.translate(bx, by);

      // Chilling frost aura
      ctx.fillStyle = isMega ? 'rgba(56, 189, 248, 0.24)' : 'rgba(103, 232, 249, 0.2)';
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 16 : 13, 0, Math.PI * 2);
      ctx.fill();

      // Snorunt yellow/cyan peaked cloak
      ctx.fillStyle = isMega ? '#38BDF8' : '#FDE047';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(10, 9);
      ctx.lineTo(-10, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner cyan trim
      ctx.fillStyle = '#67E8F9';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(7, 7);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();

      // Dark face mask & glowing ice eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(0, 1.5, 5.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(-2.1, 1, 1.3, 0, Math.PI * 2);
      ctx.arc(2.1, 1, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}

export interface SwordSlashVisualInput {
  x: number;
  y: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  life: number;
  maxLife: number;
  isMega: boolean;
}

export function drawSwordSlashes(
  ctx: CanvasRenderingContext2D,
  slashes: SwordSlashVisualInput[],
  camX: number,
  camY: number
) {
  for (const s of slashes) {
    const sx = s.x - camX;
    const sy = s.y - camY;
    const progress = 1 - Math.max(0, s.life) / Math.max(0.01, s.maxLife);
    const alpha = Math.min(1, (s.life / s.maxLife) * 1.45);
    const curAngle = s.startAngle + (s.endAngle - s.startAngle) * Math.min(1, progress * 1.25);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = alpha;

    // Sweeping crescent energy trail
    ctx.beginPath();
    ctx.arc(0, 0, s.radius * 0.86, s.startAngle, curAngle);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.isMega ? 24 : 18;
    ctx.lineCap = 'round';
    ctx.globalAlpha = alpha * 0.38;
    ctx.stroke();

    // Razor outer edge
    ctx.beginPath();
    ctx.arc(0, 0, s.radius * 0.94, s.startAngle, curAngle);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = s.isMega ? 4.5 : 3.2;
    ctx.globalAlpha = alpha * 0.95;
    ctx.stroke();

    // Animated physical sword blade swinging along curAngle
    ctx.rotate(curAngle);
    const bladeLen = s.radius * 0.98;
    ctx.fillStyle = '#E0F2FE';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(22, -4.5);
    ctx.lineTo(bladeLen - 10, -3);
    ctx.lineTo(bladeLen, 0);
    ctx.lineTo(bladeLen - 10, 3);
    ctx.lineTo(22, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden hilt crossguard
    ctx.fillStyle = s.color;
    ctx.fillRect(16, -9, 5, 18);
    ctx.restore();
  }
}

export interface MiniProtectorVisualInput {
  x: number;
  y: number;
  radius: number;
  isMega: boolean;
  facingX: number;
  hurtTimer: number;
  hp: number;
  maxHp: number;
}

export function drawMiniProtectors(
  ctx: CanvasRenderingContext2D,
  protectors: MiniProtectorVisualInput[],
  camX: number,
  camY: number,
  time: number
) {
  for (const m of protectors) {
    const sx = m.x - camX;
    const sy = m.y - camY + Math.sin(time * 9 + m.x * 0.05) * 2.5;
    const r = m.radius;
    const col = m.isMega ? '#FBBF24' : '#4ADE80';
    const hpRatio = Math.max(0, Math.min(1, m.hp / Math.max(1, m.maxHp)));

    ctx.save();
    ctx.translate(sx, sy);

    // Small ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, r + 4, r * 0.85, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Protective shield shimmer around buddy
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 8 rotating Ferro-Seed spikes
    ctx.save();
    ctx.rotate(time * 2.6);
    ctx.fillStyle = col;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -r - 5);
      ctx.lineTo(3.2, -r + 2);
      ctx.lineTo(-3.2, -r + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Metallic seed body
    ctx.fillStyle = m.hurtTimer > 0 ? '#FFFFFF' : '#334155';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute fierce yellow eyes
    const look = m.facingX >= 0 ? 1.5 : -1.5;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-3.2 + look, -1, 1.8, 0, Math.PI * 2);
    ctx.arc(3.2 + look, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Compact 10-HP bar above each Ferro-Seed
    const bw = 22;
    const barY = -r - 11;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(-bw / 2, barY, bw, 3.5);
    ctx.fillStyle = hpRatio > 0.4 ? col : '#FB7185';
    ctx.fillRect(-bw / 2, barY, bw * hpRatio, 3.5);

    ctx.restore();
  }
}

export function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  color: string,
  width: number,
  life: number,
  camX: number,
  camY: number,
  isSkyStrike?: boolean
) {
  if (pts.length < 2) return;
  const alpha = Math.min(1, life * 4.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Outer electric bloom
  ctx.strokeStyle = color;
  ctx.lineWidth = width * 3.4;
  ctx.globalAlpha = alpha * 0.35;
  ctx.beginPath();
  pts.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x - camX, pt.y - camY);
    else ctx.lineTo(pt.x - camX, pt.y - camY);
  });
  ctx.stroke();

  // Main electric bolt
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width * 1.4;
  ctx.stroke();

  // White hot inner core
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.2, width * 0.55);
  ctx.stroke();

  // Storm cloud flash at top for Sky Thunder Strike
  if (isSkyStrike) {
    const top = pts[0];
    const cx = top.x - camX;
    const cy = top.y - camY;
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(cx - 12, cy, 12, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy, 12, 0, Math.PI * 2);
    ctx.arc(cx, cy - 6, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawShockPulse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  maxRadius: number,
  color: string,
  life: number,
  maxLife: number,
  camX: number,
  camY: number,
  style?: 'repulsor' | 'star' | 'quake' | 'default'
) {
  const sx = x - camX;
  const sy = y - camY;
  const alpha = Math.max(0, life / maxLife);
  ctx.save();
  ctx.globalAlpha = alpha;

  // Inner radial fill wave
  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.fillStyle = `${color}22`;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Secondary white inner ripple
  if (radius > 14) {
    ctx.beginPath();
    ctx.arc(sx, sy, radius * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = alpha * 0.7;
    ctx.stroke();
  }

  // Repulsor cardinal flare spikes (matching Repulsor Pulse emblem)
  if (style === 'repulsor') {
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * (radius * 0.65), sy + Math.sin(a) * (radius * 0.65));
      ctx.lineTo(sx + Math.cos(a) * Math.min(maxRadius, radius + 12), sy + Math.sin(a) * Math.min(maxRadius, radius + 12));
      ctx.stroke();
    }
  } else if (style === 'star') {
    ctx.translate(sx, sy);
    ctx.rotate((1 - alpha) * 2);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? radius * 0.85 : radius * 0.35;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawGroundZone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  friendly: boolean,
  life: number,
  maxLife: number,
  camX: number,
  camY: number,
  time: number
) {
  const sx = x - camX;
  const sy = y - camY;
  const fade = Math.min(1, life * 1.5);
  const isMagma = friendly && (color === '#EA580C' || color === '#EF4444' || color === '#F97316');
  ctx.save();
  ctx.globalAlpha = fade;

  if (isMagma) {
    // Liquid splash-out expansion in the first 0.22s right after the bottle shatters
    const age = Math.max(0, maxLife - life);
    const splashScale = age < 0.22 ? 0.38 + (age / 0.22) * 0.62 : 1;
    const activeRadius = radius * splashScale;

    // Undulating molten lava perimeter
    const pulse = 1 + Math.sin(time * 5.2 + x * 0.04) * 0.04;
    ctx.beginPath();
    const pts = 20;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const wobble = Math.sin(a * 4 + time * 4.5) * 3.5 + Math.cos(a * 3 - time * 3.2) * 2.5;
      const rr = activeRadius * pulse + wobble;
      const px = sx + Math.cos(a) * rr;
      const py = sy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(sx, sy, activeRadius * 0.1, sx, sy, activeRadius * 1.05);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.56)');
    grad.addColorStop(0.82, 'rgba(220, 38, 38, 0.45)');
    grad.addColorStop(1, 'rgba(124, 45, 18, 0.65)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Swirling glowing convection magma veins
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 0.85);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let v = 0; v < 3; v++) {
      const va = (v / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.34 + v * 0.16), va, va + 1.35);
      ctx.stroke();
    }
    ctx.restore();

    // 9 lively popping lava bubbles & rising embers
    for (let i = 0; i < 9; i++) {
      const phase = (time * (1.35 + (i % 3) * 0.45) + i * 0.29) % 1;
      const ang = i * 1.7 + Math.sin(time + i) * 0.2;
      const dist = radius * (0.18 + ((i * 37) % 62) / 100);
      const bx = sx + Math.cos(ang) * dist;
      const by = sy + Math.sin(ang) * dist - phase * 14;
      const br = 2.5 + Math.sin(phase * Math.PI) * 5.2;

      ctx.globalAlpha = fade * (1 - phase * 0.85);
      ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#FB923C';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();

      // Burst ring at top of bubble pop
      if (phase > 0.72) {
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, br * 1.65, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.fillStyle = friendly ? `${color}38` : 'rgba(239, 68, 68, 0.24)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (friendly) {
    // Electrified / Void ripples inside friendly zone
    for (let i = 0; i < 6; i++) {
      const phase = (time * 1.7 + i * 0.37) % 1;
      const ang = i * 1.25 + time * 0.4;
      const dist = radius * 0.58 * (0.35 + (i % 3) * 0.26);
      const bx = sx + Math.cos(ang) * dist;
      const by = sy + Math.sin(ang) * dist - phase * 10;
      ctx.fillStyle = '#FEF08A';
      ctx.globalAlpha = fade * (1 - phase) * 0.85;
      ctx.beginPath();
      ctx.arc(bx, by, 2.8 + phase * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawEnemyEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  kind: 'swarmer' | 'charger' | 'shooter' | 'tank' | 'boss',
  hpRatio: number,
  hurtTimer: number,
  isBossEnraged: boolean,
  time: number,
  secondaryColor = '#F43F5E',
  stageNumber = 1,
  spriteId?: string,
  trait: MinionTrait = 'normal',
  facingX = 1,
  bossShieldHp = 0,
  bossMaxShieldHp = 0,
  isBossStaggered = false,
  isBossOverdrive = false
) {
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + radius * 0.92, radius * 0.92, radius * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  // Elite Minion Auras (Defense / HP / Attack)
  if (kind !== 'boss' && trait !== 'normal') {
    ctx.save();
    if (trait === 'iron_defense') {
      // Rotating cyan/steel hexagonal shield barrier
      ctx.translate(x, y);
      ctx.rotate(time * 1.4);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const sr = radius + 6;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
        else ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (trait === 'juggernaut_hp') {
      // Emerald/gold pulsing vitality ring
      const pulse = Math.sin(time * 4.5) * 2.2;
      ctx.beginPath();
      ctx.arc(x, y, radius + 6 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else if (trait === 'berserker_atk') {
      // Spiky crimson fury aura
      ctx.translate(x, y);
      ctx.rotate(-time * 2.6);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.92)';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const spikes = 10;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? radius + 8 : radius + 2.5;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Villain Boss Aura + Overdrive / Dark Aegis Shield / Stagger Halo
  if (kind === 'boss') {
    ctx.save();
    if (isBossOverdrive) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 24 + Math.sin(time * 9) * 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(x, y, radius + 14 + Math.sin(time * 5.5) * 4, 0, Math.PI * 2);
    ctx.fillStyle = isBossEnraged ? 'rgba(225, 29, 72, 0.18)' : 'rgba(124, 58, 237, 0.14)';
    ctx.fill();
    ctx.strokeStyle = isBossEnraged ? 'rgba(244, 63, 94, 0.95)' : secondaryColor;
    ctx.lineWidth = isBossEnraged ? 4.2 : 2.8;
    ctx.stroke();

    // Dark villain vortex orbs orbiting boss
    const orbCount = isBossOverdrive ? 7 : 5;
    for (let i = 0; i < orbCount; i++) {
      const a = (i / orbCount) * Math.PI * 2 + time * (isBossOverdrive ? 3.2 : isBossEnraged ? 2.4 : 1.3);
      const ox = x + Math.cos(a) * (radius + 14);
      const oy = y + Math.sin(a) * (radius + 14);
      ctx.fillStyle = isBossOverdrive ? '#FACC15' : isBossEnraged ? '#F43F5E' : secondaryColor;
      ctx.beginPath();
      ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Breakable Boss Dark Aegis Hexagonal Barrier Dome
    if (bossShieldHp > 0 && bossMaxShieldHp > 0) {
      const shieldRatio = Math.max(0, Math.min(1, bossShieldHp / bossMaxShieldHp));
      const shieldR = radius + 22;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-time * 1.1);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * shieldR, Math.sin(a) * shieldR);
        else ctx.lineTo(Math.cos(a) * shieldR, Math.sin(a) * shieldR);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(168, 85, 247, ${0.15 + shieldRatio * 0.18})`;
      ctx.fill();
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    // Staggered dizzy gold stars above boss when shield is broken
    if (isBossStaggered) {
      for (let s = 0; s < 3; s++) {
        const sa = time * 5.2 + (s / 3) * Math.PI * 2;
        const sx = x + Math.cos(sa) * 26;
        const sy = y - radius - 14 + Math.sin(sa) * 6;
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Render full-body anime Pokémon sprite if available
  const sprite = spriteId ? getPokemonCanvasSprite(spriteId) : null;
  if (sprite) {
    ctx.save();
    ctx.translate(x, y);
    const bob = Math.sin(time * (kind === 'boss' ? 5 : 8) + x * 0.05) * (kind === 'boss' ? 0.035 : 0.05);
    const flip = facingX < -0.1 ? -1 : 1;
    ctx.scale(flip * (1 - bob), 1 + bob);
    const drawSize = kind === 'boss' ? radius * 2.9 : radius * 2.85;
    ctx.drawImage(hurtTimer > 0 ? sprite.flash : sprite.normal, -drawSize / 2, -drawSize * 0.54, drawSize, drawSize);
    ctx.restore();
  } else {
    // Minimal 1-frame fallback polygon while SVG decodes
    ctx.beginPath();
    if (kind === 'charger') {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
    } else if (kind === 'shooter') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + time * 0.6;
        const px = x + Math.cos(a) * radius;
        const py = y + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (kind === 'tank') {
      ctx.roundRect(x - radius, y - radius, radius * 2, radius * 2, 7);
    } else {
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }

    ctx.fillStyle = hurtTimer > 0 ? '#FFFFFF' : color;
    ctx.fill();
    ctx.strokeStyle = '#090D16';
    ctx.lineWidth = kind === 'boss' ? 3.2 : 1.8;
    ctx.stroke();

    ctx.fillStyle = kind === 'boss' ? '#F43F5E' : '#0F172A';
    const eyeSpread = radius * 0.35;
    ctx.beginPath();
    ctx.arc(x - eyeSpread, y - radius * 0.12, kind === 'boss' ? 4.8 : 2.1, 0, Math.PI * 2);
    ctx.arc(x + eyeSpread, y - radius * 0.12, kind === 'boss' ? 4.8 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Minion HP bar & Elite Trait Tag
  if (kind !== 'boss') {
    const showBar = hpRatio < 0.99 || trait !== 'normal';
    if (showBar) {
      const bw = radius * 2.05;
      const barY = y - radius - 11;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(x - bw / 2, barY, bw, trait !== 'normal' ? 5 : 4);
      ctx.fillStyle =
        trait === 'iron_defense'
          ? '#38BDF8'
          : trait === 'juggernaut_hp'
            ? '#34D399'
            : trait === 'berserker_atk'
              ? '#FB7185'
              : '#EF4444';
      ctx.fillRect(x - bw / 2, barY, bw * Math.max(0, hpRatio), trait !== 'normal' ? 5 : 4);
    }
    if (trait !== 'normal') {
      const tag = trait === 'iron_defense' ? 'DEF' : trait === 'juggernaut_hp' ? 'HP+' : 'ATK+';
      const tagCol = trait === 'iron_defense' ? '#7DD3FC' : trait === 'juggernaut_hp' ? '#6EE7B7' : '#FDA4AF';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090D16';
      ctx.fillText(tag, x + 0.7, y - radius - 14.3);
      ctx.fillStyle = tagCol;
      ctx.fillText(tag, x, y - radius - 15);
    }
  }
}

export interface SubstituteDollVisualInput {
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  tauntRadius: number;
  hurtTimer: number;
  isMega: boolean;
}

export function drawSubstituteDolls(
  ctx: CanvasRenderingContext2D,
  dolls: SubstituteDollVisualInput[],
  camX: number,
  camY: number,
  time: number
) {
  for (const d of dolls) {
    const sx = d.x - camX;
    const sy = d.y - camY;
    const bob = Math.sin(time * 5 + d.x * 0.05) * 2.2;
    const r = d.radius;

    ctx.save();
    // Expanding Taunt pulse ring showing lure area
    const tauntPhase = (time * 0.9) % 1;
    ctx.strokeStyle = d.isMega ? 'rgba(52, 211, 153, 0.35)' : 'rgba(34, 197, 94, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = (1 - tauntPhase) * 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, 24 + tauntPhase * (d.tauntRadius * 0.42), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + r * 0.9, r * 0.9, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Plush Substitute Doll body
    ctx.translate(sx, sy + bob);
    const bodyCol = d.hurtTimer > 0 ? '#FFFFFF' : d.isMega ? '#34D399' : '#22C55E';
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.2;

    // Plush ears
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.6);
    ctx.lineTo(-r * 0.85, -r * 1.25);
    ctx.lineTo(-r * 0.15, -r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.6);
    ctx.lineTo(r * 0.85, -r * 1.25);
    ctx.lineTo(r * 0.15, -r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Round dino plush torso
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.95, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream belly patch
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.28, r * 0.56, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & grin
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-r * 0.34, -r * 0.28, 2.2, 0, Math.PI * 2);
    ctx.arc(r * 0.34, -r * 0.28, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.26, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // HP bar above doll
    const bw = r * 2.1;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(-bw / 2, -r - 12, bw, 4);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(-bw / 2, -r - 12, bw * Math.max(0, d.hp / Math.max(1, d.maxHp)), 4);
    ctx.restore();
  }
}

export interface IcePillarVisualInput {
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  hurtTimer: number;
  isMega: boolean;
}

export function drawIcePillars(
  ctx: CanvasRenderingContext2D,
  pillars: IcePillarVisualInput[],
  camX: number,
  camY: number,
  time: number
) {
  for (const p of pillars) {
    const sx = p.x - camX;
    const sy = p.y - camY;
    const r = p.radius;
    const fade = Math.min(1, p.life * 2);

    ctx.save();
    ctx.globalAlpha = fade;
    // Frost ground patch
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + r * 0.45, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged 3D Iceberg Pillar
    ctx.translate(sx, sy);
    ctx.fillStyle = p.hurtTimer > 0 ? '#FFFFFF' : p.isMega ? '#E0F2FE' : '#7DD3FC';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.45);
    ctx.lineTo(-r * 0.7, -r * 0.55);
    ctx.lineTo(0, -r * 1.25);
    ctx.lineTo(r * 0.72, -r * 0.5);
    ctx.lineTo(r * 0.85, r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crystal facet highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.22);
    ctx.lineTo(-r * 0.65, -r * 0.52);
    ctx.lineTo(-r * 0.1, r * 0.35);
    ctx.closePath();
    ctx.fill();

    // Shimmer sparkle
    if (Math.sin(time * 6 + p.x) > 0.3) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(r * 0.28, -r * 0.45, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pillar durability bar
    const bw = r * 1.6;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(-bw / 2, r * 0.65, bw, 3.5);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(-bw / 2, r * 0.65, bw * Math.max(0, p.hp / Math.max(1, p.maxHp)), 3.5);
    ctx.restore();
  }
}

export interface HealingBlossomVisualInput {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  isMega: boolean;
  bobOffset: number;
}

export function drawHealingBlossoms(
  ctx: CanvasRenderingContext2D,
  blossoms: HealingBlossomVisualInput[],
  camX: number,
  camY: number,
  time: number
) {
  for (const b of blossoms) {
    const sx = b.x - camX;
    const sy = b.y - camY;
    const bob = Math.sin(time * 4 + b.bobOffset) * 3.5;
    const fade = Math.min(1, b.life * 1.5);
    const scale = b.isMega ? 1.22 : 1;

    ctx.save();
    ctx.globalAlpha = fade;
    // Soft green soothing ground glow
    ctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
    ctx.beginPath();
    ctx.arc(sx, sy, 22 * scale + Math.sin(time * 5 + b.bobOffset) * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(sx, sy + bob);
    ctx.rotate(time * 0.9);
    // Comfey green flower ring vine
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, 11 * scale, 0, Math.PI * 2);
    ctx.stroke();

    // 5 colorful healing blossoms around the wreath
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const fx = Math.cos(a) * 11 * scale;
      const fy = Math.sin(a) * 11 * scale;
      ctx.fillStyle = i % 2 === 0 ? '#FB7185' : '#FDE047';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Center white/emerald heal cross
    ctx.rotate(-time * 0.9);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(-2 * scale, -5 * scale, 4 * scale, 10 * scale);
    ctx.fillRect(-5 * scale, -2 * scale, 10 * scale, 4 * scale);
    ctx.restore();
  }
}

export interface GravityTotemVisualInput {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  isMega: boolean;
}

export function drawGravityTotems(
  ctx: CanvasRenderingContext2D,
  totems: GravityTotemVisualInput[],
  camX: number,
  camY: number,
  time: number
) {
  for (const t of totems) {
    const sx = t.x - camX;
    const sy = t.y - camY;
    const fade = Math.min(1, t.life * 1.6);

    ctx.save();
    ctx.globalAlpha = fade;

    // Trick Room Distortion Grid on ground
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = t.isMega ? 'rgba(250, 204, 21, 0.08)' : 'rgba(167, 139, 250, 0.1)';
    ctx.beginPath();
    ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = t.isMega ? '#FACC15' : '#A78BFA';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = time * 35;
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating Trick Room nested squares inside warp circle
    ctx.rotate(time * 0.45);
    const sq = t.radius * 0.68;
    ctx.strokeStyle = t.isMega ? 'rgba(250, 204, 21, 0.35)' : 'rgba(167, 139, 250, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-sq * 0.85, -sq * 0.85, sq * 1.7, sq * 1.7);
    ctx.restore();

    // Floating Klefki Key-Ring Beacon at center
    const bob = Math.sin(time * 4.5) * 3.5;
    ctx.save();
    ctx.translate(sx, sy - 6 + bob);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = t.isMega ? '#FDE047' : '#A78BFA';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dangling enchanted keys
    for (let k = -1; k <= 1; k++) {
      const ka = k * 0.35 + Math.sin(time * 5 + k) * 0.15;
      ctx.save();
      ctx.translate(k * 5, 9);
      ctx.rotate(ka);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(3, 9);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }
}
