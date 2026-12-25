import { getClanDef } from './clans';
import { ARMOR_CATALOG, CONSUMABLE_CATALOG, WEAPON_CATALOG, getCatalogBase, makeGearInstance } from './items';
import type {
  ActiveEffect,
  DerivedStats,
  ElementAffinityMap,
  ElementName,
  ElementResistMap,
  Enemy,
  ExclusiveBonuses,
  JutsuGrade,
  LiveCombatStats,
  Player,
  RankName,
  StatKey,
  Stats,
  WeaponDef,
} from './types';

export const ALL_ELEMENTS: ElementName[] = ['Fuoco', 'Acqua', 'Vento', 'Terra', 'Fulmine'];

export const ELEMENT_OFFICIAL_NAMES: Record<ElementName, string> = {
  Fuoco: 'Katon',
  Acqua: 'Suiton',
  Terra: 'Doton',
  Fulmine: 'Raiton',
  Vento: 'Futon',
};

export const ELEMENT_FULL_LABELS: Record<ElementName, string> = {
  Fuoco: 'Katon (Fuoco)',
  Acqua: 'Suiton (Acqua)',
  Terra: 'Doton (Terra)',
  Fulmine: 'Raiton (Fulmine)',
  Vento: 'Futon (Vento)',
};

export const BASE_PA = 6;
export const BASE_PM = 3;
export const BASE_HP = 100;
export const BASE_CHAKRA = 60;
export const BASE_STAT_VAL = 10;
export const CREATION_FREE_POINTS = 15;
export const BASE_SUMMONS = 1;
export const MAX_RES_CAP = 60;
export const MAX_DODGE_CAP = 30;
export const CRIT_MULTIPLIER = 1.5;
export const MAX_AP_LOSS_PER_TURN = 2;
export const MAX_PM_LOSS_PER_TURN = 2;

export const RANK_DISPLAY_NAMES: Record<RankName, string> = {
  Genin: 'Genin',
  Chunin: 'Chūnin',
  JoninSpeciale: 'Jōnin Speciale',
  Jonin: 'Jōnin',
  Kage: 'Sannin / Kage',
};

export interface RankBracket {
  rank: RankName;
  minLvl: number;
  maxLvl: number;
  jutsuSlots: number;
  basePa: number;
  basePm: number;
  promoPts: number;
  promoHp: number;
  promoPc: number;
  desc: string;
}

export const RANK_BRACKETS: RankBracket[] = [
  { rank: 'Genin', minLvl: 1, maxLvl: 10, jutsuSlots: 5, basePa: 6, basePm: 3, promoPts: 0, promoHp: 0, promoPc: 0, desc: '1 Slot Elemento (o 2 Kekkei Genkai), 5 Slot Tecniche, 6 PA, 3 PM' },
  { rank: 'Chunin', minLvl: 11, maxLvl: 35, jutsuSlots: 6, basePa: 6, basePm: 3, promoPts: 15, promoHp: 50, promoPc: 30, desc: '2° Elemento, tecniche ibride (Buki+Nin), 6 Slot Tecniche' },
  { rank: 'JoninSpeciale', minLvl: 36, maxLvl: 60, jutsuSlots: 7, basePa: 6, basePm: 3, promoPts: 20, promoHp: 100, promoPc: 50, desc: 'Specializzazione ramo/clan, 7 Slot Tecniche' },
  { rank: 'Jonin', minLvl: 61, maxLvl: 85, jutsuSlots: 8, basePa: 7, basePm: 3, promoPts: 25, promoHp: 0, promoPc: 0, desc: '3° Elemento (o fusione Kekkei Genkai), 8 Slot Tecniche, 7 PA base' },
  { rank: 'Kage', minLvl: 86, maxLvl: 100, jutsuSlots: 8, basePa: 7, basePm: 4, promoPts: 30, promoHp: 0, promoPc: 0, desc: 'Tecniche Proibite (Grado S), 8 Slot Tecniche, 7 PA, 4 PM base' },
];

export interface JutsuGradeRule {
  grade: JutsuGrade;
  minLvl: number;
  reqRank: RankName;
  priceRange: [number, number];
  reqSingleStat: number;
  reqHybridStat: number;
}

export const JUTSU_GRADE_RULES: Record<JutsuGrade, JutsuGradeRule> = {
  E: { grade: 'E', minLvl: 1, reqRank: 'Genin', priceRange: [50, 150], reqSingleStat: 0, reqHybridStat: 0 },
  D: { grade: 'D', minLvl: 5, reqRank: 'Genin', priceRange: [200, 450], reqSingleStat: 0, reqHybridStat: 0 },
  C: { grade: 'C', minLvl: 11, reqRank: 'Chunin', priceRange: [800, 1800], reqSingleStat: 40, reqHybridStat: 30 },
  B: { grade: 'B', minLvl: 36, reqRank: 'JoninSpeciale', priceRange: [3000, 6500], reqSingleStat: 90, reqHybridStat: 60 },
  A: { grade: 'A', minLvl: 61, reqRank: 'Jonin', priceRange: [10000, 20000], reqSingleStat: 150, reqHybridStat: 100 },
  S: { grade: 'S', minLvl: 86, reqRank: 'Kage', priceRange: [35000, 60000], reqSingleStat: 220, reqHybridStat: 0 },
};

export const STARTER_SCROLL_IDS = [
  'sb_rising_dragon',
  'sb_kunai_slash',
  'sb_fireball_supreme',
  'sb_demonic_binding',
] as const;

export function getHotbarSlotCount(rank: RankName = 'Genin'): number {
  const b = RANK_BRACKETS.find((r) => r.rank === rank);
  return b ? b.jutsuSlots : 5;
}

export function getJutsuMasteryUpgradeCost(currentLvl: number): number {
  if (currentLvl <= 1) return 1;
  if (currentLvl === 2) return 2;
  if (currentLvl === 3) return 3;
  if (currentLvl === 4) return 4;
  return 0;
}

export function getTotalSpentMasteryPoints(
  jutsuLevels: Record<string, number>,
  learnedIds?: string[]
): number {
  const ids = learnedIds || Object.keys(jutsuLevels || {});
  let total = 0;
  for (const id of ids) {
    const lvl = Math.max(1, Math.min(5, jutsuLevels?.[id] || 1));
    for (let step = 1; step < lvl; step++) {
      total += getJutsuMasteryUpgradeCost(step);
    }
  }
  return total;
}

export function getMasteryResetCost(level: number): number {
  return level <= 15 ? 0 : level * 100;
}

export const RANK_PROMOTION_POINTS: Record<RankName, number> = {
  Genin: 0,
  Chunin: 15,
  JoninSpeciale: 20,
  Jonin: 25,
  Kage: 30,
};

export const RANK_PROMOTION_HP: Record<RankName, number> = {
  Genin: 0,
  Chunin: 50,
  JoninSpeciale: 100,
  Jonin: 0,
  Kage: 0,
};

export const RANK_PROMOTION_PC: Record<RankName, number> = {
  Genin: 0,
  Chunin: 30,
  JoninSpeciale: 50,
  Jonin: 0,
  Kage: 0,
};

export const RANK_CUMULATIVE_HP: Record<RankName, number> = {
  Genin: 0,
  Chunin: 50,
  JoninSpeciale: 150,
  Jonin: 150,
  Kage: 150,
};

export const RANK_CUMULATIVE_PC: Record<RankName, number> = {
  Genin: 0,
  Chunin: 30,
  JoninSpeciale: 80,
  Jonin: 80,
  Kage: 80,
};

export const RANK_BASE_PA: Record<RankName, number> = {
  Genin: 6,
  Chunin: 6,
  JoninSpeciale: 6,
  Jonin: 7,
  Kage: 7,
};

export const RANK_BASE_PM: Record<RankName, number> = {
  Genin: 3,
  Chunin: 3,
  JoninSpeciale: 3,
  Jonin: 3,
  Kage: 4,
};

export const RANK_JUTSU_SLOTS: Record<RankName, number> = {
  Genin: 5,
  Chunin: 6,
  JoninSpeciale: 7,
  Jonin: 8,
  Kage: 8,
};

export const RANK_EXTRA_ELEMENT_SLOTS: Record<RankName, number> = {
  Genin: 0,
  Chunin: 1,
  JoninSpeciale: 1,
  Jonin: 2,
  Kage: 2,
};

export function getPlayerElementsList(elementStr?: string): ElementName[] {
  const raw = elementStr || '';
  return ALL_ELEMENTS.filter((el) => raw.includes(el));
}

export function getAvailableElementUnlocks(p: Pick<Player, 'rank' | 'element' | 'unlockedElements'>): number {
  const earned = RANK_EXTRA_ELEMENT_SLOTS[p.rank || 'Genin'] || 0;
  const used = (p.unlockedElements || []).length;
  const owned = getPlayerElementsList(p.element);
  const remaining = ALL_ELEMENTS.filter((el) => !owned.includes(el)).length;
  return Math.max(0, Math.min(earned - used, remaining));
}

export function appendElementToString(current: string, nextEl: ElementName): string {
  if ((current || '').includes(nextEl)) return current;
  return current ? `${current} · ${nextEl}` : nextEl;
}

/** Progression Cap: Livello 100. */
export const MAX_LEVEL = 100;
export const MAX_STAT_CAP = 999;
export const CREATION_STAT_CAP = 150;
export const CELL_METERS = 2;

export const RANK_ORDER: Record<RankName, number> = {
  Genin: 1,
  Chunin: 2,
  JoninSpeciale: 3,
  Jonin: 4,
  Kage: 5,
};

export const EXP_TABLE = [
  0, 100, 130, 170, 220, 280, 350, 440, 550, 690,
  860, 1080, 1350, 1690, 2110, 2640, 3300, 4120, 5150, 6450, 7900,
];

export function getExpForLevel(level: number): number {
  if (level < EXP_TABLE.length) return EXP_TABLE[level] || 100;
  return Math.round(7900 * Math.pow(1.06, level - 20));
}

/** Official 6 primary characteristics order (internal keys kept for save compatibility). */
export const STAT_KEYS: StatKey[] = ['cos', 'tai', 'mnd', 'nin', 'gen', 'agi'];

export const STAT_LABELS: Record<StatKey, string> = {
  cos: 'Vitalità',
  tai: 'Taijutsu',
  mnd: 'Bukijutsu',
  nin: 'Ninjutsu',
  gen: 'Genjutsu',
  agi: 'Agilità',
};

export const STAT_HINTS: Record<StatKey, string> = {
  cos: '+5 HP Max per punto (costo sempre 1:1)',
  tai: 'Danni fisici disarmati e Resistenza Fisica fissa (+0,25/pt)',
  mnd: 'Danni con armi / tecniche ibride e +0,02% Schivata',
  nin: 'Danni Ninjutsu, cure Iryō e +2 PC Max per punto',
  gen: 'Potere di Controllo, Res. Mentale fissa (+1/pt) e +2 PC Max per punto',
  agi: 'Blocco (+1), Fuga (+1), Iniziativa (×2) e +0,04% Schivata',
};

export function getStatMod(val?: number): number {
  return Math.floor(((val ?? BASE_STAT_VAL) - 4) / 2);
}

export function formatMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/**
 * Dofus-style Soft Cap:
 * - Vitalità (`cos`): sempre 1 punto = +1
 * - Altre caratteristiche:
 *   - 10..150 -> 1 punto = +1
 *   - 151..300 -> 2 punti = +1
 *   - >300 -> 3 punti = +1
 */
export function getStatUpgradeCost(val: number, statKey?: StatKey): number {
  if (statKey === 'cos') return 1;
  if (val >= 300) return 3;
  if (val >= 150) return 2;
  return 1;
}

/** HP Massimi = 100 + ((Livello - 1) * 15) + (Vitalità * 5) + BonusGrado_HP + Equip_HP */
export function computeMaxHp(vit: number, lvl: number, rankBonusHp = 0, equipHp = 0): number {
  return Math.round(BASE_HP + Math.max(0, lvl - 1) * 15 + vit * 5 + rankBonusHp + equipHp);
}

/** PC Massimi = 60 + ((Livello - 1) * 5) + (Ninjutsu * 2) + (Genjutsu * 2) + BonusGrado_PC + Equip_PC */
export function computeMaxChakra(nin: number, gen: number, lvl: number, rankBonusPc = 0, equipPc = 0): number {
  return Math.round(BASE_CHAKRA + Math.max(0, lvl - 1) * 5 + nin * 2 + gen * 2 + rankBonusPc + equipPc);
}

export function aggregateExclusiveBonuses(p: Player): ExclusiveBonuses {
  const acc: ExclusiveBonuses = {
    hp: 0,
    pc: 0,
    pa: 0,
    pm: 0,
    po: 0,
    chakraRegen: 0,
    maxSummons: 0,
    initiative: 0,
    powerPct: 0,
    flatDmg: 0,
    critPct: 0,
    critDmgPct: 0,
    healBonusFlat: 0,
    pushDmg: 0,
    critDmgRed: 0,
    pushRes: 0,
    neutralResPct: 0,
    flatPhysRes: 0,
    dodgePct: 0,
    tackle: 0,
    dodge: 0,
    controlPower: 0,
    flatMentalRes: 0,
    elemAffPct: {},
    elemResPct: {},
  };
  const slotItems = p.equipped?.slots ? Object.values(p.equipped.slots) : [];
  const gearList = [p.equipped?.armorObj, ...(p.equipped?.weaponObjs || []), ...slotItems].filter(Boolean);
  const seen = new Set<string>();
  gearList.forEach((g) => {
    if (!g || !g.extraBonuses || (g.uid && seen.has(g.uid))) return;
    if (g.uid) seen.add(g.uid);
    const ex = g.extraBonuses;
    acc.hp! += ex.hp || 0;
    acc.pc! += ex.pc || 0;
    acc.pa! += ex.pa || 0;
    acc.pm! += ex.pm || 0;
    acc.po! += ex.po || 0;
    acc.chakraRegen! += ex.chakraRegen || 0;
    acc.maxSummons! += ex.maxSummons || 0;
    acc.initiative! += ex.initiative || 0;
    acc.powerPct! += ex.powerPct || 0;
    acc.flatDmg! += ex.flatDmg || 0;
    acc.critPct! += ex.critPct || 0;
    acc.critDmgPct! += ex.critDmgPct || 0;
    acc.healBonusFlat! += ex.healBonusFlat || 0;
    acc.pushDmg! += ex.pushDmg || 0;
    acc.critDmgRed! += ex.critDmgRed || 0;
    acc.pushRes! += ex.pushRes || 0;
    acc.neutralResPct! += ex.neutralResPct || 0;
    acc.flatPhysRes! += ex.flatPhysRes || 0;
    acc.dodgePct! += ex.dodgePct || 0;
    acc.tackle! += ex.tackle || 0;
    acc.dodge! += ex.dodge || 0;
    acc.controlPower! += ex.controlPower || 0;
    acc.flatMentalRes! += ex.flatMentalRes || 0;
    if (ex.elemAffPct) {
      ALL_ELEMENTS.forEach((el) => {
        if (ex.elemAffPct?.[el]) acc.elemAffPct![el] = (acc.elemAffPct![el] || 0) + ex.elemAffPct[el]!;
      });
    }
    if (ex.elemResPct) {
      ALL_ELEMENTS.forEach((el) => {
        if (ex.elemResPct?.[el]) acc.elemResPct![el] = (acc.elemResPct![el] || 0) + ex.elemResPct[el]!;
      });
    }
  });
  return acc;
}

export function getEffectiveStats(p: Player): Stats {
  const base: Stats = { ...(p.stats || { cos: BASE_STAT_VAL, mnd: BASE_STAT_VAL, agi: BASE_STAT_VAL, tai: BASE_STAT_VAL, nin: BASE_STAT_VAL, gen: BASE_STAT_VAL }) };
  const slotItems = p.equipped?.slots ? Object.values(p.equipped.slots) : [];
  const gearList = [p.equipped?.armorObj, ...(p.equipped?.weaponObjs || []), ...slotItems].filter(Boolean);
  const seen = new Set<string>();
  gearList.forEach((g) => {
    if (!g || (g.uid && seen.has(g.uid))) return;
    if (g.uid) seen.add(g.uid);
    if (g.statBonuses) {
      STAT_KEYS.forEach((k) => {
        const b = g.statBonuses[k];
        if (b) base[k] = (base[k] || BASE_STAT_VAL) + b;
      });
    }
  });
  return base;
}

export function getMaxCarryWeight(p: Player): number {
  const eff = getEffectiveStats(p);
  return 10 + (eff.cos || 5) * 3;
}

export function computeCurrentWeight(p: Player): number {
  let total = 0;
  const hasArmorComp = (p.competences || []).includes('comp_armor');
  if (p.equipped?.armorObj) {
    const a = getCatalogBase(p.equipped.armorObj.catId);
    if (a) total += Math.max(0.5, a.weight - (hasArmorComp ? 1.5 : 0));
  }
  (p.equipped?.weaponObjs || []).forEach((wObj) => {
    const w = getCatalogBase(wObj.catId);
    if (w) total += w.weight;
  });
  (p.gearBag || []).forEach((gObj) => {
    const b = getCatalogBase(gObj.catId);
    if (b) total += b.weight;
  });
  Object.keys(p.backpack || {}).forEach((id) => {
    const qty = p.backpack[id] || 0;
    const item = CONSUMABLE_CATALOG.find((c) => c.id === id);
    if (item && qty > 0) total += item.weight * qty;
  });
  return Math.round(total * 10) / 10;
}

export function isProficientWithWeapon(p: Player, wepBase?: WeaponDef | null): boolean {
  if (!wepBase) return true;
  const comps = p.competences || [];
  if (['wep_tanto', 'wep_katana', 'wep_raijin'].includes(wepBase.id)) return comps.includes('comp_blades');
  if (['wep_kunai', 'wep_fuma'].includes(wepBase.id)) return comps.includes('comp_thrown');
  if (['wep_kubikiribocho', 'wep_samehada'].includes(wepBase.id)) return comps.includes('comp_heavy_blades');
  if (wepBase.id === 'wep_fan') return comps.includes('comp_fans');
  return false;
}

export function checkGearRequirements(
  p: Player,
  item: { minLvl: number; reqRank: RankName; reqStats?: Partial<Record<StatKey, number>> }
): { ok: boolean; checks: Array<{ label: string; met: boolean }> } {
  const checks: Array<{ label: string; met: boolean }> = [];
  checks.push({
    label: `Liv. min. ${item.minLvl}`,
    met: p.level >= item.minLvl,
  });
  if (item.reqRank && item.reqRank !== 'Genin') {
    checks.push({
      label: `Grado ${RANK_DISPLAY_NAMES[item.reqRank] || item.reqRank}`,
      met: RANK_ORDER[p.rank || 'Genin'] >= RANK_ORDER[item.reqRank],
    });
  }
  if (item.reqStats) {
    const eff = getEffectiveStats(p);
    (Object.entries(item.reqStats) as Array<[StatKey, number]>).forEach(([k, val]) => {
      if (val && val > 0) {
        checks.push({
          label: `${STAT_LABELS[k] || k} ≥ ${val}`,
          met: (eff[k] || 0) >= val,
        });
      }
    });
  }
  return { ok: checks.every((c) => c.met), checks };
}

export function canUnlockGear(
  p: Player,
  item: { minLvl: number; reqRank: RankName; reqStats?: Partial<Record<StatKey, number>> }
): boolean {
  return checkGearRequirements(p, item).ok;
}

/** Official rule: base PM by rank + equipment PM bonus (1 PM = 1 cell). */
export function getBaseMoveCells(_agi: number, armorSpeedBonusM = 0, rank: RankName = 'Genin', equipPm = 0): number {
  const armorCells = Math.round(armorSpeedBonusM / CELL_METERS);
  const rankPm = RANK_BASE_PM[rank] ?? BASE_PM;
  return Math.max(2, rankPm + armorCells + equipPm);
}

export function clampPct(val: number, max = MAX_RES_CAP): number {
  return Math.max(0, Math.min(max, Math.round(val)));
}

/**
 * Official rule: Elemental Resistances start at 0%.
 * Only innate/clan/unlocked Chakra Natures (+10% each), equipment, and buffs raise them.
 * Hard cap: 50%.
 */
export function buildElementResists(
  ownedElements: ElementName[],
  armorElemRes = 0,
  clanElemRes?: Partial<Record<ElementName, number>>,
  clanElemResAll = 0
): ElementResistMap {
  const calc = (el: ElementName) => {
    const innate = clanElemRes?.[el] !== undefined ? clanElemRes[el]! : ownedElements.includes(el) ? 10 : 0;
    const unlockedExtra = clanElemRes?.[el] === undefined ? 0 : ownedElements.includes(el) ? 0 : 0;
    return clampPct(innate + unlockedExtra + armorElemRes + clanElemResAll, MAX_RES_CAP);
  };
  return {
    Fuoco: calc('Fuoco'),
    Acqua: calc('Acqua'),
    Terra: calc('Terra'),
    Fulmine: calc('Fulmine'),
    Vento: calc('Vento'),
  };
}

/**
 * Official rule: Elemental Affinities start at 0%.
 * Innate/clan/unlocked Chakra Natures grant +15% on each mastered element (hybrid clans get BOTH).
 */
export function buildElementAffinities(
  ownedElements: ElementName[],
  clanAff?: Partial<Record<ElementName, number>>
): ElementAffinityMap {
  const calc = (el: ElementName) => {
    const base = clanAff?.[el] !== undefined ? clanAff[el]! : ownedElements.includes(el) ? 15 : 0;
    return Math.max(0, Math.round(base));
  };
  return {
    Fuoco: calc('Fuoco'),
    Acqua: calc('Acqua'),
    Terra: calc('Terra'),
    Fulmine: calc('Fulmine'),
    Vento: calc('Vento'),
  };
}

// Keep legacy alias names exported in case any component imports them
export function buildResistsFromStats(
  _s: Stats,
  armorElemRes = 0,
  extra?: Partial<Record<ElementName, number>>,
  ownedElements: ElementName[] = []
): ElementResistMap {
  return buildElementResists(ownedElements, armorElemRes, extra, 0);
}

export function buildAffinitiesFromStats(
  _s: Stats,
  ownedElements: ElementName[],
  clanAff?: Partial<Record<ElementName, number>>
): ElementAffinityMap {
  return buildElementAffinities(ownedElements, clanAff);
}

export function getDerivedStats(p: Player): DerivedStats {
  const eff = getEffectiveStats(p);
  const ex = aggregateExclusiveBonuses(p);
  const clan = getClanDef(p.clanId, p.village);
  const rank: RankName = p.rank || 'Genin';
  const armorInst = p.equipped?.armorObj || makeGearInstance('outfit_base');
  const armorBase = ARMOR_CATALOG.find((i) => i.id === armorInst.catId) || ARMOR_CATALOG[0];
  const hasArmorComp = (p.competences || []).includes('comp_armor');
  const armorDefPct = (armorBase.defBonus || 0) * 5 + (hasArmorComp ? 5 : 0);
  const armorElemRes = (armorBase.defBonus || 0) * 3;
  const armorFlatPhys = (armorBase.defBonus || 0) * 2 + (hasArmorComp ? 2 : 0);

  const eqWeapons = (p.equipped?.weaponObjs || [])
    .map((wObj) => {
      const base = WEAPON_CATALOG.find((w) => w.id === wObj.catId);
      return base ? { ...base, uid: wObj.uid, dropped: wObj.dropped, statBonuses: wObj.statBonuses } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const weaponDmgBonus = eqWeapons.reduce((sum, w) => sum + w.dmg, 0);
  const profCritBonus = eqWeapons.reduce((sum, w) => {
    const prof = isProficientWithWeapon(p, w) ? 5 : 0;
    const rareCrit = w.id === 'wep_raijin' && isProficientWithWeapon(p, w) ? 5 : 0;
    return sum + prof + rareCrit;
  }, 0);

  const ownedElements = getPlayerElementsList(p.element);
  const basePa = (RANK_BASE_PA[rank] ?? BASE_PA) + (ex.pa || 0);
  const moveCells = getBaseMoveCells(eff.agi, armorBase.speedBonus || 0, rank, ex.pm || 0);
  const jutsuSlots = RANK_JUTSU_SLOTS[rank] ?? 5;

  const physDefPct = clampPct(armorDefPct + (clan.physResBonus || 0), MAX_RES_CAP);
  const flatPhysRes = Math.max(0, Math.round((eff.tai * 0.25 + armorFlatPhys + (ex.flatPhysRes || 0)) * 10) / 10);
  const neutralResPct = clampPct((ex.neutralResPct || 0) + (clan.physResBonus || 0), MAX_RES_CAP);

  const baseResists = buildElementResists(ownedElements, armorElemRes, clan.elementResists, clan.elemResAllBonus || 0);
  const resists: ElementResistMap = {
    Fuoco: clampPct(baseResists.Fuoco + (ex.elemResPct?.Fuoco || 0), MAX_RES_CAP),
    Acqua: clampPct(baseResists.Acqua + (ex.elemResPct?.Acqua || 0), MAX_RES_CAP),
    Terra: clampPct(baseResists.Terra + (ex.elemResPct?.Terra || 0), MAX_RES_CAP),
    Fulmine: clampPct(baseResists.Fulmine + (ex.elemResPct?.Fulmine || 0), MAX_RES_CAP),
    Vento: clampPct(baseResists.Vento + (ex.elemResPct?.Vento || 0), MAX_RES_CAP),
  };

  const baseAffs = buildElementAffinities(ownedElements, clan.elementAffinities);
  const affinities: ElementAffinityMap = {
    Fuoco: Math.max(0, baseAffs.Fuoco + (ex.elemAffPct?.Fuoco || 0)),
    Acqua: Math.max(0, baseAffs.Acqua + (ex.elemAffPct?.Acqua || 0)),
    Terra: Math.max(0, baseAffs.Terra + (ex.elemAffPct?.Terra || 0)),
    Fulmine: Math.max(0, baseAffs.Fulmine + (ex.elemAffPct?.Fulmine || 0)),
    Vento: Math.max(0, baseAffs.Vento + (ex.elemAffPct?.Vento || 0)),
  };

  const physAffinityPct = 0;
  const controlPower = Math.max(0, Math.round(eff.gen + (ex.controlPower || 0)));
  const mentalRes = Math.max(0, Math.round(eff.gen + (clan.mentalResBonus || 0) + (ex.flatMentalRes || 0)));
  const tackle = Math.max(0, Math.round(eff.agi + (clan.tackleBonus || 0) + (ex.tackle || 0)));
  const dodge = Math.max(0, Math.round(eff.agi + (clan.dodgeBonus || 0) + (ex.dodge || 0)));
  const dodgePct = Math.min(MAX_DODGE_CAP, Math.max(0, Math.round((eff.agi * 0.04 + eff.mnd * 0.02 + (ex.dodgePct || 0)) * 10) / 10));
  const critPct = clampPct(Math.round(profCritBonus + (clan.critBonus || 0) + (ex.critPct || 0)), 75);
  const initiative = Math.round(eff.tai + eff.mnd + eff.nin + eff.gen + eff.agi * 2 + (ex.initiative || 0));

  return {
    effStats: eff,
    speed: moveCells * CELL_METERS,
    basePa,
    moveCells,
    jutsuSlots,
    physDefPct,
    flatPhysRes,
    neutralResPct,
    mentalRes,
    controlPower,
    tackle,
    dodge,
    dodgePct,
    resists,
    physAffinityPct,
    affinities,
    powerPct: ex.powerPct || 0,
    flatDmg: ex.flatDmg || 0,
    critPct,
    critDmgPct: ex.critDmgPct || 0,
    critDmgRed: ex.critDmgRed || 0,
    healBonusFlat: ex.healBonusFlat || 0,
    pushDmg: ex.pushDmg || 0,
    pushRes: ex.pushRes || 0,
    rangeBonus: ex.po || 0,
    chakraRegen: ex.chakraRegen || 0,
    maxSummons: BASE_SUMMONS + (ex.maxSummons || 0),
    initiative,
    weaponDmgBonus,
    eqWeapons,
    armorBase,
    armorInst,
  };
}

/**
 * Statistica Offensiva Effettiva (Sez. 3.1):
 * - Taijutsu puro = `tai`
 * - Ninjutsu puro = `nin`
 * - Bukijutsu puro = `mnd`
 * - Ibrida (Buki + Nin) = `mnd * 0.6 + nin * 0.4` (o pesi specifici)
 */
export function computeEffectiveOffStat(
  stats: Stats,
  kind: 'tai' | 'nin' | 'mnd' | 'hybrid',
  hybridWeights?: Partial<Record<StatKey, number>>
): number {
  if (kind === 'hybrid') {
    if (hybridWeights && Object.keys(hybridWeights).length > 0) {
      return (Object.keys(hybridWeights) as StatKey[]).reduce(
        (sum, k) => sum + (stats[k] || 0) * (hybridWeights[k] || 0),
        0
      );
    }
    return (stats.mnd || 0) * 0.6 + (stats.nin || 0) * 0.4;
  }
  return stats[kind] || 0;
}

/**
 * Affinità / Resistenza per elemento singolo o ibrido Kekkei Genkai (media aritmetica).
 */
export function computeHybridElementValue(
  map: Partial<Record<ElementName, number>>,
  elements: ElementName[]
): number {
  if (!elements.length) return 0;
  const sum = elements.reduce((acc, el) => acc + (map[el] || 0), 0);
  return sum / elements.length;
}

/**
 * Formula ufficiale di danno (Sez. 3.3 & 3.4):
 * DannoLordo = DannoBase * (1 + (StatEffettiva + PotenzaGenerale) / 100) * (1 + Aff_eff / 100) + DanniFissiEquip
 * Critico: DannoLordo *= (1.5 + DanniCriticiEquip / 100)
 * DannoFinale = max(1, (DannoLordo - ResFisica * physResFactor) * (1 - min(60, ResElem_eff) / 100))
 */
export function computeFinalDamage(params: {
  baseDmg: number;
  offStat: number;
  affinityPct: number;
  resistPct: number;
  isCrit: boolean;
  extraMult?: number;
  powerPct?: number;
  flatDmg?: number;
  critDmgBonusPct?: number;
  flatPhysRes?: number;
  physResFactor?: number;
  critDmgRed?: number;
}): number {
  const {
    baseDmg,
    offStat,
    affinityPct,
    resistPct,
    isCrit,
    extraMult = 1,
    powerPct = 0,
    flatDmg = 0,
    critDmgBonusPct = 0,
    flatPhysRes = 0,
    physResFactor = 0,
    critDmgRed = 0,
  } = params;
  const cappedRes = Math.max(0, Math.min(MAX_RES_CAP, resistPct));
  let gross =
    baseDmg * (1 + (offStat + powerPct) / 100) * (1 + affinityPct / 100) + flatDmg;
  if (isCrit) {
    gross = gross * (CRIT_MULTIPLIER + critDmgBonusPct / 100) - critDmgRed;
  }
  const reduced = Math.max(0, gross - flatPhysRes * physResFactor);
  const val = reduced * (1 - cappedRes / 100) * extraMult;
  return Math.max(1, Math.round(val));
}

/**
 * Schivata (Sez. 3.5): solo su attacchi diretti (NO AoE, NO Genjutsu). Cap 30%.
 */
export function rollDodgeCheck(dodgePct: number): boolean {
  const capped = Math.max(0, Math.min(MAX_DODGE_CAP, dodgePct));
  if (capped <= 0) return false;
  return Math.random() * 100 < capped;
}

/**
 * Blocco e Fuga (Sez. 3.6):
 * Se Fuga >= Blocco: 0 perdite.
 * Se Fuga < Blocco: Rapporto = (Fuga + 20) / (Blocco + 20)
 * PM_persi = round(PM_attuali * (1 - Rapporto))
 * PA_persi = round(PA_attuali * (1 - Rapporto))
 */
export function computeTackleLoss(
  currentPm: number,
  currentPa: number,
  fuga: number,
  blocco: number
): { pmLost: number; paLost: number; ratio: number } {
  if (fuga >= blocco) return { pmLost: 0, paLost: 0, ratio: 1 };
  const ratio = (fuga + 20) / (blocco + 20);
  const lossFrac = Math.max(0, Math.min(1, 1 - ratio));
  return {
    pmLost: Math.round(Math.max(0, currentPm) * lossFrac),
    paLost: Math.round(Math.max(0, currentPa) * lossFrac),
    ratio,
  };
}

/**
 * Genjutsu (Sez. 3.7):
 * ProbSuccesso% = clamp(10, 90, ProbBaseSkill% * ((Controllo + 50) / (ResMentale + 50)))
 */
export function getGenjutsuSuccessChance(
  baseProbPct: number,
  controlPower: number,
  targetMentalRes: number
): number {
  const raw = baseProbPct * ((controlPower + 50) / (targetMentalRes + 50));
  return Math.max(10, Math.min(90, Math.round(raw)));
}

/** Compatibilità retroattiva: restituisce % di resistenza (100 - ProbSuccesso). */
export function getControlResistChance(targetMentalRes: number, attackerGen: number, baseProbPct = 70): number {
  return Math.max(10, Math.min(90, 100 - getGenjutsuSuccessChance(baseProbPct, attackerGen, targetMentalRes)));
}

/**
 * Cure Iryō Ninjutsu (Sez. 3.8):
 * CuraFinale = CuraBaseSkill * (1 + (Ninjutsu + PotenzaGenerale) / 100) + BonusCureEquip
 * Può crittare x1.5.
 */
export function computeHealAmount(
  baseHeal: number,
  nin: number,
  powerPct = 0,
  healBonusFlat = 0,
  isCrit = false
): number {
  const mult = 1 + (nin + powerPct) / 100;
  const val = baseHeal * mult + healBonusFlat;
  return Math.max(1, Math.round(isCrit ? val * CRIT_MULTIPLIER : val));
}

export const ELEMENT_ADVANTAGE: Record<ElementName, ElementName> = {
  Fuoco: 'Vento',
  Vento: 'Fulmine',
  Fulmine: 'Terra',
  Terra: 'Acqua',
  Acqua: 'Fuoco',
};

export function hasElementAdvantage(atkOrDefEl?: string, targetEl?: string): boolean {
  const a = (atkOrDefEl || '').split(' ')[0] as ElementName;
  const d = (targetEl || '').split(' ')[0] as ElementName;
  return Boolean(a && d && ELEMENT_ADVANTAGE[a] === d);
}

export function getElementMultiplier(atkEl?: string, defEl?: string): number {
  if (hasElementAdvantage(atkEl, defEl)) return 1.15;
  if (hasElementAdvantage(defEl, atkEl)) return 0.9;
  return 1.0;
}

export function getEffectiveRangeMeters(rawRangeStr?: string, isBlinded = false): number {
  if (!rawRangeStr || rawRangeStr.includes('Personale')) return 0;
  const match = rawRangeStr.match(/(\d+)m/);
  const m = match ? parseInt(match[1], 10) : 2;
  return isBlinded && m > 4 ? 4 : m;
}

export function getGridDistanceCells(posA: { x: number; y: number }, posB: { x: number; y: number }): number {
  return Math.abs(posA.x - posB.x) + Math.abs(posA.y - posB.y);
}

export function getGridDistanceMeters(posA: { x: number; y: number }, posB: { x: number; y: number }): number {
  return Math.max(2, getGridDistanceCells(posA, posB) * CELL_METERS);
}

export function getEffectiveResistancePct(
  live: Pick<LiveCombatStats, 'physDefPct' | 'resists'>,
  atkType: 'tai' | 'nin' | 'gen' | 'agi',
  element?: ElementName | string
): number {
  if (element && ALL_ELEMENTS.includes(element as ElementName)) {
    return Math.min(MAX_RES_CAP, live.resists[element as ElementName]);
  }
  if (atkType === 'nin' || atkType === 'gen') {
    const vals = Object.values(live.resists);
    return Math.min(MAX_RES_CAP, Math.round(vals.reduce((a, b) => a + b, 0) / vals.length));
  }
  return Math.min(MAX_RES_CAP, live.physDefPct);
}

export function getEffectiveAffinityPct(
  live: Pick<LiveCombatStats, 'physAffinityPct' | 'affinities'>,
  atkType: 'tai' | 'nin' | 'gen' | 'agi',
  element?: ElementName | string
): number {
  if (element && ALL_ELEMENTS.includes(element as ElementName)) {
    return live.affinities[element as ElementName];
  }
  if (atkType === 'nin') {
    return Math.max(...Object.values(live.affinities));
  }
  return 0;
}

export function getLiveCombatStats(
  side: 'player' | 'enemy',
  effects: ActiveEffect[],
  player: Player,
  opts?: { enemyObj?: Enemy | null; flashStep?: boolean; isDash?: boolean }
): LiveCombatStats {
  const enemyObj = opts?.enemyObj || null;
  const effs = effects.filter(
    (e) => e.target === side && (side === 'player' || (enemyObj && e.targetId === enemyObj.id))
  );
  const isImmobile = effs.some((e) => e.statusId === 'immobilized');
  const isSlowed = effs.some((e) => e.statusId === 'slowed');
  const isParalyzed = effs.some((e) => e.statusId === 'paralyzed');
  const isBlinded = effs.some((e) => e.statusId === 'blinded');
  const isBurned = effs.some((e) => e.statusId === 'burned');
  const isInMist = effs.some((e) => e.statusId === 'in_mist');
  const isInAsh = effs.some((e) => e.statusId === 'in_ash');
  const isInSwamp = effs.some((e) => e.statusId === 'in_swamp');
  const isInDarkness = effs.some((e) => e.statusId === 'in_darkness');
  const isInNirvana = effs.some((e) => e.statusId === 'in_nirvana');

  const unitElements =
    side === 'player' ? getPlayerElementsList(player.element) : enemyObj ? [enemyObj.element] : [];
  const isSuitonUser = unitElements.includes('Acqua');

  let critBonus = 0;
  let speedBonusM = 0;
  let physDefBonus = 0;
  let allResBonus = 0;
  let rangePenalty = 0;
  let apPenalty = 0;
  let pmPenalty = 0;
  const elemResDelta: Partial<Record<ElementName, number>> = {};
  const elemAffDelta: Partial<Record<ElementName, number>> = {};

  effs.forEach((e) => {
    const pot = e.potency || 2;
    if (e.stat === 'hit') critBonus += pot * 4;
    if (e.stat === 'speedAndHit') {
      critBonus += pot * 3;
      speedBonusM += Math.max(2, pot);
    }
    if (e.stat === 'defAll') {
      physDefBonus += pot * 4;
      allResBonus += pot * 3;
    }
    if (e.stat === 'defTai') {
      physDefBonus += pot * 5;
    }
    if (e.stat === 'byakugo') {
      critBonus += pot * 4;
      physDefBonus += pot * 4;
      allResBonus += pot * 3;
    }
    if (e.statusId === 'paralyzed') {
      critBonus -= 10;
      pmPenalty += 1;
    }
    if (e.statusId === 'blinded') {
      rangePenalty += 3;
    }
    if (e.statusId === 'slowed') {
      physDefBonus -= 8;
      pmPenalty += 1;
    }
    if (e.statusId === 'exposed') {
      physDefBonus -= 10;
      allResBonus -= 10;
    }
    if (e.statusId === 'ap_debt') {
      apPenalty += Math.max(1, e.potency || 1);
    }
    if (e.statusId === 'pm_reduced') {
      pmPenalty += Math.max(1, e.potency || 1);
    }
  });

  // Cap control penalties per turn to max 2 PA and max 2 PM
  apPenalty = Math.min(MAX_AP_LOSS_PER_TURN, apPenalty);
  pmPenalty = Math.min(MAX_PM_LOSS_PER_TURN, pmPenalty);

  // Zone auras
  if (isInMist) {
    if (isSuitonUser) {
      elemAffDelta.Acqua = (elemAffDelta.Acqua || 0) + 15;
    } else {
      rangePenalty += 2;
    }
  }
  if (isInAsh) {
    rangePenalty += 2;
    physDefBonus -= 10;
  }
  if (isInSwamp) {
    pmPenalty = Math.min(MAX_PM_LOSS_PER_TURN, pmPenalty + 2);
    elemResDelta.Terra = (elemResDelta.Terra || 0) - 10;
  }
  if (isInDarkness) {
    rangePenalty += 3;
    pmPenalty = Math.min(MAX_PM_LOSS_PER_TURN, pmPenalty + 1);
  }
  if (isInNirvana) {
    apPenalty = Math.min(MAX_AP_LOSS_PER_TURN, apPenalty + 1);
  }

  const applyRes = (base: ElementResistMap): ElementResistMap => ({
    Fuoco: clampPct(base.Fuoco + allResBonus + (elemResDelta.Fuoco || 0), MAX_RES_CAP),
    Acqua: clampPct(base.Acqua + allResBonus + (elemResDelta.Acqua || 0), MAX_RES_CAP),
    Terra: clampPct(base.Terra + allResBonus + (elemResDelta.Terra || 0), MAX_RES_CAP),
    Fulmine: clampPct(base.Fulmine + allResBonus + (elemResDelta.Fulmine || 0), MAX_RES_CAP),
    Vento: clampPct(base.Vento + allResBonus + (elemResDelta.Vento || 0), MAX_RES_CAP),
  });

  const applyAff = (base: ElementAffinityMap): ElementAffinityMap => ({
    Fuoco: Math.max(0, base.Fuoco + (elemAffDelta.Fuoco || 0)),
    Acqua: Math.max(0, base.Acqua + (elemAffDelta.Acqua || 0)),
    Terra: Math.max(0, base.Terra + (elemAffDelta.Terra || 0)),
    Fulmine: Math.max(0, base.Fulmine + (elemAffDelta.Fulmine || 0)),
    Vento: Math.max(0, base.Vento + (elemAffDelta.Vento || 0)),
  });

  if (side === 'player') {
    const der = getDerivedStats(player);
    const eff = der.effStats;
    if (opts?.flashStep) speedBonusM += 6;
    let cells = isImmobile
      ? 0
      : Math.max(0, Math.round((der.speed + speedBonusM) / CELL_METERS) - pmPenalty);
    if (opts?.isDash && !isImmobile) cells = Math.max(cells, der.moveCells + 2 - pmPenalty);
    const speed = isImmobile ? 0 : cells * CELL_METERS;
    return {
      speed,
      moveCells: cells,
      physDefPct: clampPct(der.physDefPct + physDefBonus, MAX_RES_CAP),
      flatPhysRes: der.flatPhysRes,
      neutralResPct: der.neutralResPct,
      mentalRes: der.mentalRes,
      controlPower: der.controlPower,
      tackle: der.tackle,
      dodge: der.dodge,
      dodgePct: der.dodgePct,
      resists: applyRes(der.resists),
      physAffinityPct: 0,
      affinities: applyAff(der.affinities),
      powerPct: der.powerPct,
      flatDmg: der.flatDmg,
      critPct: clampPct(der.critPct + critBonus, 85),
      critDmgPct: der.critDmgPct,
      critDmgRed: der.critDmgRed,
      healBonusFlat: der.healBonusFlat,
      initiative: der.initiative,
      rangePenalty,
      apPenalty,
      pmPenalty,
      isInMist,
      dcNin: 10 + getStatMod(eff.nin),
      dcGen: 10 + getStatMod(eff.gen),
      dcTai: 10 + getStatMod(eff.tai),
      saveCos: getStatMod(eff.cos) - (isBurned ? 1 : 0),
      saveMnd: getStatMod(eff.gen),
      isImmobile,
      isParalyzed,
      isBlinded,
      isSlowed,
      isBurned,
    };
  }

  const en = enemyObj!;
  const baseCells = Math.max(1, Math.round(en.speed / CELL_METERS));
  const cells = isImmobile ? 0 : Math.max(0, baseCells + Math.round(speedBonusM / CELL_METERS) - pmPenalty);
  const speed = isImmobile ? 0 : cells * CELL_METERS;
  const enResists = en.resists || buildElementResists([en.element], (en.armor?.defBonus || 0) * 3);
  const enAffinities = en.affinities || buildElementAffinities([en.element]);
  return {
    speed,
    moveCells: cells,
    physDefPct: clampPct((en.physDefPct ?? (en.armor?.defBonus || 0) * 5) + physDefBonus, MAX_RES_CAP),
    flatPhysRes: en.flatPhysRes ?? Math.round((en.tai * 0.25 + (en.armor?.defBonus || 0) * 2) * 10) / 10,
    neutralResPct: clampPct(en.neutralResPct ?? 0, MAX_RES_CAP),
    mentalRes: en.mentalRes ?? Math.round(en.gen),
    controlPower: en.controlPower ?? Math.round(en.gen),
    tackle: en.tackle ?? Math.round(en.agi),
    dodge: en.dodge ?? Math.round(en.agi),
    dodgePct: Math.min(MAX_DODGE_CAP, en.dodgePct ?? Math.round((en.agi * 0.04 + en.mnd * 0.02) * 10) / 10),
    resists: applyRes(enResists),
    physAffinityPct: 0,
    affinities: applyAff(enAffinities),
    powerPct: en.powerPct ?? 0,
    flatDmg: en.flatDmg ?? 0,
    critPct: clampPct((en.critPct ?? 5) + critBonus, 85),
    critDmgPct: en.critDmgPct ?? 0,
    critDmgRed: 0,
    healBonusFlat: 0,
    initiative: en.initiative ?? Math.round(en.tai + en.mnd + en.nin + en.gen + en.agi * 2),
    rangePenalty,
    apPenalty,
    pmPenalty,
    isInMist,
    dcNin: 10 + getStatMod(en.nin),
    dcGen: 10 + getStatMod(en.gen),
    dcTai: 10 + getStatMod(en.tai),
    saveCos: getStatMod(en.cos) - (isBurned ? 1 : 0),
    saveMnd: getStatMod(en.gen),
    isImmobile,
    isParalyzed,
    isBlinded,
    isSlowed,
    isBurned,
  };
}

export function normalizePlayer(raw: Partial<Player>): Player {
  const stats: Stats = {
    cos: raw.stats?.cos ?? BASE_STAT_VAL,
    mnd: raw.stats?.mnd ?? BASE_STAT_VAL,
    agi: raw.stats?.agi ?? BASE_STAT_VAL,
    tai: raw.stats?.tai ?? BASE_STAT_VAL,
    nin: raw.stats?.nin ?? BASE_STAT_VAL,
    gen: raw.stats?.gen ?? BASE_STAT_VAL,
  };
  const level = Math.min(MAX_LEVEL, Math.max(1, raw.level || 1));
  const rank: RankName = raw.rank || 'Genin';
  const armorObj = raw.equipped?.armorObj?.catId ? raw.equipped.armorObj : makeGearInstance('outfit_base');
  let weaponObjs = Array.isArray(raw.equipped?.weaponObjs) ? raw.equipped.weaponObjs : [];
  const gearBag = Array.isArray(raw.gearBag) ? raw.gearBag : [];
  const gearStorage = Array.isArray(raw.gearStorage) ? raw.gearStorage : [];
  if (weaponObjs.length === 0 && gearBag.length === 0 && gearStorage.length === 0) {
    weaponObjs = [makeGearInstance('wep_kunai')];
  }
  const rankHpBonus = RANK_CUMULATIVE_HP[rank] || 0;
  const rankPcBonus = RANK_CUMULATIVE_PC[rank] || 0;
  const p: Player = {
    name: raw.name || 'Shinobi',
    village: raw.village || 'Foglia (Konoha)',
    clanId: raw.clanId || 'none',
    clanName: raw.clanName || 'Nessun Clan (Shinobi Comune)',
    element: raw.element || 'Fuoco',
    look: {
      gender: raw.look?.gender || 'male',
      hairStyle: raw.look?.hairStyle || 'hair_1',
      hairColor: raw.look?.hairColor || '#222630',
      outfitStyle: raw.look?.outfitStyle || (raw.look?.gender === 'female' ? 'outfit_kunoichi' : 'outfit_ninja'),
      skinColor: raw.look?.skinColor || '#f6d2b1',
      eyeColor: raw.look?.eyeColor || '#2d2420',
      outfitPrimaryColor: raw.look?.outfitPrimaryColor || '#25344f',
      outfitSecondaryColor: raw.look?.outfitSecondaryColor || '#4a5568',
      headbandColor: raw.look?.headbandColor || '#22304a',
      tunicColor: raw.look?.tunicColor || raw.look?.outfitPrimaryColor || '#25344f',
      pantsColor: raw.look?.pantsColor || raw.look?.outfitSecondaryColor || '#334155',
      beltColor: raw.look?.beltColor || '#1e293b',
      shoesColor: raw.look?.shoesColor || '#272c36',
      fixedAvatar: raw.clanId === 'hyuga' ? 'hyuga' : raw.look?.fixedAvatar,
      bakedSprites: raw.look?.bakedSprites,
    },
    rank,
    level,
    exp: raw.exp || 0,
    nextExp: getExpForLevel(level),
    ryo: raw.ryo ?? 100,
    hp: raw.hp ?? computeMaxHp(stats.cos, level, rankHpBonus),
    maxHp: computeMaxHp(stats.cos, level, rankHpBonus),
    chakra: raw.chakra ?? computeMaxChakra(stats.nin, stats.gen, level, rankPcBonus),
    maxChakra: computeMaxChakra(stats.nin, stats.gen, level, rankPcBonus),
    freePoints: raw.freePoints ?? 0,
    academyProgress: raw.academyProgress ?? 0,
    stats,
    jutsus: (() => {
      const base = Array.isArray(raw.jutsus) && raw.jutsus.length > 0 ? [...raw.jutsus] : ['bunshin'];
      const hasAnySb = base.some((id) => id.startsWith('sb_'));
      if (!hasAnySb) {
        STARTER_SCROLL_IDS.forEach((id) => {
          if (!base.includes(id)) base.push(id);
        });
      }
      return base;
    })(),
    jutsuLevels: (() => {
      const lvls: Record<string, number> = { ...(raw.jutsuLevels || { bunshin: 1 }) };
      STARTER_SCROLL_IDS.forEach((id) => {
        if (!lvls[id]) lvls[id] = 1;
      });
      return lvls;
    })(),
    competences: Array.isArray(raw.competences) ? raw.competences : [],
    equipped: { armorObj, weaponObjs, slots: raw.equipped?.slots },
    gearBag,
    gearStorage,
    backpack: raw.backpack || { smoke_bomb: 1, ninja_wire: 1 },
    storage: raw.storage || {},
    unlockedElements: Array.isArray(raw.unlockedElements) ? raw.unlockedElements : [],
    honorPoints: raw.honorPoints ?? 0,
    masteryPoints: (() => {
      if (raw.masteryPoints !== undefined && raw.masteryPoints > 0) return raw.masteryPoints;
      const spent = getTotalSpentMasteryPoints(raw.jutsuLevels || {}, raw.jutsus);
      const earned = Math.max(1, level) + (RANK_ORDER[rank] >= RANK_ORDER.Jonin ? 1 : 0);
      if (raw.masteryPoints === undefined) return Math.max(0, earned - spent);
      return raw.masteryPoints;
    })(),
    hotbarSlots: (() => {
      const cap = getHotbarSlotCount(rank);
      if (Array.isArray(raw.hotbarSlots) && raw.hotbarSlots.length > 0) {
        const sliced = raw.hotbarSlots.slice(0, cap);
        while (sliced.length < cap) sliced.push(null);
        return sliced;
      }
      const defaults: (string | null)[] = [...STARTER_SCROLL_IDS].slice(0, cap);
      while (defaults.length < cap) defaults.push(null);
      return defaults;
    })(),
  };
  const eff = getEffectiveStats(p);
  const ex = aggregateExclusiveBonuses(p);
  p.maxHp = computeMaxHp(eff.cos, p.level, rankHpBonus, ex.hp || 0);
  p.maxChakra = computeMaxChakra(eff.nin, eff.gen, p.level, rankPcBonus, ex.pc || 0);
  p.hp = Math.min(Math.max(1, p.hp), p.maxHp);
  p.chakra = Math.min(Math.max(0, p.chakra), p.maxChakra);
  return p;
}

export function getNextExamKey(
  p: Player
): 'EXAM_CHUNIN' | 'EXAM_JONIN_SPECIALE' | 'EXAM_JONIN' | 'EXAM_KAGE' | null {
  if (p.rank === 'Genin' && p.level >= 10) return 'EXAM_CHUNIN';
  if (p.rank === 'Chunin' && p.level >= 35) return 'EXAM_JONIN_SPECIALE';
  if (p.rank === 'JoninSpeciale' && p.level >= 60) return 'EXAM_JONIN';
  if (p.rank === 'Jonin' && p.level >= 85) return 'EXAM_KAGE';
  return null;
}
