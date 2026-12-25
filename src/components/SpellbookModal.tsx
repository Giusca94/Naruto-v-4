import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Eye,
  EyeOff,
  GripHorizontal,
  Lock,
  Plus,
  RotateCcw,
  ScrollText,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { STATUS_CATALOG } from '../game/items';
import {
  checkJutsuRequirements,
  getAvailableJutsusForPlayer,
  getJutsuStats,
  getMerchantScrollsForPlayer,
  inferJutsuGrade,
  inferJutsuRangeCells,
  inferJutsuSchools,
  previewJutsuLiveRange,
} from '../game/jutsus';
import {
  getDerivedStats,
  getGenjutsuSuccessChance,
  getHotbarSlotCount,
  getJutsuMasteryUpgradeCost,
  getMasteryResetCost,
  getPlayerElementsList,
  getTotalSpentMasteryPoints,
} from '../game/rules';
import type {
  ElementName,
  JutsuDef,
  JutsuGrade,
  JutsuSchool,
  Player,
} from '../game/types';
import { RangeMiniGrid } from './RangeMiniGrid';
import { RyoIcon } from './RyoIcon';
import {
  ElementBadge,
  SCHOOL_ICON_KIND,
  SCHOOL_TAG_BG,
  SchoolBadge,
  StatIcon,
} from './StatIcon';

type BookTab = 'learned' | 'merchant';
type CatFilter = 'all' | JutsuSchool;
type ElemFilter = 'all' | 'Neutro' | ElementName;
type GradeFilter = 'all' | JutsuGrade;

interface SpellbookModalProps {
  open: boolean;
  player: Player;
  onClose: () => void;
  onBuyScroll: (id: string) => void;
  onUpgradeMastery: (id: string) => void;
  onResetMastery: () => void;
  onToggleHotbar: (id: string) => void;
}

const GRADE_BADGE_CLASS: Record<JutsuGrade, string> = {
  E: 'bg-slate-600/85 text-slate-100 border-slate-400/60',
  D: 'bg-emerald-700/85 text-emerald-100 border-emerald-400/60',
  C: 'bg-sky-700/85 text-sky-100 border-sky-400/60',
  B: 'bg-violet-700/85 text-violet-100 border-violet-400/60',
  A: 'bg-amber-700/85 text-amber-100 border-amber-400/70',
  S: 'bg-rose-700/85 text-rose-100 border-rose-400/70',
};

export function SpellbookModal({
  open,
  player,
  onClose,
  onBuyScroll,
  onUpgradeMastery,
  onResetMastery,
  onToggleHotbar,
}: SpellbookModalProps) {
  const [tab, setTab] = useState<BookTab>('learned');
  const [catFilter, setCatFilter] = useState<CatFilter>('all');
  const [elemFilter, setElemFilter] = useState<ElemFilter>('all');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [onlyLearnable, setOnlyLearnable] = useState<boolean>(false);
  const [selectedLearnedId, setSelectedLearnedId] = useState<string | null>(null);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);

  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (open) {
      setPos({ x: 0, y: 0 });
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
  const ownedElements = useMemo(() => getPlayerElementsList(player.element), [player.element]);
  const allCatalog = useMemo(() => getAvailableJutsusForPlayer(player), [player.element, player.clanId]);
  const merchantCatalog = useMemo(() => getMerchantScrollsForPlayer(player), [player.element, player.clanId]);

  const learnedJutsus = useMemo(() => {
    const map = new Map(allCatalog.map((j) => [j.id, j]));
    const list: JutsuDef[] = [];
    (player.jutsus || []).forEach((id) => {
      const def = map.get(id);
      if (def) list.push(def);
    });
    return list;
  }, [allCatalog, player.jutsus]);

  const filteredLearned = useMemo(() => {
    return learnedJutsus.filter((j) => {
      const schools = inferJutsuSchools(j);
      const grade = inferJutsuGrade(j);
      const el: ElemFilter = j.reqElement || 'Neutro';
      if (catFilter !== 'all' && !schools.includes(catFilter)) return false;
      if (elemFilter !== 'all' && el !== elemFilter) return false;
      if (gradeFilter !== 'all' && grade !== gradeFilter) return false;
      return true;
    });
  }, [learnedJutsus, catFilter, elemFilter, gradeFilter]);

  const filteredMerchant = useMemo(() => {
    return merchantCatalog.filter((j) => {
      if (player.jutsus.includes(j.id)) return false;
      const schools = inferJutsuSchools(j);
      const grade = inferJutsuGrade(j);
      const el: ElemFilter = j.reqElement || 'Neutro';
      if (catFilter !== 'all' && !schools.includes(catFilter)) return false;
      if (elemFilter !== 'all' && el !== elemFilter) return false;
      if (gradeFilter !== 'all' && grade !== gradeFilter) return false;
      if (onlyLearnable) {
        const req = checkJutsuRequirements(player, j);
        if (!req.ok) return false;
      }
      return true;
    });
  }, [merchantCatalog, player, catFilter, elemFilter, gradeFilter, onlyLearnable]);

  useEffect(() => {
    if (!selectedLearnedId || !filteredLearned.some((j) => j.id === selectedLearnedId)) {
      setSelectedLearnedId(filteredLearned[0]?.id || null);
    }
  }, [filteredLearned, selectedLearnedId]);

  useEffect(() => {
    if (!selectedMerchantId || !filteredMerchant.some((j) => j.id === selectedMerchantId)) {
      setSelectedMerchantId(filteredMerchant[0]?.id || null);
    }
  }, [filteredMerchant, selectedMerchantId]);

  if (!open) return null;

  const selectedLearned =
    filteredLearned.find((j) => j.id === selectedLearnedId) || filteredLearned[0] || null;
  const selectedMerchant =
    filteredMerchant.find((j) => j.id === selectedMerchantId) || filteredMerchant[0] || null;

  const masteryPts = player.masteryPoints ?? 0;
  const spentPts = getTotalSpentMasteryPoints(player.jutsuLevels, player.jutsus);
  const resetCost = getMasteryResetCost(player.level);
  const hotbarSet = new Set((player.hotbarSlots || []).filter(Boolean) as string[]);
  const hotbarCap = getHotbarSlotCount(player.rank);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  // Shared filter bar for both Learned and Merchant left columns
  const renderFilterBar = (showLearnableToggle: boolean) => (
    <div className="flex flex-col gap-1.5 shrink-0 pb-1 border-b border-slate-700/60">
      <div className="flex flex-wrap items-center gap-1">
        {(['all', 'Taijutsu', 'Bukijutsu', 'Ninjutsu', 'Genjutsu', 'Clan'] as CatFilter[]).map((c) => {
          const active = catFilter === c;
          const activeStyle =
            c === 'all'
              ? { backgroundColor: '#0284c7', borderColor: '#38bdf8' }
              : { backgroundColor: SCHOOL_TAG_BG[c], borderColor: SCHOOL_TAG_BG[c] };
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              style={active ? activeStyle : undefined}
              className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border transition cursor-pointer ${
                active
                  ? 'text-white shadow-sm'
                  : 'bg-[#252e3e] border-slate-700 text-slate-300 hover:bg-[#303b50]'
              }`}
            >
              {c === 'all' ? 'Tutte' : c === 'Clan' ? 'Clan / Innata' : c}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          value={elemFilter}
          onChange={(e) => setElemFilter(e.target.value as ElemFilter)}
          className="px-1.5 py-0.5 rounded bg-[#131720] border border-slate-700 text-[10px] text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">Elemento: Tutti</option>
          <option value="Neutro">Neutro</option>
          <option value="Fuoco">Fuoco</option>
          <option value="Acqua">Acqua</option>
          <option value="Vento">Vento</option>
          <option value="Terra">Terra</option>
          <option value="Fulmine">Fulmine</option>
        </select>
        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value as GradeFilter)}
          className="px-1.5 py-0.5 rounded bg-[#131720] border border-slate-700 text-[10px] text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">Grado: Tutti</option>
          {(['E', 'D', 'C', 'B', 'A', 'S'] as JutsuGrade[]).map((g) => (
            <option key={g} value={g}>Grado {g}</option>
          ))}
        </select>
        {showLearnableToggle && (
          <label className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyLearnable}
              onChange={(e) => setOnlyLearnable(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Solo apprendibili</span>
          </label>
        )}
      </div>
    </div>
  );

  // Live damage/heal/control preview calculated with current character stats
  const renderLivePreview = (j: JutsuDef, isMerchantPreview: boolean) => {
    const critTotalPct = Math.min(100, (j.baseCritPct ?? 5) + der.critPct);
    // In merchant preview, evaluate at Lv. 1 (unowned scroll starting level)
    const levelsMap = isMerchantPreview ? { ...player.jutsuLevels, [j.id]: 1 } : player.jutsuLevels;
    const live = previewJutsuLiveRange(j, {
      effStats: der.effStats,
      affinities: der.affinities,
      powerPct: der.powerPct,
      flatDmg: der.flatDmg,
      critDmgPct: der.critDmgPct,
      healBonusFlat: der.healBonusFlat,
      jutsuLevels: levelsMap,
    });

    if (live.kind === 'heal') {
      return (
        <div className="rounded-lg bg-[#12161f] border border-emerald-500/35 p-2 flex flex-col gap-1">
          <div className="text-[9.5px] uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1">
            <StatIcon kind="hp" className="w-3 h-3" />
            <span>Cura Live {isMerchantPreview ? '(Lv. 1 stimato)' : '(con le tue statistiche)'}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-num">
            <div className="bg-[#1b2230] rounded px-2 py-1 border border-slate-700/70">
              <div className="text-[9.5px] text-slate-400 font-sans">Normale</div>
              <div className="text-emerald-300 font-bold">+{live.minNorm} – {live.maxNorm}</div>
            </div>
            <div className="bg-[#1b2230] rounded px-2 py-1 border border-amber-500/40">
              <div className="text-[9.5px] text-amber-300/90 font-sans">Critico ({critTotalPct}%)</div>
              <div className="text-amber-300 font-bold">+{live.minCrit} – {live.maxCrit}</div>
            </div>
          </div>
        </div>
      );
    }

    if (live.kind === 'control') {
      const chance = getGenjutsuSuccessChance(j.baseControlChance ?? 75, der.controlPower, 10);
      return (
        <div className="rounded-lg bg-[#12161f] border border-purple-500/40 p-2 flex flex-col gap-1">
          <div className="text-[9.5px] uppercase tracking-wider font-bold text-purple-300 flex items-center gap-1">
            <StatIcon kind="control" className="w-3 h-3" />
            <span>Controllo Mentale Live</span>
          </div>
          <div className="text-[11px] text-slate-200 leading-snug">
            {j.pmLoss ? `Tenta di rimuovere ${j.pmLoss} PM` : j.apLoss ? `Tenta di rimuovere ${j.apLoss} PA` : 'Applica illusione'} · Prob. base{' '}
            <strong className="font-mono-num text-white">{j.baseControlChance ?? 75}%</strong>
          </div>
          <div className="text-[10.5px] text-purple-200 font-mono-num">
            Vs 10 Resistenza Mentale: <strong>{chance}%</strong> (Potere di Controllo: {der.controlPower})
          </div>
        </div>
      );
    }

    if (live.kind !== 'damage') {
      return (
        <div className="rounded-lg bg-[#12161f] border border-sky-500/35 p-2 flex flex-col gap-1">
          <div className="text-[9.5px] uppercase tracking-wider font-bold text-sky-300">
            Effetto Tattico{j.duration ? ` · Durata: ${j.duration} ${j.duration === 1 ? 'turno' : 'turni'}` : ''}
          </div>
          <div className="text-[11px] text-slate-200 leading-snug">{j.desc}</div>
        </div>
      );
    }

    return (
      <div className="rounded-lg bg-[#12161f] border border-slate-700/80 p-2 flex flex-col gap-1">
        <div className="flex items-center justify-between text-[9.5px] uppercase tracking-wider font-bold text-slate-400">
          <span>Danno Reale Stimato {isMerchantPreview ? '(Lv. 1, 0% Res.)' : '(0% Res.)'}</span>
          <span className="font-mono-num text-slate-300">Base {live.baseVal} · ×{live.critMult.toFixed(2)} crit</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-num">
          <div className="bg-[#1b2230] rounded px-2 py-1 border border-slate-700/70">
            <div className="text-[9.5px] text-slate-400 font-sans">Normale</div>
            <div className="text-white font-bold">{live.minNorm} – {live.maxNorm}</div>
          </div>
          <div className="bg-[#1b2230] rounded px-2 py-1 border border-amber-500/45">
            <div className="text-[9.5px] text-amber-300/90 font-sans">Critico ({critTotalPct}%)</div>
            <div className="text-amber-300 font-bold">{live.minCrit} – {live.maxCrit}</div>
          </div>
        </div>
      </div>
    );
  };

  // Shared right-column full technique sheet (used by BOTH Learned and Merchant tabs)
  const renderTechniqueDetail = (j: JutsuDef, mode: BookTab) => {
    const isMerchant = mode === 'merchant';
    const grade = inferJutsuGrade(j);
    const schools = inferJutsuSchools(j);
    const elemTag: ElementName | 'Neutro' = j.reqElement || 'Neutro';
    const levelsMap = isMerchant ? { ...player.jutsuLevels, [j.id]: 1 } : player.jutsuLevels;
    const st = getJutsuStats(j, der.effStats, levelsMap);
    const rng = inferJutsuRangeCells(j);
    const inBar = hotbarSet.has(j.id);
    const critBase = j.baseCritPct ?? 5;
    const req = isMerchant ? checkJutsuRequirements(player, j) : null;
    const canAfford = isMerchant ? player.ryo >= j.costRyo : true;
    const canBuy = isMerchant && Boolean(req?.ok) && canAfford;

    return (
      <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-y-auto pr-0.5">
        {/* Header: Icon + Grade + Full Title (NO truncate) + Distinct Discipline/Element Badges */}
        <div className="flex items-start justify-between gap-2 border-b border-slate-700/70 pb-1.5 shrink-0">
          <div className="flex items-start gap-2 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#12161f] border border-slate-600/80 flex items-center justify-center shrink-0">
              <StatIcon kind={SCHOOL_ICON_KIND[schools[0] || 'Ninjutsu']} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border leading-none shrink-0 ${GRADE_BADGE_CLASS[grade]}`}>
                  Grado {grade}
                </span>
                <h3 className="font-display text-sm font-bold text-white leading-snug break-words">
                  {j.name}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1 mt-1">
                {schools.map((sc) => (
                  <SchoolBadge key={sc} school={sc} size="xs" />
                ))}
                <ElementBadge element={elemTag} size="xs" />
                {j.reqWeapon && (
                  <span className="px-1.5 py-[2px] rounded text-[8.5px] font-bold border bg-slate-800 text-amber-200 border-amber-500/45 leading-none">
                    Richiede Arma equipaggiata
                  </span>
                )}
              </div>
            </div>
          </div>

          {isMerchant ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#12161f] border border-amber-500/50 text-[11px] font-mono-num font-bold text-amber-300 shrink-0">
              <RyoIcon size={12} />
              {j.costRyo}
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded bg-[#12161f] border border-slate-700 text-[10px] font-mono-num font-bold text-white shrink-0">
              Lv. {st.mastery}/5
            </span>
          )}
        </div>

        {/* Full description & duration */}
        <div className="text-[11px] text-slate-200 leading-snug shrink-0">
          <p>{j.desc}</p>
          {(j.duration || j.bonusStat || j.statusId || j.selfStatusId || j.apLoss || j.pmLoss) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[9.5px] text-slate-300">
              {j.duration ? (
                <span className="px-1.5 py-0.5 rounded bg-[#12161f] border border-slate-700 font-semibold">
                  Durata: <strong className="font-mono-num text-white">{j.duration} {j.duration === 1 ? 'turno' : 'turni'}</strong>
                </span>
              ) : null}
              {j.statusId && (
                <span className="px-1.5 py-0.5 rounded bg-purple-950/60 border border-purple-500/40 text-purple-200 font-semibold">
                  Stato: {STATUS_CATALOG[j.statusId]?.name || j.statusId}
                </span>
              )}
              {j.selfStatusId && (
                <span className="px-1.5 py-0.5 rounded bg-sky-950/60 border border-sky-500/40 text-sky-200 font-semibold">
                  Auto-stato: {STATUS_CATALOG[j.selfStatusId]?.name || j.selfStatusId}
                </span>
              )}
              {j.apLoss ? (
                <span className="px-1.5 py-0.5 rounded bg-yellow-950/50 border border-yellow-500/40 text-yellow-200 font-semibold font-mono-num">
                  -{j.apLoss} PA
                </span>
              ) : null}
              {j.pmLoss ? (
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 font-semibold font-mono-num">
                  -{j.pmLoss} PM
                </span>
              ) : null}
            </div>
          )}
        </div>

        {/* Compact Parameters Grid with unified StatIcons */}
        <div className="grid grid-cols-4 gap-1 text-center text-[9.5px] shrink-0">
          <div className="rounded bg-[#12161f] border border-slate-700/70 p-1">
            <div className="text-slate-400 flex items-center justify-center gap-0.5">
              <StatIcon kind="pa" className="w-2.5 h-2.5" />
              <StatIcon kind="pc" className="w-2.5 h-2.5" />
              <span>Costo</span>
            </div>
            <div className="font-mono-num font-bold mt-0.5 flex items-center justify-center gap-1.5">
              <span className="text-[#FACC15]">{st.finalPa} PA</span>
              <span className="text-[#60A5FA]">{st.finalChakra} PC</span>
            </div>
          </div>
          <div className="rounded bg-[#12161f] border border-slate-700/70 p-1">
            <div className="text-slate-400 flex items-center justify-center gap-0.5">
              <StatIcon kind="po" className="w-2.5 h-2.5" />
              <span>Portata</span>
            </div>
            <div className="font-mono-num font-bold text-[#06B6D4] mt-0.5">{rng.min}–{rng.max} PO</div>
          </div>
          <div className="rounded bg-[#12161f] border border-slate-700/70 p-1">
            <div className="text-slate-400 flex items-center justify-center gap-0.5">
              <Clock className="w-2.5 h-2.5 text-violet-400" />
              <span>CD / Turno</span>
            </div>
            <div className="font-mono-num font-bold text-white mt-0.5">{st.finalCd}t · {j.maxCastsPerTurn ?? 1}×</div>
          </div>
          <div className="rounded bg-[#12161f] border border-slate-700/70 p-1">
            <div className="text-slate-400 flex items-center justify-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5 text-orange-400" />
              <span>Crit. Base</span>
            </div>
            <div className="font-mono-num font-bold text-white mt-0.5">{critBase}%</div>
          </div>
          <div
            className="group relative col-span-4 rounded bg-[#12161f] border border-slate-700/70 px-2 py-1 flex items-center justify-center gap-1.5 cursor-help"
            title="Se Sì, il colpo viene bloccato da muri e personaggi interposti; se No, può colpire anche oltre gli ostacoli."
          >
            {rng.requiresLoS ? (
              <Eye className="w-3 h-3 text-amber-300 shrink-0" />
            ) : (
              <EyeOff className="w-3 h-3 text-emerald-300 shrink-0" />
            )}
            <span className={`text-[10px] font-bold border-b border-dotted ${rng.requiresLoS ? 'text-amber-200 border-amber-400/60' : 'text-emerald-200 border-emerald-400/60'}`}>
              Linea di Vista: {rng.requiresLoS ? 'Sì' : 'No'}
            </span>
            <span
              role="tooltip"
              className="pointer-events-none invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 bottom-full mb-1.5 -translate-x-1/2 z-[150] w-64 rounded-md border border-slate-600 bg-slate-950/95 px-2.5 py-1.5 text-[10px] font-normal text-slate-100 shadow-2xl leading-snug text-left"
            >
              Se Sì, il colpo viene bloccato da muri e personaggi interposti; se No, può colpire anche oltre gli ostacoli.
            </span>
          </div>
        </div>

        {/* Live Damage/Heal/Control Preview */}
        <div className="shrink-0">{renderLivePreview(j, isMerchant)}</div>

        {/* 13x13 Isometric Mini-Grid matching TacticalArena perspective */}
        <div className="shrink-0">
          <RangeMiniGrid jutsu={j} compact />
        </div>

        {/* Bottom section: Mastery + Hotbar (Learned) OR Requirements Checklist + Buy (Merchant) */}
        {isMerchant && req ? (
          <div className="mt-auto pt-1 flex flex-col gap-1.5 shrink-0">
            <div className="rounded-lg bg-[#12161f] border border-slate-700/75 p-2 flex flex-col gap-1">
              <div className="text-[9.5px] uppercase tracking-wider font-bold text-slate-400">
                Requisiti di Apprendimento
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {req.checks.map((c, idx) => (
                  <span
                    key={idx}
                    className={`text-[10px] font-semibold inline-flex items-center gap-1 ${
                      c.met ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {c.met ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
                    <span>{c.label}</span>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={!canBuy}
              onClick={() => onBuyScroll(j.id)}
              className="w-full py-2 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wide bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white border border-emerald-400/50 disabled:border-slate-600 transition cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
            >
              {!req.ok ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Requisiti mancanti</span>
                </>
              ) : !canAfford ? (
                <span>Servono {j.costRyo} Ryō (hai {player.ryo})</span>
              ) : (
                <>
                  <span>Acquista Pergamena</span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    (<RyoIcon size={12} /> {j.costRyo})
                  </span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-auto pt-1 flex items-center justify-between gap-2 shrink-0">
            <div className="flex-1 rounded bg-[#12161f] border border-slate-700/70 px-2 py-1.5 text-[9.5px] text-slate-300 leading-snug">
              <strong className="text-slate-400 uppercase text-[8.5px] mr-1">Maestria:</strong>
              Lv.2: -2 PC · Lv.3: +20% · Lv.4: -PC/PO · Lv.5: +40–50% e -1 CD
            </div>
            <button
              type="button"
              onClick={() => onToggleHotbar(j.id)}
              className={`shrink-0 py-1.5 px-3 rounded-md text-[10.5px] font-bold border transition cursor-pointer ${
                inBar
                  ? 'bg-rose-700/35 hover:bg-rose-700/55 border-rose-500/60 text-rose-200'
                  : 'bg-sky-600 hover:bg-sky-500 border-sky-400/60 text-white'
              }`}
            >
              {inBar ? 'Rimuovi Hotbar' : 'Equipaggia Hotbar'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-2">
      <div
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        className="w-full max-w-[1060px] max-h-[92vh] flex flex-col rounded-xl overflow-hidden bg-[#161b24] border border-slate-600/80 shadow-[0_24px_70px_rgba(0,0,0,0.75)] text-slate-100"
        role="dialog"
        aria-modal="true"
        aria-label="Libro delle Tecniche e Mercante di Pergamene"
      >
        {/* DRAGGABLE HEADER */}
        <div
          onPointerDown={startDrag}
          className="px-3 py-2 bg-[#11151d] border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-2 shrink-0 cursor-grab active:cursor-grabbing select-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
            <h2 className="font-display text-sm font-bold text-slate-100 whitespace-nowrap">
              Libro delle Tecniche
            </h2>
            <div className="hidden md:flex items-center gap-1 ml-1">
              <ElementBadge element={ownedElements[0] || 'Fuoco'} size="xs" />
              {ownedElements[1] ? (
                <ElementBadge element={ownedElements[1]} size="xs" />
              ) : (
                <span className="px-1.5 py-[2px] rounded bg-slate-800 border border-slate-600/70 text-slate-400 text-[8.5px] font-semibold inline-flex items-center gap-0.5 leading-none">
                  <Lock className="w-2.5 h-2.5" /> Slot 2 [Lv. 11 Chūnin]
                </span>
              )}
              {ownedElements[2] ? (
                <ElementBadge element={ownedElements[2]} size="xs" />
              ) : (
                <span className="hidden xl:inline-flex px-1.5 py-[2px] rounded bg-slate-800 border border-slate-600/70 text-slate-400 text-[8.5px] font-semibold items-center gap-0.5 leading-none">
                  <Lock className="w-2.5 h-2.5" /> Slot 3 [Lv. 61 Jōnin]
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2 py-0.5 rounded bg-[#1c222e] border border-emerald-500/40 text-[10.5px] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span className="text-slate-300">Maestria:</span>
              <strong className={`font-mono-num ${masteryPts > 0 ? 'text-white' : 'text-slate-500/60'}`}>
                {masteryPts}
              </strong>
            </div>
            <button
              type="button"
              disabled={spentPts === 0}
              onClick={onResetMastery}
              title={`Rimborsa tutti i ${spentPts} punti Maestria spesi (${resetCost === 0 ? 'Gratuito fino al Lv. 15' : `Costo: ${resetCost} Ryō`})`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#232b3a] hover:bg-[#2f3a4f] border border-slate-600/80 text-[10px] font-semibold text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
            >
              <RotateCcw className="w-3 h-3 text-amber-400" />
              <span>Reset Maestria</span>
              <span className="font-mono-num text-[9.5px] text-amber-300">
                ({resetCost === 0 ? 'Gratis' : `${resetCost} Ryō`})
              </span>
            </button>
            <kbd className="hidden sm:inline-block text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300">
              S
            </kbd>
            <button
              type="button"
              onClick={onClose}
              className="p-0.5 rounded-md bg-slate-800 hover:bg-rose-700/80 border border-slate-600 text-slate-200 transition cursor-pointer"
              aria-label="Chiudi libro delle tecniche"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2 TABS BAR */}
        <div className="px-3 py-1.5 bg-[#191f2a] border-b border-slate-700/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('learned')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                tab === 'learned'
                  ? 'bg-sky-600 text-white border border-sky-400/60'
                  : 'bg-[#232b3a] text-slate-300 border border-slate-700 hover:bg-[#2c3649]'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Tecniche Apprese ({learnedJutsus.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('merchant')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                tab === 'merchant'
                  ? 'bg-amber-600 text-white border border-amber-400/60'
                  : 'bg-[#232b3a] text-slate-300 border border-slate-700 hover:bg-[#2c3649]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Mercante di Pergamene ({merchantCatalog.filter((j) => !player.jutsus.includes(j.id)).length})</span>
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-[10.5px] font-mono-num text-slate-300">
            <RyoIcon size={13} />
            <strong className="text-white">{player.ryo}</strong>
            <span className="text-slate-400 font-sans">Ryō</span>
            <span className="text-slate-600 mx-1">·</span>
            <span className="text-slate-400 font-sans">Hotbar:</span>
            <strong className="text-white">{hotbarSet.size}/{hotbarCap}</strong>
          </span>
        </div>

        {/* 2-COLUMN BODY (IDENTICAL STRUCTURE FOR BOTH LEARNED & MERCHANT) */}
        {tab === 'learned' ? (
          <div className="flex-1 min-h-0 overflow-hidden p-2.5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(400px,1.02fr)] gap-2.5">
            {/* LEFT: FILTERS + LEARNED LIST */}
            <div className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2 flex flex-col gap-1.5 min-h-0 overflow-hidden">
              {renderFilterBar(false)}

              <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 pr-0.5">
                {filteredLearned.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-xs text-slate-500 italic">
                    Nessuna tecnica trovata con questi filtri.
                  </div>
                ) : (
                  filteredLearned.map((j) => {
                    const grade = inferJutsuGrade(j);
                    const schools = inferJutsuSchools(j);
                    const elemTag: ElementName | 'Neutro' = j.reqElement || 'Neutro';
                    const st = getJutsuStats(j, der.effStats, player.jutsuLevels);
                    const upgCost = getJutsuMasteryUpgradeCost(st.mastery);
                    const canUpg = st.mastery < 5 && masteryPts >= upgCost;
                    const isSel = selectedLearned?.id === j.id;
                    const inBar = hotbarSet.has(j.id);
                    const primarySchool = schools[0] || 'Ninjutsu';

                    return (
                      <div
                        key={j.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/x-jutsu-id', j.id);
                          e.dataTransfer.effectAllowed = 'copyMove';
                        }}
                        onClick={() => setSelectedLearnedId(j.id)}
                        onDoubleClick={() => onToggleHotbar(j.id)}
                        title="Clicca per dettagli · Doppio click o trascina nella Hotbar in basso"
                        className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                          isSel
                            ? 'bg-[#253147] border-sky-400/90 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.25)]'
                            : 'bg-[#161b24]/90 border-slate-700/70 hover:border-slate-500/80'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <span className="w-7 h-7 mt-0.5 rounded-md bg-[#232b3a] border border-slate-600/70 flex items-center justify-center shrink-0">
                            <StatIcon kind={SCHOOL_ICON_KIND[primarySchool]} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-1.5">
                              <span className={`mt-[2px] px-1 rounded text-[9px] font-bold border leading-tight shrink-0 ${GRADE_BADGE_CLASS[grade]}`}>
                                {grade}
                              </span>
                              <span className="text-[11.5px] font-semibold text-white leading-snug break-words">
                                {j.name}
                              </span>
                              {inBar && (
                                <span className="mt-[2px] text-[8px] px-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold shrink-0">
                                  BAR
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1 mt-1">
                              {schools.map((sc) => (
                                <SchoolBadge key={sc} school={sc} size="xs" />
                              ))}
                              <ElementBadge element={elemTag} size="xs" />
                              <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono-num ml-1">
                                <span className="inline-flex items-center gap-0.5 text-[#FACC15] font-bold">
                                  <StatIcon kind="pa" className="w-2.5 h-2.5" />
                                  {st.finalPa}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-[#60A5FA] font-bold">
                                  <StatIcon kind="pc" className="w-2.5 h-2.5" />
                                  {st.finalChakra}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] font-mono-num font-bold text-slate-200">
                            Lv. {st.mastery}/5
                          </span>
                          {st.mastery < 5 ? (
                            <button
                              type="button"
                              disabled={!canUpg}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpgradeMastery(j.id);
                              }}
                              title={`Potenzia a Lv. ${st.mastery + 1} (costo: ${upgCost} pt Maestria)`}
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-[9.5px] font-mono-num font-bold cursor-pointer disabled:cursor-not-allowed transition"
                            >
                              <Plus className="w-2.5 h-2.5" />
                              <span>{upgCost}</span>
                            </button>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-amber-600/30 border border-amber-500/50 text-amber-300 text-[9px] font-bold">
                              MAX
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* RIGHT: FULL TECHNIQUE DETAILS + 13x13 ISOMETRIC GRID + LIVE DAMAGE */}
            <div className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2.5 flex flex-col min-h-0 overflow-hidden">
              {selectedLearned ? (
                renderTechniqueDetail(selectedLearned, 'learned')
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
                  Seleziona una tecnica dalla lista.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* TAB 2: MERCANTE DI PERGAMENE — IDENTICAL 2-COLUMN LAYOUT */
          <div className="flex-1 min-h-0 overflow-hidden p-2.5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(400px,1.02fr)] gap-2.5">
            {/* LEFT: FILTERS + SCROLL LIST (NO TRUNCATED TITLES, CLICKABLE EVEN IF LOCKED) */}
            <div className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2 flex flex-col gap-1.5 min-h-0 overflow-hidden">
              {renderFilterBar(true)}

              <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 pr-0.5">
                {filteredMerchant.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-xs text-slate-500 italic">
                    Nessuna pergamena disponibile con questi filtri.
                  </div>
                ) : (
                  filteredMerchant.map((j) => {
                    const grade = inferJutsuGrade(j);
                    const schools = inferJutsuSchools(j);
                    const elemTag: ElementName | 'Neutro' = j.reqElement || 'Neutro';
                    const req = checkJutsuRequirements(player, j);
                    const st = getJutsuStats(j, der.effStats, { ...player.jutsuLevels, [j.id]: 1 });
                    const isSel = selectedMerchant?.id === j.id;
                    const primarySchool = schools[0] || 'Ninjutsu';
                    const canAfford = player.ryo >= j.costRyo;

                    return (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => setSelectedMerchantId(j.id)}
                        className={`w-full text-left flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                          isSel
                            ? 'bg-[#253147] border-sky-400/90 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.25)]'
                            : req.ok
                            ? 'bg-[#161b24]/90 border-slate-700/70 hover:border-slate-500/80'
                            : 'bg-[#161922]/85 border-rose-500/35 hover:border-rose-400/60'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <span className="relative w-7 h-7 mt-0.5 rounded-md bg-[#232b3a] border border-slate-600/70 flex items-center justify-center shrink-0">
                            <StatIcon kind={SCHOOL_ICON_KIND[primarySchool]} className="w-4 h-4" />
                            {!req.ok && (
                              <span
                                className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-950 border border-rose-500 flex items-center justify-center"
                                title="Requisiti non ancora soddisfatti — clicca per i dettagli"
                              >
                                <Lock className="w-2 h-2 text-rose-300" />
                              </span>
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-1.5">
                              <span className={`mt-[2px] px-1 rounded text-[9px] font-bold border leading-tight shrink-0 ${GRADE_BADGE_CLASS[grade]}`}>
                                {grade}
                              </span>
                              <span className="text-[11.5px] font-semibold text-white leading-snug break-words">
                                {j.name}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1 mt-1">
                              {schools.map((sc) => (
                                <SchoolBadge key={sc} school={sc} size="xs" />
                              ))}
                              <ElementBadge element={elemTag} size="xs" />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-center gap-1 shrink-0 pl-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-mono-num font-bold ${
                              canAfford ? 'text-amber-300' : 'text-rose-300'
                            }`}
                          >
                            <RyoIcon size={12} />
                            {j.costRyo}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono-num">
                            <span className="inline-flex items-center gap-0.5 text-[#FACC15] font-bold">
                              <StatIcon kind="pa" className="w-2.5 h-2.5" />
                              {st.finalPa}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[#60A5FA] font-bold">
                              <StatIcon kind="pc" className="w-2.5 h-2.5" />
                              {st.finalChakra}
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* RIGHT: FULL PREVIEW BEFORE PURCHASE + 13x13 ISOMETRIC GRID + REQUIREMENTS + BUY BUTTON */}
            <div className="rounded-lg bg-[#1c222e] border border-slate-700/80 p-2.5 flex flex-col min-h-0 overflow-hidden">
              {selectedMerchant ? (
                renderTechniqueDetail(selectedMerchant, 'merchant')
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
                  Seleziona una pergamena per visualizzarne l'anteprima completa.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
