/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Trash2, HelpCircle, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import { PlacedSticker, ALL_STICKERS, Sticker } from '../types';
import { playTap, playStickerStamp } from '../utils/audio';

interface StickerBookProps {
  unlockedIds: string[];
  onBack: () => void;
}

export function StickerBook({ unlockedIds, onBack }: StickerBookProps) {
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [stampScale, setStampScale] = useState<number>(1.0);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  // Background style selection
  const [bgType, setBgType] = useState<'farm' | 'beach' | 'space'>('farm');

  const unlockedStickers = ALL_STICKERS.filter((s) => unlockedIds.includes(s.id));

  // Stamp sticker on scenery tap
  const handleSceneryTapCustom = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedStickerId) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Calculate percentage coords to scale responsively
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const xPct = (clickX / rect.width) * 100;
    const yPct = (clickY / rect.height) * 100;

    const newPlaced: PlacedSticker = {
      id: `stamp-${Date.now()}-${Math.random()}`,
      stickerId: selectedStickerId,
      x: xPct,
      y: yPct,
      scale: stampScale
    };

    playStickerStamp();
    setPlacedStickers((prev) => [...prev, newPlaced]);
  };

  const handleSelectStickerCustom = (stickerId: string) => {
    playTap();
    if (selectedStickerId === stickerId) {
      setSelectedStickerId(null);
    } else {
      setSelectedStickerId(stickerId);
    }
  };

  const handleClearStickers = () => {
    playTap();
    if (placedStickers.length === 0) return;
    setPlacedStickers([]);
  };

  const handleRemoveOneStickerCustom = (stickerId: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Avoid stamping on top
    playTap();
    setPlacedStickers((prev) => prev.filter((p) => p.id !== stickerId));
  };

  // Sound selection indicator
  const selectedStickerObj = ALL_STICKERS.find((s) => s.id === selectedStickerId);

  return (
    <div className="relative w-full h-[100vh] flex flex-col items-center justify-between bg-[#FFFBEB] p-4 select-none overflow-hidden">
      {/* HEADERBAR */}
      <div className="w-full flex justify-between items-center z-20">
        <button
          onClick={onBack}
          id="btn-sticker-back"
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#2D3436] hover:bg-[#FDCB6E] rounded-full font-display font-black border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Go Play Math Games</span>
        </button>

        {/* Backdrop Switcher */}
        <div className="flex gap-2 bg-white p-2 rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
          <button
            onClick={() => { playTap(); setBgType('farm'); }}
            className={`px-3 py-1.5 text-xs rounded-full font-display font-black transition-all border-2 border-transparent ${bgType === 'farm' ? 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436]' : 'text-slate-600 hover:bg-neutral-100'}`}
          >
            🌾 NZ Farm Paddocks
          </button>
          <button
            onClick={() => { playTap(); setBgType('beach'); }}
            className={`px-3 py-1.5 text-xs rounded-full font-display font-black transition-all border-2 border-transparent ${bgType === 'beach' ? 'bg-[#74B9FF] text-[#2D3436] border-[#2D3436]' : 'text-slate-600 hover:bg-neutral-100'}`}
          >
            🏖️ Milford Sound Beach
          </button>
          <button
            onClick={() => { playTap(); setBgType('space'); }}
            className={`px-3 py-1.5 text-xs rounded-full font-display font-black transition-all border-2 border-transparent ${bgType === 'space' ? 'bg-[#FFEAA7] text-[#2D3436] border-[#2D3436]' : 'text-slate-600 hover:bg-neutral-100'}`}
          >
            ✨ Magic Star Sky
          </button>
        </div>

        {/* Clear buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleClearStickers}
            disabled={placedStickers.length === 0}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-display font-black text-xs border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] transition-all ${placedStickers.length > 0 ? 'bg-[#FF7675] text-white hover:bg-red-600 cursor-pointer active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436]' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
          >
            <Trash2 size={14} />
            <span>Clear Stamp board</span>
          </button>
        </div>
      </div>

      {/* MID-PORTION: CANVAS PLAYGROUND SCENERY */}
      <div className="flex-1 w-full max-w-5xl my-3 relative rounded-3xl overflow-hidden border-4 border-[#2D3436] shadow-[6px_6px_0_#2D3436] flex flex-col justify-end">
        
        {/* Farm Background */}
        {bgType === 'farm' && (
          <div className="absolute inset-0 bg-sky-200 z-0">
            {/* Hills graphics built with CSS curves */}
            <div className="absolute -bottom-10 left-[-10vw] w-[60vw] h-[40vh] bg-emerald-400 rounded-full opacity-70 transform rotate-6" />
            <div className="absolute -bottom-20 right-[-10vw] w-[70vw] h-[45vh] bg-green-400 rounded-full opacity-90" />
            <div className="absolute bottom-[-10px] inset-x-0 h-[10vh] bg-lime-400" />
            {/* Tiny stylized farm accessories */}
            <div className="absolute top-12 left-[15vw] text-4xl opacity-50">☁️</div>
            <div className="absolute top-8 right-[25vw] text-4xl opacity-55">☁️</div>
            <div className="absolute bottom-1/3 left-10 text-3xl">🏡</div>
            <div className="absolute bottom-1/4 right-[20%] text-2xl">🚜</div>
          </div>
        )}

        {/* Beach Background */}
        {bgType === 'beach' && (
          <div className="absolute inset-0 bg-indigo-200 z-0">
            {/* Ocean layer */}
            <div className="absolute bottom-0 inset-x-0 h-1/2 bg-sky-400" />
            {/* Sand shore */}
            <div className="absolute bottom-0 inset-x-0 h-1/3 bg-amber-100/90 rounded-t-full" />
            {/* Sun */}
            <div className="absolute top-12 left-[20%] w-20 h-20 bg-yellow-400 rounded-full border-4 border-yellow-300 animate-pulse-slow" />
            {/* Mt Cook Mountains in distance */}
            <div className="absolute bottom-1/2 left-[-5%] w-[40vw] h-1/3 bg-slate-400 rounded-tr-full opacity-60" />
            <div className="absolute bottom-1/2 right-[10%] w-[50vw] h-1.5/3 bg-slate-500 rounded-tl-full opacity-80" />
            <div className="absolute top-24 right-10 text-4xl">🌴</div>
            <div className="absolute bottom-[2%] left-[40%] text-3xl">🐚</div>
          </div>
        )}

        {/* Starry universe Background */}
        {bgType === 'space' && (
          <div className="absolute inset-0 bg-slate-900 z-0">
            <div className="absolute top-12 left-10 text-3xl opacity-40">⭐</div>
            <div className="absolute top-24 right-20 text-4xl opacity-55">⭐</div>
            <div className="absolute bottom-20 left-[40vw] text-4xl opacity-50">✨</div>
            <div className="absolute bottom-12 right-12 text-3xl opacity-30">⭐</div>
            <div className="absolute inset-0 bg-gradient-to-t from-purple-950/40 to-slate-950/20" />
            <div className="absolute bottom-0 inset-x-0 h-12 bg-indigo-950 rounded-t-2xl" />
            {/* Rocket */}
            <div className="absolute top-[20%] right-[30vw] text-5xl animate-bounce-slow">🚀</div>
          </div>
        )}

        {/* STAMP CANVAS - Tap here to place stamps */}
        <div
          ref={canvasRef}
          onClick={handleSceneryTapCustom}
          id="stamp-playground-canvas"
          className="absolute inset-0 z-10 cursor-crosshair"
        >
          {/* Instructions Overlay */}
          {placedStickers.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 pointer-events-none">
              <div className="bg-white p-6 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] text-center max-w-sm">
                <HelpCircle className="text-amber-500 mx-auto mb-2 animate-bounce" size={32} />
                <h4 className="font-display font-black text-[#2D3436] text-base">Make Your Math Sticker Scene!</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {unlockedStickers.length > 0 
                  ? "Tap a sticker below, then tap on the landscape canvas to stamp as many copies as you want!" 
                  : "Go play Kiwi Train, Sheep Splits or Ten-Frames math to collect sticker rewards first!"}
                </p>
              </div>
            </div>
          )}

          {/* RENDER PLACED STAMP STICKERS */}
          <AnimatePresence>
            {placedStickers.map((p) => {
              const stickerDef = ALL_STICKERS.find((s) => s.id === p.stickerId);
              if (!stickerDef) return null;

              return (
                <motion.div
                  key={p.id}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: p.scale, rotate: 0 }}
                  exit={{ scale: 0 }}
                  className="absolute p-2 cursor-pointer select-none group"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={(e) => e.stopPropagation()} // Stop canvas stamping from re-triggering
                >
                  <div className="relative">
                    {/* Delete stamp marker when hovered or tapped on iPad */}
                    <button
                      onClick={(e) => handleRemoveOneStickerCustom(p.id, e)}
                      className="absolute -top-3 -right-3 w-6 h-6 bg-[#FF7675] text-white rounded-full flex items-center justify-center font-display font-black text-xs border-2 border-[#2D3436] shadow hover:bg-red-600 z-10 active:scale-90"
                    >
                      ✕
                    </button>

                    {/* Stamp emoji */}
                    <div className="text-5xl md:text-6xl drop-shadow-md transform active:scale-125 transition-transform">
                      {stickerDef.emoji}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* INSTRUCTIONS RIBBON AT THE TOP OF WATER */}
        <div className="absolute top-4 left-4 z-20 pointer-events-none bg-[#FFEAA7] px-4 py-1.5 border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] rounded-full text-[11px] font-display font-black text-[#2D3436]">
          {selectedStickerId 
            ? `🟢 Stamp Mode: Tap the ground to place "${selectedStickerObj?.label}"!` 
            : "🟡 Click a sticker card on the tray below to start stamping!"}
        </div>
      </div>

      {/* BOTTOM RIBBON: STICKERS CARDS TRAY */}
      <div className="w-full max-w-5xl bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] z-20 flex flex-col gap-2">
        <div className="flex justify-between items-center px-1">
          <span className="font-display font-black text-[#E17055] text-sm flex items-center gap-1">
            <span>🎨 Unlocked Stamps Collection ({unlockedStickers.length} / {ALL_STICKERS.length})</span>
          </span>

          {/* Size controls */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-[#2D3436] uppercase">Stamp Size:</span>
            <div className="flex bg-white p-1 rounded-full border-2 border-[#2D3436]">
              <button
                onClick={() => { playTap(); setStampScale(0.7); }}
                className={`p-1.5 rounded-full text-xs transition-all border-2 ${stampScale === 0.7 ? 'bg-[#FFEAA7] border-[#2D3436] font-black' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                title="Small"
              >
                <ZoomOut size={14} />
              </button>
              <button
                onClick={() => { playTap(); setStampScale(1.0); }}
                className={`p-1.5 rounded-full text-xs transition-all border-2 ${stampScale === 1.0 ? 'bg-[#FFEAA7] border-[#2D3436] font-black' : 'border-transparent text-slate-500 hover:text-[#2D3436]'}`}
                title="Medium"
              >
                <span className="text-xs font-black">M</span>
              </button>
              <button
                onClick={() => { playTap(); setStampScale(1.4); }}
                className={`p-1.5 rounded-full text-xs transition-all border-2 ${stampScale === 1.4 ? 'bg-[#FFEAA7] border-[#2D3436] font-black' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                title="Large"
              >
                <ZoomIn size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Sticker buttons scrolling bar */}
        <div className="flex justify-start gap-3 overflow-x-auto py-1 px-1 min-h-[75px] max-w-full scrollbar-thin">
          {ALL_STICKERS.map((s) => {
            const isUnlocked = unlockedIds.includes(s.id);
            const isSelected = selectedStickerId === s.id;

            return (
              <button
                key={s.id}
                onClick={() => isUnlocked && handleSelectStickerCustom(s.id)}
                disabled={!isUnlocked}
                id={`sticker-tray-card-${s.id}`}
                className={`flex flex-col items-center justify-center p-2 rounded-xl min-w-[75px] h-18 border-3 transition-all relative ${
                  isUnlocked
                    ? isSelected
                      ? 'bg-[#FFEAA7] border-[#2D3436] shadow-[0_4px_0_#2D3436] -translate-y-0.5'
                      : 'bg-white hover:bg-slate-50 border-[#2D3436] shadow-[0_4px_0_#2D3436] cursor-pointer'
                    : 'bg-slate-100 border-[#2D3436] opacity-30 cursor-not-allowed'
                }`}
              >
                {/* Padlock indicator */}
                {!isUnlocked && (
                  <div className="absolute top-1 right-1 text-[8px] bg-slate-400 text-white rounded-full px-1 font-bold border border-slate-600">
                    🔒
                  </div>
                )}
                <span className="text-3xl">{s.emoji}</span>
                <span className="text-[10px] font-display font-black text-[#2D3436] leading-tight mt-1 truncate max-w-[65px]">
                  {s.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
