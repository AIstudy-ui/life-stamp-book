import type { HobbyCategory, HobbyItem } from '../types';

export interface CategoryMeta {
  id: HobbyCategory;
  label: string;
  shortLabel: string;
  emoji: string;
  defaultColor: string;
}

export const CATEGORY_ORDER: HobbyCategory[] = ['wellness', 'walk', 'beauty', 'travel', 'etc'];

export const CATEGORIES: Record<HobbyCategory, CategoryMeta> = {
  wellness: {
    id: 'wellness',
    label: '요가·운동',
    shortLabel: '요가/운동',
    emoji: '🧘‍♀️',
    defaultColor: '#7C6EE6',
  },
  walk: {
    id: 'walk',
    label: '걷기·산책',
    shortLabel: '걷기',
    emoji: '🚶‍♀️',
    defaultColor: '#2E8B6E',
  },
  beauty: {
    id: 'beauty',
    label: '뷰티·케어',
    shortLabel: '뷰티',
    emoji: '✨',
    defaultColor: '#E66E8A',
  },
  travel: {
    id: 'travel',
    label: '여행·나들이',
    shortLabel: '여행',
    emoji: '✈️',
    defaultColor: '#3B74B8',
  },
  etc: {
    id: 'etc',
    label: '기타',
    shortLabel: '기타',
    emoji: '🏷️',
    defaultColor: '#D99B26',
  },
};

export interface InkSwatch {
  name: string;
  hex: string;
}

export const INK_COLORS: InkSwatch[] = [
  { name: '코랄 레드', hex: '#E66E8A' },
  { name: '포레스트 그린', hex: '#2E8B6E' },
  { name: '라벤더 퍼플', hex: '#7C6EE6' },
  { name: '머스타드 옐로우', hex: '#D99B26' },
  { name: '딥 블루', hex: '#3B74B8' },
  { name: '테라코타', hex: '#D96B43' },
  { name: '플럼 베리', hex: '#A84B7A' },
  { name: '슬레이트 잉크', hex: '#4A5568' },
];

export const EMOJI_CHOICES: string[] = [
  '🧘‍♀️',
  '🤸‍♀️',
  '💪',
  '🩰',
  '🏊‍♀️',
  '🚴‍♀️',
  '🚶‍♀️',
  '👟',
  '🌳',
  '🌿',
  '☀️',
  '🐕',
  '✨',
  '🛁',
  '💆‍♀️',
  '🧴',
  '💅',
  '🕯️',
  '☕',
  '🖼️',
  '🚗',
  '✈️',
  '📷',
  '🧺',
  '📚',
  '✍️',
  '🎧',
  '🍵',
  '🧁',
  '💐',
  '🎬',
  '🎨',
  '🧶',
  '🪴',
  '🛍️',
  '🏷️',
];

export const DEFAULT_HOBBIES: HobbyItem[] = [
  {
    id: 'hobby_1',
    title: '요가 20분',
    emoji: '🧘‍♀️',
    category: 'wellness',
    color: '#7C6EE6',
    order: 1,
  },
  {
    id: 'hobby_2',
    title: '스트레칭',
    emoji: '🤸‍♀️',
    category: 'wellness',
    color: '#7C6EE6',
    order: 2,
  },
  {
    id: 'hobby_3',
    title: '홈트 완료',
    emoji: '💪',
    category: 'wellness',
    color: '#7C6EE6',
    order: 3,
  },
  {
    id: 'hobby_4',
    title: '동네 산책 30분',
    emoji: '🚶‍♀️',
    category: 'walk',
    color: '#2E8B6E',
    order: 4,
  },
  {
    id: 'hobby_5',
    title: '만보 걷기',
    emoji: '👟',
    category: 'walk',
    color: '#2E8B6E',
    order: 5,
  },
  {
    id: 'hobby_6',
    title: '공원 산책',
    emoji: '🌳',
    category: 'walk',
    color: '#2E8B6E',
    order: 6,
  },
  {
    id: 'hobby_7',
    title: '1일 1팩(시트팩)',
    emoji: '✨',
    category: 'beauty',
    color: '#E66E8A',
    order: 7,
  },
  {
    id: 'hobby_8',
    title: '반신욕',
    emoji: '🛁',
    category: 'beauty',
    color: '#E66E8A',
    order: 8,
  },
  {
    id: 'hobby_9',
    title: '괄사 마사지',
    emoji: '💆‍♀️',
    category: 'beauty',
    color: '#E66E8A',
    order: 9,
  },
  {
    id: 'hobby_10',
    title: '새로운 카페 탐방',
    emoji: '☕',
    category: 'travel',
    color: '#3B74B8',
    order: 10,
  },
  {
    id: 'hobby_11',
    title: '전시회 관람',
    emoji: '🖼️',
    category: 'travel',
    color: '#3B74B8',
    order: 11,
  },
  {
    id: 'hobby_12',
    title: '근교 드라이브',
    emoji: '🚗',
    category: 'travel',
    color: '#3B74B8',
    order: 12,
  },
];

export const RECEIPT_QUOTES: Record<HobbyCategory | 'empty' | 'balanced', string> = {
  wellness: '이번 달은 몸과 마음을 돌보는 데 가장 많은 시간을 쓰셨네요!',
  walk: '두 발로 계절의 공기를 천천히 음미한 따뜻한 한 달이었어요.',
  beauty: '나를 아끼고 가꾸는 다정한 의식들이 차곡차곡 쌓였어요.',
  travel: '낯선 공간과 새로운 영감 속에서 반짝이는 순간을 수집했네요!',
  etc: '나만의 고유한 리듬으로 소소한 취향을 채워낸 멋진 달이에요.',
  balanced: '몸과 마음, 그리고 일상의 여유가 조화롭게 어우러진 한 달이에요!',
  empty: '아직 찍힌 스탬프가 없어요. 오늘 첫 번째 작은 행복을 찍어볼까요?',
};
