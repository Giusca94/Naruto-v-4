import React, { useEffect, useMemo, useState } from 'react';
import { getAreaCells, getJutsuAreaSpec, inferJutsuRangeCells } from '../game/jutsus';
import type { JutsuAreaSpec, JutsuDef } from '../game/types';

const GRID_SIZE = 13;
const CENTER = 6; // Radius 6 in every direction (0..12)

// Exact same isometric ratio as TacticalArena.tsx (HALF_W:HALF_H = 28:15)
const HALF_W = 10.5;
const HALF_H = 5.625;
const VIEW_W = 284;
const VIEW_H = 158;
const ORIGIN_X = VIEW_W / 2;
const ORIGIN_Y = (VIEW_H - (GRID_SIZE - 1) * 2 * HALF_H) / 2;

function isoX(gx: number, gy: number): number {
  return ORIGIN_X + (gx - gy) * HALF_W;
}

function isoY(gx: number, gy: number): number {
  return ORIGIN_Y + (gx + gy) * HALF_H;
}

function diamondPoints(cx: number, cy: number): string {
  return `${cx},${cy - HALF_H} ${cx + HALF_W},${cy} ${cx},${cy + HALF_H} ${cx - HALF_W},${cy}`;
}

const AREA_SHAPE_LABELS: Record<JutsuAreaSpec['shape'], string> = {
  SINGLE: 'Singolo',
  LINEA: 'Linea',
  LINEA_PERP: 'Linea Perp.',
  CROCE: 'Croce',
  ROMBO: 'Rombo',
  ANELLO: 'Anello',
  CONO_GRADINI: 'Cono',
};

function LegendDiamond({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <svg viewBox="0 0 14 9" className="w-3 h-2 shrink-0" aria-hidden="true">
      <polygon points="7,0.6 13.2,4.5 7,8.4 0.8,4.5" fill={fill} stroke={stroke} strokeWidth="1.2" />
    </svg>
  );
}

interface RangeMiniGridProps {
  jutsu: JutsuDef;
  compact?: boolean;
}

export const RangeMiniGrid: React.FC<RangeMiniGridProps> = ({ jutsu, compact = false }) => {
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setHoverCell(null);
  }, [jutsu.id]);

  const rng = useMemo(() => inferJutsuRangeCells(jutsu), [jutsu]);
  const areaSpec: JutsuAreaSpec = useMemo(
    () => getJutsuAreaSpec(jutsu) || { shape: 'SINGLE', radiusCells: 0 },
    [jutsu]
  );

  const caster = { x: CENTER, y: CENTER };

  const defaultTarget = useMemo(() => {
    if (rng.max === 0) return caster;
    const step = Math.max(rng.min, Math.min(rng.max, 2));
    return { x: Math.min(GRID_SIZE - 1, CENTER + step), y: CENTER };
  }, [rng.min, rng.max]);

  const activeTarget = hoverCell || defaultTarget;

  const aoeSet = useMemo(() => {
    const out = new Set<string>();
    const list = getAreaCells(caster, activeTarget, areaSpec, GRID_SIZE, GRID_SIZE);
    list.forEach((p) => out.add(`${p.x},${p.y}`));
    return out;
  }, [activeTarget, areaSpec]);

  const cells = useMemo(() => {
    const arr: Array<{ x: number; y: number; dist: number }> = [];
    // Painter's order matching isometric depth (gx + gy)
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        arr.push({ x, y, dist: Math.abs(x - CENTER) + Math.abs(y - CENTER) });
      }
    }
    arr.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);
    return arr;
  }, []);

  const hasMinBlindSpot = rng.min > 1;
  const shapeLabel = AREA_SHAPE_LABELS[areaSpec.shape] || 'Singolo';
  const showAreaLegend = areaSpec.shape !== 'SINGLE' ? `${shapeLabel} (r${areaSpec.radiusCells})` : 'Singolo';

  return (
    <div className="flex flex-col items-center gap-1 select-none w-full">
      <div
        className={`w-full rounded-lg bg-[#0d121a] border border-slate-700/80 overflow-hidden flex items-center justify-center ${
          compact ? 'px-1 py-1' : 'px-1.5 py-1.5'
        }`}
        onMouseLeave={() => setHoverCell(null)}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={compact ? 'w-full max-w-[260px] h-auto block' : 'w-full max-w-[300px] h-auto block'}
          role="img"
          aria-label={`Griglia isometrica 13×13 portata ${rng.min}–${rng.max} area ${showAreaLegend}`}
        >
          {cells.map(({ x, y, dist }) => {
            const cx = isoX(x, y);
            const cy = isoY(x, y);
            const isCaster = x === CENTER && y === CENTER;
            const inRange = dist >= rng.min && dist <= rng.max;
            const inBlindSpot = !isCaster && dist > 0 && dist < rng.min;
            const inAoe = aoeSet.has(`${x},${y}`);
            const isHovered = hoverCell?.x === x && hoverCell?.y === y;

            let fill = '#131924';
            let stroke = '#253042';
            let strokeWidth = 0.6;

            if (isCaster) {
              fill = '#f8fafc';
              stroke = '#ffffff';
              strokeWidth = 1.2;
            } else if (inAoe && (hoverCell !== null || areaSpec.shape !== 'SINGLE' || inRange)) {
              fill = isHovered ? '#fb923c' : '#f97316';
              stroke = '#fed7aa';
              strokeWidth = 0.95;
            } else if (inRange) {
              fill = 'rgba(14, 165, 233, 0.52)';
              stroke = '#38bdf8';
              strokeWidth = 0.8;
            } else if (inBlindSpot) {
              fill = 'rgba(15, 23, 42, 0.92)';
              stroke = '#334155';
              strokeWidth = 0.65;
            }

            return (
              <g key={`${x},${y}`}>
                <polygon
                  points={diamondPoints(cx, cy)}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  className={inRange ? 'cursor-crosshair transition-colors duration-75' : 'transition-colors duration-75'}
                  onMouseEnter={() => {
                    if (inRange) setHoverCell({ x, y });
                  }}
                >
                  <title>
                    {isCaster
                      ? 'Ninja (lanciatore)'
                      : inRange
                      ? `Distanza: ${dist} caselle`
                      : inBlindSpot
                      ? `Troppo vicino (min. ${rng.min})`
                      : `Fuori portata (dist. ${dist})`}
                  </title>
                </polygon>
                {inBlindSpot && !inAoe && (
                  <line
                    x1={cx - 3.2}
                    y1={cy - 1.5}
                    x2={cx + 3.2}
                    y2={cy + 1.5}
                    stroke="#475569"
                    strokeWidth={0.7}
                    className="pointer-events-none"
                  />
                )}
                {isCaster && (
                  <text
                    x={cx}
                    y={cy + 2.4}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="6.6"
                    fontWeight="800"
                    className="pointer-events-none"
                  >
                    N
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[9.5px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <LegendDiamond fill="rgba(14,165,233,0.58)" stroke="#38bdf8" />
          <span>Portata {rng.min}–{rng.max}</span>
        </span>
        {hasMinBlindSpot && (
          <span className="inline-flex items-center gap-1">
            <LegendDiamond fill="#0f172a" stroke="#475569" />
            <span>Zona morta (&lt;{rng.min})</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <LegendDiamond fill="#f97316" stroke="#fed7aa" />
          <span>Area: {showAreaLegend}</span>
        </span>
        <span className="text-slate-500 font-mono-num">13×13</span>
      </div>
    </div>
  );
};
