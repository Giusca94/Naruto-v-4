import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Backpack,
  Compass,
  Crown,
  Droplets,
  Eye,
  Feather,
  Flame,
  Footprints,
  GripHorizontal,
  Hand,
  Heart,
  Link2,
  Mountain,
  Package,
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Sword,
  Swords,
  Target,
  TrendingUp,
  Users,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { getClanDef } from '../game/clans';
import {
  ARMOR_CATALOG,
  CONSUMABLE_CATALOG,
  WEAPON_CATALOG,
  formatStatBonuses,
  getCatalogBase,
} from '../game/items';
import { getAvailableJutsusForPlayer } from '../game/jutsus';
import {
  BASE_SUMMONS,
  MAX_DODGE_CAP,
  MAX_LEVEL,
  MAX_RES_CAP,
  RANK_BASE_PA,
  RANK_BASE_PM,
  RANK_CUMULATIVE_HP,
  RANK_CUMULATIVE_PC,
  RANK_DISPLAY_NAMES,
  STAT_LABELS,
  aggregateExclusiveBonuses,
  buildElementAffinities,
  buildElementResists,
  checkGearRequirements,
  computeMaxChakra,
  computeMaxHp,
  getDerivedStats,
  getPlayerElementsList,
  getStatUpgradeCost,
  isProficientWithWeapon,
} from '../game/rules';
import type {
  ArmorDef,
  ElementName,
  EquipSlot,
  ExclusiveBonuses,
  GearInstance,
  Player,
  StatKey,
  WeaponDef,
} from '../game/types';
import { PaperDoll } from './PaperDoll';
import { RyoIcon } from './RyoIcon';
import { StatIcon, type StatIconKind } from './StatIcon';

type InvFilter = 'all' | 'weapons' | 'armors' | 'scrolls' | 'consumables' | 'resources';

type StatId =
  | 'vit_hp'
  | 'tai'
  | 'mnd'
  | 'nin'
  | 'gen'
  | 'agi'
  | 'pa'
  | 'pm'
  | 'po'
  | 'pc'
  | 'chakraRegen'
  | 'maxSummons'
  | 'tackle'
  | 'dodge'
  | 'controlPower'
  | 'mentalRes'
  | 'critPct'
  | 'critDmgRed'
  | 'critDmgPct'
  | 'dodgePct'
  | 'powerPct'
  | 'healBonusFlat'
  | 'initiative'
  | 'flatDmg'
  | 'flatPhysRes'
  | 'neutralResPct'
  | 'pushDmg'
  | 'pushRes'
  | 'aff_Terra'
  | 'res_Terra'
  | 'aff_Fuoco'
  | 'res_Fuoco'
  | 'aff_Acqua'
  | 'res_Acqua'
  | 'aff_Vento'
  | 'res_Vento'
  | 'aff_Fulmine'
  | 'res_Fulmine';

interface CharacterSheetModalProps {
  open: boolean;
  player: Player;
  onClose: () => void;
  onUpgradeStat: (stat: StatKey) => void;
  onEquipGear?: (uid: string) => void;
  onUnequipWeapon?: (idx: number) => void;
}

interface TooltipState {
  title: string;
  subtitle?: string;
  lines: string[];
  reqs?: Array<{ label: string; met: boolean }>;
  rolls?: string[];
  desc?: string;
  x: number;
  y: number;
}

const ELEMENT_ORDER: ElementName[] = ['Terra', 'Fuoco', 'Acqua', 'Vento', 'Fulmine'];

const SLOT_META: Array<{
  id: EquipSlot;
  label: string;
  side: 'left' | 'right';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'headband', label: 'Coprifronte', side: 'left', icon: Crown },
  { id: 'armor', label: 'Armatura / Gilet', side: 'left', icon: Shield },
  { id: 'gloves', label: 'Guanti', side: 'left', icon: Hand },
  { id: 'ring1', label: 'Anello I', side: 'left', icon: Sparkles },
  { id: 'weapon', label: 'Arma', side: 'right', icon: Sword },
  { id: 'cloak', label: 'Mantello', side: 'right', icon: Wind },
  { id: 'boots', label: 'Calzari', side: 'right', icon: Footprints },
  { id: 'ring2', label: 'Anello II', side: 'right', icon: Compass },
];

const STAT_DESCRIPTIONS: Record<StatId, { title: string; desc: string }> = {
  vit_hp: {
    title: 'Vitalità (HP Totali)',
    desc: 'Ogni punto Vitalità fornisce +5 HP Massimi (costo sempre 1:1). Mostra i Punti Vita totali.',
  },
  tai: {
    title: 'Taijutsu',
    desc: "Ogni punto Taijutsu aumenta i danni fisici disarmati dell'1% e fornisce +1 Resistenza Fisica ogni 4 punti.",
  },
  mnd: {
    title: 'Bukijutsu',
    desc: "Ogni punto Bukijutsu aumenta i danni con armi e tecniche armate dell'1% (ibride 0,6%) e dà +0,02% Schivata.",
  },
  nin: {
    title: 'Ninjutsu',
    desc: "Ogni punto Ninjutsu aumenta i danni Ninjutsu e le cure Iryō dell'1% e fornisce +2 PC Massimi.",
  },
  gen: {
    title: 'Genjutsu',
    desc: 'Ogni punto Genjutsu dà +1 Potere di Controllo, +1 Resistenza Mentale fissa e +2 PC Massimi.',
  },
  agi: {
    title: 'Agilità',
    desc: 'Ogni punto Agilità fornisce +1 Blocco, +1 Fuga, +2 Iniziativa e +0,04% Schivata.',
  },
  pa: {
    title: 'Punti Azione (PA)',
    desc: 'Risorsa spesa ogni turno per lanciare tecniche e attacchi. Base 6 (7 da Jōnin).',
  },
  pm: {
    title: 'Punti Movimento (PM)',
    desc: 'Determina quante caselle puoi percorrere ogni turno. Base 3 (4 da Sannin/Kage).',
  },
  po: {
    title: 'Portata (PO)',
    desc: 'Aumenta la distanza massima delle tecniche modificabili a distanza.',
  },
  pc: {
    title: 'Chakra (PC)',
    desc: 'Risorsa spirituale consumata da Ninjutsu e Genjutsu. +2 PC per ogni punto Ninjutsu o Genjutsu.',
  },
  chakraRegen: {
    title: 'Rigenerazione Chakra',
    desc: 'Quantità di Chakra (PC) recuperata automaticamente all’inizio di ogni tuo turno.',
  },
  maxSummons: {
    title: 'Evocazioni Massime',
    desc: 'Numero massimo di evocazioni o cloni attivi simultaneamente in campo (base 1).',
  },
  tackle: {
    title: 'Blocco (Tacle)',
    desc: 'Ostacola i nemici che provano ad allontanarsi corpo a corpo da te, facendogli perdere PA e PM.',
  },
  dodge: {
    title: 'Fuga (Fuite)',
    desc: 'Permette di sganciarsi dai nemici adiacenti senza perdere PA e PM (se Fuga ≥ Blocco nessuna penalità).',
  },
  controlPower: {
    title: 'Potere di Controllo',
    desc: 'Aumenta la probabilità di applicare malus e rimozioni PA/PM con i Genjutsu contro la Resistenza Mentale.',
  },
  mentalRes: {
    title: 'Resistenza Mentale',
    desc: 'Valore fisso che riduce la probabilità di subire Genjutsu, stati alterati e perdite di PA/PM.',
  },
  critPct: {
    title: 'Colpo Critico',
    desc: 'Si somma al critico base della tecnica per infliggere colpi o cure critiche.',
  },
  critDmgRed: {
    title: 'Riduzione Danni Critici',
    desc: 'Sottrae un valore fisso ai danni extra subiti quando ricevi un Colpo Critico.',
  },
  critDmgPct: {
    title: 'Danni Critici',
    desc: "Quando metti a segno un colpo critico, infliggi il 50% di danni in più (aumentabile con l'equipaggiamento).",
  },
  dodgePct: {
    title: 'Schivata',
    desc: `Probabilità di evitare completamente un attacco diretto (non funziona su AoE o Genjutsu). Limite massimo: ${MAX_DODGE_CAP}%.`,
  },
  powerPct: {
    title: 'Potenza Generale',
    desc: "Aumenta i danni di tutte le tecniche e le cure Iryō dell'1% per punto, sommandosi alla statistica offensiva.",
  },
  healBonusFlat: {
    title: 'Bonus Cure',
    desc: 'Valore fisso aggiunto a ogni cura Iryō Ninjutsu effettuata.',
  },
  initiative: {
    title: 'Iniziativa',
    desc: 'Determina l’ordine di turno a inizio scontro: Tai + Buki + Nin + Gen + (Agi × 2).',
  },
  flatDmg: {
    title: 'Danni Fissi',
    desc: 'Valore numerico fisso aggiunto direttamente al danno di ogni attacco o tecnica offensiva.',
  },
  flatPhysRes: {
    title: 'Resistenza Fisica',
    desc: 'Valore fisso sottratto ai danni fisici: 100% su Taijutsu/Bukijutsu, 50% su ibride, 0% su Ninjutsu puri.',
  },
  neutralResPct: {
    title: 'Resistenza Neutra',
    desc: `Riduce percentualmente i danni non elementali (limite massimo: ${MAX_RES_CAP}%).`,
  },
  pushDmg: {
    title: 'Danni da Spinta',
    desc: 'Aumenta i danni inflitti quando un bersaglio spinto si schianta contro un ostacolo.',
  },
  pushRes: {
    title: 'Resistenza Spinta',
    desc: 'Riduce i danni subiti in caso di collisione da spinta contro ostacoli.',
  },
  aff_Terra: { title: 'Affinità Terra', desc: 'Aumenta percentualmente i danni delle tecniche di Terra (Doton).' },
  res_Terra: { title: 'Resistenza Terra', desc: `Riduce percentualmente i danni di Terra subiti (limite massimo: ${MAX_RES_CAP}%).` },
  aff_Fuoco: { title: 'Affinità Fuoco', desc: 'Aumenta percentualmente i danni delle tecniche di Fuoco (Katon).' },
  res_Fuoco: { title: 'Resistenza Fuoco', desc: `Riduce percentualmente i danni di Fuoco subiti (limite massimo: ${MAX_RES_CAP}%).` },
  aff_Acqua: { title: 'Affinità Acqua', desc: 'Aumenta percentualmente i danni delle tecniche di Acqua (Suiton).' },
  res_Acqua: { title: 'Resistenza Acqua', desc: `Riduce percentualmente i danni di Acqua subiti (limite massimo: ${MAX_RES_CAP}%).` },
  aff_Vento: { title: 'Affinità Vento', desc: 'Aumenta percentualmente i danni delle tecniche di Vento (Fūton).' },
  res_Vento: { title: 'Resistenza Vento', desc: `Riduce percentualmente i danni di Vento subiti (limite massimo: ${MAX_RES_CAP}%).` },
  aff_Fulmine: { title: 'Affinità Fulmine', desc: 'Aumenta percentualmente i danni delle tecniche di Fulmine (Raiton).' },
  res_Fulmine: { title: 'Resistenza Fulmine', desc: `Riduce percentualmente i danni di Fulmine subiti (limite massimo: ${MAX_RES_CAP}%).` },
};

function formatExclusiveList(ex?: ExclusiveBonuses): string[] {
  if (!ex) return [];
  const out: string[] = [];
  if (ex.hp) out.push(`+${ex.hp} HP Max`);
  if (ex.pc) out.push(`+${ex.pc} PC Max`);
  if (ex.pa) out.push(`+${ex.pa} PA`);
  if (ex.pm) out.push(`+${ex.pm} PM`);
  if (ex.po) out.push(`+${ex.po} Portata (PO)`);
  if (ex.chakraRegen) out.push(`+${ex.chakraRegen} Rig. PC/turno`);
  if (ex.maxSummons) out.push(`+${ex.maxSummons} Evocazioni`);
  if (ex.initiative) out.push(`+${ex.initiative} Iniziativa`);
  if (ex.powerPct) out.push(`+${ex.powerPct}% Potenza Generale`);
  if (ex.flatDmg) out.push(`+${ex.flatDmg} Danni Fissi`);
  if (ex.critPct) out.push(`+${ex.critPct}% Colpo Critico`);
  if (ex.critDmgPct) out.push(`+${ex.critDmgPct}% Danni Critici`);
  if (ex.healBonusFlat) out.push(`+${ex.healBonusFlat} Bonus Cure`);
  if (ex.pushDmg) out.push(`+${ex.pushDmg} Danni da Spinta`);
  if (ex.critDmgRed) out.push(`+${ex.critDmgRed} Rid. Danni Critici`);
  if (ex.pushRes) out.push(`+${ex.pushRes} Res. Spinta`);
  if (ex.neutralResPct) out.push(`+${ex.neutralResPct}% Res. Neutra`);
  if (ex.flatPhysRes) out.push(`+${ex.flatPhysRes} Res. Fisica`);
  if (ex.dodgePct) out.push(`+${ex.dodgePct}% Schivata`);
  if (ex.tackle) out.push(`+${ex.tackle} Blocco`);
  if (ex.dodge) out.push(`+${ex.dodge} Fuga`);
  if (ex.controlPower) out.push(`+${ex.controlPower} Potere Controllo`);
  if (ex.flatMentalRes) out.push(`+${ex.flatMentalRes} Res. Mentale`);
  if (ex.elemAffPct) {
    ELEMENT_ORDER.forEach((el) => {
      if (ex.elemAffPct?.[el]) out.push(`+${ex.elemAffPct[el]}% Aff. ${el}`);
    });
  }
  if (ex.elemResPct) {
    ELEMENT_ORDER.forEach((el) => {
      if (ex.elemResPct?.[el]) out.push(`+${ex.elemResPct[el]}% Res. ${el}`);
    });
  }
  return out;
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/** Computes exact stat contribution delta from a single equipped GearInstance for green hover highlight. */
function computeSingleItemDeltas(inst: GearInstance | null, player: Player): Partial<Record<StatId, number>> {
  if (!inst) return {};
  const d: Partial<Record<StatId, number>> = {};
  const add = (k: StatId, v?: number) => {
    if (!v) return;
    d[k] = round1((d[k] || 0) + v);
  };

  // Primary stats on item
  const sb = inst.statBonuses || {};
  if (sb.cos) add('vit_hp', sb.cos * 5);
  if (sb.tai) {
    add('tai', sb.tai);
    add('flatPhysRes', sb.tai * 0.25);
    add('initiative', sb.tai);
  }
  if (sb.mnd) {
    add('mnd', sb.mnd);
    add('dodgePct', sb.mnd * 0.02);
    add('initiative', sb.mnd);
  }
  if (sb.nin) {
    add('nin', sb.nin);
    add('pc', sb.nin * 2);
    add('initiative', sb.nin);
  }
  if (sb.gen) {
    add('gen', sb.gen);
    add('pc', sb.gen * 2);
    add('controlPower', sb.gen);
    add('mentalRes', sb.gen);
    add('initiative', sb.gen);
  }
  if (sb.agi) {
    add('agi', sb.agi);
    add('tackle', sb.agi);
    add('dodge', sb.agi);
    add('dodgePct', sb.agi * 0.04);
    add('initiative', sb.agi * 2);
  }

  // Catalog base bonuses (armor def/speed, weapon proficiency crit)
  const base = getCatalogBase(inst.catId);
  if (base && 'defBonus' in base) {
    if (base.defBonus) {
      add('flatPhysRes', base.defBonus * 2);
      ELEMENT_ORDER.forEach((el) => add(`res_${el}` as StatId, base.defBonus * 3));
    }
    if (base.speedBonus) {
      add('pm', Math.round(base.speedBonus / 2));
    }
  } else if (base && 'dmg' in base) {
    const prof = isProficientWithWeapon(player, base as WeaponDef);
    if (prof) {
      add('critPct', 5 + (base.id === 'wep_raijin' ? 5 : 0));
    }
  }

  // Exclusive bonuses on item
  const ex = inst.extraBonuses;
  if (ex) {
    add('vit_hp', ex.hp);
    add('pc', ex.pc);
    add('pa', ex.pa);
    add('pm', ex.pm);
    add('po', ex.po);
    add('chakraRegen', ex.chakraRegen);
    add('maxSummons', ex.maxSummons);
    add('initiative', ex.initiative);
    add('powerPct', ex.powerPct);
    add('flatDmg', ex.flatDmg);
    add('critPct', ex.critPct);
    add('critDmgPct', ex.critDmgPct);
    add('healBonusFlat', ex.healBonusFlat);
    add('pushDmg', ex.pushDmg);
    add('critDmgRed', ex.critDmgRed);
    add('pushRes', ex.pushRes);
    add('neutralResPct', ex.neutralResPct);
    add('flatPhysRes', ex.flatPhysRes);
    add('dodgePct', ex.dodgePct);
    add('tackle', ex.tackle);
    add('dodge', ex.dodge);
    add('controlPower', ex.controlPower);
    add('mentalRes', ex.flatMentalRes);
    if (ex.elemAffPct) {
      ELEMENT_ORDER.forEach((el) => add(`aff_${el}` as StatId, ex.elemAffPct?.[el]));
    }
    if (ex.elemResPct) {
      ELEMENT_ORDER.forEach((el) => add(`res_${el}` as StatId, ex.elemResPct?.[el]));
    }
  }

  return d;
}

function raritySlotClass(rarity?: string): string {
  if (rarity === 'Leggendaria') return 'border-amber-400/90 bg-amber-950/35';
  if (rarity === 'Rara') return 'border-sky-400/80 bg-sky-950/35';
  return 'border-slate-500/70 bg-[#232b3a]';
}

export function CharacterSheetModal({
  open,
  player,
  onClose,
  onUpgradeStat,
  onEquipGear,
  onUnequipWeapon,
}: CharacterSheetModalProps) {
  const [allocMode, setAllocMode] = useState(false);
  const [invFilter, setInvFilter] = useState<InvFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredEquip, setHoveredEquip] = useState<GearInstance | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // Draggable modal position (offset from center)
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (open) {
      setPos({ x: 0, y: 0 });
      setTooltip(null);
      setHoveredEquip(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxX = Math.max(80, window.innerWidth / 2 - 120);
      const maxY = Math.max(40, window.innerHeight / 2 - 80);
      setPos({
        x: Math.max(-maxX, Math.min(maxX, dragRef.current.origX + dx)),
        y: Math.max(-maxY, Math.min(maxY, dragRef.current.origY + dy)),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [open]);

  const der = useMemo(() => getDerivedStats(player), [player]);
  const ex = useMemo(() => aggregateExclusiveBonuses(player), [player]);
  const clan = useMemo(() => getClanDef(player.clanId, player.village), [player.clanId, player.village]);
  const eff = der.effStats;
  const rank = player.rank || 'Genin';
  const usedSlots = useMemo(
    () =>
      player.gearBag.length +
      Object.values(player.backpack || {}).filter((q) => q > 0).length,
    [player.gearBag, player.backpack]
  );
  const maxSlots = 40;
  const expPct = Math.max(0, Math.min(100, Math.round((player.exp / Math.max(1, player.nextExp)) * 100)));

  // Exact Base vs Equip breakdown for number tooltip
  const breakdown = useMemo<Record<StatId, { base: number; equip: number; buff: number }>>(() => {
    const owned = getPlayerElementsList(player.element);
    const rankHp = RANK_CUMULATIVE_HP[rank] || 0;
    const rankPc = RANK_CUMULATIVE_PC[rank] || 0;
    const baseHp = computeMaxHp(player.stats.cos, player.level, rankHp, 0);
    const basePc = computeMaxChakra(player.stats.nin, player.stats.gen, player.level, rankPc, 0);
    const baseInit = player.stats.tai + player.stats.mnd + player.stats.nin + player.stats.gen + player.stats.agi * 2;
    const baseRes = buildElementResists(owned, 0, clan.elementResists, clan.elemResAllBonus || 0);
    const baseAff = buildElementAffinities(owned, clan.elementAffinities);
    const baseFlatPhys = round1(player.stats.tai * 0.25);
    const baseDodgePct = Math.min(MAX_DODGE_CAP, round1(player.stats.agi * 0.04 + player.stats.mnd * 0.02));
    const baseTackle = player.stats.agi + (clan.tackleBonus || 0);
    const baseDodge = player.stats.agi + (clan.dodgeBonus || 0);
    const baseMent = player.stats.gen + (clan.mentalResBonus || 0);
    const baseCrit = clan.critBonus || 0;
    const baseNeut = clan.physResBonus || 0;

    const map: Record<StatId, { base: number; equip: number; buff: number }> = {
      vit_hp: { base: baseHp, equip: player.maxHp - baseHp, buff: 0 },
      tai: { base: player.stats.tai, equip: eff.tai - player.stats.tai, buff: 0 },
      mnd: { base: player.stats.mnd, equip: eff.mnd - player.stats.mnd, buff: 0 },
      nin: { base: player.stats.nin, equip: eff.nin - player.stats.nin, buff: 0 },
      gen: { base: player.stats.gen, equip: eff.gen - player.stats.gen, buff: 0 },
      agi: { base: player.stats.agi, equip: eff.agi - player.stats.agi, buff: 0 },
      pa: { base: RANK_BASE_PA[rank] ?? 6, equip: der.basePa - (RANK_BASE_PA[rank] ?? 6), buff: 0 },
      pm: { base: RANK_BASE_PM[rank] ?? 3, equip: der.moveCells - (RANK_BASE_PM[rank] ?? 3), buff: 0 },
      po: { base: 0, equip: ex.po || 0, buff: 0 },
      pc: { base: basePc, equip: player.maxChakra - basePc, buff: 0 },
      chakraRegen: { base: 0, equip: der.chakraRegen, buff: 0 },
      maxSummons: { base: BASE_SUMMONS, equip: der.maxSummons - BASE_SUMMONS, buff: 0 },
      tackle: { base: baseTackle, equip: der.tackle - baseTackle, buff: 0 },
      dodge: { base: baseDodge, equip: der.dodge - baseDodge, buff: 0 },
      controlPower: { base: player.stats.gen, equip: der.controlPower - player.stats.gen, buff: 0 },
      mentalRes: { base: baseMent, equip: der.mentalRes - baseMent, buff: 0 },
      critPct: { base: baseCrit, equip: der.critPct - baseCrit, buff: 0 },
      critDmgRed: { base: 0, equip: der.critDmgRed, buff: 0 },
      critDmgPct: { base: 50, equip: der.critDmgPct, buff: 0 },
      dodgePct: { base: baseDodgePct, equip: round1(der.dodgePct - baseDodgePct), buff: 0 },
      powerPct: { base: 0, equip: der.powerPct, buff: 0 },
      healBonusFlat: { base: 0, equip: der.healBonusFlat, buff: 0 },
      initiative: { base: baseInit, equip: der.initiative - baseInit, buff: 0 },
      flatDmg: { base: 0, equip: der.flatDmg, buff: 0 },
      flatPhysRes: { base: baseFlatPhys, equip: round1(der.flatPhysRes - baseFlatPhys), buff: 0 },
      neutralResPct: { base: baseNeut, equip: der.neutralResPct - baseNeut, buff: 0 },
      pushDmg: { base: 0, equip: der.pushDmg, buff: 0 },
      pushRes: { base: 0, equip: der.pushRes, buff: 0 },
      aff_Terra: { base: baseAff.Terra, equip: der.affinities.Terra - baseAff.Terra, buff: 0 },
      res_Terra: { base: baseRes.Terra, equip: der.resists.Terra - baseRes.Terra, buff: 0 },
      aff_Fuoco: { base: baseAff.Fuoco, equip: der.affinities.Fuoco - baseAff.Fuoco, buff: 0 },
      res_Fuoco: { base: baseRes.Fuoco, equip: der.resists.Fuoco - baseRes.Fuoco, buff: 0 },
      aff_Acqua: { base: baseAff.Acqua, equip: der.affinities.Acqua - baseAff.Acqua, buff: 0 },
      res_Acqua: { base: baseRes.Acqua, equip: der.resists.Acqua - baseRes.Acqua, buff: 0 },
      aff_Vento: { base: baseAff.Vento, equip: der.affinities.Vento - baseAff.Vento, buff: 0 },
      res_Vento: { base: baseRes.Vento, equip: der.resists.Vento - baseRes.Vento, buff: 0 },
      aff_Fulmine: { base: baseAff.Fulmine, equip: der.affinities.Fulmine - baseAff.Fulmine, buff: 0 },
      res_Fulmine: { base: baseRes.Fulmine, equip: der.resists.Fulmine - baseRes.Fulmine, buff: 0 },
    };
    return map;
  }, [player, rank, clan, eff, der, ex]);

  // Deltas from currently hovered equipped item (lights numbers green!)
  const hoverDeltas = useMemo(
    () => computeSingleItemDeltas(hoveredEquip, player),
    [hoveredEquip, player]
  );

  // Equipped 8 slots map
  const equippedSlotMap = useMemo(() => {
    const map: Partial<Record<EquipSlot, GearInstance>> = { ...(player.equipped.slots || {}) };
    if (!map.armor && player.equipped.armorObj) map.armor = player.equipped.armorObj;
    if (!map.weapon && player.equipped.weaponObjs.length > 0) map.weapon = player.equipped.weaponObjs[0];
    return map;
  }, [player.equipped]);

  const totalConsumables = useMemo(
    () => Object.values(player.backpack || {}).reduce((sum, q) => sum + Math.max(0, q), 0),
    [player.backpack]
  );

  // Inventory grid items
  const inventoryItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: Array<{
      key: string;
      category: Exclude<InvFilter, 'all'>;
      name: string;
      rarity?: string;
      badge?: string;
      gearUid?: string;
      canEquip?: boolean;
      reqs?: Array<{ label: string; met: boolean }>;
      lines: string[];
      rolls?: string[];
      desc?: string;
      icon: React.ComponentType<{ className?: string }>;
    }> = [];

    player.gearBag.forEach((g) => {
      const wep = WEAPON_CATALOG.find((w) => w.id === g.catId);
      const arm = ARMOR_CATALOG.find((a) => a.id === g.catId);
      const rolls = [formatStatBonuses(g.statBonuses), ...formatExclusiveList(g.extraBonuses)].filter(Boolean);
      if (wep) {
        const reqCheck = checkGearRequirements(player, wep);
        list.push({
          key: `bag_${g.uid}`,
          category: 'weapons',
          name: wep.name,
          rarity: wep.rarity,
          badge: `Lv.${wep.minLvl}`,
          gearUid: g.uid,
          canEquip: reqCheck.ok,
          reqs: reqCheck.checks,
          lines: [`Danno base: ${wep.dmg} · ${wep.rangeText}`, wep.effect !== 'Nessuno' ? wep.effect : ''].filter(Boolean),
          rolls,
          desc: wep.desc,
          icon: Sword,
        });
      } else if (arm) {
        const reqCheck = checkGearRequirements(player, arm);
        list.push({
          key: `bag_${g.uid}`,
          category: 'armors',
          name: arm.name,
          rarity: arm.rarity,
          badge: `Lv.${arm.minLvl}`,
          gearUid: g.uid,
          canEquip: reqCheck.ok,
          reqs: reqCheck.checks,
          lines: [
            arm.defBonus ? `Difesa: +${arm.defBonus} (+${arm.defBonus * 2} Res. Fisica)` : '',
            arm.speedBonus ? `+${Math.round(arm.speedBonus / 2)} PM` : '',
            arm.effect !== 'Nessuno' ? arm.effect : '',
          ].filter(Boolean),
          rolls,
          desc: arm.desc,
          icon: Shield,
        });
      } else {
        list.push({
          key: `bag_${g.uid}`,
          category: 'resources',
          name: g.catId,
          gearUid: g.uid,
          lines: [],
          rolls,
          icon: Package,
        });
      }
    });

    const availJutsus = getAvailableJutsusForPlayer(player);
    player.jutsus.forEach((jId) => {
      const j = availJutsus.find((x) => x.id === jId);
      if (!j) return;
      const lvl = player.jutsuLevels?.[jId] || 1;
      list.push({
        key: `scroll_${jId}`,
        category: 'scrolls',
        name: j.name,
        badge: `M.${lvl}`,
        lines: [`Costo: ${j.paCost ?? 2} PA${j.chakra ? ` · ${j.chakra} PC` : ''}`, `Portata: ${j.range}`],
        desc: j.desc,
        icon: ScrollText,
      });
    });

    Object.entries(player.backpack || {}).forEach(([id, qty]) => {
      if (qty <= 0) return;
      const c = CONSUMABLE_CATALOG.find((x) => x.id === id);
      if (c) {
        list.push({
          key: `cons_${id}`,
          category: 'consumables',
          name: c.name,
          badge: `×${qty}`,
          lines: [`Quantità: ${qty} · Peso: ${c.weight} kg`],
          desc: c.desc,
          icon: Backpack,
        });
      } else {
        list.push({
          key: `res_${id}`,
          category: 'resources',
          name: id,
          badge: `×${qty}`,
          lines: [`Quantità: ${qty}`],
          icon: Package,
        });
      }
    });

    return list.filter((it) => {
      if (invFilter !== 'all' && it.category !== invFilter) return false;
      if (q && !it.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [player, invFilter, searchQuery]);

  if (!open) return null;

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  // Tooltip Trigger A: Icon / Name -> Description & simple formula
  const showDescTip = (statId: StatId, e: React.MouseEvent) => {
    const info = STAT_DESCRIPTIONS[statId];
    const desc =
      statId === 'critDmgPct'
        ? `Quando metti a segno un colpo critico, infliggi il ${50 + der.critDmgPct}% di danni in più (aumentabile con l'equipaggiamento).`
        : info.desc;
    setTooltip({
      title: info.title,
      subtitle: 'Descrizione',
      lines: [desc],
      x: e.clientX,
      y: e.clientY,
    });
  };

  // Tooltip Trigger B: Number -> Base | Equipaggiamento | Buff breakdown
  const showNumTip = (statId: StatId, suffix: string, e: React.MouseEvent) => {
    const info = STAT_DESCRIPTIONS[statId];
    const b = breakdown[statId];
    const delta = hoverDeltas[statId] || 0;
    setTooltip({
      title: info.title,
      subtitle: 'Origine Bonus',
      lines: [
        `Base: ${b.base}${suffix} | Equipaggiamento: ${b.equip >= 0 ? `+${b.equip}` : b.equip}${suffix} | Buff: +${b.buff}${suffix}`,
      ],
      rolls: delta > 0 ? [`Oggetto selezionato: +${delta}${suffix}`] : undefined,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const moveTip = (e: React.MouseEvent) => {
    setTooltip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
  };

  const clearTip = () => setTooltip(null);

  // Number formatter strictly adhering to Rule 1:
  // White when != 0, muted semi-transparent dark gray when == 0, bright green (+X) on hovered equip!
  const renderStatNum = (statId: StatId, value: number, suffix = '', prefix = '') => {
    const delta = hoverDeltas[statId] || 0;
    const isHighlighted = delta > 0;
    const isZero = value === 0;
    const colorCls = isHighlighted
      ? 'text-emerald-400'
      : isZero
      ? 'text-slate-500/50'
      : 'text-white';

    return (
      <span
        onMouseEnter={(e) => {
          e.stopPropagation();
          showNumTip(statId, suffix, e);
        }}
        onMouseMove={(e) => {
          e.stopPropagation();
          moveTip(e);
        }}
        onMouseLeave={clearTip}
        className={`inline-flex items-center gap-1 font-mono-num font-bold cursor-help transition-colors ${colorCls}`}
      >
        <span>
          {prefix}
          {value}
          {suffix}
        </span>
        {isHighlighted && (
          <span className="text-[10px] font-bold text-emerald-400 leading-none">
            +{delta}
            {suffix}
          </span>
        )}
      </span>
    );
  };

  // Label + Icon helper with separate description tooltip
  const renderStatLabel = (
    statId: StatId,
    label: string,
    IconOrKind: StatIconKind | React.ComponentType<{ className?: string }>,
    iconColor = ''
  ) => (
    <span
      onMouseEnter={(e) => showDescTip(statId, e)}
      onMouseMove={moveTip}
      onMouseLeave={clearTip}
      className="inline-flex items-center gap-1.5 text-[10.5px] leading-tight text-slate-300 hover:text-white cursor-help whitespace-nowrap"
    >
      {typeof IconOrKind === 'string' ? (
        <StatIcon kind={IconOrKind} className="w-3 h-3 shrink-0" />
      ) : (
        <IconOrKind className={`w-3 h-3 shrink-0 ${iconColor}`} />
      )}
      <span>{label}</span>
    </span>
  );

  const renderStatRow = (
    statId: StatId,
    label: string,
    value: number,
    IconOrKind: StatIconKind | React.ComponentType<{ className?: string }>,
    iconColor = '',
    suffix = '',
    prefix = ''
  ) => (
    <div className="flex items-center justify-between gap-1.5 px-1.5 py-[2px] rounded hover:bg-slate-700/30 transition-colors text-[10.5px] leading-tight">
      {renderStatLabel(statId, label, IconOrKind, iconColor)}
      {renderStatNum(statId, value, suffix, prefix)}
    </div>
  );

  const primaryRows: Array<{
    key: StatKey;
    statId: StatId;
    label: string;
    value: number;
    iconKind: StatIconKind;
    iconBg: string;
  }> = [
    { key: 'cos', statId: 'vit_hp', label: 'Vitalità', value: player.maxHp, iconKind: 'vit', iconBg: 'bg-red-500/15 border-red-500/40' },
    { key: 'tai', statId: 'tai', label: 'Taijutsu', value: eff.tai, iconKind: 'tai', iconBg: 'bg-amber-500/15 border-amber-500/40' },
    { key: 'mnd', statId: 'mnd', label: 'Bukijutsu', value: eff.mnd, iconKind: 'buki', iconBg: 'bg-slate-400/15 border-slate-400/40' },
    { key: 'nin', statId: 'nin', label: 'Ninjutsu', value: eff.nin, iconKind: 'nin', iconBg: 'bg-blue-500/15 border-blue-500/40' },
    { key: 'gen', statId: 'gen', label: 'Genjutsu', value: eff.gen, iconKind: 'gen', iconBg: 'bg-purple-500/15 border-purple-500/40' },
    { key: 'agi', statId: 'agi', label: 'Agilità', value: eff.agi, iconKind: 'agi', iconBg: 'bg-emerald-500/15 border-emerald-500/40' },
  ];

  const renderEquipSlot = (slot: (typeof SLOT_META)[number]) => {
    const inst = equippedSlotMap[slot.id] || null;
    const base = inst ? (getCatalogBase(inst.catId) as ArmorDef | WeaponDef | null) : null;
    const SlotIcon = slot.icon;
    const rolls = inst
      ? [formatStatBonuses(inst.statBonuses), ...formatExclusiveList(inst.extraBonuses)].filter(Boolean)
      : [];

    const onEnter = (e: React.MouseEvent) => {
      if (inst) setHoveredEquip(inst);
      const reqCheck = base ? checkGearRequirements(player, base) : null;
      setTooltip({
        title: base ? base.name : slot.label,
        subtitle: base ? `${slot.label} · ${base.rarity}` : 'Slot vuoto',
        lines: base
          ? [
              'dmg' in base
                ? `Danno arma: ${base.dmg} · ${base.rangeText}`
                : base.defBonus
                ? `Difesa: +${base.defBonus} (+${base.defBonus * 2} Res. Fisica)`
                : '',
              base.effect && base.effect !== 'Nessuno' ? base.effect : '',
            ].filter(Boolean)
          : ['Clicca un oggetto nell’inventario per equipaggiarlo.'],
        reqs: reqCheck?.checks,
        rolls,
        desc: base?.desc,
        x: e.clientX,
        y: e.clientY,
      });
    };

    const onLeave = () => {
      setHoveredEquip(null);
      clearTip();
    };

    return (
      <button
        key={slot.id}
        type="button"
        onClick={() => {
          if (slot.id === 'weapon' && inst && onUnequipWeapon && player.equipped.weaponObjs.length > 0) {
            setHoveredEquip(null);
            onUnequipWeapon(0);
          }
        }}
        onMouseEnter={onEnter}
        onMouseMove={moveTip}
        onMouseLeave={onLeave}
        className={`relative w-[42px] h-[42px] rounded-md border flex flex-col items-center justify-center p-0.5 transition cursor-pointer hover:border-emerald-400/90 ${
          inst
            ? raritySlotClass(base?.rarity)
            : 'border-dashed border-slate-600/80 bg-[#151a23]/80 hover:bg-[#1e2633]'
        }`}
        aria-label={slot.label}
      >
        <SlotIcon
          className={`w-3.5 h-3.5 ${
            inst
              ? base?.rarity === 'Leggendaria'
                ? 'text-amber-300'
                : base?.rarity === 'Rara'
                ? 'text-sky-300'
                : 'text-slate-100'
              : 'text-slate-500'
          }`}
        />
        <span className="text-[8px] font-semibold text-slate-300 truncate w-full text-center mt-0.5 leading-tight">
          {base ? base.name.split(' ')[0] : slot.label.split(' ')[0]}
        </span>
        {rolls.length > 0 && (
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-2">
      <div
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        className="w-full max-w-[990px] max-h-[90vh] flex flex-col rounded-xl overflow-hidden bg-[#161b24] border border-slate-600/80 shadow-[0_24px_70px_rgba(0,0,0,0.75)] text-slate-100"
        role="dialog"
        aria-modal="true"
        aria-label="Scheda Personaggio e Inventario"
      >
        {/* DRAGGABLE DOFUS 3.0 DARK HEADER */}
        <div
          onPointerDown={startDrag}
          className="px-3 py-1.5 bg-[#11151d] border-b border-slate-700/80 flex items-center justify-between gap-2 shrink-0 cursor-grab active:cursor-grabbing select-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <div className="flex items-baseline gap-1.5 min-w-0">
              <h2 className="font-display text-sm font-bold text-slate-100 truncate">
                {player.name}
              </h2>
              <span className="text-[10.5px] font-semibold text-slate-400 truncate">
                {RANK_DISPLAY_NAMES[rank] || rank} · Lv. {player.level}/{MAX_LEVEL} · {player.clanName.split(' (')[0]}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 ml-1.5">
              <div className="w-24 h-1.5 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300"
                  style={{ width: `${expPct}%` }}
                />
              </div>
              <span className="text-[9.5px] font-mono-num text-slate-400">{expPct}% XP</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono-num font-bold text-white">
              <RyoIcon size={13} />
              {player.ryo}
            </span>
            <kbd className="hidden sm:inline-block text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300">
              P
            </kbd>
            <button
              type="button"
              onClick={onClose}
              className="p-0.5 rounded-md bg-slate-800 hover:bg-rose-700/80 border border-slate-600 text-slate-200 transition cursor-pointer"
              title="Chiudi (Esc o P)"
              aria-label="Chiudi scheda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3-COLUMN COMPACT LAYOUT (NO TABS, NO INTERNAL SCROLL) */}
        <div className="flex-1 min-h-0 overflow-hidden p-2 grid grid-cols-1 lg:grid-cols-[174px_minmax(0,1fr)_282px] gap-2 items-stretch">
          {/* ============== COLONNA 1: BARRA VERTICALE 6 CARATTERISTICHE ============== */}
          <aside className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-1.5 flex flex-col justify-between gap-1.5 min-h-0">
            <div className="flex flex-col gap-1">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 px-1 border-b border-slate-700/70 pb-1">
                Caratteristiche
              </div>
              {primaryRows.map((row) => {
                const baseVal = player.stats[row.key];
                const cost = getStatUpgradeCost(baseVal, row.key);
                const canAfford = player.freePoints >= cost;
                return (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-1.5 px-1.5 py-1 rounded-md bg-[#232b3a]/70 border border-slate-700/60 hover:border-slate-500/70 transition-colors"
                  >
                    <div
                      onMouseEnter={(e) => showDescTip(row.statId, e)}
                      onMouseMove={moveTip}
                      onMouseLeave={clearTip}
                      className="flex items-center gap-1.5 min-w-0 cursor-help"
                    >
                      <span className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${row.iconBg}`}>
                        <StatIcon kind={row.iconKind} className="w-3.5 h-3.5 shrink-0" />
                      </span>
                      <div className="min-w-0 leading-none">
                        <div className="text-[10px] font-semibold text-slate-300 truncate leading-tight">
                          {row.label}
                        </div>
                        <div className="text-[12px] leading-tight">
                          {renderStatNum(row.statId, row.value)}
                        </div>
                      </div>
                    </div>

                    {allocMode && (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUpgradeStat(row.key)}
                        title={`+1 ${STAT_LABELS[row.key]} (costo: ${cost} pt)`}
                        className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-[9.5px] font-mono-num font-bold cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>{cost}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-1.5 border-t border-slate-700/70 flex flex-col gap-1 shrink-0">
              <div className="flex items-center justify-between px-1">
                <span className="text-slate-400 font-semibold uppercase tracking-wide text-[9.5px]">
                  Punti Rimasti
                </span>
                <span
                  className={`font-mono-num font-bold text-xs ${
                    player.freePoints === 0 ? 'text-slate-500/50' : 'text-white'
                  }`}
                >
                  {player.freePoints}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAllocMode((v) => !v)}
                className={`w-full py-1.5 px-2 rounded-md text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${
                  allocMode
                    ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-[#2a3446] hover:bg-[#344056] border-slate-600 text-slate-100'
                }`}
              >
                {allocMode ? 'Fine Distribuzione' : 'Distribuisci Punti'}
              </button>
            </div>
          </aside>

          {/* ============== COLONNA 2: ORDINE LOGICO A COPPIE ============== */}
          <section className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2 flex flex-col justify-between gap-1.5 min-h-0">
            {/* Blocco 1 – Risorse Base (2 colonne) */}
            <div>
              <h3 className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-0.5">
                Risorse Base
              </h3>
              <div className="grid grid-cols-2 gap-1.5 rounded-md bg-[#161b24]/90 border border-slate-700/70 p-1">
                <div className="flex flex-col">
                  {renderStatRow('pa', 'Punti Azione (PA)', der.basePa, 'pa')}
                  {renderStatRow('pm', 'Punti Movimento (PM)', der.moveCells, 'pm')}
                  {renderStatRow('po', 'Portata (PO)', der.rangeBonus, 'po')}
                </div>
                <div className="flex flex-col border-l border-slate-700/60 pl-1.5">
                  {renderStatRow('pc', 'Punti Chakra (PC)', player.maxChakra, 'pc')}
                  {renderStatRow('chakraRegen', 'Rigenerazione PC', der.chakraRegen, RefreshCw, 'text-blue-400')}
                  {renderStatRow('maxSummons', 'Evocazioni', der.maxSummons, Users, 'text-purple-400')}
                </div>
              </div>
            </div>

            {/* Blocco 2 – Statistiche Tattiche Accoppiate (Sinistra = Offensivo/Togliere | Destra = Difensivo/Resistere) */}
            <div>
              <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-0.5">
                <span>Togliere / Offesa</span>
                <span>Resistere / Difesa</span>
              </div>
              <div className="rounded-md bg-[#161b24]/90 border border-slate-700/70 p-1 flex flex-col gap-[2px]">
                {/* Riga 1: Blocco <-> Fuga */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                  {renderStatRow('tackle', 'Blocco', der.tackle, Link2, 'text-amber-400')}
                  <ArrowLeftRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  {renderStatRow('dodge', 'Fuga', der.dodge, Wind, 'text-emerald-400')}
                </div>
                {/* Riga 2: Potere di Controllo <-> Resistenza Mentale */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 border-t border-slate-800/80 pt-[2px]">
                  {renderStatRow('controlPower', 'Potere di Controllo', der.controlPower, 'control')}
                  <ArrowLeftRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  {renderStatRow('mentalRes', 'Resistenza Mentale', der.mentalRes, 'mentalRes')}
                </div>
                {/* Riga 3: Colpo Critico <-> Riduzione Danni Critici */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 border-t border-slate-800/80 pt-[2px]">
                  {renderStatRow('critPct', 'Colpo Critico', der.critPct, Sparkles, 'text-orange-400', '%')}
                  <ArrowLeftRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  {renderStatRow('critDmgRed', 'Riduzione Danni Critici', der.critDmgRed, Shield, 'text-slate-300')}
                </div>
                {/* Riga 4: Danni Critici <-> Schivata */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 border-t border-slate-800/80 pt-[2px]">
                  {renderStatRow('critDmgPct', 'Danni Critici', 50 + der.critDmgPct, Flame, 'text-red-400', '%', '+')}
                  <ArrowLeftRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  {renderStatRow('dodgePct', 'Schivata', der.dodgePct, 'agi', '', '%')}
                </div>
                {/* Riga 5: Potenza Generale <-> Bonus Cure */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 border-t border-slate-800/80 pt-[2px]">
                  {renderStatRow('powerPct', 'Potenza Generale', der.powerPct, TrendingUp, 'text-amber-400', '%')}
                  <ArrowLeftRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  {renderStatRow('healBonusFlat', 'Bonus Cure', der.healBonusFlat, 'hp')}
                </div>
                {/* Riga 6: Iniziativa */}
                <div className="border-t border-slate-800/80 pt-[2px]">
                  {renderStatRow('initiative', 'Iniziativa', der.initiative, Zap, 'text-yellow-400')}
                </div>
              </div>
            </div>

            {/* Blocco 3 – Tabella Elementale e Danni/Difese (4 colonne) */}
            <div className="flex-1 flex flex-col min-h-0">
              <h3 className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-0.5">
                Elementi, Danni &amp; Difese
              </h3>
              <div className="flex-1 rounded-md bg-[#161b24]/90 border border-slate-700/70 overflow-hidden flex flex-col">
                <table className="w-full h-full text-[10.5px] leading-tight">
                  <thead className="bg-[#11151d] text-[9.5px] uppercase tracking-wide text-slate-400 border-b border-slate-700/70">
                    <tr>
                      <th className="text-left px-2 py-1 font-semibold">Elemento</th>
                      <th className="text-right px-1.5 py-1 font-semibold">Danni / Aff.</th>
                      <th className="text-right px-1.5 py-1 font-semibold">Res. Fissa</th>
                      <th className="text-right px-2 py-1 font-semibold">Resistenza</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {/* Neutro */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('flatDmg', 'Neutro', 'neutral')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('flatDmg', der.flatDmg)}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('flatPhysRes', der.flatPhysRes)}</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('neutralResPct', der.neutralResPct, '%')}</td>
                    </tr>
                    {/* Terra */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('aff_Terra', 'Terra', 'earth')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('aff_Terra', der.affinities.Terra, '%')}</td>
                      <td className="px-1.5 py-[3px] text-right text-slate-600">-</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('res_Terra', der.resists.Terra, '%')}</td>
                    </tr>
                    {/* Fuoco */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('aff_Fuoco', 'Fuoco', 'fire')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('aff_Fuoco', der.affinities.Fuoco, '%')}</td>
                      <td className="px-1.5 py-[3px] text-right text-slate-600">-</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('res_Fuoco', der.resists.Fuoco, '%')}</td>
                    </tr>
                    {/* Acqua */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('aff_Acqua', 'Acqua', 'water')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('aff_Acqua', der.affinities.Acqua, '%')}</td>
                      <td className="px-1.5 py-[3px] text-right text-slate-600">-</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('res_Acqua', der.resists.Acqua, '%')}</td>
                    </tr>
                    {/* Vento */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('aff_Vento', 'Vento', 'wind')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('aff_Vento', der.affinities.Vento, '%')}</td>
                      <td className="px-1.5 py-[3px] text-right text-slate-600">-</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('res_Vento', der.resists.Vento, '%')}</td>
                    </tr>
                    {/* Fulmine */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('aff_Fulmine', 'Fulmine', 'lightning')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('aff_Fulmine', der.affinities.Fulmine, '%')}</td>
                      <td className="px-1.5 py-[3px] text-right text-slate-600">-</td>
                      <td className="px-2 py-[3px] text-right">{renderStatNum('res_Fulmine', der.resists.Fulmine, '%')}</td>
                    </tr>
                    {/* Spinta */}
                    <tr className="hover:bg-slate-700/20">
                      <td className="px-2 py-[3px]">{renderStatLabel('pushDmg', 'Spinta', Swords, 'text-rose-400')}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('pushDmg', der.pushDmg)}</td>
                      <td className="px-1.5 py-[3px] text-right">{renderStatNum('pushRes', der.pushRes)}</td>
                      <td className="px-2 py-[3px] text-right text-slate-600">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ============== COLONNA 3: EQUIPAGGIAMENTO & INVENTARIO ============== */}
          <section className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2 flex flex-col gap-1.5 min-h-0 overflow-hidden">
            {/* Manichino + 8 Slot Equip */}
            <div className="rounded-md bg-[#161b24]/90 border border-slate-700/70 p-2 flex flex-col items-center gap-1.5 shrink-0">
              <div className="w-full flex items-center justify-center gap-2">
                <div className="flex flex-col gap-1">
                  {SLOT_META.filter((s) => s.side === 'left').map(renderEquipSlot)}
                </div>

                <div className="relative w-[108px] h-[176px] rounded-lg bg-gradient-to-b from-[#232b3b] via-[#1b2230] to-[#131822] border border-slate-600/70 flex items-center justify-center overflow-hidden p-1 shadow-inner">
                  <PaperDoll look={player.look} village={player.village} objectPosition="center" preferLiveCanvas />
                  <span className="absolute bottom-0.5 inset-x-0 text-center text-[8.5px] font-semibold uppercase tracking-wider text-slate-400">
                    {player.village.split(' (')[0]}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  {SLOT_META.filter((s) => s.side === 'right').map(renderEquipSlot)}
                </div>
              </div>

              <div className="w-full flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setInvFilter('consumables')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#232b3a] hover:bg-[#2d384b] border border-slate-600/80 text-[10px] font-semibold text-slate-200 cursor-pointer transition"
                >
                  <Backpack className="w-3 h-3 text-amber-400" />
                  <span>Borsello</span>
                  <span className="font-mono-num text-white">{totalConsumables}</span>
                </button>
                <span className="text-[9.5px] font-mono-num text-slate-400">
                  Zaino: <strong className="text-slate-200">{usedSlots} / {maxSlots} slot</strong>
                </span>
              </div>
            </div>

            {/* Filtri categoria + Ricerca */}
            <div className="flex flex-wrap gap-1 shrink-0">
              {(
                [
                  { id: 'all', label: 'Tutti' },
                  { id: 'weapons', label: 'Armi' },
                  { id: 'armors', label: 'Armature' },
                  { id: 'scrolls', label: 'Pergamene' },
                  { id: 'consumables', label: 'Consumabili' },
                  { id: 'resources', label: 'Risorse' },
                ] as Array<{ id: InvFilter; label: string }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setInvFilter(f.id)}
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold transition cursor-pointer ${
                    invFilter === f.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-[#232b3a] hover:bg-[#2d384b] text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative shrink-0">
              <Search className="w-3 h-3 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca nell'inventario..."
                className="w-full pl-6 pr-2 py-1 rounded-md bg-[#12161e] border border-slate-700 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Griglia Inventario */}
            <div className="flex-1 min-h-0 overflow-hidden rounded-md bg-[#141821] border border-slate-700/80 p-1">
              {inventoryItems.length === 0 ? (
                <div className="h-full min-h-[72px] flex items-center justify-center text-[11px] text-slate-500 italic">
                  Nessun oggetto in questa categoria.
                </div>
              ) : (
                <div className="grid grid-cols-6 gap-1">
                  {inventoryItems.map((it) => {
                    const ItemIcon = it.icon;
                    const equippable = Boolean(
                      it.gearUid && onEquipGear && (it.category === 'weapons' || it.category === 'armors')
                    );
                    const blocked = equippable && it.canEquip === false;
                    return (
                      <button
                        key={it.key}
                        type="button"
                        onClick={() => {
                          if (equippable && it.gearUid && onEquipGear) onEquipGear(it.gearUid);
                        }}
                        onMouseEnter={(e) =>
                          setTooltip({
                            title: it.name,
                            subtitle: blocked
                              ? 'Requisiti mancanti'
                              : equippable
                              ? 'Clicca per equipaggiare'
                              : it.badge || undefined,
                            lines: it.lines,
                            reqs: it.reqs,
                            rolls: it.rolls,
                            desc: it.desc,
                            x: e.clientX,
                            y: e.clientY,
                          })
                        }
                        onMouseMove={moveTip}
                        onMouseLeave={clearTip}
                        className={`relative aspect-square rounded-md border flex flex-col items-center justify-center p-0.5 transition hover:border-sky-400 cursor-pointer ${
                          blocked ? 'border-rose-500/80 bg-rose-950/35 opacity-80' : raritySlotClass(it.rarity)
                        }`}
                      >
                        <ItemIcon className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                        <span className="text-[7px] font-semibold text-slate-300 truncate w-full text-center mt-0.5 leading-tight">
                          {it.name}
                        </span>
                        {it.badge && (
                          <span className="absolute top-0 right-0 px-0.5 rounded bg-black/75 text-slate-200 text-[7px] font-mono-num leading-tight">
                            {it.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* FLOATING DUAL TOOLTIP */}
      {tooltip && (
        <div
          className="fixed z-[80] pointer-events-none w-[260px] rounded-lg bg-[#0f131a]/97 border border-slate-500/80 text-slate-100 shadow-2xl p-2.5 text-[11px] flex flex-col gap-1"
          style={{
            left: Math.min(window.innerWidth - 274, tooltip.x + 14),
            top: Math.min(window.innerHeight - 150, tooltip.y + 14),
          }}
        >
          <div className="border-b border-slate-700/80 pb-1 flex items-baseline justify-between gap-2">
            <span className="font-display font-bold text-xs text-white leading-tight">
              {tooltip.title}
            </span>
            {tooltip.subtitle && (
              <span className="text-[9.5px] text-slate-400 shrink-0">{tooltip.subtitle}</span>
            )}
          </div>
          {tooltip.lines.map((ln, i) => (
            <div key={i} className="text-slate-200 leading-snug">
              {ln}
            </div>
          ))}
          {tooltip.reqs && tooltip.reqs.length > 0 && (
            <div className="mt-0.5 pt-1 border-t border-slate-700/80 flex flex-col gap-0.5">
              <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">Requisiti</div>
              {tooltip.reqs.map((rq, i) => (
                <div
                  key={i}
                  className={`text-[10.5px] font-semibold leading-snug ${
                    rq.met ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {rq.met ? '✓' : '✗'} {rq.label}
                </div>
              ))}
            </div>
          )}
          {tooltip.rolls && tooltip.rolls.length > 0 && (
            <div className="mt-0.5 pt-1 border-t border-slate-700/80 flex flex-col gap-0.5">
              {tooltip.rolls.map((rl, i) => (
                <div key={i} className="text-emerald-400 font-semibold leading-snug">
                  • {rl}
                </div>
              ))}
            </div>
          )}
          {tooltip.desc && (
            <div className="text-[10px] italic text-slate-400 pt-0.5 leading-snug">
              {tooltip.desc}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
