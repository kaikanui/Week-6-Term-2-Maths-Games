/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'home' | 'kiwi-train' | 'sheep-split' | 'ten-frame' | 'sticker-play' | 'daily-challenge';

export interface Sticker {
  id: string;
  emoji: string;
  label: string;
  color: string;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number; // percentage from left (0 to 100)
  y: number; // percentage from top (0 to 100)
  scale: number; // size multiplier
}

export const ALL_STICKERS: Sticker[] = [
  { id: 'kiwi', emoji: '🥝', label: 'Kiri the Kiwi', color: 'bg-amber-100 border-amber-300' },
  { id: 'sheep', emoji: '🐑', label: 'Shona the Sheep', color: 'bg-slate-100 border-slate-300' },
  { id: 'silverfern', emoji: '🌿', label: 'Silver Fern', color: 'bg-emerald-100 border-emerald-300' },
  { id: 'jandals', emoji: '🩴', label: 'Kiwi Jandals', color: 'bg-sky-100 border-sky-300' },
  { id: 'icecream', emoji: '🍦', label: 'Hokey Pokey', color: 'bg-yellow-100 border-yellow-300' },
  { id: 'tuatara', emoji: '🦎', label: 'Tama the Lizard', color: 'bg-green-100 border-green-300' },
  { id: 'rugby', emoji: '🏉', label: 'Rugby Ball', color: 'bg-orange-100 border-orange-300' },
  { id: 'star', emoji: '⭐', label: 'Bright Star', color: 'bg-yellow-200 border-yellow-400' },
  { id: 'butterfly', emoji: '🦋', label: 'Monarch', color: 'bg-pink-100 border-pink-300' },
  { id: 'honey', emoji: '🍯', label: 'Manuka Honey', color: 'bg-amber-200 border-amber-400' },
  { id: 'golden_kiwi', emoji: '👑🥝', label: 'Golden Kiwi Cup', color: 'bg-yellow-300 border-yellow-500 animate-pulse' }
];

export interface PlayerStats {
  completedNests: number; // Kiwi Train levels
  completedSheep: number; // Sheep Hiding levels
  completedFrames: number; // Ten Frame levels
  unlockedStickerIds: string[];
}
