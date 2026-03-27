import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MatchContext } from '../services/matchEngine';
import { BallOutcome, PitchType, WeatherType } from '../types';
import { Cloud, Sun, Activity, User, Target } from 'lucide-react';

interface MatchVisualizerProps {
  context: MatchContext;
  lastBall: BallOutcome | null;
  currentScore?: { runs: number, wickets: number };
}

const getPitchColor = (pitch: PitchType) => {
  switch (pitch) {
    case 'Dry': return 'bg-[#d4a373]';
    case 'Green': return 'bg-[#2d6a4f]';
    case 'Dusty': return 'bg-[#bc6c25]';
    default: return 'bg-[#d4a373]';
  }
};

const getWeatherOverlay = (weather: WeatherType) => {
  switch (weather) {
    case 'Sunny': return 'bg-yellow-400/5';
    case 'Overcast': return 'bg-gray-900/40';
    default: return '';
  }
};

export const MatchVisualizer: React.FC<MatchVisualizerProps> = ({ context, lastBall, currentScore }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [runUpProgress, setRunUpProgress] = useState(0);
  const [ballPath, setBallPath] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (lastBall) {
      setIsAnimating(true);
      setAnimationKey(prev => prev + 1);
      setRunUpProgress(0);
      
      // Animate run-up
      const runUpInterval = setInterval(() => {
        setRunUpProgress(prev => {
          if (prev >= 100) {
            clearInterval(runUpInterval);
            return 100;
          }
          return prev + 5;
        });
      }, 30);

      // Determine ball trajectory based on outcome
      let targetX = 0;
      let targetY = 0;
      if (lastBall.runs === 6) { targetX = (Math.random() - 0.5) * 200; targetY = -300; }
      else if (lastBall.runs === 4) { targetX = (Math.random() - 0.5) * 150; targetY = -200; }
      else if (lastBall.runs > 0) { targetX = (Math.random() - 0.5) * 100; targetY = -100; }
      else if (lastBall.isWicket) { targetX = 0; targetY = 20; }
      setBallPath({ x: targetX, y: targetY });

      const timer = setTimeout(() => {
        setIsAnimating(false);
        clearInterval(runUpInterval);
      }, 2500);
      return () => {
        clearTimeout(timer);
        clearInterval(runUpInterval);
      };
    }
  }, [lastBall]);

  return (
    <div className="relative w-full h-[400px] bg-[#1a4332] rounded-3xl overflow-hidden border-4 border-gray-800 shadow-2xl">
      {/* Weather Overlay */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-colors duration-1000 ${getWeatherOverlay(context.weather)}`} />
      
      {/* Score Overlay */}
      {currentScore && (
        <div className="absolute top-4 left-4 z-20 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/10">
          <p className="text-[8px] text-gray-400 uppercase font-black tracking-widest">Current Score</p>
          <p className="text-2xl font-black text-white">{currentScore.runs}/{currentScore.wickets}</p>
        </div>
      )}

      {/* Weather Icon */}
      <div className="absolute top-4 right-4 z-20">
        {context.weather === 'Sunny' ? (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
            <Sun className="w-8 h-8 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />
          </motion.div>
        ) : (
          <Cloud className="w-8 h-8 text-gray-400" />
        )}
      </div>

      {/* The Pitch */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={`relative w-24 h-[320px] ${getPitchColor(context.pitch)} border-x-2 border-white/20 shadow-inner`}>
          {/* Creases */}
          <div className="absolute top-8 left-0 right-0 h-0.5 bg-white/50" />
          <div className="absolute bottom-8 left-0 right-0 h-0.5 bg-white/50" />
          
          {/* Stumps */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-1">
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1">
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
            <div className="w-1 h-4 bg-orange-600 rounded-full" />
          </div>

          {/* Players */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <motion.div
              animate={isAnimating && runUpProgress < 100 ? { 
                y: [0, -5, 0], 
                x: [0, 2, -2, 0],
                rotate: [0, 5, -5, 0]
              } : isAnimating && runUpProgress === 100 ? {
                y: [0, 10, 0],
                rotate: [0, 20, 0],
                scale: [1, 1.2, 1]
              } : {}}
              transition={{ 
                repeat: isAnimating && runUpProgress < 100 ? Infinity : 0, 
                duration: isAnimating && runUpProgress < 100 ? 0.2 : 0.4 
              }}
            >
              <User className={`w-8 h-8 ${isAnimating && runUpProgress < 100 ? 'text-blue-400' : 'text-white/80'}`} />
            </motion.div>
            <span className="text-[8px] font-bold text-white/50 uppercase">Bowler</span>
            {isAnimating && runUpProgress < 100 && (
              <div className="w-12 h-1 bg-gray-800 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: `${runUpProgress}%` }} />
              </div>
            )}
          </div>
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <motion.div
              animate={isAnimating && runUpProgress === 100 ? { 
                rotate: [0, -45, 45, 0], 
                scale: [1, 1.2, 1],
                y: [0, -5, 0]
              } : {}}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <User className={`w-8 h-8 ${isAnimating && runUpProgress === 100 ? 'text-yellow-400' : 'text-white/80'}`} />
            </motion.div>
            <span className="text-[8px] font-bold text-white/50 uppercase">Batsman</span>
          </div>

          {/* Ball Animation */}
          <AnimatePresence mode="wait">
            {isAnimating && runUpProgress === 100 && (
              <motion.div
                key={`ball-${animationKey}`}
                initial={{ top: 0, left: '50%', opacity: 0, scale: 0.5 }}
                animate={[
                  { top: '20%', opacity: 1, scale: 1, transition: { duration: 0.2 } },
                  { top: '70%', scale: 0.8, transition: { duration: 0.3, ease: "easeIn" } },
                  { top: '85%', scale: 1.2, transition: { duration: 0.1 } },
                  { 
                    top: `calc(85% + ${ballPath.y}px)`, 
                    left: `calc(50% + ${ballPath.x}px)`,
                    opacity: [1, 1, 0],
                    transition: { duration: 0.8, ease: "easeOut" } 
                  }
                ]}
                className="absolute w-3 h-3 bg-red-600 rounded-full shadow-lg z-30"
                style={{ marginLeft: '-6px' }}
              />
            )}
          </AnimatePresence>

          {/* Pitch Impact/Dust */}
          {isAnimating && runUpProgress === 100 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.5, 0], opacity: [0, 0.5, 0] }}
              transition={{ delay: 0.5, duration: 0.3 }}
              className="absolute top-[70%] left-1/2 -translate-x-1/2 w-8 h-4 bg-white/30 rounded-full blur-md"
            />
          )}

          {/* Shot/Wicket Animation */}
          <AnimatePresence>
            {isAnimating && lastBall && (
              <motion.div
                key={`result-${animationKey}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 2 }}
                transition={{ delay: 0.8 }}
                className="absolute bottom-12 left-1/2 -translate-x-1/2 z-40"
              >
                {lastBall.isWicket ? (
                  <div className="flex flex-col items-center">
                    <motion.div
                      animate={{ rotate: [0, 45, -45, 0], y: [0, -20, 0] }}
                      className="bg-red-600 text-white p-2 rounded-full shadow-xl"
                    >
                      <Target className="w-6 h-6" />
                    </motion.div>
                    <span className="text-red-500 font-black text-xs mt-2 bg-black/50 px-2 py-0.5 rounded uppercase">OUT!</span>
                  </div>
                ) : lastBall.runs > 0 ? (
                  <div className="flex flex-col items-center">
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], rotate: [0, 360] }}
                      className="bg-green-600 text-white p-2 rounded-full shadow-xl"
                    >
                      <Activity className="w-6 h-6" />
                    </motion.div>
                    <span className="text-green-500 font-black text-xs mt-2 bg-black/50 px-2 py-0.5 rounded uppercase">
                      {lastBall.runs === 6 ? 'SIX!' : lastBall.runs === 4 ? 'FOUR!' : `${lastBall.runs} RUNS`}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-white/50 font-black text-xs bg-black/50 px-2 py-0.5 rounded uppercase tracking-widest">DOT BALL</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Fielders (Visual Cues) */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(9)].map((_, i) => {
          const initialTop = 20 + (i * 7);
          const initialLeft = 10 + (i * 9);
          return (
            <motion.div 
              key={i}
              initial={{ top: `${initialTop}%`, left: `${initialLeft}%` }}
              animate={isAnimating && runUpProgress === 100 && lastBall && lastBall.runs > 0 ? {
                top: `${initialTop + (ballPath.y / 20)}%`,
                left: `${initialLeft + (ballPath.x / 20)}%`,
              } : {}}
              className="absolute w-2 h-2 bg-white/40 rounded-full border border-black/20"
              style={{
                opacity: context.field === 'Aggressive' ? 0.9 : 0.6
              }}
            />
          );
        })}
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/40 backdrop-blur-md flex justify-between items-center z-20">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="text-[8px] text-gray-400 uppercase font-black">Pitch</span>
            <span className="text-xs font-bold text-white">{context.pitch}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] text-gray-400 uppercase font-black">Weather</span>
            <span className="text-xs font-bold text-white">{context.weather}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[8px] text-gray-400 uppercase font-black">Format</span>
          <p className="text-xs font-black text-blue-400">{context.format}</p>
        </div>
      </div>
    </div>
  );
};
