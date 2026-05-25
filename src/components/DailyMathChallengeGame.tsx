/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Sparkles, Star, ChevronRight } from 'lucide-react';
import { playTap, playSuccess, playFail, playFanfare } from '../utils/audio';
import { Confetti } from './Confetti';

interface DailyMathChallengeGameProps {
  onBack: () => void;
  onChallengeCompleted: () => void;
}

interface TrainQuestion {
  instruction: string;
  sequenceList: (number | string)[];
  correctAnswer: number;
  options: number[];
}

interface SplitQuestion {
  storyText: string;
  total: number;
  visible: number;
  hiding: number;
}

interface FrameQuestion {
  initialDotsCount: number;
  correctAnswer: number;
  theme: string;
  emoji: string;
}

interface ChallengeSingleQuestion {
  id: number;
  type: 'train' | 'split' | 'frame';
  trainData?: TrainQuestion;
  splitData?: SplitQuestion;
  frameData?: FrameQuestion;
}

// 1. Expanded pools for diverse mixed 10 questions selection
const TRAIN_CHALLENGE_POOL: TrainQuestion[] = [
  {
    instruction: 'Complete the Kiwi Train! What number is missing?',
    sequenceList: [1, 2, 3, '?', 5],
    correctAnswer: 4,
    options: [2, 4, 5],
  },
  {
    instruction: 'Help Kiri the Kiwi order the carriages! Find the missing number.',
    sequenceList: [6, 7, '?', 9, 10],
    correctAnswer: 8,
    options: [7, 8, 9],
  },
  {
    instruction: 'Oh no! The train is going BACKWARDS! Find the missing number.',
    sequenceList: [7, 6, 5, '?', 3],
    correctAnswer: 4,
    options: [4, 5, 2],
  },
  {
    instruction: 'Complete the Kiwi Train track! What number is missing?',
    sequenceList: [4, 5, '?', 7, 8],
    correctAnswer: 6,
    options: [5, 6, 7]
  },
  {
    instruction: 'Oh look, the train is reversing! Find the missing carriage.',
    sequenceList: [5, 4, '?', 2, 1],
    correctAnswer: 3,
    options: [2, 3, 4]
  },
  {
    instruction: 'The happy kiwi express is speeding! Find the missing wagon.',
    sequenceList: [2, 3, '?', 5, 6],
    correctAnswer: 4,
    options: [3, 4, 5]
  }
];

const SPLIT_CHALLENGE_POOL: SplitQuestion[] = [
  {
    storyText: 'There are 5 woolly sheep altogether. 3 are eating grass outside. How many are hiding inside the cozy barn?',
    total: 5,
    visible: 3,
    hiding: 2,
  },
  {
    storyText: 'We have 5 cute lamb friends. 1 is out in the sun. How many are sleeping in the warm wooden barn?',
    total: 5,
    visible: 1,
    hiding: 4,
  },
  {
    storyText: 'Look, 10 sheep total on the NZ farm! 7 are drinking water. How many are hiding inside the barn?',
    total: 10,
    visible: 7,
    hiding: 3,
  },
  {
    storyText: 'There are 5 fluffy sheep in total. 2 are visible outside. How many are inside the wooden pen?',
    total: 5,
    visible: 2,
    hiding: 3,
  },
  {
    storyText: 'We have 10 lamb friends. 5 are chewing tasty clover. How many are sleeping inside?',
    total: 10,
    visible: 5,
    hiding: 5,
  },
  {
    storyText: 'Look at the sheep paddock! 10 sheeps total, 8 are near the trees. How many are in the warm house?',
    total: 10,
    visible: 8,
    hiding: 2,
  }
];

const FRAME_CHALLENGE_POOL: FrameQuestion[] = [
  {
    initialDotsCount: 8,
    correctAnswer: 2,
    theme: 'star',
    emoji: '⭐',
  },
  {
    initialDotsCount: 6,
    correctAnswer: 4,
    theme: 'flower',
    emoji: '🌸',
  },
  {
    initialDotsCount: 7,
    correctAnswer: 3,
    theme: 'clover',
    emoji: '🍀',
  },
  {
    initialDotsCount: 5,
    correctAnswer: 5,
    theme: 'shell',
    emoji: '🐚',
  },
  {
    initialDotsCount: 9,
    correctAnswer: 1,
    theme: 'star',
    emoji: '⭐',
  },
  {
    initialDotsCount: 4,
    correctAnswer: 6,
    theme: 'flower',
    emoji: '🌸',
  }
];

// Coordinate grids for sheep in paddock visual support
const SHEEP_COORDS = [
  { x: 15, y: 25 },
  { x: 55, y: 30 },
  { x: 30, y: 65 },
  { x: 70, y: 60 },
  { x: 45, y: 45 },
  { x: 18, y: 70 },
  { x: 75, y: 20 },
  { x: 80, y: 75 },
  { x: 35, y: 15 },
  { x: 50, y: 75 },
];

export function DailyMathChallengeGame({ onBack, onChallengeCompleted }: DailyMathChallengeGameProps) {
  // Current step state
  // 0 to 9: Dynamic mixed challenge questions
  // 10: Victory Screen
  const [currStep, setCurrStep] = useState(0);
  const [questions, setQuestions] = useState<ChallengeSingleQuestion[]>([]);

  // Interaction feedback states
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Setup random 10 mixed daily challenge questions
  useEffect(() => {
    const mixedList: ChallengeSingleQuestion[] = [];
    
    // Shuffle copy pools
    const shuffledTrain = [...TRAIN_CHALLENGE_POOL].sort(() => Math.random() - 0.5);
    const shuffledSplit = [...SPLIT_CHALLENGE_POOL].sort(() => Math.random() - 0.5);
    const shuffledFrame = [...FRAME_CHALLENGE_POOL].sort(() => Math.random() - 0.5);

    let tIdx = 0;
    let sIdx = 0;
    let fIdx = 0;

    for (let i = 0; i < 10; i++) {
      // Alternate question types to provide a super engaged and fun mixture
      const typeChoice = i % 3;
      if (typeChoice === 0) {
        mixedList.push({
          id: i,
          type: 'train',
          trainData: shuffledTrain[tIdx % shuffledTrain.length]
        });
        tIdx++;
      } else if (typeChoice === 1) {
        mixedList.push({
          id: i,
          type: 'split',
          splitData: shuffledSplit[sIdx % shuffledSplit.length]
        });
        sIdx++;
      } else {
        mixedList.push({
          id: i,
          type: 'frame',
          frameData: shuffledFrame[fIdx % shuffledFrame.length]
        });
        fIdx++;
      }
    }

    setQuestions(mixedList);
  }, []);

  const handleSelectAnswer = (num: number, correctVal: number) => {
    if (isAnswered) return;
    playTap();
    setSelectedOpt(num);

    if (num === correctVal) {
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
    } else {
      setIsCorrect(false);
      setIsAnswered(true);
      playFail();
      // Reset after a brief timeout so they can try again
      setTimeout(() => {
        setIsAnswered(false);
        setSelectedOpt(null);
        setIsCorrect(null);
      }, 1500);
    }
  };

  const handleNextChallengeStep = () => {
    playTap();
    setShowConfetti(false);
    setSelectedOpt(null);
    setIsCorrect(null);
    setIsAnswered(false);

    if (currStep < 9) {
      setCurrStep((prev) => prev + 1);
    } else {
      // Completed all 10! Show victory card state!
      playFanfare();
      setCurrStep(10);
    }
  };

  const handleFinishAndReward = () => {
    playTap();
    onChallengeCompleted(); // Reward golden kiwi sticker!
  };

  if (questions.length === 0) {
    return (
      <div className="p-8 text-center text-[#2D3436] font-display font-black text-2xl">
         Loading Daily Challenge... 🥝🐑⭐
      </div>
    );
  }

  const isCompleteState = currStep >= 10;
  const currentQ = !isCompleteState ? questions[currStep] : null;

  return (
    <div className="relative w-full h-[100vh] flex flex-col items-center justify-between bg-[#FFFBEB] p-4 select-none overflow-hidden">
      
      {/* Visual background details */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-12 left-6 text-7xl">🌈</div>
        <div className="absolute top-36 right-16 text-7xl">🦋</div>
        <div className="absolute bottom-6 left-[15vw] text-7xl">🌳</div>
        <div className="absolute bottom-6 right-[25vw] text-7xl">🌻</div>
      </div>

      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* HEADER BAR */}
      <div className="w-full flex justify-between items-center z-20">
        <button
          onClick={onBack}
          id="btn-back-from-daily-challenge"
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#2D3436] hover:bg-[#FDCB6E] rounded-full font-display font-black border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Kia ora Menu</span>
        </button>

        {/* Challenge 10-Step Progress Tracker */}
        <div className="flex gap-1 bg-white p-1.5 rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] max-w-full overflow-x-auto">
          {questions.map((q, idx) => {
            const isCompleted = idx < currStep;
            const isActive = idx === currStep;
            const emoji = q.type === 'train' ? '🚂' : q.type === 'split' ? '🐑' : '⭐';
            return (
              <div
                key={idx}
                className={`w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-all duration-300 border-2 border-[#2D3436] ${
                  isCompleted
                    ? 'bg-[#55EFC4] text-[#2D3436]'
                    : isActive
                    ? 'bg-[#FFEAA7] text-[#2D3436] scale-110 font-black ring-2 ring-amber-500'
                    : 'bg-white text-slate-300'
                }`}
              >
                {isCompleted ? (
                  <Check size={14} strokeWidth={4} />
                ) : (
                  <span className="text-[11px] md:text-sm font-display">{emoji}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Challenge Badge Info */}
        <div className="bg-[#FFEAA7] text-[#2D3436] font-display font-black px-4 py-2 rounded-full text-xs shadow-md border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] animate-pulse">
          🏆 DAILY BONUS ({currStep}/10)
        </div>
      </div>

      {/* RENDER ACTIVE CHALLENGE WORKSPACE */}
      <AnimatePresence mode="wait">
        {!isCompleteState && currentQ && currentQ.type === 'train' && currentQ.trainData && (
          <motion.div
            key={`train-step-${currStep}`}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            className="flex-1 w-full max-w-4xl flex flex-col justify-around py-2 z-10"
          >
            {/* Guide speaker bubble */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-2xl mx-auto">
              <span className="text-5xl animate-bounce">🚂</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-extrabold">Question {currStep + 1} • Train sequence</span>
                <h3 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-tight">
                  {currentQ.trainData.instruction}
                </h3>
              </div>
            </div>

            {/* Train Rails & Carriage Graphic */}
            <div className="flex flex-col items-center justify-center my-4">
              <div className="w-full relative h-2 bg-slate-400 rounded-full my-6 border-t-2 border-slate-500">
                <div className="absolute inset-x-0 -top-2 flex justify-around">
                  {[1, 2, 3, 4, 5, 6].map((k) => (
                    <div key={k} className="w-1.5 h-6 bg-amber-800/80 rounded" />
                  ))}
                </div>
              </div>

              {/* carriages list */}
              <div className="flex items-end justify-center gap-3">
                {/* Steam Engine Carriage */}
                <div className="relative flex flex-col items-center justify-end w-20 h-20 bg-amber-600 rounded-tr-3xl rounded-br-lg shadow-md border-b-4 border-amber-800">
                  <div className="absolute -top-3 left-4 w-5 h-5 bg-slate-700 rounded-t flex flex-col justify-end">
                    <motion.div 
                      className="absolute -top-4 left-1 text-base"
                      animate={{ y: [-2, -8], opacity: [0.8, 0], scale: [1, 2] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      💨
                    </motion.div>
                  </div>
                  <div className="text-center pb-2 font-display text-xl">🚂</div>
                  <div className="font-bold text-[10px] text-amber-100 uppercase tracking-widest leading-none">KIWI</div>
                </div>

                {/* Question carriage sequence */}
                {currentQ.trainData.sequenceList.map((val, idx) => {
                  const isGap = val === '?';
                  return (
                    <div
                      key={idx}
                      className={`relative w-16 h-16 rounded-2xl border-4 border-[#2D3436] flex items-center justify-center text-2xl font-display font-black shadow-md ${
                        isGap 
                          ? 'bg-[#FFEAA7] border-dashed text-[#FF7675] animate-pulse' 
                          : 'bg-[#74B9FF] text-[#2D3436]'
                      }`}
                    >
                      {isAnswered && isGap && isCorrect ? currentQ.trainData.correctAnswer : val}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Answer Options Balloons */}
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-xs font-black text-[#636E72] uppercase tracking-wider">Tap the balloon that completes the train!</span>
              <div className="flex gap-6 justify-center my-2">
                {currentQ.trainData.options.map((opt) => {
                  const isThisSelected = selectedOpt === opt;
                  let bgBtn = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_8px_0_#2D3436]';
                  if (isThisSelected) {
                    if (isCorrect) bgBtn = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_4px_0_#2D3436] translate-y-1';
                    else bgBtn = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_4px_0_#2D3436] translate-y-1 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={opt}
                      whileHover={{ scale: 1.1 }}
                      id={`train-chall-opt-${opt}`}
                      onClick={() => handleSelectAnswer(opt, currentQ.trainData!.correctAnswer)}
                      disabled={isAnswered}
                      className={`relative w-22 h-22 rounded-full flex flex-col items-center justify-center font-display font-black text-3xl border-4 cursor-pointer transition-all ${bgBtn}`}
                    >
                      <div className="absolute -bottom-3 left-10 w-1 h-5 bg-[#2D3436]" />
                      <span>{opt}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Progress to Next button */}
              {isAnswered && isCorrect && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  id="btn-next-chall-step-1"
                  onClick={handleNextChallengeStep}
                  className="kid-btn-green px-8 py-3.5 text-[#2D3436] font-display font-black text-lg flex items-center gap-2 mt-4 cursor-pointer"
                >
                  <span>Excellent! Onto Next Challenge!</span>
                  <ChevronRight size={22} />
                </motion.button>
              )}
            </div>
          </motion.div>
        )}

        {!isCompleteState && currentQ && currentQ.type === 'split' && currentQ.splitData && (
          <motion.div
            key={`sheep-step-${currStep}`}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            className="flex-1 w-full max-w-4xl flex flex-col justify-around py-2 z-10"
          >
            {/* Guide speaker bubble */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-2xl mx-auto">
              <span className="text-5xl animate-bounce">🐑</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-extrabold">Question {currStep + 1} • Number splits</span>
                <h3 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-tight">
                  {currentQ.splitData.storyText}
                </h3>
              </div>
            </div>

            {/* Split pasture visualizer */}
            <div className="flex w-full gap-4 max-w-3xl mx-auto my-2 bg-[#FFFBEB] p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] relative h-52 justify-between items-stretch">
              
              {/* Left Side: Green Outside Paddock */}
              <div className="w-1/2 bg-[#55EFC4]/10 rounded-2xl p-2 relative border-r-4 border-dashed border-[#2D3436] overflow-hidden shadow-inner flex flex-col justify-between">
                <div className="text-xs font-mono font-black text-[#2D3436] bg-[#55EFC4] px-2 py-0.5 rounded-md border-2 border-[#2D3436] self-start z-10">
                  OUTSIDE: {currentQ.splitData.visible} 🐑
                </div>

                {/* Render scattering sheep */}
                <div className="absolute inset-0 z-0">
                  {SHEEP_COORDS.slice(0, currentQ.splitData.visible).map((pt, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1, rotate: [-2, 2, -2] }}
                      transition={{ repeat: Infinity, duration: 3 + i, ease: 'easeInOut' }}
                      className="absolute text-3xl"
                      style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    >
                      🐑
                    </motion.div>
                  ))}
                </div>

                <div className="absolute bottom-2 font-display font-black text-xs text-[#2D3436] bg-[#FFEAA7] border-2 border-[#2D3436] px-3 py-0.5 rounded-full z-10">
                  Total altogether = {currentQ.splitData.total}
                </div>
              </div>

              {/* Right Side: Cozy locked wooden barn */}
              <div className="w-1/2 bg-[#FFEAA7]/20 rounded-2xl p-2 relative flex flex-col justify-between items-center overflow-hidden shadow-inner border-2 border-transparent">
                <div className="text-xs font-mono font-black text-[#2D3436] bg-[#FF7675] px-2 py-0.5 rounded-md border-2 border-[#2D3436] self-start z-10">
                  BARN: Hiding ?
                </div>

                <div className="flex flex-col items-center justify-center flex-1">
                  <span className="text-5xl">🛖</span>
                  {isAnswered && isCorrect ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-1 flex gap-1 justify-center max-w-full flex-wrap"
                    >
                      {Array.from({ length: currentQ.splitData.hiding }).map((_, idx) => (
                        <span key={idx} className="text-xl">🐑</span>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="text-2xl font-display font-black text-[#FF7675] bg-white w-9 h-9 rounded-full border-2 border-[#2D3436] flex items-center justify-center shadow-[1px_1px_0_#2D3436] animate-bounce mb-1">
                      ?
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Numeric Button Options based on Total */}
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-xs font-black text-[#636E72] uppercase tracking-wider">Choose the hiding number of sheep!</span>
              <div className="flex flex-wrap justify-center gap-3 py-1 px-4">
                {Array.from({ length: currentQ.splitData.total + 1 }).map((_, num) => {
                  const isThisSelected = selectedOpt === num;
                  let bgColors = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_6px_0_#2D3436]';
                  if (isThisSelected) {
                    if (isCorrect) bgColors = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5';
                    else bgColors = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={num}
                      whileHover={{ scale: 1.05 }}
                      disabled={isAnswered}
                      id={`sheep-chall-opt-${num}`}
                      onClick={() => handleSelectAnswer(num, currentQ.splitData!.hiding)}
                      className={`w-14 h-14 rounded-2xl font-display font-black text-2xl border-3 flex items-center justify-center cursor-pointer transition-all ${bgColors}`}
                    >
                      {num}
                    </motion.button>
                  );
                })}
              </div>

              {/* Step completion info / Next step button */}
              <div className="h-14 flex items-center justify-center">
                {isAnswered && isCorrect ? (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    id="btn-next-chall-step-2"
                    onClick={handleNextChallengeStep}
                    className="kid-btn-green px-8 py-3 text-[#2D3436] font-display font-black text-lg flex items-center gap-2 cursor-pointer"
                  >
                    <span>Brilliant Splits! Onto Next Card!</span>
                    <ChevronRight size={22} />
                  </motion.button>
                ) : (
                  <div className="font-display font-black text-lg text-[#636E72] bg-white/70 px-4 py-1 rounded-full border-2 border-[#2D3436] border-dashed">
                    {currentQ.splitData.visible} + ? = {currentQ.splitData.total}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {!isCompleteState && currentQ && currentQ.type === 'frame' && currentQ.frameData && (
          <motion.div
            key={`frame-step-${currStep}`}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            className="flex-1 w-full max-w-4xl flex flex-col justify-around py-2 z-10"
          >
            {/* Guide speaker bubble */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-2xl mx-auto">
              <span className="text-5xl animate-bounce">⭐</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-extrabold">Question {currStep + 1} • Ten-Frame bonds</span>
                <h3 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-tight">
                  There are <span className="text-[#FF7675] font-black underline">{currentQ.frameData.initialDotsCount}</span> orange items in the Ten-Frame. How many more {currentQ.frameData.theme}s make <span className="text-violet-600 font-extrabold text-blue-600">10</span>?
                </h3>
              </div>
            </div>

            {/* Ten frame playground */}
            <div className="flex flex-col items-center justify-center my-3">
              <div className="bg-[#FFEAA7]/90 p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] inline-block">
                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: 10 }).map((_, slotIdx) => {
                    const isPrefilled = slotIdx < currentQ.frameData!.initialDotsCount;
                    const isUserFilled = isAnswered && isCorrect && slotIdx >= currentQ.frameData!.initialDotsCount;

                    return (
                      <div
                        key={slotIdx}
                        className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center text-3xl border-3 border-[#2D3436] relative transition-all ${
                          isPrefilled
                            ? 'bg-[#FFEAA7]/30'
                            : isUserFilled
                            ? 'bg-[#74B9FF]/20'
                            : 'bg-white border-dashed border-slate-300'
                        }`}
                      >
                        {isPrefilled && (
                          <motion.div
                            animate={{ scale: [1, 1.08, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="text-4xl"
                          >
                            🍊
                          </motion.div>
                        )}
                        {!isPrefilled && isUserFilled && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-4xl"
                          >
                            {currentQ.frameData!.emoji}
                          </motion.div>
                        )}
                        <span className="absolute bottom-0 right-1.5 text-[8px] text-amber-900/30 font-black font-mono">
                          {slotIdx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tap option block inputs */}
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-xs font-black text-[#636E72] uppercase tracking-wider">Tap the card that completes our 10!</span>
              <div className="flex gap-2 justify-center py-1 px-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                  const isThisSelected = selectedOpt === num;
                  let cardStyle = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_6px_0_#2D3436]';

                  if (isThisSelected) {
                    if (isCorrect) cardStyle = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5';
                    else cardStyle = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={num}
                      whileHover={{ scale: 1.1 }}
                      disabled={isAnswered}
                      id={`frame-chall-opt-${num}`}
                      onClick={() => handleSelectAnswer(num, currentQ.frameData!.correctAnswer)}
                      className={`w-11 h-13 md:w-13 md:h-15 rounded-2xl font-display font-black text-xl border-3 flex items-center justify-center cursor-pointer transition-all ${cardStyle}`}
                    >
                      {num}
                    </motion.button>
                  );
                })}
              </div>

              {/* Next step button */}
              <div className="h-14 flex items-center justify-center">
                {isAnswered && isCorrect ? (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    id="btn-finish-challenge-bonus"
                    onClick={handleNextChallengeStep}
                    className="kid-btn-green px-8 py-3.5 text-[#2D3436] font-display font-black text-lg flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <span>Super Ten-Frame! Next challenge! 🏆</span>
                    <ChevronRight size={22} />
                  </motion.button>
                ) : (
                  <div className="font-display font-black text-base text-[#636E72] bg-white/70 px-4 py-1.5 rounded-full border-2 border-[#2D3436] border-dashed">
                    {currentQ.frameData.initialDotsCount} + ? = 10
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {isCompleteState && (
          <motion.div
            key="success-celebration"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 w-full max-w-xl flex flex-col justify-center items-center text-center z-10 p-6 animate-fade-in"
          >
            <div className="text-8xl animate-bounce mb-4 text-display">👑🥝✨</div>
            <h2 className="text-4xl font-display font-black text-[#FF6B6B] leading-tight mb-2">
              Tumeke Challenge Master!
            </h2>
            <p className="text-[#2D3436] text-lg font-bold max-w-md leading-snug">
              You played all math games perfectly and conquered the <span className="font-display font-black text-[#74B9FF] underline decoration-wavy">Daily Challenge</span>!
            </p>

            {/* Achievement Badge Graphic */}
            <div className="my-6 p-5 bg-[#FFEAA7] rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] flex flex-col items-center max-w-xs w-full animate-pulse">
              <span className="text-7xl">👑🥝</span>
              <h4 className="font-display font-black text-lg text-[#2D3436] mt-2">
                Rare Golden Kiwi Stamp
              </h4>
              <p className="text-xs text-[#636E72] mt-1 font-semibold">
                ⭐️ Exclusive Daily Challenge Reward!
              </p>
            </div>

            <p className="text-xs font-semibold text-[#2D3436] bg-[#55EFC4] border-3 border-[#2D3436] px-4 py-2 rounded-full mb-6 max-w-xs shadow-[2px_2px_0_#2D3436]">
              🌟 A shiny golden badge was added to your NZ meadow scenery board! Show your teacher!
            </p>

            <button
              id="finalize-bonus-challenge-reward-btn"
              onClick={handleFinishAndReward}
              className="kid-btn-green w-full max-w-sm py-4.5 text-[#2D3436] font-display font-black text-2xl cursor-pointer"
            >
              Collect My Golden Reward! 👑
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
