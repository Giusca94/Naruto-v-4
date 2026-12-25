import { ArrowLeft, Shield, Sparkles, Zap } from 'lucide-react';
import {
  ALL_ELEMENTS,
  ELEMENT_OFFICIAL_NAMES,
  MAX_DODGE_CAP,
  MAX_LEVEL,
  MAX_RES_CAP,
  RANK_DISPLAY_NAMES,
  RANK_PROMOTION_POINTS,
  STAT_HINTS,
  STAT_KEYS,
  STAT_LABELS,
  getAvailableElementUnlocks,
  getDerivedStats,
  getMaxCarryWeight,
  getPlayerElementsList,
  getStatUpgradeCost,
} from '../game/rules';
import type { ElementName, Player, StatKey } from '../game/types';
import { IconBadge } from './IconBadge';

interface TrainingViewProps {
  player: Player;
  onBack: () => void;
  onUpgradeStat: (stat: StatKey) => void;
  onUnlockElement: (el: ElementName) => void;
}

const ELEMENT_ROW_STYLES: Record<ElementName, { text: string; bg: string }> = {
  Fuoco: { text: 'text-orange-800', bg: 'bg-orange-50' },
  Acqua: { text: 'text-sky-800', bg: 'bg-sky-50' },
  Terra: { text: 'text-amber-900', bg: 'bg-amber-50' },
  Fulmine: { text: 'text-violet-800', bg: 'bg-violet-50' },
  Vento: { text: 'text-emerald-800', bg: 'bg-emerald-50' },
};

export function TrainingView({
  player,
  onBack,
  onUpgradeStat,
  onUnlockElement,
}: TrainingViewProps) {
  const der = getDerivedStats(player);
  const eff = der.effStats;
  const maxW = getMaxCarryWeight(player);
  const ownedElements = getPlayerElementsList(player.element);
  const availableUnlocks = getAvailableElementUnlocks(player);
  const unlockableElements = ALL_ELEMENTS.filter((el) => !ownedElements.includes(el));

  return (
    <section className="panel-parchment rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9ab80] pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#2b1c12]">
            Scheda Personaggio &amp; Allenamento
          </h2>
          <p className="text-xs text-[#694d34] tabular-nums">
            Liv. <strong>{player.level}/{MAX_LEVEL}</strong> ({RANK_DISPLAY_NAMES[player.rank] || player.rank}) · Punti disponibili:{' '}
            <strong className="text-[#8c2d19]">{player.freePoints}</strong> · Soft Cap: 1 (10–150), 2 (151–300), 3 (300+) · Vitalità sempre 1:1
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#4a3624] hover:bg-[#5e452e] text-[#fff6e5] text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Torna alla Mappa
        </button>
      </div>

      {/* Extra Chakra Element Unlock Panel (Chunin / Jonin / Kage) */}
      {availableUnlocks > 0 && (
        <div className="rounded-xl bg-[#eef6fc] border-2 border-[#0284c7] p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sky-900 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-sky-700" />
            <span>
              Nuova Natura del Chakra disponibile ({availableUnlocks}{' '}
              {availableUnlocks === 1 ? 'scelta' : 'scelte'})
            </span>
          </div>
          <p className="text-xs text-sky-950/85">
            Il grado <strong>{player.rank}</strong> ti permette di padroneggiare un nuovo elemento (+15% Affinità Elementale e +10% Resistenza Elementale innata).
          </p>
          <div className="flex flex-wrap gap-2">
            {unlockableElements.map((el) => (
              <button
                key={el}
                type="button"
                onClick={() => onUnlockElement(el)}
                className="whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#fffdf8] hover:bg-sky-100 border border-sky-500 text-sky-950 text-xs font-bold shadow-sm transition cursor-pointer"
              >
                <IconBadge raw={el} size={18} />
                {ELEMENT_OFFICIAL_NAMES[el]} ({el})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2-Column Character Sheet (Dofus / Wakfu Style) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        {/* LEFT COLUMN: 6 Characteristics + Derived Values */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display text-base font-bold text-[#3b2818] flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#8c2d19]" />
            Caratteristiche Principali
          </h3>

          <div className="flex flex-col gap-2">
            {STAT_KEYS.map((st) => {
              const baseVal = player.stats[st];
              const effVal = eff[st];
              const bonus = effVal - baseVal;
              const cost = getStatUpgradeCost(baseVal, st);
              const canAfford = player.freePoints >= cost;
              return (
                <div
                  key={st}
                  className="flex items-center justify-between gap-3 bg-[#fffdf8] border border-[#c9ab80] rounded-lg px-3.5 py-2.5 shadow-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <strong className="text-sm text-[#2a1d13]">{STAT_LABELS[st]}</strong>
                      <span className="text-xs font-mono-num font-bold text-[#8c2d19]">
                        {effVal}
                        {bonus > 0 ? ` (${baseVal}+${bonus})` : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7a6046] truncate">{STAT_HINTS[st]}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onUpgradeStat(st)}
                    className="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-md bg-[#8c2d19] hover:bg-[#a6361f] disabled:opacity-35 text-[#fff6e5] text-xs font-bold tabular-nums cursor-pointer disabled:cursor-not-allowed"
                  >
                    +1 ({cost} pt)
                  </button>
                </div>
              );
            })}
          </div>

          {/* Calculated Secondary Stats */}
          <div className="bg-[#f4e8d1] border border-[#b8986b] rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
            <div>
              <span className="text-[#6d5339] block text-[11px]">PA / PM Base</span>
              <strong className="text-[#2b1c12] text-sm">
                {der.basePa} PA · {der.moveCells} PM
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Slot Tecniche</span>
              <strong className="text-[#2b1c12] text-sm">
                {player.jutsus.length} / {der.jutsuSlots}
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Controllo / Res. Ment.</span>
              <strong className="text-violet-800 text-sm">
                {der.controlPower} / {der.mentalRes}
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Schivata (cap {MAX_DODGE_CAP}%)</span>
              <strong className="text-emerald-800 text-sm">{der.dodgePct}%</strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Iniziativa</span>
              <strong className="text-[#2b1c12] text-sm">{der.initiative}</strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Blocco / Fuga</span>
              <strong className="text-emerald-800 text-sm">
                {der.tackle} / {der.dodge}
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Potenza / Danni Fissi</span>
              <strong className="text-amber-800 text-sm">
                +{der.powerPct}% / +{der.flatDmg}
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Critico / Danni Crit.</span>
              <strong className="text-amber-800 text-sm">
                {der.critPct}% / +{der.critDmgPct}%
              </strong>
            </div>
            <div>
              <span className="text-[#6d5339] block text-[11px]">Peso Massimo</span>
              <strong className="text-[#2b1c12] text-sm">{maxW} kg</strong>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Elemental Affinities, Elemental Resistances & Physical Resistance Table */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display text-base font-bold text-[#3b2818] flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-sky-800" />
            Affinità Elementale &amp; Resistenze
          </h3>

          <div className="bg-[#fffdf8] border border-[#c9ab80] rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-xs tabular-nums">
              <thead className="bg-[#ead9b7] text-[#3b2818] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="text-left px-3 py-2 font-bold">Tipo / Elemento</th>
                  <th className="text-right px-3 py-2 font-bold">Affinità Elementale</th>
                  <th className="text-right px-3 py-2 font-bold">Resistenza</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ead9b7]">
                {ALL_ELEMENTS.map((el) => {
                  const st = ELEMENT_ROW_STYLES[el];
                  const owned = ownedElements.includes(el);
                  return (
                    <tr key={el} className={owned ? st.bg : 'bg-[#fffdf8]'}>
                      <td className="px-3 py-2.5 font-semibold text-[#2b1c12]">
                        <span className="inline-flex items-center gap-2">
                          <IconBadge raw={el} size={18} />
                          <span className={st.text}>
                            {ELEMENT_OFFICIAL_NAMES[el]}{' '}
                            <span className="text-[#6d5339] font-normal">({el})</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-800">
                        +{der.affinities[el]}%
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-sky-800">
                        {der.resists[el]}%
                        <span className="text-[10px] text-[#7a6046] font-normal ml-1">
                          /{MAX_RES_CAP}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-[#f4e8d1]/70">
                  <td className="px-3 py-2.5 font-bold text-[#2b1c12]">
                    Resistenza Fisica (Fissa)
                    <span className="block text-[10px] font-normal text-[#6d5339]">
                      100% su Tai/Buki · 50% Ibride · 0% Ninjutsu
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-[#7a6046]">—</td>
                  <td className="px-3 py-2.5 text-right font-bold text-slate-800">
                    -{der.flatPhysRes}
                  </td>
                </tr>
                <tr className="bg-[#f4e8d1]/50">
                  <td className="px-3 py-2.5 font-bold text-[#2b1c12]">
                    Resistenza Neutra (%)
                    <span className="block text-[10px] font-normal text-[#6d5339]">
                      Danni fisici / non elementali
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-[#7a6046]">—</td>
                  <td className="px-3 py-2.5 text-right font-bold text-slate-800">
                    {der.neutralResPct}%
                    <span className="text-[10px] text-[#7a6046] font-normal ml-1">
                      /{MAX_RES_CAP}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-[#f5ead4] border border-[#cbb084] rounded-lg px-3.5 py-2.5 text-[11px] text-[#4a3421] leading-relaxed">
            <strong>Regole di Combattimento:</strong> Critico base 1,5×. Schivata (cap {MAX_DODGE_CAP}%) valida solo su attacchi diretti (no AoE/Genjutsu). Genjutsu: prob. tra 10% e 90% in base a Controllo vs Res. Mentale. Disimpegno Blocco/Fuga proporzionale (Fuga+20)/(Blocco+20).
            <div className="mt-1.5 pt-1.5 border-t border-[#d7c099] text-[#5f452d]">
              <strong>Promozioni:</strong> Chūnin Lv.11 (+{RANK_PROMOTION_POINTS.Chunin} pt, +50 HP, +30 PC) · Jōnin Speciale Lv.36 (+{RANK_PROMOTION_POINTS.JoninSpeciale} pt, +100 HP, +50 PC) · Jōnin Lv.61 (+{RANK_PROMOTION_POINTS.Jonin} pt, +1 PA) · Sannin/Kage Lv.86 (+{RANK_PROMOTION_POINTS.Kage} pt, +1 PM).
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
