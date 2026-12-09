import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { CATEGORIES, CATEGORY_ORDER } from '../constants/presets';
import type { HobbyCategory, HobbyItem, StampLog } from '../types';
import { formatKoreanToday, getLocalDateString } from '../utils/date';
import { StampVisual } from './StampVisual';

interface StampBoardProps {
  hobbies: HobbyItem[];
  logs: StampLog[];
  onStamp: (hobby: HobbyItem) => void;
  onOpenManager: (mode: 'list' | 'create') => void;
}

export const StampBoard: React.FC<StampBoardProps> = ({
  hobbies,
  logs,
  onStamp,
  onOpenManager,
}) => {
  const todayStr = getLocalDateString();
  const todayLabel = formatKoreanToday();
  const [burstingId, setBurstingId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const todayLogs = useMemo(
    () => logs.filter((log) => log.date === todayStr).sort((a, b) => a.timestamp - b.timestamp),
    [logs, todayStr]
  );

  const todayCountsByHobby = useMemo(() => {
    const map: Record<string, number> = {};
    for (const log of todayLogs) {
      map[log.hobbyId] = (map[log.hobbyId] || 0) + 1;
    }
    return map;
  }, [todayLogs]);

  const groupedHobbies = useMemo(() => {
    const sorted = [...hobbies].sort((a, b) => a.order - b.order);
    const groups: { category: HobbyCategory; items: HobbyItem[] }[] = [];
    for (const cat of CATEGORY_ORDER) {
      const items = sorted.filter((h) => h.category === cat);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [hobbies]);

  const handleTapHobby = (hobby: HobbyItem) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(18);
      } catch {
        // Ignore vibrate errors on unsupported browsers
      }
    }
    setBurstingId(hobby.id);
    setBurstKey((prev) => prev + 1);
    onStamp(hobby);
  };

  return (
    <div className="px-4 pt-5 pb-28 space-y-5">
      {/* Top Stationery Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-muted tracking-tight">{todayLabel}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <h1 className="text-[22px] font-bold tracking-tight text-ink font-serif">
              라이프 스탬프 북
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E66E8A]/15 text-[#B94662] border border-[#E66E8A]/25">
              오늘 {todayLogs.length}개
            </span>
          </div>
          <p className="text-[12px] text-muted mt-1">
            해야 할 일 대신, 오늘 내가 즐긴 작은 행복을 쾅 찍어보세요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenManager('list')}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-line text-[12px] font-semibold text-ink shadow-sm hover:bg-[#F5F1EA] active:scale-95 transition"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-muted" />
          취미 관리
        </button>
      </header>

      {/* Today's Stamp Strip */}
      <section
        aria-label="오늘의 도장판"
        className="rounded-2xl bg-white/90 border border-dashed border-[#D5CEC2] p-4 shadow-[0_2px_10px_rgba(44,40,37,0.03)]"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#E66E8A]" />
            <h2 className="text-[13px] font-semibold text-ink">오늘의 도장판 (Ta-da!)</h2>
          </div>
          <span className="text-[11px] font-mono text-muted">
            {todayLogs.length > 0 ? `${todayLogs.length} STAMPS` : 'READY'}
          </span>
        </div>

        {todayLogs.length === 0 ? (
          <div className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2.5">
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  className="w-11 h-11 rounded-full border border-dashed border-[#D8D0C4] bg-paper/70 flex items-center justify-center text-[10px] font-mono text-[#B7AFA3]"
                >
                  {slot + 1}
                </div>
              ))}
            </div>
            <p className="text-[12px] text-muted text-right leading-snug">
              아래 취미 버튼을 누르면
              <br />
              도장이 쾅 찍혀요
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-hide py-1">
            <AnimatePresence initial={false}>
              {todayLogs.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ scale: 2.1, opacity: 0, y: -12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 460,
                    damping: 22,
                    mass: 0.85,
                  }}
                  className="flex flex-col items-center gap-1 shrink-0"
                  title={`${log.title}`}
                >
                  <StampVisual
                    emoji={log.emoji}
                    color={log.color}
                    category={log.category}
                    size="sm"
                    rotation={log.rotation}
                  />
                  <span className="text-[10px] text-muted max-w-[54px] truncate font-medium">
                    {log.title}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* One-Tap Hobby Categories */}
      <section aria-label="취미 스탬프 버튼" className="space-y-5">
        {groupedHobbies.length === 0 ? (
          <div className="rounded-2xl bg-white border border-line p-8 text-center space-y-3">
            <p className="text-[14px] font-semibold text-ink">등록된 취미 버튼이 아직 없어요</p>
            <p className="text-[12px] text-muted">
              나만의 소소한 취미 버튼을 추가해서 스탬프를 모아보세요.
            </p>
            <button
              type="button"
              onClick={() => onOpenManager('create')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ink text-paper text-[13px] font-semibold"
            >
              <Plus className="w-4 h-4" />
              첫 취미 버튼 만들기
            </button>
          </div>
        ) : (
          groupedHobbies.map(({ category, items }) => {
            const meta = CATEGORIES[category];
            return (
              <div key={category} className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <h3 className="text-[13px] font-bold text-ink flex items-center gap-1.5">
                    <span role="img" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <span>{meta.label}</span>
                  </h3>
                  <span className="text-[11px] text-muted">{items.length}개</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {items.map((hobby) => {
                    const countToday = todayCountsByHobby[hobby.id] || 0;
                    const isBursting = burstingId === hobby.id;

                    return (
                      <motion.button
                        key={hobby.id}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleTapHobby(hobby)}
                        className="group relative overflow-hidden flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-line text-left shadow-[0_1px_4px_rgba(44,40,37,0.04)] hover:border-[#C9C0B3] transition-colors"
                      >
                        {/* Subtle Ink Ripple Overlay on Tap */}
                        <AnimatePresence>
                          {isBursting && (
                            <motion.span
                              key={`${hobby.id}-${burstKey}`}
                              initial={{ scale: 0.4, opacity: 0.45 }}
                              animate={{ scale: 2.3, opacity: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.48, ease: 'easeOut' }}
                              onAnimationComplete={() => {
                                setBurstingId((curr) => (curr === hobby.id ? null : curr));
                              }}
                              style={{ backgroundColor: hobby.color }}
                              className="pointer-events-none absolute inset-0 m-auto w-16 h-16 rounded-full"
                            />
                          )}
                        </AnimatePresence>

                        <div className="relative shrink-0">
                          <StampVisual
                            emoji={hobby.emoji}
                            color={hobby.color}
                            category={hobby.category}
                            size="sm"
                            rotation={-6}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-ink leading-snug line-clamp-2 break-keep">
                            {hobby.title}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span
                              style={{ backgroundColor: hobby.color }}
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                            />
                            <span className="text-[10px] text-muted">원탭 찍기</span>
                          </div>
                        </div>

                        {countToday > 0 && (
                          <span
                            style={{
                              backgroundColor: `${hobby.color}1A`,
                              color: hobby.color,
                              borderColor: `${hobby.color}40`,
                            }}
                            className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold border leading-none"
                          >
                            ×{countToday}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Add Custom Hobby Card */}
      <button
        type="button"
        onClick={() => onOpenManager('create')}
        className="w-full py-3.5 px-4 rounded-2xl border border-dashed border-[#CFC7BA] bg-white/50 hover:bg-white text-[13px] font-semibold text-muted hover:text-ink flex items-center justify-center gap-2 transition"
      >
        <Plus className="w-4 h-4" />
        나만의 취미 버튼 추가하기
      </button>
    </div>
  );
};
