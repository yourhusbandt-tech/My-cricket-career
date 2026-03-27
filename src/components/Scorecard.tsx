import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MatchResult, InningsStats } from '../types';
import { ChevronLeft, ChevronRight, User, Target, Activity } from 'lucide-react';

interface ScorecardProps {
  result: MatchResult;
  onClose: () => void;
}

export const Scorecard: React.FC<ScorecardProps> = ({ result, onClose }) => {
  const [activeInnings, setActiveInnings] = useState<1 | 2>(1);
  const innings = activeInnings === 1 ? result.innings1 : result.innings2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 border border-gray-800 w-full max-w-4xl h-[85vh] rounded-[40px] overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-8 bg-gray-800/50 border-b border-gray-700 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-black tracking-tighter uppercase">{result.matchType} MATCH</h2>
            <p className="text-gray-400 text-xs font-bold tracking-widest uppercase">{result.format} FORMAT</p>
          </div>
          <button 
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-2xl transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        </div>

        {/* Innings Toggle */}
        <div className="flex border-b border-gray-800">
          <button 
            onClick={() => setActiveInnings(1)}
            className={`flex-1 py-6 font-black text-sm tracking-widest transition-all ${activeInnings === 1 ? 'bg-blue-500 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            1ST INNINGS: {result.innings1.teamName}
          </button>
          <button 
            onClick={() => setActiveInnings(2)}
            className={`flex-1 py-6 font-black text-sm tracking-widest transition-all ${activeInnings === 2 ? 'bg-blue-500 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            2ND INNINGS: {result.innings2.teamName}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
          {/* Achievements */}
          {result.achievements && result.achievements.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-black text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-3 h-3" /> MATCH ACHIEVEMENTS
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.achievements.map((achievement, idx) => (
                  <div key={idx} className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-2xl flex items-center gap-4">
                    <div className="bg-yellow-500 text-black p-2 rounded-xl">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">{achievement.type}</p>
                      <p className="text-sm font-black text-white">{achievement.playerName}</p>
                      {achievement.value && (
                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          {achievement.type === 'Most Sixes' ? `${achievement.value} Sixes` : 
                           achievement.type === 'Player of the Match' ? `Impact Score: ${achievement.value}` :
                           achievement.type === 'Century' ? `${achievement.value} Runs` :
                           achievement.type === 'Five-Wicket Haul' ? `${achievement.value} Wickets` :
                           achievement.value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Total Score</p>
              <h3 className="text-6xl font-black">{innings.totalRuns}/{innings.totalWickets}</h3>
              <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Overs: {innings.overs}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Run Rate</p>
              <p className="text-2xl font-black">{(innings.totalRuns / (innings.overs || 1)).toFixed(2)}</p>
            </div>
          </div>

          {/* Batting Table */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
              <User className="w-3 h-3" /> BATTING SCORECARD
            </h4>
            <div className="bg-black/20 rounded-3xl border border-gray-800 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-800/30">
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase">Batsman</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">R</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">B</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">4s</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">6s</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">SR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {innings.batting.map((player, idx) => (
                    <tr key={idx} className={player.balls > 0 ? 'opacity-100' : 'opacity-30'}>
                      <td className="px-6 py-4">
                        <p className="text-sm font-black">{player.name}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[10px] font-bold text-gray-500 uppercase">
                          {player.isOut ? player.wicketType : player.balls > 0 ? 'Not Out' : '-'}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-black">{player.runs}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-400">{player.balls}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-400">{player.fours}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-400">{player.sixes}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-500">
                          {player.balls > 0 ? ((player.runs / player.balls) * 100).toFixed(1) : '0.0'}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bowling Table */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
              <Target className="w-3 h-3" /> BOWLING ANALYSIS
            </h4>
            <div className="bg-black/20 rounded-3xl border border-gray-800 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-800/30">
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase">Bowler</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">O</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">R</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">W</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase text-right">ECON</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {innings.bowling.map((player, idx) => (
                    <tr key={idx} className={player.overs > 0 ? 'opacity-100' : 'opacity-30'}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-black">{player.name}</p>
                          {player.hatTrick && (
                            <span className="text-[8px] font-black bg-yellow-500 text-black px-1.5 py-0.5 rounded uppercase tracking-tighter">Hat-trick</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-black">{player.overs}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-400">{player.runs}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-black text-blue-400">{player.wickets}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-gray-500">
                          {player.overs > 0 ? (player.runs / player.overs).toFixed(2) : '0.00'}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 bg-gray-800/30 border-t border-gray-800 flex justify-center">
          <button 
            onClick={onClose}
            className="bg-white text-black font-black px-12 py-4 rounded-2xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest text-sm"
          >
            Back to Results
          </button>
        </div>
      </motion.div>
    </div>
  );
};
