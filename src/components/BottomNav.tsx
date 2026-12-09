import React from 'react';
import { BookOpen, ReceiptText, Stamp } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'board', label: '스탬프 찍기', icon: Stamp },
  { id: 'book', label: '스탬프 북', icon: BookOpen },
  { id: 'receipt', label: '취향 영수증', icon: ReceiptText },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  return (
    <nav
      aria-label="하단 내비게이션"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-line safe-bottom"
    >
      <div className="grid grid-cols-3 h-16 px-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl mx-1 my-1 transition-colors ${
                isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
              }`}
            >
              {isActive && (
                <span className="absolute top-1 w-8 h-0.5 rounded-full bg-[#E66E8A]" />
              )}
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              <span className="text-[11px] tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
