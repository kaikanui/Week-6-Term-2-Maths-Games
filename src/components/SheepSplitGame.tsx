/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Sparkles, Star, ChevronRight } from 'lucide-react';
import { playTap, playSuccess, playFail } from '../utils/audio';
import { Confetti } from './Confetti';

interface SheepSplitGameProps {
  onBack: () => void;
  onGameCompleted: (scoreBonus: number) => void;
}

interface SplitsQuestion {
  id: number;
  total: number; // 5 or 10
  visible: number; // number of sheep in paddock
  hiding: number; // number of sheep in barn
  storyText: string;
}

const SH_POOL: SplitsQuestion[] = [
  // Splits of 5
  { id: 1, total: 5, visible: 3, hiding: 2, storyText: "There are 5 sheep altogether. 3 are playing on the grass. How many are hiding in the red barn?" },
  { id: 2, total: 5, visible: 1, hiding: 4, storyText: "Look, 5 woolly sheep! 1 is outside eating grass. How many are sleeping in the warm barn?" },
  { id: 3, total: 5, visible: 4, hiding: 1, storyText: "We have 5 cute sheep. 4 are jumping on the paddock. How many are inside the wooden barn?" },
  { id: 4, total: 5, visible: 2, hiding: 3, storyText: "5 friendly sheep! 2 are out in the sun. How many are hiding under the shady roof?" },
  { id: 5, total: 5, visible: 5, hiding: 0, storyText: "All 5 sheep are out on the green field! How many are hiding in the barn?" },
  { id: 6, total: 5, visible: 0, hiding: 5, storyText: "Look! 5 sheep in total, but none are outside in the paddock. How many are staying dry inside the barn?" },
  { id: 7, total: 5, visible: 2, hiding: 3, storyText: "Keri’s farm is home to 5 fluffy sheep. 2 are enjoying the warm sun. How many are eating inside?" },
  // Splits of 10
  { id: 8, total: 10, visible: 6, hiding: 4, storyText: "We have 10 sheep total. 6 are playing in the mud. How many are hiding inside?" },
  { id: 9, total: 10, visible: 8, hiding: 2, storyText: "There are 10 sheep altogether on the farm. 8 are eating hay. How many are hiding?" },
  { id: 10, total: 10, visible: 5, hiding: 5, storyText: "There are 10 sheep total. 5 are near the fence. How many are hiding in the barn?" },
  { id: 11, total: 10, visible: 7, hiding: 3, storyText: "Look, 10 woolly lamb friends! 7 are out on the field. How many are inside?" },
  { id: 12, total: 10, visible: 9, hiding: 1, storyText: "Let us make 10! 9 sheep are drinking water. How many are hiding inside the barn?" },
  { id: 13, total: 10, visible: 4, hiding: 6, storyText: "10 sweet sheep total! 4 are wandering in the hills. How many are resting inside the paddock barn?" },
  { id: 14, total: 10, visible: 3, hiding: 7, storyText: "We are making a bond of 10! 3 sheep are chewing grass. How many are hiding under the barn roof?" },
  { id: 15, total: 10, visible: 2, hiding: 8, storyText: "Look at the stars, 10 sheep are home! 2 are visible outside. How many are hiding inside the barn?" }
];

export function SheepSplitGame({ onBack, onGameCompleted }: SheepSplitGameProps) {
  const [questions, setQuestions] = useState<SplitsQuestion[]>([]);
  const [currIdx, setCurrIdx] = useState(0);
  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  // Stats
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  useEffect(() => {
    // Pick 5 from splits of 5 and 5 from splits of 10
    const pool5 = SH_POOL.filter(q => q.total === 5).sort(() => Math.random() - 0.5).slice(0, 5);
    const pool10 = SH_POOL.filter(q => q.total === 10).sort(() => Math.random() - 0.5).slice(0, 5);
    setQuestions([...pool5, ...pool10]);
  }, []);

  if (questions.length === 0) {
    return <div className="p-8 text-center text-xl">Loading Barn Game...</div>;
  }

  const currentQ = questions[currIdx];

  // Helper arrays to map rendering circles / sheep coordinates
  const sheepCoordinates = [
    { x: 10, y: 15 },
    { x: 45, y: 18 },
    { x: 20, y: 48 },
    { x: 60, y: 45 },
    { x: 35, y: 68 },
    { x: 12, y: 70 },
    { x: 50, y: 72 },
    { x: 75, y: 20 },
    { x: 80, y: 62 },
    { x: 40, y: 40 }
  ];

  const handleSelectAnswer = (num: number) => {
    if (isAnswered) return;
    playTap();
    setSelectedNum(num);

    if (num === currentQ.hiding) {
      setIsCorrect(true);
      setIsAnswered(true);
      setShowConfetti(true);
      playSuccess();
      setScore(prev => prev + 1);
    } else {
      setIsCorrect(false);
      setIsAnswered(true);
      playFail();
      // Try again
      setTimeout(() => {
        setIsAnswered(false);
        setSelectedNum(null);
        setIsCorrect(null);
      }, 1500);
    }
  };

  const handleNext = () => {
    playTap();
    setShowConfetti(false);
    setSelectedNum(null);
    setIsCorrect(null);
    setIsAnswered(false);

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

  return (
    <div className="relative w-full h-[100vh] flex flex-col items-center justify-between bg-[#FFFBEB] p-4 select-none overflow-hidden">
      {/* Visual Kiwi Trees/Bushes */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-12 left-5 text-7xl">🌳</div>
        <div className="absolute top-48 right-12 text-7xl">🌳</div>
        <div className="absolute bottom-5 left-[5vw] text-7xl">🌾</div>
        <div className="absolute bottom-5 right-[5vw] text-7xl">🌾</div>
      </div>

      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* HEADER */}
      <div className="w-full flex justify-between items-center z-10">
        <button
          onClick={onBack}
          id="btn-back-from-sheep"
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#2D3436] hover:bg-[#FDCB6E] rounded-full font-display font-black border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] active:translate-y-0.5 active:shadow-[1px_1px_0_#2D3436] transition-all text-sm cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>Kia ora Menu</span>
        </button>

        {/* Level Indicator */}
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

        {/* Topic Banner */}
        <div className="bg-[#55EFC4] text-[#2D3436] font-display font-black px-4 py-2 rounded-full text-xs border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436]">
          🐑 Hiding Sheep (Composition)
        </div>
      </div>

      {/* WORKSPACE */}
      <AnimatePresence mode="wait">
        {!gameFinished ? (
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 w-full max-w-5xl flex flex-col justify-around py-1 z-10"
          >
            {/* Story Text Box (Read aloud vibe) */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] max-w-3xl mx-auto">
              <span className="text-4xl animate-bounce">🐑</span>
              <div className="text-left">
                <span className="font-mono text-xs text-[#E17055] block uppercase tracking-wider font-extrabold">How many sheep are hiding?</span>
                <h3 className="text-lg md:text-xl font-display font-black text-[#2D3436] leading-snug">
                  {currentQ.storyText}
                </h3>
              </div>
            </div>

            {/* FARM SPLIT VISUAL PLAYGROUND */}
            <div className="flex w-full gap-4 max-w-4xl mx-auto my-1 bg-[#FFFBEB] p-4 rounded-3xl border-4 border-[#2D3436] shadow-[4px_4px_0_#2D3436] relative h-56 md:h-64 justify-between items-stretch">
              
              {/* LEFT SIDE: GREEN PADDOCK (Visible Sheep) */}
              <div className="w-1/2 bg-[#55EFC4]/10 rounded-2xl p-2 relative border-r-4 border-dashed border-[#2D3436] overflow-hidden shadow-inner flex flex-col justify-between">
                <div className="text-xs font-mono font-black text-[#2D3436] bg-[#55EFC4] px-2.5 py-1 rounded-md border-2 border-[#2D3436] self-start z-10">
                  🟢 OUTSIDE FIELD: {currentQ.visible} {currentQ.visible === 1 ? 'sheep' : 'sheep'}
                </div>

                {/* Render Visible Sheep randomly positioned */}
                <div className="absolute inset-0 top-6">
                  {Array.from({ length: currentQ.visible }).map((_, i) => {
                    const coords = sheepCoordinates[i] || { x: 30, y: 30 };
                    return (
                      <motion.div
                        key={i}
                        animate={{ scale: [1, 1.05, 1], y: [0, -3, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 + i * 0.1, ease: 'easeInOut' }}
                        className="absolute text-5xl cursor-pointer drop-shadow"
                        style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                        onClick={playTap}
                      >
                        🐑
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT SIDE: BARN (Hidden Sheep) */}
              <div className="w-1/2 bg-amber-100/50 rounded-2xl p-2 relative overflow-hidden flex flex-col justify-between items-center bg-cover bg-center">
                <div className="text-xs font-bold text-amber-800 bg-amber-200/40 px-2 py-0.5 rounded-md self-start z-10">
                  🔴 RED BARN SHED
                </div>

                {/* Big cute red barn graphic with barn door */}
                <div className="relative w-56 h-40 flex flex-col justify-end items-center mb-1">
                  {/* Roof */}
                  <div className="absolute top-0 w-32 h-10 bg-red-600 rounded-t-xl z-10 border-b-2 border-red-800 flex justify-center">
                    <div className="w-3 h-10 bg-red-700" />
                  </div>
                  {/* Walls */}
                  <div className="w-40 h-28 bg-red-500 rounded-b-md border-x-4 border-b-4 border-red-700 relative shadow-md flex justify-center items-end">
                    
                    {/* Hiding Indicator Overlay / Barn Window */}
                    <div className="absolute top-4 w-12 h-12 bg-slate-800 border-2 border-amber-300 rounded-full flex flex-col items-center justify-center font-bold text-amber-200 font-mono text-xl z-20">
                      {isAnswered && isCorrect ? currentQ.hiding : '?'}
                    </div>

                    {/* RED BARN DOOR */}
                    <motion.div
                      animate={isAnswered && isCorrect ? { rotateY: 90, x: -30 } : { rotateY: 0, x: 0 }}
                      transition={{ duration: 0.8 }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute bottom-0 w-20 h-20 bg-amber-800 border-2 border-amber-950 rounded-t z-10 flex items-center justify-center shadow-inner cursor-pointer"
                    >
                      {/* Barn door diagonal brace */}
                      <div className="absolute inset-0 border-r-2 border-t-2 border-amber-950 rotate-45 transform pointer-events-none" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 absolute right-2 top-8 shadow" />
                    </motion.div>

                    {/* ANIMATED ESCAPING SHEEP WHEN ANSWER IS CORRECT */}
                    {isAnswered && isCorrect && (
                      <div className="absolute inset-0 flex items-end justify-center z-0">
                        {Array.from({ length: currentQ.hiding }).map((_, i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0, y: 10, opacity: 0 }}
                            animate={{ scale: 1, y: 0, x: (i - (currentQ.hiding - 1) / 2) * 22, opacity: 1 }}
                            transition={{ type: 'spring', delay: i * 0.15 }}
                            className="absolute text-3xl"
                          >
                            🐑
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Total sheep help tag */}
                <div className="absolute bottom-2 font-display font-black text-[#2D3436] bg-[#FDCB6E] px-4 py-1.5 rounded-full border-3 border-[#2D3436] text-xs shadow-[2px_2px_0_#2D3436] tracking-wide z-10 animate-pulse">
                  🚜 Total sheep altogether = {currentQ.total}
                </div>
              </div>
            </div>

            {/* SELECTION CARD BLOC - Touch friendly large logs/blocks */}
            <div className="mt-1 flex flex-col items-center justify-center gap-1.5 z-10 w-full animate-fade-in">
              <span className="text-[#636E72] font-black font-sans text-xs tracking-wide">TAP THE BOX THAT SHOWS THE HIDING SHEEP!</span>
              
              <div className="flex flex-wrap justify-center gap-3 max-w-4xl py-1 px-4">
                {Array.from({ length: currentQ.total + 1 }).map((_, num) => {
                  const isThisSelected = selectedNum === num;
                  let bgColors = 'bg-white text-[#2D3436] border-[#2D3436] shadow-[0_6px_0_#2D3436]';
                  if (isThisSelected) {
                    if (isCorrect) bgColors = 'bg-[#55EFC4] text-[#2D3436] border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5';
                    else bgColors = 'bg-[#FF7675] text-white border-[#2D3436] shadow-[0_3px_0_#2D3436] translate-y-0.5 animate-bounce';
                  }

                  return (
                    <motion.button
                      key={num}
                      whileHover={{ scale: isAnswered ? 1 : 1.15 }}
                      whileTap={{ scale: isAnswered ? 1 : 0.85 }}
                      disabled={isAnswered}
                      id={`sheep-opt-${num}`}
                      onClick={() => handleSelectAnswer(num)}
                      className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl font-display font-black text-2xl border-3 flex flex-col items-center justify-center cursor-pointer transition-all ${bgColors}`}
                    >
                      {num}
                    </motion.button>
                  );
                })}
              </div>

              {/* Number Sentence Clue for Year 1 kids */}
              <div className="h-10 flex items-center justify-center mt-1">
                {isAnswered && isCorrect ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="font-display font-black text-2xl md:text-3xl text-[#2D3436] bg-[#55EFC4] px-6 py-1 rounded-full border-3 border-[#2D3436] shadow-[2px_2px_0_#2D3436] flex items-center gap-2"
                  >
                    <span>{currentQ.visible}</span>
                    <span>+</span>
                    <motion.span animate={{ scale: [1, 1.4, 1] }} className="text-[#FF7675] underline font-black">{currentQ.hiding}</motion.span>
                    <span>=</span>
                    <span>{currentQ.total}</span>
                    <span className="text-3xl animate-bounce">🌻</span>
                  </motion.div>
                ) : (
                  <div className="font-display font-black text-xl text-[#636E72] bg-white/70 px-4 py-1 rounded-full border-2 border-[#2D3436] border-dashed">
                    <span>{currentQ.visible} + ? = {currentQ.total}</span>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION FOOTER BAR */}
            <div className="flex justify-end pr-4 mt-1">
              {isAnswered && isCorrect && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  id="btn-next-sheep"
                  onClick={handleNext}
                  className="kid-btn-green px-8 py-3 text-[#2D3436] font-display font-black text-xl flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>{currIdx < questions.length - 1 ? 'Next Farm Card' : 'Finish Game 🏆'}</span>
                  <ChevronRight size={24} />
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          /* COMPLETION DIALOG FOR YEAR 1 */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kid-card max-w-xl w-full bg-white p-8 text-center z-10 flex flex-col items-center justify-center my-auto"
          >
            <div className="text-7xl animate-bounce mb-4">🏆</div>
            <h2 className="text-3xl font-display font-black text-[#FF6B6B] mb-2 font-black">Ka Pai! Tumeke Farm Work!</h2>
            <p className="text-[#2D3436] text-lg mb-6 font-bold">
              You completed the <span className="font-display font-black text-[#55EFC4] underline decoration-wavy">Hiding Sheep Splits</span> for Week 6 Math!
            </p>

            {/* Stars summary */}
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
              🌟 Beautiful composition! Let us check our sticker collection!
            </p>

            <button
              id="finalize-sheep-splits-btn"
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
