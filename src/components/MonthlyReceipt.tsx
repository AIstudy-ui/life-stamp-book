import React, { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Check, ChevronLeft, ChevronRight, Download, Loader2, Sparkles } from 'lucide-react';
import { CATEGORIES, CATEGORY_ORDER, RECEIPT_QUOTES } from '../constants/presets';
import type { HobbyCategory, StampLog } from '../types';
import {
  formatKoreanToday,
  formatReceiptMonth,
  getYearMonth,
  shiftYearMonth,
} from '../utils/date';
import { StampVisual } from './StampVisual';

interface MonthlyReceiptProps {
  logs: StampLog[];
}

interface HobbySummary {
  key: string;
  title: string;
  emoji: string;
  category: HobbyCategory;
  color: string;
  count: number;
}

function ReceiptEdgeSvg({ flip = false }: { flip?: boolean }) {
  const teeth = Array.from({ length: 24 }, (_, i) => {
    const x1 = i * 16;
    const xMid = x1 + 8;
    const x2 = x1 + 16;
    return flip
      ? `L${xMid},0 L${x2},10`
      : `L${xMid},10 L${x2},0`;
  }).join(' ');

  const d = flip
    ? `M0,10 ${teeth} L384,0 L0,0 Z`
    : `M0,10 L0,0 ${teeth} L384,10 Z`;

  return (
    <svg
      viewBox="0 0 384 10"
      preserveAspectRatio="none"
      className="w-full h-[10px] block"
      aria-hidden="true"
    >
      <path d={d} fill="#FFFFFF" />
    </svg>
  );
}

function BarcodeSvg({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const result: { x: number; w: number }[] = [];
    let x = 2;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let i = 0; i < 42; i++) {
      hash ^= i + 17;
      hash = Math.imul(hash, 16777619);
      const w = (Math.abs(hash) % 3) + 1;
      const gap = (Math.abs(hash >> 3) % 2) + 1.5;
      result.push({ x, w });
      x += w + gap;
    }
    return { bars: result, totalWidth: Math.ceil(x + 2) };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${bars.totalWidth} 36`}
      className="w-56 h-9 mx-auto"
      aria-hidden="true"
    >
      {bars.bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={0} width={bar.w} height={36} fill="#2C2825" />
      ))}
    </svg>
  );
}

export const MonthlyReceipt: React.FC<MonthlyReceiptProps> = ({ logs }) => {
  const currentYm = getYearMonth();
  const [activeYm, setActiveYm] = useState<string>(currentYm);
  const [exportState, setExportState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const receiptRef = useRef<HTMLDivElement>(null);

  const monthLogs = useMemo(
    () => logs.filter((log) => log.date.startsWith(activeYm)),
    [logs, activeYm]
  );

  const activeDaysCount = useMemo(
    () => new Set(monthLogs.map((l) => l.date)).size,
    [monthLogs]
  );

  const hobbySummaries = useMemo(() => {
    const map = new Map<string, HobbySummary>();
    for (const log of monthLogs) {
      const key = `${log.hobbyId}::${log.title}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          title: log.title,
          emoji: log.emoji,
          category: log.category,
          color: log.color,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [monthLogs]);

  const categoryBreakdown = useMemo(() => {
    const total = monthLogs.length;
    if (total === 0) return [];
    const counts: Record<HobbyCategory, number> = {
      wellness: 0,
      walk: 0,
      beauty: 0,
      travel: 0,
      etc: 0,
    };
    for (const log of monthLogs) {
      counts[log.category] += 1;
    }
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      meta: CATEGORIES[cat],
      count: counts[cat],
      pct: Math.round((counts[cat] / total) * 100),
    }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [monthLogs]);

  const summaryQuote = useMemo(() => {
    if (monthLogs.length === 0) return RECEIPT_QUOTES.empty;
    if (categoryBreakdown.length >= 2 && categoryBreakdown[0].count === categoryBreakdown[1].count) {
      return RECEIPT_QUOTES.balanced;
    }
    return RECEIPT_QUOTES[categoryBreakdown[0].category];
  }, [monthLogs.length, categoryBreakdown]);

  const bestHobby = hobbySummaries[0] || null;
  const maxHobbyCount = bestHobby ? bestHobby.count : 1;
  const serialCode = `LSB-${activeYm.replace('-', '')}-${String(monthLogs.length).padStart(4, '0')}`;

  const handleDownloadPng = async () => {
    if (!receiptRef.current || exportState === 'saving') return;
    setExportState('saving');

    const baseOptions = {
      pixelRatio: 2.5,
      cacheBust: true,
      backgroundColor: '#FAF8F5',
    };

    try {
      let dataUrl: string;
      try {
        dataUrl = await toPng(receiptRef.current, baseOptions);
      } catch {
        dataUrl = await toPng(receiptRef.current, {
          ...baseOptions,
          skipFonts: true,
        });
      }

      const link = document.createElement('a');
      link.download = `life-stamp-receipt-${activeYm}.png`;
      link.href = dataUrl;
      link.click();

      setExportState('saved');
      window.setTimeout(() => setExportState('idle'), 2400);
    } catch {
      setExportState('error');
      window.setTimeout(() => setExportState('idle'), 2600);
    }
  };

  return (
    <div className="px-4 pt-5 pb-28 space-y-4">
      {/* Header & Month Selector */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-ink font-serif">
            월간 취향 영수증
          </h1>
          <p className="text-[12px] text-muted mt-0.5">
            한 달 동안 수집한 나의 취향을 영수증으로 보관하세요
          </p>
        </div>

        <div className="inline-flex items-center rounded-xl bg-white border border-line shadow-sm shrink-0">
          <button
            type="button"
            onClick={() => setActiveYm((prev) => shiftYearMonth(prev, -1))}
            aria-label="이전 달 영수증"
            className="p-2 text-muted hover:text-ink transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 text-[13px] font-mono font-semibold text-ink tabular-nums">
            {formatReceiptMonth(activeYm)}
          </span>
          <button
            type="button"
            onClick={() => setActiveYm((prev) => shiftYearMonth(prev, 1))}
            aria-label="다음 달 영수증"
            className="p-2 text-muted hover:text-ink transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Printable PNG Area */}
      <div
        ref={receiptRef}
        className="p-3 rounded-2xl bg-[#FAF8F5]"
      >
        <div className="drop-shadow-[0_6px_18px_rgba(44,40,37,0.08)]">
          <ReceiptEdgeSvg />

          <article className="bg-white px-5 py-6 text-ink space-y-5">
            {/* Receipt Header */}
            <div className="text-center border-b border-dashed border-[#D5CEC2] pb-4 space-y-1.5">
              <p className="font-mono text-[11px] tracking-[0.22em] text-muted">
                TA-DA ARCHIVE STORE
              </p>
              <h2 className="font-mono text-[19px] font-semibold tracking-wider text-ink">
                LIFE STAMP RECEIPT
              </h2>
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-muted">
                <span>MONTH: {formatReceiptMonth(activeYm)}</span>
                <span>ISSUED: {formatKoreanToday().slice(0, 11)}</span>
              </div>
            </div>

            {/* Totals Row */}
            <div className="grid grid-cols-2 gap-2 py-2 border-b border-dashed border-[#D5CEC2] font-mono">
              <div className="rounded-xl bg-[#FAF8F5] px-3 py-2.5">
                <p className="text-[10px] text-muted">TOTAL STAMPS</p>
                <p className="text-[20px] font-semibold text-ink mt-0.5 tabular-nums">
                  {monthLogs.length}
                  <span className="text-[12px] font-sans font-medium text-muted ml-1">개</span>
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF8F5] px-3 py-2.5">
                <p className="text-[10px] text-muted">ACTIVE DAYS</p>
                <p className="text-[20px] font-semibold text-ink mt-0.5 tabular-nums">
                  {activeDaysCount}
                  <span className="text-[12px] font-sans font-medium text-muted ml-1">일</span>
                </p>
              </div>
            </div>

            {monthLogs.length === 0 ? (
              <div className="py-8 text-center space-y-2 border-b border-dashed border-[#D5CEC2]">
                <p className="text-2xl">🧾</p>
                <p className="text-[13px] font-semibold text-ink">
                  {formatReceiptMonth(activeYm)} 스탬프 기록이 비어 있어요
                </p>
                <p className="text-[12px] text-muted leading-relaxed">{summaryQuote}</p>
              </div>
            ) : (
              <>
                {/* Best Hobby Highlight */}
                {bestHobby && (
                  <div
                    style={{
                      borderColor: `${bestHobby.color}55`,
                      backgroundColor: `${bestHobby.color}0D`,
                    }}
                    className="rounded-2xl border p-3.5 flex items-center gap-3.5"
                  >
                    <StampVisual
                      emoji={bestHobby.emoji}
                      color={bestHobby.color}
                      category={bestHobby.category}
                      size="md"
                      rotation={-8}
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        style={{ color: bestHobby.color }}
                        className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold uppercase tracking-wider"
                      >
                        <Sparkles className="w-3 h-3" />
                        BEST HOBBY #1
                      </span>
                      <p className="text-[15px] font-bold text-ink truncate mt-0.5">
                        {bestHobby.title}
                      </p>
                      <p className="text-[12px] text-muted font-mono mt-0.5">
                        ×{bestHobby.count} ·{' '}
                        {Math.round((bestHobby.count / monthLogs.length) * 100)}% of month
                      </p>
                    </div>
                  </div>
                )}

                {/* Itemized Hobby Breakdown */}
                <div className="space-y-2.5 border-b border-dashed border-[#D5CEC2] pb-4">
                  <div className="flex items-center justify-between text-[10px] font-mono text-muted tracking-wider">
                    <span>ITEMIZED STAMPS</span>
                    <span>QTY</span>
                  </div>

                  <ul className="space-y-2.5">
                    {hobbySummaries.map((item) => {
                      const ratioPct = Math.max(8, Math.round((item.count / maxHobbyCount) * 100));
                      return (
                        <li key={item.key} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[13px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <span role="img" aria-hidden="true">
                                {item.emoji}
                              </span>
                              <span className="font-medium text-ink truncate">{item.title}</span>
                            </div>
                            <span className="font-mono font-semibold text-ink shrink-0 tabular-nums">
                              ×{item.count}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#F3EFE8] overflow-hidden">
                            <div
                              style={{ width: `${ratioPct}%`, backgroundColor: item.color }}
                              className="h-full rounded-full"
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Category Ratio Bar */}
                <div className="space-y-2.5 border-b border-dashed border-[#D5CEC2] pb-4">
                  <p className="text-[10px] font-mono text-muted tracking-wider">
                    CATEGORY BALANCE
                  </p>
                  <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F3EFE8]">
                    {categoryBreakdown.map((seg) => (
                      <div
                        key={seg.category}
                        style={{
                          width: `${(seg.count / monthLogs.length) * 100}%`,
                          backgroundColor: seg.meta.defaultColor,
                        }}
                        title={`${seg.meta.label} ${seg.pct}%`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                    {categoryBreakdown.map((seg) => (
                      <div key={seg.category} className="inline-flex items-center gap-1.5 text-[11px]">
                        <span
                          style={{ backgroundColor: seg.meta.defaultColor }}
                          className="w-2 h-2 rounded-full"
                        />
                        <span className="text-ink font-medium">{seg.meta.shortLabel}</span>
                        <span className="font-mono text-muted">{seg.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Editorial Quote & Barcode */}
            <div className="text-center space-y-4 pt-1">
              <p className="font-serif text-[13px] leading-relaxed text-ink/90 px-2">
                “{summaryQuote}”
              </p>

              <div className="space-y-1.5 pt-1">
                <BarcodeSvg seed={serialCode} />
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted">
                  {serialCode}
                </p>
                <p className="font-mono text-[10px] text-muted/80">
                  THANK YOU FOR COLLECTING LITTLE JOYS
                </p>
              </div>
            </div>
          </article>

          <ReceiptEdgeSvg flip />
        </div>
      </div>

      {/* Save PNG Action */}
      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={exportState === 'saving'}
        className="w-full py-3.5 px-4 rounded-2xl bg-ink hover:bg-[#3A3531] active:scale-[0.99] text-paper text-[14px] font-semibold flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
      >
        {exportState === 'saving' ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            영수증 이미지 생성 중...
          </>
        ) : exportState === 'saved' ? (
          <>
            <Check className="w-4 h-4 text-[#8CE0B8]" />
            PNG 이미지로 저장되었어요!
          </>
        ) : exportState === 'error' ? (
          <>
            <Download className="w-4 h-4" />
            저장에 실패했어요. 다시 시도해주세요
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            이미지로 저장하기 (PNG)
          </>
        )}
      </button>
    </div>
  );
};
