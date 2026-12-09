import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { StampLog } from '../types';

interface UndoToastProps {
  log: StampLog | null;
  onUndo: (logId: string) => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({ log, onUndo }) => {
  return (
    <div className="fixed bottom-[76px] left-1/2 -translate-x-1/2 w-full max-w-[448px] px-4 z-40 pointer-events-none">
      <AnimatePresence mode="wait">
        {log && (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto relative overflow-hidden rounded-2xl bg-ink text-paper shadow-lg border border-white/10"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-lg shrink-0" role="img" aria-hidden="true">
                  {log.emoji}
                </span>
                <p className="text-[13px] font-medium truncate">
                  <span className="font-semibold">‘{log.title}’</span> 스탬프 쾅!
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUndo(log.id)}
                className="inline-flex items-center gap-1 shrink-0 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-[12px] font-semibold text-[#FFD6DF] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                실행 취소
              </button>
            </div>
            <motion.div
              key={`${log.id}-bar`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3, ease: 'linear' }}
              style={{ originX: 0, backgroundColor: log.color }}
              className="h-[3px] w-full"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
