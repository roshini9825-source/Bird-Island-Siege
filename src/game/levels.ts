import { BirdType, BlockDef, DifficultyLevel, LevelDef, LevelTheme, MaterialType, PigDef, PigType } from './types';

export const WORLD_WIDTH = 2000;
export const WORLD_HEIGHT = 760;
export const WORLD_GROUND_Y = 640;
export const SLING_X = 270;
export const SLING_Y = 510;

// Helper to stack blocks accurately upward from WORLD_GROUND_Y
const g = (heightAboveGround: number) => WORLD_GROUND_Y - heightAboveGround;

interface ChapterConfig {
  chapter: string;
  theme: LevelTheme;
  names: string[];
}

const CHAPTERS: ChapterConfig[] = [
  {
    chapter: 'Chapter 1 · Bird Island Coast',
    theme: 'beach',
    names: [
      'Beachfront Outpost',
      'Driftwood Watch',
      'Glass Pavilions',
      'Sandy Pier',
      'TNT Harbor Pier',
      'Palm Lookout',
      'Tidepool Shrine',
      'Coconut Bastion',
      'Sunset Boardwalk',
      'Captain’s Dockyard',
    ],
  },
  {
    chapter: 'Chapter 2 · Coral Reef Cove',
    theme: 'beach',
    names: [
      'Coral Archway',
      'Shell Shanty',
      'Lagoon Twins',
      'Crystal Cabana',
      'Reef Breakwater',
      'Pelican Perch',
      'Starfish Spire',
      'Breezy Rampart',
      'Tidal Storehouse',
      'First Mate’s Brig',
    ],
  },
  {
    chapter: 'Chapter 3 · Cobalt Jungle Outpost',
    theme: 'jungle',
    names: [
      'Canopy Skybridge',
      'Vineyard Tower',
      'Mossy Gate',
      'Fern Courtyard',
      'Bamboo Bunker',
      'Boulder Avalanche',
      'Jungle Canopy Shelf',
      'Treetop Guardhouse',
      'Emerald Shrine',
      'Jungle Chief’s Camp',
    ],
  },
  {
    chapter: 'Chapter 4 · Timber Ravine',
    theme: 'jungle',
    names: [
      'Ravine Crossing',
      'Logjam Redoubt',
      'Split-Level Lodge',
      'Hanging Crag',
      'Timber & Stone',
      'Corporal’s Bunker',
      'Cascading Pillars',
      'Gorge Watchtower',
      'Iron Shelf Vault',
      'Ravine Commander',
    ],
  },
  {
    chapter: 'Chapter 5 · Bouncy Bazaar',
    theme: 'jungle',
    names: [
      'Spring Drum Alley',
      'Ricochet Market',
      'Bumper Canopy',
      'Trampoline Tower',
      'Twin Drum Plaza',
      'Acrobat’s Keep',
      'Slingshot Bankshot',
      'Deflector Courtyard',
      'High-Bounce Vault',
      'Bazaar Ringmaster',
    ],
  },
  {
    chapter: 'Chapter 6 · Ironwood Fortress',
    theme: 'jungle',
    names: [
      'Steel Eaves',
      'Riveted Outpost',
      'Armored Balcony',
      'Low-Angle Breach',
      'Ironwood Twin Keep',
      'Shielded Powder Room',
      'Girder Gauntlet',
      'Boulder & Beam',
      'Reinforced Armory',
      'Ironwood Warden',
    ],
  },
  {
    chapter: 'Chapter 7 · Piggy Gatehouses',
    theme: 'castle',
    names: [
      'Twin Gatehouses',
      'Cobble Ramparts',
      'Sentry Bastion',
      'Iron-Roofed Guard',
      'Portcullis Crossing',
      'Powder Keg Keep',
      'Stone Curtain Wall',
      'Moat Watchtower',
      'Double Shield Gate',
      'Gatehouse Captain',
    ],
  },
  {
    chapter: 'Chapter 8 · Obsidian Armory',
    theme: 'castle',
    names: [
      'Blackstone Vault',
      'Bumper Turret',
      'Armored Arsenal',
      'Shattered Skylight',
      'Ricochet Dungeon',
      'Heavy Mortar Hold',
      'Steel Canopy Hall',
      'Explosive Foundry',
      'Obsidian Twin Spires',
      'Armory Quartermaster',
    ],
  },
  {
    chapter: 'Chapter 9 · Mudbeard’s Citadel',
    theme: 'castle',
    names: [
      'Outer Bailey',
      'Royal Courtyard',
      'Shielded Promenade',
      'Twin Crown Towers',
      'Citadel Sky-Bridge',
      'Bunker of the Guard',
      'Bouncy Battlements',
      'King’s Anteroom',
      'Royal Treasury',
      'Mudbeard’s Vanguard',
    ],
  },
  {
    chapter: 'Chapter 10 · Volcanic Throne Room',
    theme: 'castle',
    names: [
      'Caldera Approach',
      'Magma Gate',
      'Basalt Fortress',
      'Steel Canopy Maze',
      'Triple Guard Keep',
      'Ember Arsenal',
      'Royal Egg Chamber',
      'Sovereign Rampart',
      'Grand Throne Approach',
      'King Mudbeard’s Final Stand',
    ],
  },
];

// Deterministic PRNG per level number so layouts stay consistent across sessions
function makeRng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getPigRadius(type: PigType): number {
  if (type === 'king') return 34;
  if (type === 'corporal') return 25;
  if (type === 'helmet') return 22;
  return 20;
}

function buildTower(
  blocks: BlockDef[],
  pigs: PigDef[],
  cx: number,
  width: number,
  tiers: number,
  pillarMat: MaterialType,
  beamMat: MaterialType,
  pigList: PigType[],
  includeTntInBase: boolean,
  capIceOrWood: boolean
) {
  const pillarW = pillarMat === 'stone' ? 28 : 24;
  const beamT = 24;
  let floorH = 0;

  for (let t = 0; t < tiers; t++) {
    const tierH = t === 0 ? 116 : 96;
    const span = Math.max(88, width - t * 14);
    const leftX = cx - span / 2 + pillarW / 2;
    const rightX = cx + span / 2 - pillarW / 2;

    blocks.push({
      x: leftX,
      y: g(floorH + tierH / 2),
      w: pillarW,
      h: tierH,
      material: t === tiers - 1 && capIceOrWood ? 'ice' : pillarMat,
    });
    blocks.push({
      x: rightX,
      y: g(floorH + tierH / 2),
      w: pillarW,
      h: tierH,
      material: t === tiers - 1 && capIceOrWood ? 'ice' : pillarMat,
    });

    // Place TNT or Pig inside tier
    if (t === 0 && includeTntInBase) {
      blocks.push({
        x: cx,
        y: g(floorH + 25),
        w: 48,
        h: 48,
        material: 'tnt',
      });
    } else if (pigList[t]) {
      const pt = pigList[t];
      pigs.push({
        x: cx,
        y: g(floorH + getPigRadius(pt) + 2),
        type: pt,
      });
    }

    floorH += tierH;
    blocks.push({
      x: cx,
      y: g(floorH + beamT / 2),
      w: span + 26,
      h: beamT,
      material: beamMat,
    });
    floorH += beamT;
  }

  // Optional roof pig
  if (pigList[tiers]) {
    const pt = pigList[tiers];
    pigs.push({
      x: cx,
      y: g(floorH + getPigRadius(pt) + 2),
      type: pt,
    });
  } else if (capIceOrWood) {
    blocks.push({
      x: cx,
      y: g(floorH + 18),
      w: 58,
      h: 34,
      material: 'wood',
    });
  }
}

function generateLevel(id: number): LevelDef {
  const chapterIdx = Math.floor((id - 1) / 10);
  const subIdx = (id - 1) % 10;
  const chapterCfg = CHAPTERS[chapterIdx];
  const name = chapterCfg.names[subIdx];
  const isBoss = id % 10 === 0;

  const difficulty: DifficultyLevel =
    id <= 25 ? 'Easy' : id <= 60 ? 'Medium' : 'Hard';

  const rng = makeRng(id * 97 + 13);
  const blocks: BlockDef[] = [];
  const pigs: PigDef[] = [];

  const pickPig = (rankBias: number): PigType => {
    const r = rng() + rankBias;
    if (difficulty === 'Easy') {
      return r > 0.85 ? 'helmet' : 'minion';
    }
    if (difficulty === 'Medium') {
      if (r > 1.05) return 'corporal';
      if (r > 0.55) return 'helmet';
      return 'minion';
    }
    if (r > 0.95) return 'corporal';
    if (r > 0.4) return 'helmet';
    return 'minion';
  };

  const archetype = (id - 1) % 6;

  if (difficulty === 'Easy') {
    // Easy: Accessible wood & ice structures, TNT opportunities, light stone accents
    const baseMat: MaterialType = archetype % 2 === 0 ? 'wood' : 'ice';
    const altMat: MaterialType = baseMat === 'wood' ? 'ice' : 'wood';

    if (archetype === 0 || archetype === 3) {
      // Single / Wide two-tier tower + rear post
      buildTower(
        blocks,
        pigs,
        1180,
        156,
        2,
        baseMat,
        'wood',
        ['minion', pickPig(0.1), isBoss ? 'helmet' : 'minion'],
        id % 3 === 0,
        true
      );
      if (id > 6) {
        buildTower(
          blocks,
          pigs,
          1430,
          126,
          1,
          altMat,
          'wood',
          [pickPig(0.2)],
          false,
          true
        );
      }
    } else if (archetype === 1 || archetype === 4) {
      // Twin Pavilions with stolen egg
      buildTower(
        blocks,
        pigs,
        1100,
        136,
        2,
        'ice',
        'wood',
        ['minion', pickPig(0.1)],
        false,
        true
      );
      blocks.push({
        x: 1245,
        y: g(20),
        w: 34,
        h: 40,
        material: 'egg',
        shape: 'circle',
      });
      buildTower(
        blocks,
        pigs,
        1390,
        136,
        2,
        'wood',
        altMat,
        [pickPig(0.2), 'minion'],
        id % 2 === 0,
        false
      );
    } else {
      // Pier with front wooden barrier & TNT core
      blocks.push({ x: 1005, y: g(45), w: 28, h: 90, material: 'wood' });
      buildTower(
        blocks,
        pigs,
        1195,
        150,
        2,
        'wood',
        'wood',
        ['minion', pickPig(0.15)],
        true,
        true
      );
      buildTower(
        blocks,
        pigs,
        1445,
        130,
        isBoss ? 2 : 1,
        'ice',
        'wood',
        [isBoss ? 'helmet' : 'minion', 'minion'],
        false,
        true
      );
    }

    if (isBoss) {
      pigs.push({ x: 1320, y: g(22), type: 'corporal' });
    }
  } else if (difficulty === 'Medium') {
    // Medium: Stone front shields, rolling boulders, elevated steel platforms, bouncy drum obstacles
    if (archetype === 0 || archetype === 3) {
      // Front stone wall + Twin Towers + Elevated Steel Shelf
      blocks.push({ x: 995, y: g(60), w: 34, h: 120, material: 'stone' });
      blocks.push({ x: 995, y: g(142), w: 34, h: 44, material: 'ice' });

      buildTower(
        blocks,
        pigs,
        1165,
        150,
        2,
        'stone',
        'wood',
        [pickPig(0.2), pickPig(0.35)],
        id % 2 === 0,
        true
      );
      buildTower(
        blocks,
        pigs,
        1420,
        146,
        2,
        'wood',
        'stone',
        [pickPig(0.3), pickPig(0.2)],
        id % 2 === 1,
        false
      );

      // Medium obstacle: Elevated steel shelf with pig guard or TNT
      blocks.push({ x: 1295, y: g(305), w: 148, h: 20, material: 'steel' });
      pigs.push({ x: 1295, y: g(337), type: 'helmet' });
    } else if (archetype === 1 || archetype === 4) {
      // Bouncy Spring Drum Obstacle + Boulder Perch
      blocks.push({
        x: 1035,
        y: g(225),
        w: 58,
        h: 58,
        material: 'bumper',
        shape: 'circle',
      });
      // Boulder tower
      blocks.push({ x: 1120, y: g(75), w: 28, h: 150, material: 'stone' });
      blocks.push({ x: 1235, y: g(75), w: 28, h: 150, material: 'stone' });
      blocks.push({ x: 1178, y: g(162), w: 158, h: 24, material: 'wood' });
      blocks.push({ x: 1142, y: g(192), w: 24, h: 36, material: 'ice' });
      blocks.push({
        x: 1185,
        y: g(208),
        w: 64,
        h: 64,
        material: 'boulder',
        shape: 'circle',
      });
      pigs.push({ x: 1178, y: g(22), type: pickPig(0.2) });

      buildTower(
        blocks,
        pigs,
        1425,
        156,
        2,
        'wood',
        'stone',
        [pickPig(0.3), pickPig(0.4)],
        true,
        true
      );
      blocks.push({
        x: 1300,
        y: g(20),
        w: 34,
        h: 40,
        material: 'egg',
        shape: 'circle',
      });
    } else {
      // Skybridge & Shielded Bunker with Bumper Deflector
      buildTower(
        blocks,
        pigs,
        1115,
        144,
        2,
        'stone',
        'wood',
        [pickPig(0.25), pickPig(0.4)],
        false,
        true
      );
      buildTower(
        blocks,
        pigs,
        1405,
        144,
        2,
        'stone',
        'wood',
        [pickPig(0.3), pickPig(0.2)],
        false,
        true
      );
      // Center bridge & TNT
      blocks.push({ x: 1260, y: g(128), w: 122, h: 22, material: 'ice' });
      blocks.push({ x: 1260, y: g(25), w: 48, h: 48, material: 'tnt' });
      blocks.push({ x: 1260, y: g(248), w: 132, h: 22, material: 'wood' });
      pigs.push({ x: 1260, y: g(160), type: 'helmet' });

      // Medium obstacle: angled steel deflector or bumper
      blocks.push({
        x: 985,
        y: g(180),
        w: 84,
        h: 18,
        material: 'bumper',
        angle: -0.35,
      });
    }

    if (isBoss) {
      pigs.push({ x: 1555, y: g(26), type: 'corporal' });
      blocks.push({ x: 1555, y: g(88), w: 110, h: 20, material: 'steel' });
    }
  } else {
    // Hard: Indestructible steel canopies, front steel shields, double bumpers, armored keeps & King bosses
    if (isBoss) {
      // Boss Fortress (every 10th level in Hard tier: 70, 80, 90, 100)
      blocks.push({ x: 965, y: g(75), w: 30, h: 150, material: 'steel' });
      blocks.push({
        x: 965,
        y: g(255),
        w: 58,
        h: 58,
        material: 'bumper',
        shape: 'circle',
      });
      // Overhead steel roof canopy protecting the inner keep
      blocks.push({ x: 1275, y: g(340), w: 320, h: 22, material: 'steel' });

      buildTower(
        blocks,
        pigs,
        1145,
        150,
        2,
        'stone',
        'stone',
        ['helmet', 'corporal'],
        true,
        false
      );
      buildTower(
        blocks,
        pigs,
        1395,
        150,
        2,
        'stone',
        'wood',
        ['corporal', 'helmet'],
        false,
        true
      );
      // King Mudbeard in central throne room
      pigs.push({ x: 1270, y: g(36), type: 'king' });
      blocks.push({
        x: 1270,
        y: g(120),
        w: 110,
        h: 22,
        material: 'wood',
      });
      blocks.push({
        x: 1270,
        y: g(152),
        w: 34,
        h: 40,
        material: 'egg',
        shape: 'circle',
      });
      // Rear flank tower
      buildTower(
        blocks,
        pigs,
        1595,
        130,
        2,
        'wood',
        'stone',
        ['helmet', 'minion'],
        true,
        true
      );
    } else if (archetype === 0 || archetype === 3) {
      // Steel Canopy Bunker (must breach from side or bounce under!)
      blocks.push({ x: 1220, y: g(305), w: 310, h: 22, material: 'steel' });
      blocks.push({ x: 985, y: g(55), w: 28, h: 110, material: 'stone' });
      buildTower(
        blocks,
        pigs,
        1145,
        146,
        2,
        'stone',
        'wood',
        [pickPig(0.45), pickPig(0.35)],
        true,
        false
      );
      buildTower(
        blocks,
        pigs,
        1345,
        146,
        2,
        'wood',
        'stone',
        [pickPig(0.55), pickPig(0.3)],
        false,
        true
      );
      // Pig perched ON TOP of steel canopy
      pigs.push({ x: 1220, y: g(338), type: 'corporal' });
      blocks.push({
        x: 1510,
        y: g(210),
        w: 56,
        h: 56,
        material: 'bumper',
        shape: 'circle',
      });
      pigs.push({ x: 1550, y: g(24), type: 'helmet' });
    } else if (archetype === 1 || archetype === 4) {
      // Twin Bumper Deflectors + Boulder Drop + Armored Keep
      blocks.push({
        x: 970,
        y: g(150),
        w: 56,
        h: 56,
        material: 'bumper',
        shape: 'circle',
      });
      blocks.push({
        x: 1090,
        y: g(310),
        w: 110,
        h: 18,
        material: 'steel',
        angle: 0.18,
      });
      blocks.push({
        x: 1090,
        y: g(355),
        w: 64,
        h: 64,
        material: 'boulder',
        shape: 'circle',
      });
      buildTower(
        blocks,
        pigs,
        1180,
        152,
        2,
        'stone',
        'stone',
        [pickPig(0.5), pickPig(0.6)],
        false,
        true
      );
      buildTower(
        blocks,
        pigs,
        1445,
        160,
        3,
        'wood',
        'stone',
        [pickPig(0.4), pickPig(0.5), 'helmet'],
        true,
        false
      );
    } else {
      // Double Steel Shield Corridor + Multi-tier Citadel
      blocks.push({ x: 975, y: g(85), w: 26, h: 170, material: 'steel' });
      blocks.push({
        x: 1055,
        y: g(265),
        w: 54,
        h: 54,
        material: 'bumper',
        shape: 'circle',
      });
      buildTower(
        blocks,
        pigs,
        1175,
        154,
        3,
        'stone',
        'wood',
        [pickPig(0.45), pickPig(0.6), 'helmet'],
        true,
        true
      );
      buildTower(
        blocks,
        pigs,
        1465,
        154,
        2,
        'stone',
        'stone',
        [pickPig(0.55), pickPig(0.45)],
        false,
        true
      );
      blocks.push({ x: 1465, y: g(305), w: 180, h: 20, material: 'steel' });
      pigs.push({ x: 1465, y: g(338), type: 'corporal' });
    }
  }

  // Tailor bird roster to difficulty & materials present across all 11 hero birds
  const hasStoneOrSteel = blocks.some(
    (b) => b.material === 'stone' || b.material === 'steel'
  );
  const hasIce = blocks.some((b) => b.material === 'ice');
  let birds: BirdType[];

  if (difficulty === 'Easy') {
    const easySets: BirdType[][] = [
      ['red', 'chuck', 'bubbles', 'red'],
      ['blues', 'stella', 'chuck', 'red'],
      ['hal', 'red', 'bubbles', 'bomb'],
      ['silver', 'blues', 'chuck', 'red'],
    ];
    birds = [...easySets[(id - 1) % easySets.length]];
    if (id === 1) birds = ['red', 'chuck', 'bubbles', 'hal'];
    if (hasIce && !birds.includes('blues')) birds[1] = 'blues';
  } else if (difficulty === 'Medium') {
    const medSets: BirdType[][] = [
      ['hal', 'bomb', 'stella', 'chuck'],
      ['bubbles', 'silver', 'matilda', 'blues'],
      ['chuck', 'hal', 'bomb', 'bubbles'],
      ['stella', 'terence', 'matilda', 'red'],
    ];
    birds = [...medSets[(id - 1) % medSets.length]];
    if (hasStoneOrSteel && !birds.includes('bomb')) birds[1] = 'bomb';
    if (isBoss) birds.unshift('mighty');
  } else {
    const hardSets: BirdType[][] = [
      ['terence', 'hal', 'bomb', 'silver', 'stella'],
      ['mighty', 'bubbles', 'matilda', 'chuck', 'blues'],
      ['silver', 'bomb', 'terence', 'hal', 'bubbles'],
      ['stella', 'mighty', 'bomb', 'matilda', 'red'],
    ];
    birds = [...hardSets[(id - 1) % hardSets.length]];
    if (isBoss && !birds.includes('mighty')) birds.unshift('mighty');
  }

  // Calibrated star thresholds from pigs & destructible blocks
  const pigScore = pigs.reduce((sum, p) => {
    if (p.type === 'king') return sum + 15000;
    if (p.type === 'corporal') return sum + 8000;
    if (p.type === 'helmet') return sum + 6500;
    return sum + 5000;
  }, 0);
  const blockBonusEstimate = Math.min(18000, blocks.length * 420);
  const t1 = Math.round((pigScore + blockBonusEstimate * 0.45) / 1000) * 1000;
  const t2 = t1 + 12000;
  const t3 = t2 + 12000;

  const obstacleNote =
    difficulty === 'Easy'
      ? 'Timber & glass towers with accessible TNT crates.'
      : difficulty === 'Medium'
        ? 'Features stone shields, rolling boulders, and spring drum bumpers.'
        : 'Armored with indestructible steel roofs, shield walls, and bumper deflectors.';

  return {
    id,
    chapter: chapterCfg.chapter,
    name: isBoss ? `${name} (Boss)` : name,
    subtitle:
      id === 100
        ? 'Final battle against King Leonard Mudbeard behind steel battlements!'
        : obstacleNote,
    difficulty,
    theme: chapterCfg.theme,
    birds,
    blocks,
    pigs,
    starThresholds: [t1, t2, t3],
  };
}

export const LEVELS: LevelDef[] = Array.from({ length: 100 }, (_, idx) =>
  generateLevel(idx + 1)
);
