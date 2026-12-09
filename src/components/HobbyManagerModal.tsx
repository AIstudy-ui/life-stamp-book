import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  EMOJI_CHOICES,
  INK_COLORS,
} from '../constants/presets';
import type { HobbyCategory, HobbyItem } from '../types';
import { StampVisual } from './StampVisual';

interface HobbyManagerModalProps {
  isOpen: boolean;
  initialMode: 'list' | 'create';
  hobbies: HobbyItem[];
  onClose: () => void;
  onSaveHobbies: (next: HobbyItem[]) => void;
}

export const HobbyManagerModal: React.FC<HobbyManagerModalProps> = ({
  isOpen,
  initialMode,
  hobbies,
  onClose,
  onSaveHobbies,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('🧘‍♀️');
  const [category, setCategory] = useState<HobbyCategory>('wellness');
  const [color, setColor] = useState('#7C6EE6');
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setEmoji('🧘‍♀️');
    setCategory('wellness');
    setColor('#7C6EE6');
    setErrorMsg('');
  };

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDeleteId(null);
    if (initialMode === 'create') {
      resetForm();
      setViewMode('form');
    } else {
      setViewMode('list');
    }
  }, [isOpen, initialMode]);

  const sortedHobbies = [...hobbies].sort((a, b) => a.order - b.order);

  const startCreate = () => {
    resetForm();
    setViewMode('form');
  };

  const startEdit = (hobby: HobbyItem) => {
    setEditingId(hobby.id);
    setTitle(hobby.title);
    setEmoji(hobby.emoji);
    setCategory(hobby.category);
    setColor(hobby.color);
    setErrorMsg('');
    setViewMode('form');
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedHobbies.length) return;
    const copy = [...sortedHobbies];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((item, idx) => ({ ...item, order: idx + 1 }));
    onSaveHobbies(reordered);
  };

  const handleDelete = (id: string) => {
    const remaining = sortedHobbies
      .filter((h) => h.id !== id)
      .map((item, idx) => ({ ...item, order: idx + 1 }));
    onSaveHobbies(remaining);
    setConfirmDeleteId(null);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setErrorMsg('취미 이름을 입력해 주세요 (최대 15자).');
      return;
    }
    const cleanEmoji = emoji.trim() || CATEGORIES[category].emoji;

    if (editingId) {
      const updated = sortedHobbies.map((item) =>
        item.id === editingId
          ? { ...item, title: trimmed, emoji: cleanEmoji, category, color }
          : item
      );
      onSaveHobbies(updated);
    } else {
      const nextOrder =
        sortedHobbies.length > 0 ? Math.max(...sortedHobbies.map((h) => h.order)) + 1 : 1;
      const newHobby: HobbyItem = {
        id: `hobby_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        title: trimmed,
        emoji: cleanEmoji,
        category,
        color,
        order: nextOrder,
      };
      onSaveHobbies([...sortedHobbies, newHobby]);
    }

    setViewMode('list');
    resetForm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="나만의 취미 버튼 관리"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet / Modal */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative w-full max-w-[480px] max-h-[88dvh] bg-paper rounded-t-3xl sm:rounded-3xl border border-line shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-line shrink-0">
              <div>
                <h2 className="text-[16px] font-bold text-ink">
                  {viewMode === 'list'
                    ? '취미 버튼 관리'
                    : editingId
                      ? '취미 버튼 수정'
                      : '새 취미 버튼 만들기'}
                </h2>
                <p className="text-[11px] text-muted mt-0.5">
                  {viewMode === 'list'
                    ? '자주 하는 취미를 추가하거나 순서를 바꿀 수 있어요'
                    : '원하는 이모지와 잉크 컬러로 나만의 도장을 만들어요'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="p-2 rounded-full text-muted hover:text-ink hover:bg-paper transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {viewMode === 'list' ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={startCreate}
                    className="w-full py-3 px-4 rounded-2xl bg-ink text-paper text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:bg-[#3A3531] transition"
                  >
                    <Plus className="w-4 h-4" />새 취미 버튼 추가
                  </button>

                  {sortedHobbies.length === 0 ? (
                    <p className="text-center text-[13px] text-muted py-8">
                      등록된 취미가 없습니다. 새 취미 버튼을 추가해보세요.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {sortedHobbies.map((hobby, index) => (
                        <li
                          key={hobby.id}
                          className="rounded-2xl bg-white border border-line px-3 py-2.5 flex items-center gap-2.5"
                        >
                          <StampVisual
                            emoji={hobby.emoji}
                            color={hobby.color}
                            category={hobby.category}
                            size="xs"
                            rotation={-6}
                          />

                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-ink truncate">
                              {hobby.title}
                            </p>
                            <p className="text-[11px] text-muted">
                              {CATEGORIES[hobby.category].label}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMove(index, -1)}
                              disabled={index === 0}
                              aria-label={`${hobby.title} 위로 이동`}
                              className="p-1.5 rounded-lg text-muted hover:text-ink disabled:opacity-25"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(index, 1)}
                              disabled={index === sortedHobbies.length - 1}
                              aria-label={`${hobby.title} 아래로 이동`}
                              className="p-1.5 rounded-lg text-muted hover:text-ink disabled:opacity-25"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(hobby)}
                              aria-label={`${hobby.title} 수정`}
                              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-paper"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {confirmDeleteId === hobby.id ? (
                              <button
                                type="button"
                                onClick={() => handleDelete(hobby.id)}
                                className="px-2 py-1 rounded-lg bg-[#C95C6E] text-white text-[11px] font-semibold"
                              >
                                삭제 확인
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(hobby.id)}
                                aria-label={`${hobby.title} 삭제`}
                                className="p-1.5 rounded-lg text-muted hover:text-[#C95C6E] hover:bg-[#C95C6E]/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitForm} className="space-y-5">
                  {/* Live Stamp Preview */}
                  <div className="rounded-2xl bg-white border border-dashed border-[#D5CEC2] py-4 px-4 flex items-center justify-center gap-4">
                    <StampVisual
                      emoji={emoji || '🏷️'}
                      color={color}
                      category={category}
                      size="lg"
                      rotation={-8}
                      label={title.trim() || '미리보기'}
                    />
                    <div className="text-left space-y-1">
                      <span
                        style={{ color }}
                        className="text-[11px] font-semibold inline-block"
                      >
                        {CATEGORIES[category].label}
                      </span>
                      <p className="text-[14px] font-bold text-ink">
                        {title.trim() || '취미 이름을 입력하세요'}
                      </p>
                      <p className="text-[11px] text-muted">실제 찍히는 스탬프 모습</p>
                    </div>
                  </div>

                  {/* Title Input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="hobby-title-input" className="text-[12px] font-bold text-ink">
                        취미 이름
                      </label>
                      <span className="text-[11px] font-mono text-muted">{title.length}/15</span>
                    </div>
                    <input
                      id="hobby-title-input"
                      type="text"
                      maxLength={15}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="예: 필라테스, 올리브영 쇼핑"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-line text-[14px] text-ink placeholder:text-muted/60 focus:outline-none focus:border-ink"
                    />
                    {errorMsg && <p className="text-[12px] text-[#C95C6E]">{errorMsg}</p>}
                  </div>

                  {/* Category Selector */}
                  <div className="space-y-2">
                    <span className="text-[12px] font-bold text-ink block">카테고리</span>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORY_ORDER.map((cat) => {
                        const meta = CATEGORIES[cat];
                        const active = category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategory(cat)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition ${
                              active
                                ? 'bg-ink text-paper border-ink'
                                : 'bg-white text-muted border-line hover:text-ink'
                            }`}
                          >
                            <span role="img" aria-hidden="true">
                              {meta.emoji}
                            </span>
                            <span>{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Emoji Selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-ink">대표 이모지</span>
                      <input
                        type="text"
                        aria-label="이모지 직접 입력"
                        value={emoji}
                        onChange={(e) => setEmoji(e.target.value.slice(0, 4))}
                        className="w-16 text-center px-2 py-1 rounded-lg bg-white border border-line text-[14px]"
                      />
                    </div>
                    <div className="grid grid-cols-9 gap-1.5 p-2.5 rounded-2xl bg-white border border-line">
                      {EMOJI_CHOICES.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setEmoji(em)}
                          className={`h-9 rounded-lg text-lg flex items-center justify-center transition ${
                            emoji === em
                              ? 'bg-[#E66E8A]/15 ring-1 ring-[#E66E8A]'
                              : 'hover:bg-paper'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ink Color Selector */}
                  <div className="space-y-2">
                    <span className="text-[12px] font-bold text-ink block">스탬프 잉크 컬러</span>
                    <div className="grid grid-cols-4 gap-2">
                      {INK_COLORS.map((swatch) => {
                        const active = color.toUpperCase() === swatch.hex.toUpperCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            onClick={() => setColor(swatch.hex)}
                            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left transition ${
                              active
                                ? 'bg-white border-ink ring-1 ring-ink/20'
                                : 'bg-white border-line hover:border-[#C9C0B3]'
                            }`}
                          >
                            <span
                              style={{ backgroundColor: swatch.hex }}
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                            />
                            <span className="text-[11px] font-medium text-ink truncate">
                              {swatch.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (initialMode === 'create' && hobbies.length > 0) {
                          setViewMode('list');
                        } else {
                          onClose();
                        }
                      }}
                      className="flex-1 py-3 rounded-xl bg-white border border-line text-[13px] font-semibold text-muted hover:text-ink"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="flex-[2] py-3 rounded-xl bg-ink text-paper text-[13px] font-semibold hover:bg-[#3A3531]"
                    >
                      {editingId ? '수정 완료' : '취미 버튼 추가'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
