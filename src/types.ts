export type HobbyCategory = 'wellness' | 'walk' | 'beauty' | 'travel' | 'etc';

export interface HobbyItem {
  id: string;
  title: string;
  emoji: string;
  category: HobbyCategory;
  color: string;
  order: number;
}

export interface StampLog {
  id: string;
  hobbyId: string;
  title: string;
  emoji: string;
  category: HobbyCategory;
  color: string;
  date: string; // YYYY-MM-DD (local time)
  timestamp: number;
  rotation: number; // -15 ~ +15 deg
}

export type TabId = 'board' | 'book' | 'receipt';
