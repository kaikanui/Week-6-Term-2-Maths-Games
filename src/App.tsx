/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Sparkles, HelpCircle, Trophy, BookOpen, Star } from 'lucide-react';

import { GameMode, ALL_STICKERS } from './types';
import { KiwiTrainGame } from './components/KiwiTrainGame';
import { SheepSplitGame } from './components/SheepSplitGame';
import { TenFrameGame } from './components/TenFrameGame';
import { StickerBook } from './components/StickerBook';
import { DailyMathChallengeGame } from './components/DailyMathChallengeGame';
import { playTap, toggleMute, getMuted, playSuccess } from './utils/audio';

export default function App() {
  const [mode, setMode] = useState<GameMode>('home');
  const [unlockedStickerIds, setUnlockedStickerIds] = useState<string[]>(['kiwi', 'sheep']);
  const [soundMuted, setSoundMuted] = useState(false);

  // Global Player stats
  const [totalStars, setTotalStars] = useState(0);
  const [showUnlockModal, setShowUnlockModal] = useState<string | null>(null); // State contains the newly unlocked sticker ID

  // Landscape checking warning state
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    // Check orientation
    const checkOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Update sound state from audio utility
  const handleToggleMute = () => {
    const isNowMuted = toggleMute();
    setSoundMuted(isNowMuted);
    playTap();
  };

  const handleLevelCompleted = (scoreBonus: number) => {
    // Add cumulative score stars
    setTotalStars((prev) => prev + scoreBonus);

    // Pick a locked sticker to unlock (excluding rare golden kiwi)
    const lockedStickers = ALL_STICKERS.filter((s) => s.id !== 'golden_kiwi' && !unlockedStickerIds.includes(s.id));

    if (lockedStickers.length > 0) {
      const luckySticker = lockedStickers[Math.floor(Math.random() * lockedStickers.length)];
      setUnlockedStickerIds((prev) => [...prev, luckySticker.id]);
      setShowUnlockModal(luckySticker.id);
      
      // Delay success sound slightly to complement transition
      setTimeout(() => {
        playSuccess();
      }, 300);
    } else {
      // All stickers unlocked! Greet anyway.
      setMode('home');
    }
  };

  const handleChallengeCompleted = () => {
    // Reward stars for bonus daily challenge
    setTotalStars((prev) => prev + 15);

    // Explicitly unlock the exclusive rare golden kiwi stamp
    if (!unlockedStickerIds.includes('golden_kiwi')) {
      setUnlockedStickerIds((prev) => [...prev, 'golden_kiwi']);
      setShowUnlockModal('golden_kiwi');
      setTimeout(() => {
        playSuccess();
      }, 300);
    } else {
      // If already unlocked, just return home gracefully
      setMode('home');
    }
  };

  const handleCloseUnlockModal = () => {
    playTap();
    setShowUnlockModal(null);
    setMode('home'); // Send back home after celebration
  };

  return (
    <div className="relative min-h-[100vh] w-full bg-[#FFFBEB] text-[#2D3436] flex flex-col items-center justify-center font-sans overflow-hidden select-none">
      
      {/* BACKGROUND DECORATIVE GLOW BLUR BUBBLES - ARTISTIC FLAIR */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-[#FFEAA7] rounded-full opacity-40 blur-3xl pointer-events-none z-0"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#81ECEC] rounded-full opacity-30 blur-3xl pointer-events-none z-0"></div>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-[#FF7675] rounded-full opacity-20 blur-3xl pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-[#74B9FF] rounded-full opacity-25 blur-3xl pointer-events-none z-0"></div>
      
      {/* 1. PORTRAIT DEVICE ORIENTATION WARNING FOR YEAR 1 KIDS */}
      {isPortrait && (
        <div className="fixed inset-0 bg-[#FDCB6E] z-50 flex flex-col items-center justify-center p-6 text-center animate-fade-in border-12 border-[#2D3436]">
          <div className="text-8xl animate-bounce mb-6">🔄📱</div>
          <h1 className="text-4xl font-display font-black text-[#2D3436] leading-tight">
            Please turn your iPad!
          </h1>
          <p className="text-lg text-[#2D3436] mt-3 font-semibold max-w-sm">
            This math game is played horizontally in landscape orientation. Tilt your iPad sideways to start counting! 🥝
          </p>
        </div>
      )}

      {/* 2. UNLOCKED CELEBRATION MODAL */}
      <AnimatePresence>
        {showUnlockModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50, rotate: -10 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.8 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl border-6 border-[#2D3436] flex flex-col items-center"
            >
              <div className="text-6xl animate-bounce mb-3">✨🎁✨</div>
              <h2 className="text-3xl font-display font-black text-[#FF6B6B]">Kia Ora! New Stamp!</h2>
              <p className="text-[#2D3436] mt-2 font-medium">
                You played amazing math! You unlocked a brand new stamp sticker:
              </p>

              {/* Display Unlocked Item */}
              {(() => {
                const s = ALL_STICKERS.find((item) => item.id === showUnlockModal);
                if (!s) return null;
                return (
                  <div className="my-6 p-4 bg-[#FFEAA7] rounded-3xl border-4 border-[#2D3436] w-44 flex flex-col items-center shadow-inner">
                    <span className="text-7xl animate-pulse">{s.emoji}</span>
                    <span className="font-display font-black text-[#2D3436] mt-2">{s.label}</span>
                  </div>
                );
              })()}

              <p className="text-xs text-[#636E72] italic mb-6">
                Go to "My Stamp Scenery" to decorate your NZ meadow with this item!
              </p>

              <button
                id="close-unlock-celebrate-btn"
                onClick={handleCloseUnlockModal}
                className="kid-btn-green w-full py-4 text-[#2D3436] font-display font-black text-xl cursor-pointer"
              >
                Thank You! Awesome! Big Smile 🌸
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CORE ROUTING ENGINE */}
      <AnimatePresence mode="wait">
        {mode === 'home' && (
          <motion.div
            key="home-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full max-w-6xl h-[100vh] p-4 flex flex-col justify-between items-center z-10"
          >
            {/* Top Row: Mute controls & Star scoring widgets */}
            <div className="w-full flex justify-between items-center z-10 mt-2">
              <div className="flex gap-4 items-center">
                {/* Score badge */}
                <div className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-full font-bold text-[#E17055] border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
                  <Star size={18} fill="currentColor" />
                  <span className="text-sm font-display font-black">Total Stars: {totalStars}</span>
                </div>

                <div className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-full font-bold text-[#0984E3] border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
                  <Sparkles size={16} />
                  <span className="text-sm font-display font-black">Stamps: {unlockedStickerIds.length} / {ALL_STICKERS.length}</span>
                </div>
              </div>

              {/* Play Muted Toggle / Sounds toggle for NZ teachers */}
              <button
                onClick={handleToggleMute}
                id="btn-voice-toggle"
                className="p-3 bg-white text-[#2D3436] rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-sm flex items-center gap-1.5 cursor-pointer font-bold"
              >
                {soundMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                <span>{soundMuted ? 'Muted' : 'Sound On'}</span>
              </button>
            </div>

            {/* SPLASH TITLE AND GUIDE CHAR */}
            <div className="flex flex-col items-center text-center my-2 max-w-4xl z-10">
              {/* Title NZ */}
              <div className="relative">
                <span className="absolute -top-3 -left-8 text-4xl animate-bounce [animation-duration:2.5s]">🥝</span>
                <h1 className="text-4xl md:text-5xl font-display font-black text-[#2D3436] tracking-tight drop-shadow-sm">
                  Year 1 Math - Week 6 Games
                </h1>
                <span className="absolute -bottom-4 -right-10 text-4xl animate-bounce [animation-duration:3s]">🐑</span>
              </div>
              <p className="text-[#636E72] font-black text-xs md:text-sm mt-2 tracking-wide max-w-lg leading-snug">
                Counting & Sequence Ordering (Chapter 2) • Composition of 5 & 10
              </p>

              {/* Welcoming characters and Daily Challenge row */}
              <div className="flex flex-col md:flex-row gap-4 mt-3 max-w-4xl w-full justify-center">
                {/* Welcoming Kiri Kiwi Characters Row */}
                <div className="flex-1 flex bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] relative items-center gap-4 text-left">
                  <div className="text-5xl animate-bounce [animation-duration:3s]">🥝</div>
                  <div>
                    <span className="text-[#00B894] font-extrabold uppercase text-[10px] tracking-widest font-mono">Kia Ora Kids!</span>
                    <p className="text-[#2D3436] text-sm font-bold leading-snug">
                      Kia ora! Welcome to your math safari. Choose a game card below to collect stars and win custom NZ stamp stickers!
                    </p>
                  </div>
                </div>

                {/* Daily Math Challenge Special Event Card */}
                <div className="flex-1 flex bg-[#FFEAA7] p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] relative items-center justify-between gap-3 text-left">
                  <div className="text-4xl animate-pulse">👑</div>
                  <div className="flex-1">
                    <span className="text-[#D63031] font-extrabold uppercase text-[10px] tracking-widest font-mono flex items-center gap-1.5">
                      <span>📅 Daily Math Challenge</span>
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D63031] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D63031]"></span>
                      </span>
                    </span>
                    <p className="text-[#2D3436] text-xs font-bold leading-snug mb-2">
                      Solve 3 quick mixed questions to earn the rare, exclusive Golden Kiwi stamp!
                    </p>
                    <button
                      onClick={() => { playTap(); setMode('daily-challenge'); }}
                      id="btn-play-daily-challenge"
                      className="px-4 py-1.5 bg-white text-[#2D3436] hover:bg-[#FF7675] hover:text-white rounded-full font-display font-black border-2 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-xs cursor-pointer flex items-center gap-1"
                    >
                      <span>Play Challenge ➔</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* MATH LESSONS SELECTION PANEL - Touch Friendly Landscape Bento */}
            <div className="w-full grid grid-cols-4 gap-6 px-4 py-2 max-w-5xl z-10 flex-1 items-center mt-2">
              
              {/* LESSON 1 CARD: KIWI TRAIN */}
              <button
                onClick={() => { playTap(); setMode('kiwi-train'); }}
                id="btn-mode-train"
                className="bg-[#74B9FF] text-[#2D3436] rounded-3xl p-5 border-4 border-[#2D3436] shadow-[0_8px_0_#0984E3] active:translate-y-1 active:shadow-[0_4px_0_#0984E3] transition-all flex flex-col items-center justify-between text-center cursor-pointer h-52 group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl border-3 border-[#2D3436] flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform">
                  🚂
                </div>
                <div>
                  <h3 className="text-xl font-display font-black leading-tight">
                    Kiwi Train
                  </h3>
                  <p className="text-[10px] text-[#2D3436] opacity-75 font-black uppercase mt-1">
                    Lesson 1: Counting
                  </p>
                </div>
                <div className="text-[11px] font-black text-[#2D3436] bg-white px-3 py-1 rounded-full border-2 border-[#2D3436]">
                  Ordering to 10 🥝
                </div>
              </button>

              {/* LESSON 2 CARD: SHEEP SPLITS */}
              <button
                onClick={() => { playTap(); setMode('sheep-split'); }}
                id="btn-mode-sheep"
                className="bg-[#55EFC4] text-[#2D3436] rounded-3xl p-5 border-4 border-[#2D3436] shadow-[0_8px_0_#00B894] active:translate-y-1 active:shadow-[0_4px_0_#00B894] transition-all flex flex-col items-center justify-between text-center cursor-pointer h-52 group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl border-3 border-[#2D3436] flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform">
                  🐑
                </div>
                <div>
                  <h3 className="text-xl font-display font-black leading-tight">
                    Hiding Sheep
                  </h3>
                  <p className="text-[10px] text-[#2D3436] opacity-75 font-black uppercase mt-1">
                    Lesson 2: Splits
                  </p>
                </div>
                <div className="text-[11px] font-black text-[#2D3436] bg-white px-3 py-1 rounded-full border-2 border-[#2D3436]">
                  Making 5 & 10 🚜
                </div>
              </button>

              {/* LESSON 3 CARD: TEN FRAME STARS */}
              <button
                onClick={() => { playTap(); setMode('ten-frame'); }}
                id="btn-mode-frame"
                className="bg-[#FF7675] text-[#2D3436] rounded-3xl p-5 border-4 border-[#2D3436] shadow-[0_8px_0_#D63031] active:translate-y-1 active:shadow-[0_4px_0_#D63031] transition-all flex flex-col items-center justify-between text-center cursor-pointer h-52 group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl border-3 border-[#2D3436] flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform">
                  ⭐
                </div>
                <div>
                  <h3 className="text-xl font-display font-black leading-tight">
                    Ten-Frames
                  </h3>
                  <p className="text-[10px] text-[#2D3436] opacity-75 font-black uppercase mt-1">
                    Lesson 3: Math Bonds
                  </p>
                </div>
                <div className="text-[11px] font-black text-[#2D3436] bg-white px-3 py-1 rounded-full border-2 border-[#2D3436]">
                  Composition of 10 ✨
                </div>
              </button>

              {/* DRAG-AND-STAMP REWARDS PLAYGROUND */}
              <button
                onClick={() => { playTap(); setMode('sticker-play'); }}
                id="btn-mode-stamps"
                className="bg-[#FDCB6E] text-[#2D3436] rounded-3xl p-5 border-4 border-[#2D3436] shadow-[0_8px_0_#E17055] active:translate-y-1 active:shadow-[0_4px_0_#E17055] transition-all flex flex-col items-center justify-between text-center cursor-pointer h-52 group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl border-3 border-[#2D3436] flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform">
                  🎨
                </div>
                <div>
                  <h3 className="text-xl font-display font-black leading-tight">
                    Stamp Board
                  </h3>
                  <p className="text-[10px] text-[#2D3436] opacity-75 font-black uppercase mt-1">
                    My Sticker Scenery
                  </p>
                </div>
                <div className="text-[11px] font-black text-[#2D3436] bg-white px-3 py-1 rounded-full border-2 border-[#2D3436]">
                  Sticker Play 🌻
                </div>
              </button>
            </div>

            {/* School / Class Metadata Footer bar */}
            <span className="text-[#636E72] font-black font-mono text-[10px] py-1 z-10">
              Clarkville Primary School • Clarkville, NZ
            </span>
          </motion.div>
        )}

        {/* Game Mode 1: Kiwi Train Sequence Game */}
        {mode === 'kiwi-train' && (
          <motion.div
            key="game-kiwi-train"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <KiwiTrainGame
              onBack={() => { playTap(); setMode('home'); }}
              onGameCompleted={handleLevelCompleted}
            />
          </motion.div>
        )}

        {/* Game Mode 2: Hiding Sheep Splits Game */}
        {mode === 'sheep-split' && (
          <motion.div
            key="game-sheep-split"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <SheepSplitGame
              onBack={() => { playTap(); setMode('home'); }}
              onGameCompleted={handleLevelCompleted}
            />
          </motion.div>
        )}

        {/* Game Mode 3: Ten-Frame Star Collector */}
        {mode === 'ten-frame' && (
          <motion.div
            key="game-ten-frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <TenFrameGame
              onBack={() => { playTap(); setMode('home'); }}
              onGameCompleted={handleLevelCompleted}
            />
          </motion.div>
        )}

        {/* Sticker stamp mode */}
        {mode === 'sticker-play' && (
          <motion.div
            key="sticker-board-scenery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <StickerBook
              unlockedIds={unlockedStickerIds}
              onBack={() => { playTap(); setMode('home'); }}
            />
          </motion.div>
        )}

        {/* Daily Math Challenge Game Mode */}
        {mode === 'daily-challenge' && (
          <motion.div
            key="game-daily-challenge"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <DailyMathChallengeGame
              onBack={() => { playTap(); setMode('home'); }}
              onChallengeCompleted={handleChallengeCompleted}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
