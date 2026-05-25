/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Sparkles, Star, ChevronRight } from 'lucide-react';
import { playTap, playSuccess, playFail } from '../utils/audio';
import { Confetti } from './Confetti';

interface TenFrameGameProps {
  onBack: () => void;
  onGameCompleted: (scoreBonus: number) => void;
}

interface FrameQuestion {
  id: number;
  initialDotsCount: number; // e.g. 7
  correctAnswer: number; // e.g. 3 (because 7 + 3 = 10)
  theme: 'star' | 'clover' | 'shell' | 'flower';
  emoji: string;
}

const TF_POOL: FrameQuestion[] = [
  { id: 1, initialDotsCount: 6, correctAnswer: 4, theme: 'flower', emoji: '🌸' },
  { id: 2, initialDotsCount: 8, correctAnswer: 2, theme: 'star', emoji: '⭐' },
  { id: 3, initialDotsCount: 5, correctAnswer: 5, theme: 'clover', emoji: '🍀' },
  { id: 4, initialDotsCount: 7, correctAnswer: 3, theme: 'shell', emoji: '🐚' },
  { id: 5, initialDotsCount: 9, correctAnswer: 1, theme: 'star', emoji: '⭐' },
  { id: 6, initialDotsCount: 4, correctAnswer: 6, theme: 'flower', emoji: '🌸' },
  { id: 7, initialDotsCount: 3, correctAnswer: 7, theme: 'clover', emoji: '🍀' },
  { id: 8, initialDotsCount: 2, correctAnswer: 8, theme: 'shell', emoji: '🐚' },
  { id: 9, initialDotsCount: 1, correctAnswer: 9, theme: 'star', emoji: '⭐' },
  { id: 10, initialDotsCount: 5, correctAnswer: 5, theme: 'flower', emoji: '🌸' },
  { id: 11, initialDotsCount: 4, correctAnswer: 6, theme: 'shell', emoji: '🐚' },
  { id: 12, initialDotsCount: 8, correctAnswer: 2, theme: 'clover', emoji: '🍀' },
  { id: 13, initialDotsCount: 3, correctAnswer: 7, theme: 'flower', emoji: '🌸' },
  { id: 14, initialDotsCount: 7, correctAnswer: 3, theme: 'star', emoji: '⭐' },
  { id: 15, initialDotsCount: 6, correctAnswer: 4, theme: 'clover', emoji: '🍀' }
];

export function TenFrameGame({ onBack, onGameCompleted }: TenFrameGameProps) {
  const [questions, setQuestions] = useState<FrameQuestion[]>([]);
  const [currIdx, setCurrIdx] = useState(0);
  const [tappedGridSlots, setTappedGridSlots] = useState<boolean[]>(Array(10).fill(false)); // tracking added objects
  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  // Stats
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  useEffect(() => {
    // Pick 10 questions randomly
    const shuffled = [...TF_POOL].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuestions(shuffled);
  }, []);

  const currentQ = questions[currIdx];

  // Map slot index to whether it starts with reference dot
  // Slots 0 to 9. Since currentQ has e.g. 7 dots, slots 0 to 6 will be pre-filled with the reference symbol.
  // Slots 7 to 9 are empty and can be tapped by kids or completed.
  const isSlotPreFilled = (slotIdx: number): boolean => {
    if (!currentQ) return false;
    return slotIdx < currentQ.initialDotsCount;
  };

  const handleSlotTapCustom = (slotIdx: number) => {
    if (isAnswered) return;
    if (isSlotPreFilled(slotIdx)) {
      // Already filled with initial item
      return;
    }

    playTap();
    const newTaps = [...tappedGridSlots];
    newTaps[slotIdx] = !newTaps[slotIdx]; // Toggle added star
    setTappedGridSlots(newTaps);

    // Calculate number of tapped stars
    const userPlacedCount = newTaps.filter((val, idx) => val && !isSlotPreFilled(idx)).length;
    
    // If they manually tapped the precise correct amount to make 10, let's auto-validate!
    if (userPlacedCount === currentQ.correctAnswer) {
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
      setScore(prev => prev + 1);
    }
  };

  const handleSelectNumericCard = (num: number) => {
    if (isAnswered) return;
    playTap();
    setSelectedNum(num);

    if (num === currentQ.correctAnswer) {
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
      setScore(prev => prev + 1);

      // Pre-fill all empty spots with interactive items for visual presentation
      setTappedGridSlots(Array(10).fill(true));
    } else {
      setIsCorrect(false);
      setIsAnswered(true);
      playFail();
      // Reset after 1.5 seconds so they can choose again
      setTimeout(() => {
        setIsAnswered(false);
        setSelectedNum(null);
        setIsCorrect(null);
        setTappedGridSlots(Array(10).fill(false));
      }, 1500);
    }
  };

  const handleNext = () => {
    playTap();
    setShowConfetti(false);
    setSelectedNum(null);
    setIsCorrect(null);
    setIsAnswered(false);
    setTappedGridSlots(Array(10).fill(false));

    if (currIdx < questions.length - 1) {
      setCurrIdx(prev => prev + 1);
    } else {
      setGameFinished(true);
      playFanfareCustom();
    }
  };

  const playFanfareCustom = () => {
    import('../utils/audio').then(m => m.playFanfare());
  };

  if (questions.length === 0) {
    return <div className="p-8 text-center text-xl">Loading Ten-Frames...</div>;
  }

  // Count items added by student
  const activeUserTappedCount = tappedGridSlots.filter((val, idx) => val && !isSlotPreFilled(idx)).length;

  return (
    <div className="relative w-full h-[100vh] flex flex-col items-center justify-between bg-[#FFFBEB] p-4 select-none overflow-hidden">
      {/* Background visuals */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-12 left-10 text-7xl">🌈</div>
        <div className="absolute top-20 right-10 text-7xl">🌻</div>
        <div className="absolute bottom-5 left-[2vw] text-7xl">🌳</div>
        <div className="absolute bottom-5 right-[2vw] text-7xl">🌳</div>
      </div>

      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* HEADER */}
      <div className="w-full flex justify-between items-center z-10">
        <button
          onClick={onBack}
          id="btn-back-from-frame"
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#2D3436] hover:bg-[#FDCB6E] rounded-full font-display font-black border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Kia ora Menu</span>
        </button>

        {/* Level Stars Progress */}
        <div className="flex gap-2 bg-white p-2 rounded-full px-4 border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
          {questions.map((_, idx) => (
            <div
              key={idx}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-2 border-[#2D3436] ${
                idx < currIdx
                  ? 'bg-[#55EFC4] text-[#2D3436] font-bold'
                  : idx === currIdx
                  ? 'bg-[#FDCB6E] text-[#2D3436] scale-110 font-bold'
                  : 'bg-white text-slate-400'
              }`}
            >
              {idx < currIdx ? <Check size={16} strokeWidth={4} /> : <span className="font-display font-black text-xs">{idx + 1}</span>}
            </div>
          ))}
        </div>

        {/* Level Badging */}
        <div className="bg-[#55EFC4] text-[#2D3436] font-display font-black px-4 py-2 rounded-full text-xs border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
          ⭐ Ten-Frames (Make 10)
        </div>
      </div>

      {/* BODY WORKSPACE */}
      <AnimatePresence mode="wait">
        {!gameFinished ? (
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="flex-1 w-full max-w-4xl flex flex-col justify-around py-1.5 z-10"
          >
            {/* Guide bubble */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-2xl mx-auto">
              <span className="text-4xl">🌻</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-extrabold">Composition of 10</span>
                <h3 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-snug">
                  There are <span className="text-[#FF7675] font-black underline">{currentQ.initialDotsCount}</span> orange items in the Ten-Frame. How many more {currentQ.theme}s make a full <span className="text-purple-600 font-extrabold">10</span>?
                </h3>
              </div>
            </div>

            {/* TEN-FRAME PLAYGROUND GRID */}
            <div className="flex flex-col items-center justify-center my-3 gap-2">
              <span className="text-[#636E72] font-black font-mono text-xs uppercase tracking-wide">
                🎨 TAP EMPTY BOXES OR ENTER THE CARD BELOW!
              </span>

              {/* 10 FRAME BOX - 2 rows x 5 columns split styled */}
              <div className="bg-[#FFEAA7]/90 p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] inline-block">
                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: 10 }).map((_, slotIdx) => {
                    const isPrefilled = isSlotPreFilled(slotIdx);
                    const isUserPlaced = tappedGridSlots[slotIdx];

                    return (
                      <div
                        key={slotIdx}
                        onClick={() => handleSlotTapCustom(slotIdx)}
                        className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center text-4xl border-3 border-[#2D3436] relative cursor-pointer select-none transition-all ${
                          isPrefilled
                            ? 'bg-[#FFEAA7]/30'
                            : isUserPlaced
                            ? 'bg-[#74B9FF]/20'
                            : 'bg-white hover:bg-neutral-50 active:scale-95 border-dashed border-slate-300'
                        }`}
                      >
                        {/* Display item symbols */}
                        {isPrefilled && (
                          <motion.div
                            animate={{ scale: [1, 1.08, 1] }}
                            transition={{ repeat: Infinity, duration: 2 + slotIdx * 0.2 }}
                            className="text-4xl animate-bounce-slow"
                          >
                            🍊
                          </motion.div>
                        )}

                        {isUserPlaced && !isPrefilled && (
                          <motion.div
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="text-4xl"
                          >
                            {currentQ.emoji}
                          </motion.div>
                        )}

                        {/* Faint indexing helper in corner */}
                        <span className="absolute bottom-1 right-2 text-[10px] text-amber-900/40 font-black font-mono">
                          {slotIdx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tapped helper stats */}
              <div className="text-[#2D3436] font-display font-black text-xs flex gap-4 mt-2 bg-white px-5 py-2.5 rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
                <span>Filled Spots: <span className="text-amber-600 font-extrabold">{currentQ.initialDotsCount}</span></span>
                <span>•</span>
                <span>Your Added: <span className="text-sky-600 font-extrabold">{activeUserTappedCount}</span></span>
                <span>•</span>
                <span>Total: <span className="text-purple-600 font-extrabold">{currentQ.initialDotsCount + activeUserTappedCount} / 10</span></span>
              </div>
            </div>

            {/* SELECTION NUMERIC CARDS BAR */}
            <div className="flex flex-col items-center justify-center gap-1.5 z-10">
              <span className="text-gray-500 font-black font-sans text-xs tracking-wide">TAP THE CARD THAT COMPLETE THE 10!</span>
              <div className="flex gap-2 justify-center max-w-4xl py-1 px-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                  const isThisSelected = selectedNum === num;
                  let cardStyle = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_6px_0_#2D3436]';
                  if (activeUserTappedCount === num && isCorrect) {
                     cardStyle = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_3px_0_#2D3436] scale-105 translate-y-0.5';
                  } else if (isThisSelected) {
                    if (isCorrect) cardStyle = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5';
                    else cardStyle = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={num}
                      whileHover={{ scale: isAnswered ? 1 : 1.15 }}
                      whileTap={{ scale: isAnswered ? 1 : 0.85 }}
                      disabled={isAnswered}
                      id={`frame-card-opt-${num}`}
                      onClick={() => handleSelectNumericCard(num)}
                      className={`w-12 h-14 md:w-14 md:h-16 rounded-2xl font-display font-black text-2xl border-3 flex items-center justify-center cursor-pointer transition-all ${cardStyle}`}
                    >
                      {num}
                    </motion.button>
                  );
                })}
              </div>

              {/* Number Sentence presentation */}
              <div className="h-10 flex items-center justify-center">
                {isAnswered && isCorrect ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="font-display font-black text-2xl md:text-3xl text-[#2D3436] bg-[#55EFC4] px-6 py-1.5 rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] flex items-center gap-2"
                  >
                    <span>{currentQ.initialDotsCount}</span>
                    <span>+</span>
                    <motion.span animate={{ scale: [1, 1.4, 1] }} className="text-[#FF7675] font-black">{currentQ.correctAnswer}</motion.span>
                    <span>=</span>
                    <span>10</span>
                    <span className="text-4xl">🌻</span>
                  </motion.div>
                ) : (
                  <div className="font-display font-black text-lg text-[#636E72] bg-white/70 px-4 py-1.5 rounded-full border-2 border-[#2D3436] border-dashed">
                    <span>{currentQ.initialDotsCount} + ? = 10</span>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="flex justify-end pr-4">
              {isAnswered && isCorrect && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  id="btn-next-frame"
                  onClick={handleNext}
                  className="kid-btn-green px-8 py-3 text-[#2D3436] font-display font-black text-xl flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>{currIdx < questions.length - 1 ? 'Next Ten-Frame' : 'Finish Game 🏆'}</span>
                  <ChevronRight size={24} />
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          /* LEVEL END CARD */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kid-card max-w-xl w-full bg-white p-8 text-center z-10 flex flex-col items-center justify-center my-auto"
          >
            <div className="text-7xl animate-bounce mb-4">🏆</div>
            <h2 className="text-3xl font-display font-black text-[#FF6B6B] mb-2 font-black">Ka Pai! Ten-Frame Star Master!</h2>
            <p className="text-[#2D3436] text-lg mb-6 font-bold font-display">
              You completed the <span className="font-display font-black text-[#74B9FF] underline decoration-wavy text-blue-600">Ten-Frame Stars</span> for Week 6 Math!
            </p>

            {/* Stars row summary */}
            <div className="flex gap-2 justify-center my-6 flex-wrap max-w-md mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s, idx) => (
                <motion.div
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: idx * 0.08, type: 'spring' }}
                  key={s}
                  className={`p-1 rounded-full border-2 border-[#2D3436] shadow-[1px_1px_0_#2D3436] ${idx < score ? 'text-amber-400 bg-white' : 'text-slate-200 bg-white'}`}
                >
                  <Star size={24} fill={idx < score ? 'currentColor' : 'none'} className={idx < score ? 'drop-shadow-sm' : ''} />
                </motion.div>
              ))}
            </div>

            <p className="text-sm font-display font-black text-[#2D3436] bg-[#FFEAA7] px-4 py-2 rounded-full mb-8 border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
              🌟 Brilliant work making 10! Let's award some new stickers!
            </p>

            <button
              id="finalize-ten-frame-btn"
              onClick={() => onGameCompleted(score)}
              className="kid-btn-green w-full max-w-xs py-4 text-[#2D3436] font-display font-black text-2xl cursor-pointer"
            >
              Collect My Stamps! 🐑
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
