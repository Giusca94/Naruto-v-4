import type { ReactNode } from 'react';
import {
  Clock,
  Eye,
  EyeOff,
  Hourglass,
  Shield,
  Sparkles,
} from 'lucide-react';
import { STATUS_CATALOG } from '../game/items';
import {
  ACTION_TYPE_LABELS,
  formatAreaLabel,
  getJutsuActionType,
  getJutsuAreaSpec,
  getJutsuStats,
  getJutsuTacticalSpec,
  inferJutsuGrade,
  inferJutsuSchools,
  previewJutsuLiveRange,
} from '../game/jutsus';
import { getDerivedStats, getEffectiveStats } from '../game/rules';
import type { ElementName, JutsuDef, JutsuGrade, Player, StatusId } from '../game/types';
import { AreaPatternSvg } from './AreaPatternSvg';
import { IconBadge } from './IconBadge';
import {
  ELEMENT_ICON_KIND,
  ElementBadge,
  STAT_COLORS,
  SchoolBadge,
  StatIcon,
} from './StatIcon';

interface JutsuDetailCardProps {
  player: Player;
  jutsu: JutsuDef;
  cooldownLeft?: number;
  isBlinded?: boolean;
  compact?: boolean;
  extraHeaderSlot?: ReactNode;
  children?: ReactNode;
  footerSlot?: ReactNode;
}

const ELEMENT_COLOR: Record<ElementName, string> = {
  Fuoco: STAT_COLORS.fire,
  Acqua: STAT_COLORS.water,
  Vento: STAT_COLORS.wind,
  Terra: STAT_COLORS.earth,
  Fulmine: STAT_COLORS.lightning,
};

const GRADE_BADGE: Record<JutsuGrade, string> = {
  E: 'bg-slate-600/80 text-slate-100 border-slate-400/60',
  D: 'bg-emerald-700/80 text-emerald-100 border-emerald-400/60',
  C: 'bg-sky-700/80 text-sky-100 border-sky-400/60',
  B: 'bg-violet-700/80 text-violet-100 border-violet-400/60',
  A: 'bg-amber-700/85 text-amber-100 border-amber-400/70',
  S: 'bg-rose-700/85 text-rose-100 border-rose-400/70',
};

function getPatternRangeText(j: JutsuDef, finalRange: string, isBlinded = false): {
  label: string;
  rangeTxt: string;
  requiresLoS: boolean;
  linearCast: boolean;
} {
  const tac = getJutsuTacticalSpec(j, finalRange);
  const spec = getJutsuAreaSpec(j);
  const maxC = isBlinded && tac.maxRangeCells > 2 ? 2 : tac.maxRangeCells;
  const minC = maxC === 0 ? 0 : Math.min(tac.minRangeCells, maxC);
  const rangeTxt =
    maxC === 0 ? '0' : minC === maxC ? `${minC}` : `${minC}–${maxC}`;
  const shapeLabel = spec && spec.shape !== 'SINGLE' ? formatAreaLabel(spec) : 'Singolo';
  return {
    label: maxC === 0 ? `${shapeLabel} (Sé)` : `${shapeLabel} ${rangeTxt}`,
    rangeTxt: maxC === 0 ? '0 caselle' : `${rangeTxt} ${maxC === 1 ? 'casella' : 'caselle'}`,
    requiresLoS: tac.requiresLoS,
    linearCast: tac.linearCast,
  };
}

/**
 * Unified dark Wakfu-style technique card used both for Combat Hover Tooltips
 * and Academy technique detail panels.
 */
export function JutsuDetailCard({
  player,
  jutsu,
  cooldownLeft = 0,
  isBlinded = false,
  compact = false,
  extraHeaderSlot,
  children,
  footerSlot,
}: JutsuDetailCardProps) {
  const effStats = getEffectiveStats(player);
  const derived = getDerivedStats(player);
  const info = getJutsuStats(jutsu, effStats, player.jutsuLevels);
  const areaSpec = getJutsuAreaSpec(jutsu);
  const actionType = getJutsuActionType(jutsu);
  const patternInfo = getPatternRangeText(jutsu, info.finalRange, isBlinded);
  const grade = inferJutsuGrade(jutsu);
  const schools = inferJutsuSchools(jutsu);
  const elemTag: ElementName | 'Neutro' = jutsu.reqElement || 'Neutro';
  const accentHex =
    (jutsu.reqElement && ELEMENT_COLOR[jutsu.reqElement]) ||
    (jutsu.category === 'heal'
      ? STAT_COLORS.hp
      : jutsu.category === 'debuff' || jutsu.type === 'gen'
      ? STAT_COLORS.gen
      : jutsu.category === 'reaction'
      ? STAT_COLORS.po
      : jutsu.category === 'buff'
      ? STAT_COLORS.pa
      : STAT_COLORS.nin);

  const isGenjutsu = jutsu.type === 'gen';
  const isDamage = jutsu.category === 'damage' && !isGenjutsu;
  const isHeal = jutsu.category === 'heal';
  const liveRange = previewJutsuLiveRange(jutsu, {
    effStats,
    affinities: derived.affinities,
    powerPct: derived.powerPct,
    flatDmg: derived.flatDmg,
    critDmgPct: derived.critDmgPct,
    healBonusFlat: derived.healBonusFlat,
    jutsuLevels: player.jutsuLevels,
  });

  const effectsList: Array<{ label: string; tone: string }> = [];
  if (isDamage) {
    effectsList.push({
      label: `Danni stimati: ${liveRange.minNorm}–${liveRange.maxNorm} (Crit: ${liveRange.minCrit}–${liveRange.maxCrit}, ×${liveRange.critMult.toFixed(2)})`,
      tone: 'text-red-300',
    });
  } else if (isGenjutsu && !jutsu.utility) {
    effectsList.push({
      label: `Genjutsu: 0 danni all'impatto (Potere di Controllo vs Resistenza Mentale)`,
      tone: 'text-purple-200',
    });
  } else if (isHeal) {
    effectsList.push({
      label: `Cura stimata: +${liveRange.minNorm}–${liveRange.maxNorm} (Crit: +${liveRange.minCrit}–${liveRange.maxCrit})${jutsu.cleanse ? ' + Purifica status' : ''}`,
      tone: 'text-emerald-300',
    });
  } else if (jutsu.category === 'buff' || jutsu.category === 'reaction') {
    const statLabel =
      jutsu.bonusStat === 'defAll'
        ? '% Res. Fisica e Elementali'
        : jutsu.bonusStat === 'defTai'
        ? '% Res. Fisica'
        : jutsu.bonusStat === 'speedAndHit'
        ? 'PM e % Critico'
        : jutsu.bonusStat === 'hit'
        ? '% Critico'
        : jutsu.bonusStat === 'byakugo'
        ? '% Resistenze e % Critico'
        : 'Bonus';
    const displayBonus =
      jutsu.bonusStat === 'defTai'
        ? `+${Math.max(10, info.finalBonusVal * 5)}%`
        : jutsu.bonusStat === 'defAll' || jutsu.bonusStat === 'byakugo'
        ? `+${Math.max(8, info.finalBonusVal * 4)}%`
        : jutsu.bonusStat === 'hit'
        ? `+${Math.max(6, info.finalBonusVal * 4)}%`
        : `+${info.finalBonusVal}`;
    effectsList.push({
      label: `${statLabel.replace(/^%\s*/, '')}: ${displayBonus} (${info.finalDuration} ${info.finalDuration === 1 ? 'turno' : 'turni'})`,
      tone: 'text-amber-200',
    });
  }

  const addStatusLine = (sid?: StatusId, isChance = false) => {
    if (!sid || !STATUS_CATALOG[sid]) return;
    const st = STATUS_CATALOG[sid];
    const dotPart = jutsu.dotDmg && sid === jutsu.statusId ? ` · ${info.finalDotDmg} PV/t` : '';
    effectsList.push({
      label: `${isChance ? 'Critico: ' : ''}${st.name} (${info.finalDuration}t${dotPart})`,
      tone: 'text-fuchsia-300',
    });
  };
  addStatusLine(jutsu.statusId, false);
  addStatusLine(jutsu.extraStatusId, false);
  addStatusLine(jutsu.statusChance, true);

  if (jutsu.pushCells) {
    effectsList.push({
      label: `Spinta: ${jutsu.pushCells} ${jutsu.pushCells === 1 ? 'casella' : 'caselle'} (danni da collisione)`,
      tone: 'text-amber-300',
    });
  }
  if (jutsu.pullCells) {
    effectsList.push({
      label: `Attrazione: ${jutsu.pullCells} ${jutsu.pullCells === 1 ? 'casella' : 'caselle'}`,
      tone: 'text-sky-300',
    });
  }
  if (jutsu.apLoss) {
    effectsList.push({
      label: `Riduce PA: −${jutsu.apLoss} PA al prossimo turno`,
      tone: 'text-purple-300',
    });
  }
  if (jutsu.pmLoss) {
    effectsList.push({
      label: `Riduce PM: −${jutsu.pmLoss} PM`,
      tone: 'text-teal-300',
    });
  }
  if (jutsu.glyphSpec) {
    effectsList.push({
      label: `Glifo: ${jutsu.glyphSpec.name} (${jutsu.glyphSpec.duration}t) — ${jutsu.glyphSpec.effectSummary}`,
      tone: 'text-cyan-300',
    });
  }

  if (jutsu.concentration) {
    effectsList.push({ label: 'Richiede Concentrazione', tone: 'text-sky-300' });
  }
  if (jutsu.maintenance) {
    effectsList.push({
      label: `Mantenimento: ${jutsu.upkeepChakra || 8} PC/turno`,
      tone: 'text-cyan-300',
    });
  }
  if (!jutsu.utility) {
    effectsList.push({
      label:
        actionType === 'reaction'
          ? 'Prende in prestito 2 PA dal turno successivo'
          : actionType === 'movement'
          ? 'Consuma PM invece di PA'
          : 'Colpisce al 100% in portata e Linea di Vista (cap −2 PA / −2 PM da controllo)',
      tone: 'text-slate-400',
    });
  }

  const actionIcon =
    actionType === 'normal' ? (
      <StatIcon kind="pa" className="w-3.5 h-3.5 shrink-0" />
    ) : actionType === 'movement' ? (
      <StatIcon kind="pm" className="w-3.5 h-3.5 shrink-0" />
    ) : actionType === 'reaction' ? (
      <Shield className="w-3 h-3 text-teal-300 shrink-0" />
    ) : (
      <Sparkles className="w-3 h-3 text-slate-300 shrink-0" />
    );

  const actionShort =
    actionType === 'utility'
      ? 'Esplorazione'
      : actionType === 'reaction'
      ? `${info.finalPa || 2} PA (prest.)`
      : actionType === 'movement'
      ? `${info.finalPm} PM`
      : `${info.finalPa} PA${info.finalPm > 0 ? ` + ${info.finalPm} PM` : ''}`;

  return (
    <div
      className={`rounded-lg bg-[#14181e]/97 border border-[#3a4654] text-slate-100 shadow-2xl flex flex-col ${
        compact ? 'gap-2 p-2.5' : 'gap-2.5 p-3.5'
      }`}
    >
      {/* 1. INTESTAZIONE: Nome, Elemento, Costo esatto */}
      <div className="flex flex-col gap-1.5 pb-2 border-b border-slate-700/70">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="shrink-0 w-9 h-9 rounded-md bg-[#1e252e] border flex items-center justify-center"
              style={{ borderColor: accentHex }}
            >
              <IconBadge raw={jutsu.reqElement || jutsu.reqClan || jutsu.name} size={24} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`px-1 py-0.5 rounded text-[8.5px] font-bold border leading-none shrink-0 ${GRADE_BADGE[grade]}`}>
                  {grade}
                </span>
                <h3 className={`font-display font-bold text-slate-50 leading-snug break-words ${compact ? 'text-[13px]' : 'text-base'}`}>
                  {jutsu.name}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1 mt-1">
                {schools.map((sc) => (
                  <SchoolBadge key={sc} school={sc} size="xs" />
                ))}
                <ElementBadge element={elemTag} size="xs" />
                {jutsu.reqWeapon && (
                  <span className="px-1.5 py-0.5 rounded text-[8.5px] font-bold border bg-slate-700/60 text-amber-200 border-amber-500/40 leading-none">
                    Richiede Arma equipaggiata
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400 mt-1 tabular-nums">
                <span>{ACTION_TYPE_LABELS[actionType]}</span>
                <span aria-hidden="true">·</span>
                <span>Maestria {info.mastery}/5</span>
                <span aria-hidden="true">·</span>
                <span>Lanci/turno: {jutsu.maxCastsPerTurn ?? 1}×</span>
              </div>
            </div>
          </div>
          {extraHeaderSlot}
        </div>

        {/* Cost strip: PA · PC · Cooldown · (Duration) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold font-mono-num pt-0.5">
          <span className="inline-flex items-center gap-1 text-yellow-300">
            {actionIcon}
            {actionShort}
          </span>
          <span className="inline-flex items-center gap-1 text-blue-300">
            <StatIcon kind="pc" className="w-3.5 h-3.5 shrink-0" />
            {info.finalChakra} PC
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Clock className="w-3 h-3 shrink-0" />
            {info.finalCd === 0 ? '0t' : `${info.finalCd}t`}
            {cooldownLeft > 0 ? <span className="text-red-300">(att. {cooldownLeft})</span> : null}
          </span>
          {!isDamage && !isHeal && !jutsu.utility && (
            <span className="inline-flex items-center gap-1 text-violet-300">
              <Hourglass className="w-3 h-3 shrink-0" />
              {info.finalDuration}t
            </span>
          )}
        </div>
      </div>

      {/* 2. RIGA PORTATA / AREA + Linea di Vista + MINI-DIAGRAMMA SVG */}
      <div className="flex items-center justify-between gap-2.5 rounded-md bg-[#1b212a] border border-slate-700/80 px-2.5 py-1.5">
        <div className="min-w-0 flex flex-col gap-0.5 text-[11px] font-mono-num">
          <div className="flex items-center gap-1.5 font-bold text-cyan-300">
            <StatIcon kind="po" className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{patternInfo.label}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-[10.5px] text-slate-300">
            <span
              className={`group relative inline-flex items-center gap-1 cursor-help border-b border-dotted ${
                patternInfo.requiresLoS ? 'text-amber-300 border-amber-400/60' : 'text-emerald-300 border-emerald-400/60'
              }`}
              title="Se Sì, il colpo viene bloccato da muri e personaggi interposti; se No, può colpire anche oltre gli ostacoli."
            >
              {patternInfo.requiresLoS ? <Eye className="w-3 h-3 shrink-0" /> : <EyeOff className="w-3 h-3 shrink-0" />}
              Linea di Vista: {patternInfo.requiresLoS ? 'Sì' : 'No'}
              <span
                role="tooltip"
                className="pointer-events-none invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity absolute left-0 bottom-full mb-1.5 z-[150] w-60 rounded-md border border-slate-600 bg-slate-950/95 px-2.5 py-1.5 text-[10px] font-normal text-slate-100 shadow-2xl leading-snug text-left"
              >
                Se Sì, il colpo viene bloccato da muri e personaggi interposti; se No, può colpire anche oltre gli ostacoli.
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className={patternInfo.linearCast ? 'text-rose-300' : 'text-slate-300'}>
              {patternInfo.linearCast ? 'Linea retta' : 'Libero'}
            </span>
          </div>
        </div>
        <AreaPatternSvg
          spec={areaSpec}
          size={compact ? 'sm' : 'md'}
          accent={areaSpec && areaSpec.shape !== 'SINGLE' ? 'orange' : 'cyan'}
        />
      </div>

      {/* Optional slot (e.g. Academy animation preview, requirements, action button) */}
      {children}

      {/* 3. SEZIONE EFFETTI E CONDIZIONI */}
      <div className="flex flex-col gap-1">
        <div className="text-[10px] font-bold tracking-wider text-slate-400">
          Effetti e condizioni
        </div>
        <ul className="flex flex-col gap-1 text-[11px] leading-snug tabular-nums">
          {effectsList.map((ef, idx) => (
            <li key={idx} className={`flex items-start gap-1.5 ${ef.tone}`}>
              {isHeal && idx === 0 ? (
                <StatIcon kind="hp" className="w-3 h-3 mt-0.5 shrink-0" />
              ) : isDamage && idx === 0 ? (
                <StatIcon kind={ELEMENT_ICON_KIND[elemTag]} className="w-3 h-3 mt-0.5 shrink-0" />
              ) : (
                <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0 opacity-75" />
              )}
              <span>{ef.label}</span>
            </li>
          ))}
        </ul>
        {jutsu.desc && !compact && (
          <p className="text-[11px] text-slate-300/90 leading-relaxed pt-1 border-t border-slate-800 mt-1">
            {jutsu.desc}
          </p>
        )}
      </div>

      {footerSlot}
    </div>
  );
}
