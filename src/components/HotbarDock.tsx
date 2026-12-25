import React, { useState } from 'react';
import { Eye, EyeOff, ScrollText } from 'lucide-react';
import {
  findJutsuById,
  getJutsuStats,
  getJutsuTacticalSpec,
  inferJutsuGrade,
  inferJutsuRangeCells,
  inferJutsuSchools,
  previewJutsuLiveRange,
} from '../game/jutsus';
import { getDerivedStats, getHotbarSlotCount } from '../game/rules';
import type { ElementName, JutsuGrade, Player } from '../game/types';
import {
  ElementBadge,
  SCHOOL_ICON_KIND,
  SchoolBadge,
  StatIcon,
} from './StatIcon';

interface HotbarDockProps {
  player: Player;
  inCombat?: boolean;
  selectedActionId?: string | null;
  spellbookOpen?: boolean;
  onOpenSpellbook: () => void;
  onUpdateHotbar: (slots: (string | null)[]) => void;
  onSelectCombatJutsu?: (jutsuId: string) => void;
}

const GRADE_RING: Record<JutsuGrade, string> = {
  E: 'border-slate-500/80',
  D: 'border-emerald-500/80',
  C: 'border-sky-500/80',
  B: 'border-violet-500/80',
  A: 'border-amber-500/85',
  S: 'border-rose-500/90',
};

const GRADE_BADGE: Record<JutsuGrade, string> = {
  E: 'bg-slate-600/80 text-slate-100 border-slate-400/60',
  D: 'bg-emerald-700/80 text-emerald-100 border-emerald-400/60',
  C: 'bg-sky-700/80 text-sky-100 border-sky-400/60',
  B: 'bg-violet-700/80 text-violet-100 border-violet-400/60',
  A: 'bg-amber-700/85 text-amber-100 border-amber-400/70',
  S: 'bg-rose-700/85 text-rose-100 border-rose-400/70',
};

export function HotbarDock({
  player,
  inCombat,
  selectedActionId,
  spellbookOpen,
  onOpenSpellbook,
  onUpdateHotbar,
  onSelectCombatJutsu,
}: HotbarDockProps) {
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const cap = getHotbarSlotCount(player.rank);
  const der = getDerivedStats(player);

  const slots: (string | null)[] = Array.from({ length: cap }, (_, i) => {
    const id = player.hotbarSlots?.[i] ?? null;
    return id && player.jutsus.includes(id) ? id : null;
  });

  const handleDropOnSlot = (targetIdx: number, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverIdx(null);
    const jutsuId = e.dataTransfer.getData('application/x-jutsu-id');
    const fromSlotStr = e.dataTransfer.getData('application/x-hotbar-idx');
    if (!jutsuId || !player.jutsus.includes(jutsuId)) return;

    const next = [...slots];
    const existingIdx = fromSlotStr ? parseInt(fromSlotStr, 10) : next.indexOf(jutsuId);
    if (existingIdx >= 0 && existingIdx < cap) {
      const displaced = next[targetIdx];
      next[targetIdx] = jutsuId;
      next[existingIdx] = displaced && displaced !== jutsuId ? displaced : null;
    } else {
      next[targetIdx] = jutsuId;
    }
    onUpdateHotbar(next);
  };

  const handleClearSlot = (idx: number) => {
    if (!slots[idx]) return;
    const next = [...slots];
    next[idx] = null;
    onUpdateHotbar(next);
  };

  return (
    <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]">
      <div className="rounded-xl bg-[#11151d]/95 border border-slate-600/80 shadow-[0_12px_36px_rgba(0,0,0,0.65)] px-2 py-1.5 flex items-center gap-1.5 backdrop-blur-xs">
        <button
          type="button"
          onClick={onOpenSpellbook}
          title="Apri Libro delle Tecniche (Tasto S)"
          className={`relative h-[46px] px-2.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
            spellbookOpen
              ? 'bg-sky-700/80 border-sky-400 text-white'
              : 'bg-[#1c222e] hover:bg-[#273144] border-slate-600/80 text-slate-200'
          }`}
        >
          <ScrollText className="w-4 h-4 text-amber-400" />
          <span className="text-[9px] font-bold leading-none">Rotolo (S)</span>
          {(player.masteryPoints ?? 0) > 0 && (
            <span className="absolute -top-1 -right-1 px-1 rounded-full bg-emerald-500 text-[#0c1410] text-[8.5px] font-mono-num font-bold leading-tight">
              +{player.masteryPoints}
            </span>
          )}
        </button>

        <div className="w-px h-8 bg-slate-700/80 mx-0.5" />

        <div className="flex items-center gap-1">
          {slots.map((jId, idx) => {
            const j = jId ? findJutsuById(jId) : undefined;
            const grade = j ? inferJutsuGrade(j) : null;
            const schools = j ? inferJutsuSchools(j) : [];
            const elemTag: ElementName | 'Neutro' = j?.reqElement || 'Neutro';
            const st = j ? getJutsuStats(j, der.effStats, player.jutsuLevels) : null;
            const tac = j && st ? getJutsuTacticalSpec(j, st.finalRange) : null;
            const rng = j ? inferJutsuRangeCells(j) : null;
            const liveRange =
              j
                ? previewJutsuLiveRange(j, {
                    effStats: der.effStats,
                    affinities: der.affinities,
                    powerPct: der.powerPct,
                    flatDmg: der.flatDmg,
                    critDmgPct: der.critDmgPct,
                    healBonusFlat: der.healBonusFlat,
                    jutsuLevels: player.jutsuLevels,
                  })
                : null;
            const isSelected = Boolean(inCombat && jId && selectedActionId === jId);
            const isOver = dragOverIdx === idx;
            const showTip = hoveredIdx === idx && Boolean(j && st && tac && rng && liveRange);

            return (
              <div
                key={idx}
                draggable={Boolean(jId)}
                onDragStart={(e) => {
                  if (!jId) return;
                  setHoveredIdx(null);
                  e.dataTransfer.setData('application/x-jutsu-id', jId);
                  e.dataTransfer.setData('application/x-hotbar-idx', String(idx));
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDragLeave={() => setDragOverIdx(null)}
                onDrop={(e) => handleDropOnSlot(idx, e)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                onDoubleClick={() => handleClearSlot(idx)}
                onClick={() => {
                  if (inCombat && jId && onSelectCombatJutsu) {
                    onSelectCombatJutsu(jId);
                  } else if (!jId) {
                    onOpenSpellbook();
                  }
                }}
                aria-label={j ? j.name : `Slot ${idx + 1} vuoto`}
                className={`relative w-[50px] h-[46px] rounded-lg border flex flex-col items-center justify-center p-0.5 transition select-none cursor-pointer ${
                  isOver
                    ? 'border-emerald-400 bg-emerald-950/50 scale-105'
                    : isSelected
                    ? 'border-yellow-400 bg-yellow-950/40 ring-1 ring-yellow-400'
                    : j && grade
                    ? `bg-[#1c222e] hover:bg-[#273144] ${GRADE_RING[grade]}`
                    : 'border-dashed border-slate-700 bg-[#151a23]/80 hover:border-slate-500'
                }`}
              >
                <span className="absolute top-0.5 left-1 text-[8px] font-mono-num text-slate-500 leading-none">
                  {idx + 1}
                </span>
                {j && st ? (
                  <>
                    <span className="absolute top-0.5 right-0.5 inline-flex items-center gap-[1px] text-[8px] font-mono-num font-bold text-yellow-300 leading-none">
                      <StatIcon kind="pa" className="w-2.5 h-2.5 shrink-0" />
                      {st.finalPa}
                    </span>
                    <StatIcon kind={SCHOOL_ICON_KIND[schools[0] || 'Ninjutsu']} className="w-4 h-4 mt-1.5" />
                    <span className="text-[7px] font-semibold text-slate-200 truncate w-full text-center leading-tight mt-0.5">
                      {j.name.split(': ').pop()}
                    </span>
                  </>
                ) : (
                  <span className="text-[9px] text-slate-600">+</span>
                )}

                {/* Rich Hotbar Hover Tooltip */}
                {showTip && j && st && tac && rng && liveRange && grade && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[120] w-[250px] rounded-lg bg-[#0f131a]/97 border border-slate-600/90 p-2.5 shadow-2xl text-left flex flex-col gap-1.5"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-700/80 pb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1 py-0.5 rounded text-[8.5px] font-bold border leading-none shrink-0 ${GRADE_BADGE[grade]}`}>
                          {grade}
                        </span>
                        <span className="font-display text-xs font-bold text-white leading-snug break-words">
                          {j.name}
                        </span>
                      </div>
                      <span className="text-[9.5px] font-mono-num text-slate-400 shrink-0">Lv.{st.mastery}/5</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {schools.map((sc) => (
                        <SchoolBadge key={sc} school={sc} size="xs" />
                      ))}
                      <ElementBadge element={elemTag} size="xs" />
                    </div>

                    {/* Costs + PO + Linea di Vista */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] font-mono-num font-bold bg-[#161b24] border border-slate-700/70 rounded px-2 py-1">
                      <span className="inline-flex items-center gap-1 text-yellow-300">
                        <StatIcon kind="pa" className="w-3 h-3" />
                        {st.finalPa} PA
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-300">
                        <StatIcon kind="pc" className="w-3 h-3" />
                        {st.finalChakra} PC
                      </span>
                      <span className="inline-flex items-center gap-1 text-cyan-300">
                        <StatIcon kind="po" className="w-3 h-3" />
                        {rng.max === 0 ? '0' : `${rng.min}–${rng.max}`}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] ${tac.requiresLoS ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {tac.requiresLoS ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        Linea di Vista: {tac.requiresLoS ? 'Sì' : 'No'}
                      </span>
                    </div>

                    {/* Live Damage / Heal preview */}
                    {liveRange.kind === 'damage' && (
                      <div className="text-[10.5px] font-mono-num flex items-center justify-between gap-2 bg-[#161b24] border border-slate-700/70 rounded px-2 py-1">
                        <span className="text-white font-bold">
                          Danno: {liveRange.minNorm}–{liveRange.maxNorm}
                        </span>
                        <span className="text-amber-300 font-bold">
                          Crit: {liveRange.minCrit}–{liveRange.maxCrit}
                        </span>
                      </div>
                    )}
                    {liveRange.kind === 'heal' && (
                      <div className="text-[10.5px] font-mono-num flex items-center justify-between gap-2 bg-emerald-950/35 border border-emerald-500/40 rounded px-2 py-1">
                        <span className="text-emerald-300 font-bold">
                          Cura: +{liveRange.minNorm}–{liveRange.maxNorm}
                        </span>
                        <span className="text-amber-300 font-bold">
                          Crit: +{liveRange.minCrit}–{liveRange.maxCrit}
                        </span>
                      </div>
                    )}

                    <div className="text-[9.5px] text-slate-400">
                      Doppio click per rimuovere dalla barra
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
