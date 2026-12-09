import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_ORDER } from '../constants/presets';
import type { HobbyCategory, StampLog } from '../types';
import {
  formatKoreanDateLabel,
  formatKoreanMonth,
  formatKoreanTime,
  getLocalDateString,
  getMonthCalendarCells,
  getYearMonth,
  parseYearMonth,
  shiftYearMonth,
} from '../utils/date';
import { StampVisual } from './StampVisual';

interface StampBookProps {
  logs: StampLog[];
  onDeleteLog: (logId: string) => void;
}

type CategoryFilter = 'all' | HobbyCategory;

const WEEKDAY_HEADERS = ['일', '월', '화', '수', '목', '금', '토'];

export const StampBook: React.FC<StampBookProps> = ({ logs, onDeleteLog }) => {
  const currentMonthYm = getYearMonth();
  const todayStr = getLocalDateString();

  const [activeYm, setActiveYm] = useState<string>(currentMonthYm);
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const { year, month } = parseYearMonth(activeYm);
  const cells = useMemo(() => getMonthCalendarCells(year, month), [year, month]);

  const monthLogs = useMemo(() => {
    return logs.filter((log) => {
      if (!log.date.startsWith(activeYm)) return false;
      if (filter !== 'all' && log.category !== filter) return false;
      return true;
    });
  }, [logs, activeYm, filter]);

  const logsByDate = useMemo(() => {
    const map: Record<string, StampLog[]> = {};
    for (const log of monthLogs) {
      if (!map[log.date]) map[log.date] = [];
      map[log.date].push(log);
    }
    for (const dateKey of Object.keys(map)) {
      map[dateKey].sort((a, b) => a.timestamp - b.timestamp);
    }
    return map;
  }, [monthLogs]);

  const handleChangeMonth = (delta: number) => {
    const nextYm = shiftYearMonth(activeYm, delta);
    setActiveYm(nextYm);
    if (nextYm === currentMonthYm) {
      setSelectedDate(todayStr);
    } else {
      setSelectedDate(`${nextYm}-01`);
    }
  };

  const selectedDayLogs = logsByDate[selectedDate] || [];

  return (
    <div className="px-4 pt-5 pb-28 space-y-4">
      {/* Header & Month Navigation */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-ink font-serif">
            나의 스탬프 북
          </h1>
          <p className="text-[12px] text-muted mt-0.5">
            이번 페이지에 <strong className="text-ink">{monthLogs.length}개</strong>의 도장이
            모였어요
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {activeYm !== currentMonthYm && (
            <button
              type="button"
              onClick={() => {
                setActiveYm(currentMonthYm);
                setSelectedDate(todayStr);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#E66E8A]/15 text-[#B94662] text-[11px] font-semibold"
            >
              이번 달
            </button>
          )}
          <div className="inline-flex items-center rounded-xl bg-white border border-line shadow-sm">
            <button
              type="button"
              onClick={() => handleChangeMonth(-1)}
              aria-label="이전 달"
              className="p-2 text-muted hover:text-ink transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-[13px] font-bold text-ink tabular-nums">
              {formatKoreanMonth(activeYm)}
            </span>
            <button
              type="button"
              onClick={() => handleChangeMonth(1)}
              aria-label="다음 달"
              className="p-2 text-muted hover:text-ink transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="카테고리 필터"
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          onClick={() => setFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition ${
            filter === 'all'
              ? 'bg-ink text-paper border-ink'
              : 'bg-white text-muted border-line hover:text-ink'
          }`}
        >
          전체
        </button>
        {CATEGORY_ORDER.map((cat) => {
          const meta = CATEGORIES[cat];
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(cat)}
              className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition ${
                active
                  ? 'bg-ink text-paper border-ink'
                  : 'bg-white text-muted border-line hover:text-ink'
              }`}
            >
              <span role="img" aria-hidden="true">
                {meta.emoji}
              </span>
              <span>{meta.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Calendar Card */}
      <section
        aria-label="월간 스탬프 캘린더"
        className="rounded-2xl bg-white border border-line p-3 shadow-[0_2px_10px_rgba(44,40,37,0.03)]"
      >
        <div className="grid grid-cols-7 mb-2">
          {WEEKDAY_HEADERS.map((wd, idx) => (
            <div
              key={wd}
              className={`text-center text-[11px] font-semibold py-1 ${
                idx === 0 ? 'text-[#C95C6E]' : idx === 6 ? 'text-[#4C78A8]' : 'text-muted'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell.dateStr || cell.day === null) {
              return <div key={`blank-${idx}`} className="h-[62px]" />;
            }

            const dayLogs = logsByDate[cell.dateStr] || [];
            const isSelected = selectedDate === cell.dateStr;
            const isToday = cell.dateStr === todayStr;
            const firstLog = dayLogs[0];
            const secondLog = dayLogs[1];

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => setSelectedDate(cell.dateStr!)}
                aria-label={`${cell.dateStr} 스탬프 ${dayLogs.length}개`}
                className={`relative h-[62px] rounded-xl flex flex-col items-center justify-start pt-1.5 transition border ${
                  isSelected
                    ? 'bg-[#FAF3EC] border-[#D96B43] ring-1 ring-[#D96B43]/30'
                    : isToday
                      ? 'bg-paper border-[#D5CEC2]'
                      : 'bg-transparent border-transparent hover:bg-paper/70'
                }`}
              >
                <span
                  className={`text-[11px] leading-none font-medium tabular-nums ${
                    isToday
                      ? 'px-1.5 py-0.5 rounded-full bg-ink text-paper font-bold'
                      : cell.dayOfWeek === 0
                        ? 'text-[#C95C6E]'
                        : cell.dayOfWeek === 6
                          ? 'text-[#4C78A8]'
                          : 'text-ink/80'
                  }`}
                >
                  {cell.day}
                </span>

                <div className="relative flex-1 w-full flex items-center justify-center mt-0.5">
                  {firstLog && (
                    <div className="relative flex items-center justify-center">
                      {secondLog && (
                        <div className="absolute -left-1.5 -top-0.5 opacity-60 scale-90">
                          <StampVisual
                            emoji={secondLog.emoji}
                            color={secondLog.color}
                            category={secondLog.category}
                            size="xs"
                            rotation={secondLog.rotation}
                          />
                        </div>
                      )}
                      <div className="relative z-10">
                        <StampVisual
                          emoji={firstLog.emoji}
                          color={firstLog.color}
                          category={firstLog.category}
                          size="xs"
                          rotation={firstLog.rotation}
                        />
                      </div>
                      {dayLogs.length > 1 && (
                        <span className="absolute -bottom-1 -right-2 z-20 px-1 min-w-[15px] h-[15px] rounded-full bg-ink text-paper text-[9px] font-mono font-bold flex items-center justify-center leading-none shadow-sm">
                          {dayLogs.length}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Detail Card */}
      <section
        aria-label="선택한 날짜 스탬프 상세"
        className="rounded-2xl bg-white border border-line p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-ink">
            {selectedDate.startsWith(activeYm)
              ? formatKoreanDateLabel(selectedDate)
              : formatKoreanMonth(activeYm)}
          </h2>
          <span className="text-[11px] font-mono text-muted">
            {selectedDayLogs.length} STAMP{selectedDayLogs.length === 1 ? '' : 'S'}
          </span>
        </div>

        {selectedDayLogs.length === 0 ? (
          <p className="text-[12px] text-muted py-4 text-center border border-dashed border-line rounded-xl bg-paper/50">
            이 날에는 아직 찍힌 스탬프가 없어요.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {selectedDayLogs.map((log) => {
              const catMeta = CATEGORIES[log.category];
              return (
                <li key={log.id} className="py-2.5 first:pt-1 last:pb-1 flex items-center gap-3">
                  <StampVisual
                    emoji={log.emoji}
                    color={log.color}
                    category={log.category}
                    size="sm"
                    rotation={log.rotation}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink truncate">{log.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        style={{ color: log.color }}
                        className="text-[11px] font-semibold"
                      >
                        {catMeta.label}
                      </span>
                      <span className="text-[11px] text-muted">
                        · {formatKoreanTime(log.timestamp)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    aria-label={`${log.title} 스탬프 삭제`}
                    className="p-2 rounded-lg text-muted hover:text-[#C95C6E] hover:bg-[#C95C6E]/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
