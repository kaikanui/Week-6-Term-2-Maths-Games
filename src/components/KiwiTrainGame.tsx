/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw, Star, Sparkles, Check, ChevronRight } from 'lucide-react';
import { playTap, playSuccess, playFail } from '../utils/audio';
import { Confetti } from './Confetti';

interface KiwiTrainGameProps {
  onBack: () => void;
  onGameCompleted: (scoreBonus: number) => void;
}

interface Question {
  id: number;
  type: 'sequence' | 'backwards' | 'order' | 'count';
  instruction: string;
  sequenceList?: (number | string)[]; // e.g. [1, 2, 3, "?", 5]
  correctAnswer: number | string | number[]; // either the missing number or ordered indexes
  options?: (number | string)[]; // balloon choice values
  orderItems?: { id: number; value: number; color: string }[]; // for sorting
  countObjects?: { id: number; emoji: string; x: number; y: number }[]; // for counting
}

const QUESTIONS_POOL: Question[] = [
  {
    id: 1,
    type: 'sequence',
    instruction: 'Complete the Kiwi Train! What number is missing?',
    sequenceList: [1, 2, 3, '?', 5],
    correctAnswer: 4,
    options: [2, 4, 5]
  },
  {
    id: 2,
    type: 'sequence',
    instruction: 'Help the train go forward! Find the missing number.',
    sequenceList: [5, 6, '?', 8, 9],
    correctAnswer: 7,
    options: [6, 7, 8]
  },
  {
    id: 3,
    type: 'backwards',
    instruction: 'Oh, the train is going BACKWARDS! 10, 9, 8, 7...',
    sequenceList: [10, 9, 8, '?', 6],
    correctAnswer: 7,
    options: [6, 7, 5]
  },
  {
    id: 4,
    type: 'count',
    instruction: 'How many cozy kiwi eggs are warm in the nest? Count them!',
    correctAnswer: 6,
    options: [5, 6, 7],
    countObjects: [
      { id: 1, emoji: '🥚', x: 20, y: 35 },
      { id: 2, emoji: '🥚', x: 45, y: 25 },
      { id: 3, emoji: '🥚', x: 70, y: 35 },
      { id: 4, emoji: '🥚', x: 30, y: 65 },
      { id: 5, emoji: '🥚', x: 55, y: 65 },
      { id: 6, emoji: '🥚', x: 40, y: 45 },
    ]
  },
  {
    id: 5,
    type: 'order',
    instruction: 'Tap the cheeky Kiwi birds from SMALLEST to BIGGEST!',
    correctAnswer: [2, 4, 5],
    orderItems: [
      { id: 0, value: 4, color: 'bg-indigo-300' },
      { id: 1, value: 2, color: 'bg-emerald-300' },
      { id: 2, value: 5, color: 'bg-rose-300' },
    ]
  },
  {
    id: 6,
    type: 'sequence',
    instruction: 'Find the missing number to help Kiri reach her friends!',
    sequenceList: [2, 3, 4, '?', 6],
    correctAnswer: 5,
    options: [3, 5, 7]
  },
  {
    id: 7,
    type: 'backwards',
    instruction: 'Count backward again! What comes before 5?',
    sequenceList: [6, 5, '?', 3, 2],
    correctAnswer: 4,
    options: [4, 3, 2]
  },
  {
    id: 8,
    type: 'count',
    instruction: 'Count the beautiful stars shining in the sky!',
    correctAnswer: 8,
    options: [7, 8, 9],
    countObjects: [
      { id: 1, emoji: '⭐', x: 15, y: 20 },
      { id: 2, emoji: '⭐', x: 35, y: 25 },
      { id: 3, emoji: '⭐', x: 60, y: 15 },
      { id: 4, emoji: '⭐', x: 80, y: 25 },
      { id: 5, emoji: '⭐', x: 25, y: 65 },
      { id: 6, emoji: '⭐', x: 45, y: 55 },
      { id: 7, emoji: '⭐', x: 70, y: 65 },
      { id: 8, emoji: '⭐', x: 50, y: 35 }
    ]
  },
  {
    id: 9,
    type: 'order',
    instruction: 'Sort the numbers from smallest to biggest to make a path!',
    correctAnswer: [3, 6, 8],
    orderItems: [
      { id: 0, value: 6, color: 'bg-amber-300' },
      { id: 1, value: 8, color: 'bg-sky-300' },
      { id: 2, value: 3, color: 'bg-purple-300' }
    ]
  },
  {
    id: 10,
    type: 'sequence',
    instruction: 'Complete the Kiwi Train track! What number is missing?',
    sequenceList: [4, 5, '?', 7, 8],
    correctAnswer: 6,
    options: [5, 6, 7]
  },
  {
    id: 11,
    type: 'backwards',
    instruction: 'Help! Kiri is rolling backward down the hill! 5, 4, 3...',
    sequenceList: [5, 4, 3, '?', 1],
    correctAnswer: 2,
    options: [1, 2, 3]
  },
  {
    id: 12,
    type: 'count',
    instruction: 'Count the beautiful NZ kowhai flowers! How many are there?',
    correctAnswer: 7,
    options: [6, 7, 8],
    countObjects: [
      { id: 1, emoji: '🌸', x: 20, y: 25 },
      { id: 2, emoji: '🌸', x: 50, y: 15 },
      { id: 3, emoji: '🌸', x: 75, y: 25 },
      { id: 4, emoji: '🌸', x: 30, y: 50 },
      { id: 5, emoji: '🌸', x: 60, y: 45 },
      { id: 6, emoji: '🌸', x: 15, y: 70 },
      { id: 7, emoji: '🌸', x: 45, y: 70 }
    ]
  },
  {
    id: 13,
    type: 'order',
    instruction: 'Tap these juicy blueberries from SMALLEST to BIGGEST numbers!',
    correctAnswer: [2, 7, 9],
    orderItems: [
      { id: 0, value: 7, color: 'bg-indigo-400' },
      { id: 1, value: 2, color: 'bg-blue-400' },
      { id: 2, value: 9, color: 'bg-violet-400' }
    ]
  },
  {
    id: 14,
    type: 'sequence',
    instruction: 'Help! Carriage number 2 took off! Replace the missing carriage.',
    sequenceList: [1, '?', 3, 4, 5],
    correctAnswer: 2,
    options: [2, 3, 4]
  },
  {
    id: 15,
    type: 'backwards',
    instruction: 'The express train is going backward! What number is missing?',
    sequenceList: [9, 8, '?', 6, 5],
    correctAnswer: 7,
    options: [6, 7, 8]
  }
];

export function KiwiTrainGame({ onBack, onGameCompleted }: KiwiTrainGameProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currIndex, setCurrIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  // States for 'order' type questions
  const [orderTapSequence, setOrderTapSequence] = useState<number[]>([]); // values tapped in order
  const [orderCompleted, setOrderCompleted] = useState(false);

  // Stats
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  // Initialize questions
  useEffect(() => {
    // Pick 10 random questions
    const shuffled = [...QUESTIONS_POOL].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.slice(0, 10));
  }, []);

  if (questions.length === 0) {
    return <div className="p-8 text-center text-xl">Loading Kiwi Train...</div>;
  }

  const currentQuestion = questions[currIndex];

  const handleSelectOption = (opt: number | string) => {
    if (isAnswered) return;
    playTap();
    setSelectedOpt(opt);

    if (opt === currentQuestion.correctAnswer) {
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
      setCorrectAnswersCount((prev) => prev + 1);
    } else {
      setIsCorrect(false);
      setIsAnswered(true);
      playFail();
      // Auto reset answer in 1.8 seconds to try again
      setTimeout(() => {
        setIsAnswered(false);
        setSelectedOpt(null);
        setIsCorrect(null);
      }, 1500);
    }
  };

  const handleTapOrderItem = (val: number) => {
    if (isAnswered || orderTapSequence.includes(val)) return;
    playTap();
    
    const newSeq = [...orderTapSequence, val];
    setOrderTapSequence(newSeq);

    // Check if correct order so far
    const targetOrder = currentQuestion.correctAnswer as number[];
    const isStepCorrect = newSeq.every((v, idx) => v === targetOrder[idx]);

    if (!isStepCorrect) {
      // Made mistake
      setIsCorrect(false);
      setIsAnswered(true);
      playFail();
      setTimeout(() => {
        setOrderTapSequence([]);
        setIsAnswered(false);
        setIsCorrect(null);
      }, 1200);
      return;
    }

    if (newSeq.length === targetOrder.length) {
      // Completed sorting!
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
      setCorrectAnswersCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    playTap();
    setShowConfetti(false);
    setSelectedOpt(null);
    setIsCorrect(null);
    setIsAnswered(false);
    setOrderTapSequence([]);

    if (currIndex < questions.length - 1) {
      setCurrIndex((prev) => prev + 1);
    } else {
      // Finished all 5 questions!
      setGameFinished(true);
      playFanfareCustom();
    }
  };

  const playFanfareCustom = () => {
    import('../utils/audio').then((m) => m.playFanfare());
  };

  const handleFinishCustom = () => {
    playTap();
    onGameCompleted(correctAnswersCount); // Let parent handle sticker rewards
  };

  return (
    <div className="relative w-full h-[100vh] flex flex-col items-center justify-between bg-[#FFFBEB] p-4 select-none overflow-hidden">
      {/* Background visual elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-10 left-10 text-6xl">☁️</div>
        <div className="absolute top-24 right-20 text-6xl">☁️</div>
        <div className="absolute bottom-5 left-[30vw] text-6xl">🌲</div>
        <div className="absolute bottom-5 right-[10vw] text-7xl">🌲</div>
      </div>

      {/* Confetti Container */}
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* HEADER BAR */}
      <div className="w-full flex justify-between items-center z-10">
        <button
          onClick={onBack}
          id="btn-back-to-menu"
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
                idx < currIndex
                  ? 'bg-[#55EFC4] text-[#2D3436] font-bold'
                  : idx === currIndex
                  ? 'bg-[#FDCB6E] text-[#2D3436] scale-110 font-bold'
                  : 'bg-white text-slate-400'
              }`}
            >
              {idx < currIndex ? (
                <Check size={16} strokeWidth={4} />
              ) : (
                <span className="font-display font-black text-xs">{idx + 1}</span>
              )}
            </div>
          ))}
        </div>

        {/* NZ Badge Info */}
        <div className="right-4 bg-[#74B9FF] text-[#2D3436] font-display font-black px-4 py-2 rounded-full text-xs shadow-md border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
          🥝 Kiwi Train (Chapter 2)
        </div>
      </div>

      {/* GAME WORKSPACE */}
      <AnimatePresence mode="wait">
        {!gameFinished ? (
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: 'spring', damping: 20 }}
            className="flex-1 w-full max-w-4xl flex flex-col justify-around py-2 z-10"
          >
            {/* INSTRUCTION SPEECH BUBBLE */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-2xl mx-auto">
              <span className="text-4xl animate-bounce">🥝</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-black">Kiri the Kiwi says:</span>
                <h2 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-tight">
                  {currentQuestion.instruction}
                </h2>
              </div>
            </div>

            {/* DYNAMIC GAME PLAYGROUND BASED ON QUESTION TYPE */}

            {/* 1. Train / Sequence Types */}
            {(currentQuestion.type === 'sequence' || currentQuestion.type === 'backwards') && (
              <div className="flex flex-col items-center justify-center my-4">
                {/* Train Track */}
                <div className="w-full relative h-2 bg-slate-400 rounded-full my-8 border-t-2 border-slate-500">
                  <div className="absolute inset-x-0 -top-2 flex justify-around">
                    {[1, 2, 3, 4, 5, 6].map((k) => (
                      <div key={k} className="w-1.5 h-6 bg-amber-800/80 rounded" />
                    ))}
                  </div>
                </div>

                {/* Train Carriages */}
                <div className="flex items-end justify-center gap-1.5 md:gap-3">
                  {/* Train Steam Engine Head */}
                  <div className="relative flex flex-col items-center justify-end w-20 h-20 bg-amber-600 rounded-tr-3xl rounded-br-lg shadow-md border-b-4 border-amber-800">
                    {/* Smokestack */}
                    <div className="absolute -top-3 left-4 w-5 h-5 bg-slate-700 rounded-t flex flex-col justify-end">
                      <motion.div 
                        animate={{ y: [-2, -10], opacity: [0.8, 0], scale: [1, 2] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                        className="absolute -top-4 left-1 text-base"
                      >
                        💨
                      </motion.div>
                    </div>
                    {/* Engine Face */}
                    <div className="text-center pb-2 font-display text-xl">🚂</div>
                    <div className="font-bold text-[10px] text-amber-100 uppercase tracking-widest leading-none">KIWI</div>
                    {/* Wheels */}
                    <div className="absolute -bottom-2 flex gap-4">
                      <div className="w-5 h-5 bg-slate-800 rounded-full animate-spin [animation-duration:3s]" />
                      <div className="w-5 h-5 bg-slate-800 rounded-full animate-spin [animation-duration:3s]" />
                    </div>
                  </div>

                  {/* Connecting Bar */}
                  <div className="w-3 h-1.5 bg-slate-500 mb-2" />

                  {/* Train Carriages with Numbers */}
                  {currentQuestion.sequenceList?.map((num, i) => {
                    const isTarget = num === '?';
                    return (
                      <span key={i} className="flex items-center">
                        <motion.div
                          animate={isTarget && isCorrect === null ? { scale: [1, 1.05, 1], rotate: [-2, 2, -2] } : {}}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className={`relative w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center font-bold text-2xl md:text-3xl border-b-4 shadow-md ${
                            isTarget
                              ? isCorrect
                                ? 'bg-emerald-400 text-white border-emerald-600'
                                : 'bg-amber-300 text-amber-800 border-amber-500 animate-pulse'
                              : 'bg-white text-blue-600 border-slate-300'
                          }`}
                        >
                          {isTarget && isCorrect ? currentQuestion.correctAnswer : num}

                          {/* Wheels */}
                          <div className="absolute -bottom-2 flex justify-between w-4/5 px-1">
                            <div className="w-4 h-4 bg-slate-700 rounded-full" />
                            <div className="w-4 h-4 bg-slate-700 rounded-full" />
                          </div>
                        </motion.div>
                        {i < (currentQuestion.sequenceList?.length || 0) - 1 && (
                          <div className="w-3.5 h-1.5 bg-slate-500 mb-2" />
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Count Objects Type */}
            {currentQuestion.type === 'count' && (
              <div className="relative w-full max-w-md h-48 bg-amber-50 rounded-2xl mx-auto shadow-inner border-2 border-amber-200 overflow-hidden flex items-center justify-center">
                {/* Nest visualization */}
                <div className="absolute bottom-2 inset-x-12 h-16 bg-amber-900/30 rounded-full border-t-4 border-amber-700/50 flex justify-center items-end pb-1 text-slate-800 font-bold font-sans text-xs">
                  🪹 Kiwi Nest Coziness
                </div>
                {/* Sprinkles of eggs */}
                {currentQuestion.countObjects?.map((obj) => (
                  <motion.div
                    key={obj.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: obj.id * 0.1, type: 'spring' }}
                    className="absolute text-5xl cursor-pointer"
                    style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                    whileTap={{ scale: 1.3 }}
                    onClick={playTap}
                  >
                    {obj.emoji}
                  </motion.div>
                ))}
              </div>
            )}

            {/* 3. Order Items (smallest to biggest) */}
            {currentQuestion.type === 'order' && (
              <div className="flex flex-col items-center justify-center my-4 gap-4">
                {/* Destination Nest */}
                <div className="flex gap-4 p-3 bg-white/70 rounded-full border-2 border-dashed border-slate-400 min-w-[200px] justify-center min-h-[50px] items-center">
                  {orderTapSequence.length === 0 ? (
                    <span className="text-gray-500 font-bold text-sm">TAP TO PUT THE BIRDS HERE!</span>
                  ) : (
                    orderTapSequence.map((v, i) => (
                      <motion.div
                        key={i}
                        layoutId={`order-box-${v}`}
                        className="bg-emerald-400 border-b-4 border-emerald-600 text-white font-bold w-12 h-12 rounded-full flex items-center justify-center text-lg shadow-md"
                      >
                        {v}
                      </motion.div>
                    ))
                  )}
                  {isAnswered && isCorrect && (
                    <span className="text-emerald-600 font-bold animate-bounce text-sm">Ka Pai! ✨</span>
                  )}
                </div>

                {/* Mixed-up birds items to tap */}
                <div className="flex justify-center gap-10 mt-4">
                  {currentQuestion.orderItems?.map((item) => {
                    const isTapped = orderTapSequence.includes(item.value);
                    return (
                      <div key={item.id} className="relative w-20 h-24 flex flex-col items-center">
                        <AnimatePresence>
                          {!isTapped && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              id={`order-btn-${item.value}`}
                              onClick={() => handleTapOrderItem(item.value)}
                              className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-bold text-xl text-slate-800 shadow-md border-b-4 border-slate-500/40 cursor-pointer ${item.color}`}
                            >
                              <span className="text-2xl -mt-1">🐤</span>
                              <span className="text-lg -mt-1">{item.value}</span>
                            </motion.button>
                          )}
                        </AnimatePresence>
                        {isTapped && (
                          <div className="w-16 h-16 rounded-2xl bg-white/30 border-2 border-dashed border-slate-300 flex items-center justify-center">
                            <Check className="text-slate-400" size={24} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SELECTION BAR (For Sequence, Backwards, Count) */}
            {currentQuestion.type !== 'order' && (
              <div className="flex justify-center gap-6 md:gap-10 my-4">
                {currentQuestion.options?.map((opt, i) => {
                  const isThisSelected = selectedOpt === opt;
                  let bgBtn = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_8px_0_#2D3436]';
                  if (isThisSelected) {
                    if (isCorrect) bgBtn = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_4px_0_#2D3436] translate-y-1';
                    else bgBtn = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_4px_0_#2D3436] translate-y-1 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={i}
                      whileHover={{ scale: isAnswered ? 1 : 1.1 }}
                      whileTap={{ scale: isAnswered ? 1 : 0.9 }}
                      id={`opt-btn-${opt}`}
                      onClick={() => handleSelectOption(opt)}
                      disabled={isAnswered}
                      className={`relative w-24 h-24 rounded-full flex flex-col items-center justify-center font-display font-black text-4xl border-4 cursor-pointer transition-all ${bgBtn}`}
                    >
                      {/* Stylized Balloon String */}
                      <div className="absolute -bottom-3 left-12 w-1 h-5 bg-[#2D3436]" />
                      <span>{opt}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* FEEDBACK STATUS BOARD */}
            <div className="h-14 flex items-center justify-center">
              <AnimatePresence>
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    {isCorrect ? (
                      <span className="bg-[#55EFC4] text-[#2D3436] px-6 py-3.5 rounded-2xl font-display font-black text-lg border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] flex items-center gap-2">
                        <Sparkles size={20} className="animate-spin" />
                        <span>Ka Pai! Perfect answer! Choice!</span>
                      </span>
                    ) : (
                      <span className="bg-[#FF7675] text-white px-6 py-3.5 rounded-2xl font-display font-black text-lg border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] flex items-center gap-2">
                         Let's try again together! You can do it!
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ACTION/NEXT BUTTON */}
            <div className="flex justify-end p-2 pr-6">
              {isAnswered && isCorrect && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  id="btn-next-kiwi-question"
                  onClick={handleNext}
                  className="kid-btn-green px-8 py-3 text-[#2D3436] font-display font-black text-xl flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>{currIndex < questions.length - 1 ? 'Next Train Card' : 'Finish Game 🏆'}</span>
                  <ChevronRight size={24} />
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          /* LEVEL COMPLETE SUMMARY FOR YEAR 1 */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kid-card max-w-xl w-full bg-white p-8 text-center z-10 flex flex-col items-center justify-center my-auto"
          >
            <div className="text-7xl animate-bounce mb-4">🏆</div>
            <h2 className="text-3xl font-display font-black text-[#FF6B6B] mb-2 font-black">Tumeke! Awesome Work!</h2>
            <p className="text-[#2D3436] text-lg mb-6 font-bold">
              You completed the <span className="font-display font-black text-[#74B9FF] underline decoration-wavy">Kiwi Number Train</span> for Week 6 Math!
            </p>

            {/* Level Score visual stars row */}
            <div className="flex gap-2 justify-center my-6 flex-wrap max-w-md mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s, idx) => (
                <motion.div
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: idx * 0.08, type: 'spring' }}
                  key={s}
                  className={`p-1 rounded-full border-2 border-[#2D3436] shadow-[1px_1px_0_#2D3436] ${idx < correctAnswersCount ? 'text-amber-400 bg-white' : 'text-slate-200 bg-white'}`}
                >
                  <Star size={24} fill={idx < correctAnswersCount ? 'currentColor' : 'none'} className={idx < correctAnswersCount ? 'drop-shadow-sm' : ''} />
                </motion.div>
              ))}
            </div>

            <p className="text-sm font-display font-black text-[#2D3436] bg-[#FFEAA7] px-4 py-2 rounded-full mb-8 border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
              🌟 You found {correctAnswersCount} correct sequences! Let's go collect sticker rewards!
            </p>

            <button
              id="finalize-kiwi-train-btn"
              onClick={handleFinishCustom}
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
