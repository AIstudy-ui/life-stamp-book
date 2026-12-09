import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BottomNav } from './components/BottomNav';
import { HobbyManagerModal } from './components/HobbyManagerModal';
import { MonthlyReceipt } from './components/MonthlyReceipt';
import { StampBoard } from './components/StampBoard';
import { StampBook } from './components/StampBook';
import { UndoToast } from './components/UndoToast';
import type { HobbyItem, StampLog, TabId } from './types';
import { getLocalDateString, randomStampRotation } from './utils/date';
import { loadHobbies, loadLogs, saveHobbies, saveLogs } from './utils/storage';

export function App() {
  const [hobbies, setHobbies] = useState<HobbyItem[]>(() => loadHobbies());
  const [logs, setLogs] = useState<StampLog[]>(() => loadLogs());
  const [activeTab, setActiveTab] = useState<TabId>('board');

  const [undoLog, setUndoLog] = useState<StampLog | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const [managerOpen, setManagerOpen] = useState(false);
  const [managerMode, setManagerMode] = useState<'list' | 'create'>('list');

  useEffect(() => {
    saveHobbies(hobbies);
  }, [hobbies]);

  useEffect(() => {
    saveLogs(logs);
  }, [logs]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleStamp = useCallback((hobby: HobbyItem) => {
    const now = Date.now();
    const newLog: StampLog = {
      id: `log_${now}_${Math.random().toString(36).slice(2, 6)}`,
      hobbyId: hobby.id,
      title: hobby.title,
      emoji: hobby.emoji,
      category: hobby.category,
      color: hobby.color,
      date: getLocalDateString(new Date(now)),
      timestamp: now,
      rotation: randomStampRotation(),
    };

    setLogs((prev) => [...prev, newLog]);
    setUndoLog(newLog);

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setUndoLog(null);
      undoTimerRef.current = null;
    }, 3000);
  }, []);

  const handleUndo = useCallback((logId: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== logId));
    setUndoLog((curr) => (curr?.id === logId ? null : curr));
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  const handleDeleteLog = useCallback((logId: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== logId));
    setUndoLog((curr) => (curr?.id === logId ? null : curr));
  }, []);

  const handleOpenManager = useCallback((mode: 'list' | 'create') => {
    setManagerMode(mode);
    setManagerOpen(true);
  }, []);

  return (
    <div className="min-h-dvh bg-desk flex justify-center">
      <div className="relative w-full max-w-[480px] min-h-dvh bg-paper paper-bg shadow-[0_0_40px_rgba(44,40,37,0.08)] border-x border-line">
        <main>
          <AnimatePresence mode="wait">
            {activeTab === 'board' && (
              <motion.div
                key="board"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <StampBoard
                  hobbies={hobbies}
                  logs={logs}
                  onStamp={handleStamp}
                  onOpenManager={handleOpenManager}
                />
              </motion.div>
            )}

            {activeTab === 'book' && (
              <motion.div
                key="book"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <StampBook logs={logs} onDeleteLog={handleDeleteLog} />
              </motion.div>
            )}

            {activeTab === 'receipt' && (
              <motion.div
                key="receipt"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <MonthlyReceipt logs={logs} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <UndoToast log={undoLog} onUndo={handleUndo} />
        <BottomNav activeTab={activeTab} onChange={setActiveTab} />

        <HobbyManagerModal
          isOpen={managerOpen}
          initialMode={managerMode}
          hobbies={hobbies}
          onClose={() => setManagerOpen(false)}
          onSaveHobbies={setHobbies}
        />
      </div>
    </div>
  );
}

export default App;
