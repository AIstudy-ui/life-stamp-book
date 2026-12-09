import { DEFAULT_HOBBIES } from '../constants/presets';
import type { HobbyItem, StampLog } from '../types';

export const HOBBIES_KEY = 'lsb_hobbies';
export const LOGS_KEY = 'lsb_logs';

export function loadHobbies(): HobbyItem[] {
  try {
    const raw = localStorage.getItem(HOBBIES_KEY);
    if (raw === null) {
      localStorage.setItem(HOBBIES_KEY, JSON.stringify(DEFAULT_HOBBIES));
      return DEFAULT_HOBBIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_HOBBIES;
    }
    return parsed as HobbyItem[];
  } catch {
    return DEFAULT_HOBBIES;
  }
}

export function saveHobbies(hobbies: HobbyItem[]): void {
  try {
    localStorage.setItem(HOBBIES_KEY, JSON.stringify(hobbies));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLogs(): StampLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as StampLog[];
  } catch {
    return [];
  }
}

export function saveLogs(logs: StampLog[]): void {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
