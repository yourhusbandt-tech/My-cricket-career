/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  User, 
  TrendingUp, 
  Dumbbell, 
  ShoppingBag, 
  Play, 
  ChevronRight, 
  Star,
  Activity,
  Award,
  History,
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import { Player, MatchResult, PlayerRole, BallOutcome, PitchType, WeatherType, FieldPlacement, Contract, FormatType, MatchAchievement, SkillSnapshot, InterviewData, InterviewOption } from './types';
import { INITIAL_PLAYER, NATIONALITIES, ROLES, TEAMS_DATA } from './constants';
import { simulateInnings, MatchContext } from './services/matchEngine';
import { MatchVisualizer } from './components/MatchVisualizer';
import { Scorecard } from './components/Scorecard';
import { generateInterview } from './services/geminiService';

// --- Components ---

const CareerStatsChart: React.FC<{ career: Player['career'] }> = ({ career }) => {
  const data = [
    { name: 'Runs', value: career.runs, color: '#3b82f6' },
    { name: 'Wickets', value: career.wickets * 20, displayValue: career.wickets, color: '#a855f7' }, // Scale wickets for visibility
    { name: 'Avg', value: career.average * 10, displayValue: career.average.toFixed(1), color: '#10b981' },
    { name: 'SR', value: career.strikeRate, color: '#f59e0b' },
  ];

  return (
    <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl h-[400px]">
      <h3 className="text-sm font-black mb-6 flex items-center gap-2">
        <Activity className="w-4 h-4 text-yellow-500" /> CAREER OVERVIEW
      </h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis dataKey="name" stroke="#4b5563" fontSize={10} />
          <YAxis stroke="#4b5563" fontSize={10} />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px' }}
            formatter={(value: any, name: any, props: any) => [props.payload.displayValue || value, name]}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const PostMatchInterview: React.FC<{ 
  data: InterviewData; 
  onSelect: (option: InterviewOption) => void;
}> = ({ data, onSelect }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl"
  >
    <div className="max-w-2xl w-full bg-gray-900 border border-gray-800 rounded-[40px] p-12 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-blue-500" />
      <div className="flex justify-center mb-8">
        <div className="p-4 bg-blue-500/20 rounded-2xl">
          <Activity className="w-12 h-12 text-blue-400" />
        </div>
      </div>
      <h2 className="text-sm font-black text-blue-400 uppercase tracking-[0.2em] text-center mb-4">Post-Match Interview</h2>
      <p className="text-3xl font-black text-center mb-12 tracking-tight leading-tight italic">"{data.question}"</p>
      
      <div className="space-y-4">
        {data.options.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option)}
            className="w-full p-6 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-blue-500 rounded-2xl text-left transition-all group"
          >
            <p className="text-lg font-bold group-hover:text-blue-400 transition-colors">{option.text}</p>
            <div className="flex gap-4 mt-2">
              {option.impact.form && <span className="text-[10px] font-black text-yellow-500 uppercase">Form +{option.impact.form}</span>}
              {option.impact.money && <span className="text-[10px] font-black text-green-500 uppercase">Money +${option.impact.money}</span>}
              {option.impact.experience && <span className="text-[10px] font-black text-blue-500 uppercase">Exp +{option.impact.experience}</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  </motion.div>
);

const ProgressBar = ({ value, label, color = "bg-blue-500" }: { value: number, label: string, color?: string }) => (
  <div className="mb-4">
    <div className="flex justify-between mb-1">
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-xs font-bold text-white">{Math.round(value)}%</span>
    </div>
    <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        className={`${color} h-full rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]`}
      />
    </div>
  </div>
);

const StatCard = ({ icon: Icon, label, value, subValue }: { icon: any, label: string, value: string | number, subValue?: string }) => (
  <div className="bg-gray-900 border border-gray-800 p-4 rounded-xl flex items-center gap-4">
    <div className="p-3 bg-blue-500/10 rounded-lg">
      <Icon className="w-5 h-5 text-blue-400" />
    </div>
    <div>
      <p className="text-xs text-gray-500 uppercase font-bold tracking-tighter">{label}</p>
      <p className="text-xl font-black text-white">{value}</p>
      {subValue && <p className="text-[10px] text-gray-400">{subValue}</p>}
    </div>
  </div>
);

const DevelopmentChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl h-[400px]">
      <h3 className="text-sm font-black mb-6 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-green-400" /> SKILL DEVELOPMENT
      </h3>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorBatting" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorBowling" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis dataKey="date" stroke="#4b5563" fontSize={10} />
          <YAxis stroke="#4b5563" fontSize={10} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px' }}
            itemStyle={{ color: '#fff', fontSize: '12px' }}
          />
          <Area type="monotone" dataKey="batting" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBatting)" strokeWidth={3} />
          <Area type="monotone" dataKey="bowling" stroke="#a855f7" fillOpacity={1} fill="url(#colorBowling)" strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

const Avatar: React.FC<{ player: Player }> = ({ player }) => {
  const level = Math.floor(player.skills.experience / 100) + 1;
  const tierColor = player.skills.experience > 500 ? 'border-yellow-500' : player.skills.experience > 200 ? 'border-blue-500' : 'border-gray-700';
  
  return (
    <div className={`relative w-24 h-24 rounded-full border-4 ${tierColor} p-1 bg-gray-800 flex items-center justify-center overflow-hidden`}>
      <User className={`w-16 h-16 ${player.skills.experience > 500 ? 'text-yellow-500' : 'text-gray-400'}`} />
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 py-1 text-[10px] font-black text-center uppercase tracking-widest">
        LVL {level}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [screen, setScreen] = useState<'setup' | 'dashboard' | 'match' | 'training' | 'market' | 'history' | 'contracts'>('setup');
  const [matchHistory, setMatchHistory] = useState<MatchResult[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentMatchResult, setCurrentMatchResult] = useState<MatchResult | null>(null);
  const [showScorecard, setShowScorecard] = useState(false);
  const [selectedMatchForScorecard, setSelectedMatchForScorecard] = useState<MatchResult | null>(null);
  const [visibleBalls, setVisibleBalls] = useState<BallOutcome[]>([]);
  const [currentSimScore, setCurrentSimScore] = useState({ runs: 0, wickets: 0 });
  const [matchContext, setMatchContext] = useState<MatchContext>({
    pitch: 'Dry',
    weather: 'Sunny',
    field: 'Balanced'
  });
  const [availableContracts, setAvailableContracts] = useState<Contract[]>([]);
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [showInterview, setShowInterview] = useState(false);
  const [isNegotiating, setIsNegotiating] = useState(false);

  // Setup State
  const [setupName, setSetupName] = useState('');
  const [setupRole, setSetupRole] = useState<PlayerRole>('Batsman');
  const [setupNationality, setSetupNationality] = useState('India');

  // Load game from local storage
  useEffect(() => {
    const saved = localStorage.getItem('cricket_career_save');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPlayer(parsed.player);
        setMatchHistory(parsed.history || []);
        setScreen('dashboard');
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
  }, []);

  // Save game
  useEffect(() => {
    if (player) {
      localStorage.setItem('cricket_career_save', JSON.stringify({ player, history: matchHistory }));
    }
  }, [player, matchHistory]);

  const generateContracts = (p: Player, isRenewal: boolean = false) => {
    const avgSkill = (p.skills.batting + p.skills.bowling) / 2;
    let offers: Contract[] = TEAMS_DATA
      .filter(t => avgSkill >= t.minSkill && (isRenewal ? t.name === p.currentTeam : t.name !== p.currentTeam))
      .map(t => ({
        teamName: t.name,
        salaryPerMatch: Math.floor(t.baseSalary * (1 + avgSkill / 100) * (isRenewal ? 1.2 : 1)), // 20% bonus for renewals
        duration: 10 + Math.floor(Math.random() * 10),
        matchesRemaining: 10 + Math.floor(Math.random() * 10),
        tier: t.tier
      }))
      .sort(() => 0.5 - Math.random());
    
    if (!isRenewal) {
      offers = offers.slice(0, 3);
    }
    
    setAvailableContracts(offers);
  };

  const handleStartCareer = () => {
    if (!setupName.trim()) return;
    const newPlayer: Player = {
      ...INITIAL_PLAYER,
      name: setupName,
      role: setupRole,
      nationality: setupNationality,
      skills: {
        ...INITIAL_PLAYER.skills,
        batting: setupRole === 'Batsman' ? 45 : setupRole === 'All-rounder' ? 35 : 20,
        bowling: setupRole === 'Bowler' ? 45 : setupRole === 'All-rounder' ? 35 : 10,
      }
    };
    setPlayer(newPlayer);
    setScreen('dashboard');
  };

  const signContract = (contract: Contract) => {
    if (!player) return;
    setPlayer({
      ...player,
      currentTeam: contract.teamName,
      currentContract: contract
    });
    setScreen('dashboard');
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 }
    });
  };

  const simulateMatch = () => {
    if (!player) return;
    
    if (player.currentContract && player.currentContract.matchesRemaining <= 0) {
      alert("Your contract has expired! Sign a new one to continue playing.");
      generateContracts(player);
      setScreen('contracts');
      return;
    }

    // Randomize context for each match
    const pitches: PitchType[] = ['Dry', 'Green', 'Dusty', 'Bouncy', 'Slow Turning'];
    const weathers: WeatherType[] = ['Sunny', 'Overcast', 'Rainy'];
    const fields: FieldPlacement[] = ['Aggressive', 'Balanced', 'Defensive'];
    const formats: FormatType[] = ['T20', 'ODI', 'Test'];
    
    // Determine format based on tier or random
    let format: FormatType = 'T20';
    if (player.currentContract?.tier === 'International') {
      format = formats[Math.floor(Math.random() * formats.length)];
    } else if (player.currentContract?.tier === 'League') {
      format = 'T20';
    } else {
      format = Math.random() > 0.5 ? 'T20' : 'ODI';
    }

    const context: MatchContext = {
      pitch: pitches[Math.floor(Math.random() * pitches.length)],
      weather: weathers[Math.floor(Math.random() * weathers.length)],
      field: fields[Math.floor(Math.random() * fields.length)],
      format
    };
    
    setMatchContext(context);
    setIsSimulating(true);
    setScreen('match');
    setVisibleBalls([]);
    setCurrentSimScore({ runs: 0, wickets: 0 });

    const playerTeamName = player.currentTeam;
    const opponentTeamName = TEAMS_DATA.find(t => t.name !== playerTeamName)?.name || 'Opponent XI';

    // Simulate Innings 1 (Player's Team)
    const playerInnings = simulateInnings(player, true, context, playerTeamName);
    
    // Simulate Innings 2 (Opponent)
    const opponentInnings = simulateInnings(player, false, context, opponentTeamName);

    const playerBatting = playerInnings.batting.find(b => b.name === player.name);
    const playerBowling = opponentInnings.bowling.find(b => b.name === player.name);

    // Calculate Achievements
    const achievements: MatchAchievement[] = [];
    const allBatting = [...playerInnings.batting, ...opponentInnings.batting];
    const allBowling = [...playerInnings.bowling, ...opponentInnings.bowling];

    // Player of the Match
    let bestPlayer = { name: '', score: -1 };
    allBatting.forEach(b => {
      const bowling = allBowling.find(bow => bow.name === b.name);
      const score = b.runs + (bowling?.wickets || 0) * 20;
      if (score > bestPlayer.score) {
        bestPlayer = { name: b.name, score };
      }
    });
    if (bestPlayer.name) {
      achievements.push({ type: 'Player of the Match', playerName: bestPlayer.name, value: bestPlayer.score });
    }

    // Most Sixes
    let mostSixes = { name: '', count: 0 };
    allBatting.forEach(b => {
      if (b.sixes > mostSixes.count) {
        mostSixes = { name: b.name, count: b.sixes };
      }
    });
    if (mostSixes.count > 0) {
      achievements.push({ type: 'Most Sixes', playerName: mostSixes.name, value: mostSixes.count });
    }

    // Hat-trick
    allBowling.forEach(b => {
      if (b.hatTrick) {
        achievements.push({ type: 'Hat-trick', playerName: b.name });
      }
    });

    // Century
    allBatting.forEach(b => {
      if (b.runs >= 100) {
        achievements.push({ type: 'Century', playerName: b.name, value: b.runs });
      }
    });

    // Five-Wicket Haul
    allBowling.forEach(b => {
      if (b.wickets >= 5) {
        achievements.push({ type: 'Five-Wicket Haul', playerName: b.name, value: b.wickets });
      }
    });

    const result: MatchResult = {
      playerRuns: playerBatting?.runs || 0,
      playerBalls: playerBatting?.balls || 0,
      playerWickets: playerBowling?.wickets || 0,
      playerOvers: playerBowling?.overs || 0,
      playerRunsConceded: playerBowling?.runs || 0,
      teamScore: playerInnings.totalRuns,
      teamWickets: playerInnings.totalWickets,
      opponentScore: opponentInnings.totalRuns,
      opponentWickets: opponentInnings.totalWickets,
      isWin: playerInnings.totalRuns > opponentInnings.totalRuns,
      matchType: player.currentContract?.tier || 'Domestic',
      format,
      ballByBall: playerInnings.outcomes.concat(opponentInnings.outcomes),
      innings1: playerInnings,
      innings2: opponentInnings,
      achievements
    };

    // Animate ball by ball
    let ballIdx = 0;
    const allOutcomes = result.ballByBall || [];
    const interval = setInterval(() => {
      if (ballIdx < allOutcomes.length && ballIdx < 20) { // Show first 20 key balls
        const nextBall = allOutcomes[ballIdx];
        setVisibleBalls(prev => [nextBall, ...prev]);
        
        // Only update currentSimScore if it's the player's team batting
        if (ballIdx < playerInnings.outcomes.length) {
          setCurrentSimScore(prev => ({
            runs: prev.runs + nextBall.runs,
            wickets: prev.wickets + (nextBall.isWicket ? 1 : 0)
          }));
        }
        
        ballIdx++;
      } else {
        clearInterval(interval);
        setCurrentMatchResult(result);
        setIsSimulating(false);

        // Update Player Stats
        const newCareer = { ...player.career };
        newCareer.matches += 1;
        newCareer.runs += result.playerRuns;
        newCareer.wickets += result.playerWickets;
        if (result.playerRuns > newCareer.highScore) newCareer.highScore = result.playerRuns;
        if (result.playerWickets > (newCareer.mostWicketsInMatch || 0)) newCareer.mostWicketsInMatch = result.playerWickets;
        
        if (result.playerWickets > newCareer.bestBowling.wickets || (result.playerWickets === newCareer.bestBowling.wickets && result.playerRunsConceded < newCareer.bestBowling.runs)) {
          newCareer.bestBowling = { wickets: result.playerWickets, runs: result.playerRunsConceded };
        }
        
        if (result.playerRuns >= 100) {
          newCareer.centuries += 1;
          if (result.playerBalls < (newCareer.fastestCentury || 999)) newCareer.fastestCentury = result.playerBalls;
        } else if (result.playerRuns >= 50) {
          newCareer.fifties += 1;
          if (result.playerBalls < (newCareer.fastestFifty || 999)) newCareer.fastestFifty = result.playerBalls;
        }
        
        const playerBattingStats = result.innings1.batting.find(b => b.name === player.name);
        if (playerBattingStats) {
          if (playerBattingStats.sixes > (newCareer.mostSixesInInnings || 0)) newCareer.mostSixesInInnings = playerBattingStats.sixes;
          if (playerBattingStats.fours > (newCareer.mostFoursInInnings || 0)) newCareer.mostFoursInInnings = playerBattingStats.fours;
        }
        
        newCareer.average = newCareer.runs / newCareer.matches;
        newCareer.strikeRate = (newCareer.runs / (newCareer.matches * 30)) * 100; // Simplified SR for career

        const newSkills = { ...player.skills };
        newSkills.experience += 5;
        newSkills.batting += result.playerRuns / 100;
        newSkills.bowling += result.playerWickets / 5;
        
        // Fatigue & Form Logic
        newSkills.fatigue = Math.min(100, newSkills.fatigue + (format === 'Test' ? 15 : format === 'ODI' ? 10 : 5));
        
        // Form based on performance (last 3 matches trend)
        const recentMatches = [result, ...matchHistory].slice(0, 3);
        const avgPerformance = recentMatches.reduce((acc, m) => acc + (m.playerRuns / 50) + (m.playerWickets / 2), 0) / recentMatches.length;
        
        if (avgPerformance > 1.2) {
          newSkills.form = Math.min(100, newSkills.form + 8);
        } else if (avgPerformance > 0.8) {
          newSkills.form = Math.min(100, newSkills.form + 3);
        } else if (avgPerformance < 0.3) {
          newSkills.form = Math.max(0, newSkills.form - 8);
        } else if (avgPerformance < 0.6) {
          newSkills.form = Math.max(0, newSkills.form - 3);
        }

        const salary = player.currentContract?.salaryPerMatch || 100;
        const matchesRemaining = player.currentContract ? player.currentContract.matchesRemaining - 1 : 0;

        const skillSnapshot: SkillSnapshot = {
          date: `Match ${newCareer.matches}`,
          batting: Number(newSkills.batting.toFixed(1)),
          bowling: Number(newSkills.bowling.toFixed(1)),
          fitness: Number(newSkills.fitness.toFixed(1)),
          experience: newSkills.experience
        };

        setPlayer({
          ...player,
          money: player.money + salary + (result.isWin ? 100 : 0),
          career: newCareer,
          skills: newSkills,
          currentContract: player.currentContract ? {
            ...player.currentContract,
            matchesRemaining
          } : undefined,
          skillHistory: [...(player.skillHistory || []), skillSnapshot].slice(-10)
        });

        setMatchHistory(prev => [result, ...prev].slice(0, 20));

        if (result.playerRuns >= 50 || result.playerWickets >= 3) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }

        // Trigger Interview
        generateInterview(player, result).then(data => {
          setInterviewData(data);
          setShowInterview(true);
        });
      }
    }, 2500);
  };

  const trainSkill = (skill: keyof Player['skills']) => {
    if (!player || player.money < 100) return;
    setPlayer({
      ...player,
      money: player.money - 100,
      skills: {
        ...player.skills,
        [skill]: Math.min(100, player.skills[skill] + 2)
      }
    });
  };

  const chartData = useMemo(() => {
    return [...matchHistory].reverse().map((m, i) => ({
      match: i + 1,
      runs: m.playerRuns,
      wickets: m.playerWickets
    }));
  }, [matchHistory]);

  if (screen === 'setup') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl"
        >
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-blue-500 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              <Trophy className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-center mb-2 tracking-tighter">CRICKET STAR</h1>
          <p className="text-gray-400 text-center text-sm mb-8">Begin your journey to legendary status</p>
          
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Player Name</label>
              <input 
                type="text" 
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                placeholder="Enter Name..."
                className="w-full bg-gray-800 border-none rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Role</label>
                <select 
                  value={setupRole}
                  onChange={(e) => setSetupRole(e.target.value as PlayerRole)}
                  className="w-full bg-gray-800 border-none rounded-xl p-4 text-white outline-none"
                >
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Nationality</label>
                <select 
                  value={setupNationality}
                  onChange={(e) => setSetupNationality(e.target.value)}
                  className="w-full bg-gray-800 border-none rounded-xl p-4 text-white outline-none"
                >
                  {NATIONALITIES.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <button 
              onClick={handleStartCareer}
              disabled={!setupName.trim()}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 group"
            >
              START CAREER <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!player) return null;

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-blue-500 selection:text-white">
      {/* Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-20 bg-gray-900 border-right border-gray-800 flex flex-col items-center py-8 gap-8 z-50">
        <div className="p-3 bg-blue-600 rounded-xl mb-4">
          <Trophy className="w-6 h-6" />
        </div>
        <button onClick={() => setScreen('dashboard')} className={`p-3 rounded-xl transition-all ${screen === 'dashboard' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-white'}`}>
          <User className="w-6 h-6" />
        </button>
        <button onClick={() => { generateContracts(player); setScreen('contracts'); }} className={`p-3 rounded-xl transition-all ${screen === 'contracts' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-white'}`}>
          <Award className="w-6 h-6" />
        </button>
        <button onClick={() => setScreen('training')} className={`p-3 rounded-xl transition-all ${screen === 'training' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-white'}`}>
          <Dumbbell className="w-6 h-6" />
        </button>
        <button onClick={() => setScreen('history')} className={`p-3 rounded-xl transition-all ${screen === 'history' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-white'}`}>
          <TrendingUp className="w-6 h-6" />
        </button>
        <button onClick={() => setScreen('market')} className={`p-3 rounded-xl transition-all ${screen === 'market' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-white'}`}>
          <ShoppingBag className="w-6 h-6" />
        </button>
        <div className="mt-auto">
          <button onClick={() => { localStorage.removeItem('cricket_career_save'); window.location.reload(); }} className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
            <Activity className="w-6 h-6" />
          </button>
        </div>
      </nav>

      <main className="pl-20 min-h-screen">
        {/* Header */}
        <header className="p-8 border-b border-gray-900 flex justify-between items-center sticky top-0 bg-black/80 backdrop-blur-md z-40">
          <div className="flex items-center gap-6">
            <Avatar player={player} />
            <div>
              <h2 className="text-3xl font-black tracking-tighter">{player.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded uppercase tracking-widest">{player.role}</span>
                <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-2 py-0.5 rounded uppercase tracking-widest">{player.nationality}</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Age: {player.age}</span>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest ml-2">Team: {player.currentTeam}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Balance</p>
              <div className="flex items-center gap-1.5 justify-end">
                <Coins className="w-4 h-4 text-yellow-500" />
                <p className="text-xl font-black">${player.money.toLocaleString()}</p>
              </div>
            </div>
            <button 
              onClick={simulateMatch}
              className="bg-white text-black font-black px-6 py-3 rounded-xl hover:scale-105 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              NEXT MATCH <Play className="w-4 h-4 fill-current" />
            </button>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {screen === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-12 gap-8"
              >
                {/* Left Column: Stats */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                  <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl">
                    <h3 className="text-sm font-black mb-6 flex items-center gap-2">
                      <Star className="w-4 h-4 text-blue-400" /> PLAYER SKILLS
                    </h3>
                    <ProgressBar value={player.skills.batting} label="Batting" color="bg-blue-500" />
                    <ProgressBar value={player.skills.bowling} label="Bowling" color="bg-purple-500" />
                    <ProgressBar value={player.skills.fielding} label="Fielding" color="bg-green-500" />
                    <ProgressBar value={player.skills.fitness} label="Fitness" color="bg-red-500" />
                    <div className="mt-6 pt-6 border-t border-gray-800 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Current Form</span>
                        <span className={`text-xs font-black ${player.skills.form > 70 ? 'text-green-400' : player.skills.form > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {player.skills.form > 70 ? 'EXCELLENT' : player.skills.form > 40 ? 'AVERAGE' : 'POOR'}
                        </span>
                      </div>
                      <ProgressBar value={player.skills.form} label="" color="bg-yellow-500" />
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Fatigue Level</span>
                        <span className={`text-xs font-black ${player.skills.fatigue > 60 ? 'text-red-400' : player.skills.fatigue > 30 ? 'text-yellow-400' : 'text-green-400'}`}>
                          {player.skills.fatigue > 60 ? 'EXHAUSTED' : player.skills.fatigue > 30 ? 'TIRED' : 'FRESH'}
                        </span>
                      </div>
                      <ProgressBar value={player.skills.fatigue} label="" color="bg-red-500" />
                    </div>
                  </div>

                  {player.currentContract && (
                    <div className="bg-blue-600/10 border border-blue-500/30 p-6 rounded-3xl">
                      <h3 className="text-sm font-black mb-4 flex items-center gap-2 text-blue-400">
                        <Award className="w-4 h-4" /> ACTIVE CONTRACT
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-400">Team</span>
                          <span className="text-sm font-black">{player.currentContract.teamName}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-400">Salary</span>
                          <span className="text-sm font-black text-yellow-500">${player.currentContract.salaryPerMatch}/match</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-400">Remaining</span>
                          <span className="text-sm font-black">{player.currentContract.matchesRemaining} matches</span>
                        </div>
                        <div className="w-full bg-gray-800 h-1 rounded-full mt-2">
                          <div 
                            className="bg-blue-500 h-full rounded-full" 
                            style={{ width: `${(player.currentContract.matchesRemaining / player.currentContract.duration) * 100}%` }}
                          />
                        </div>
                        {player.currentContract.matchesRemaining <= 3 && (
                          <button 
                            onClick={() => { generateContracts(player, true); setScreen('contracts'); }}
                            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black py-2 rounded-lg uppercase tracking-widest transition-all"
                          >
                            Negotiate Renewal
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <StatCard icon={Award} label="Matches" value={player.career.matches} />
                    <StatCard icon={TrendingUp} label="Avg" value={player.career.average.toFixed(1)} />
                    <StatCard icon={Activity} label="Runs" value={player.career.runs} />
                    <StatCard icon={Activity} label="Wickets" value={player.career.wickets} />
                  </div>

                  {/* Career Milestones */}
                  <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl">
                    <h3 className="text-sm font-black mb-6 flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-yellow-500" /> CAREER MILESTONES
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Fastest 50</span>
                        <span className="text-sm font-black text-white">{player.career.fastestFifty === 999 ? '-' : `${player.career.fastestFifty} balls`}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Fastest 100</span>
                        <span className="text-sm font-black text-white">{player.career.fastestCentury === 999 ? '-' : `${player.career.fastestCentury} balls`}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Most Wickets</span>
                        <span className="text-sm font-black text-white">{player.career.mostWicketsInMatch || '-'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Most 6s (Inns)</span>
                        <span className="text-sm font-black text-white">{player.career.mostSixesInInnings || '-'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Most 4s (Inns)</span>
                        <span className="text-sm font-black text-white">{player.career.mostFoursInInnings || '-'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Charts & Recent */}
                <div className="col-span-12 lg:col-span-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <CareerStatsChart career={player.career} />
                    <DevelopmentChart data={player.skillHistory || []} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
                    <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl h-[400px]">
                      <h3 className="text-sm font-black mb-6 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-400" /> PERFORMANCE TREND
                      </h3>
                      <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorRuns" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                          <XAxis dataKey="match" stroke="#4b5563" fontSize={10} />
                          <YAxis stroke="#4b5563" fontSize={10} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff', fontSize: '12px' }}
                          />
                          <Area type="monotone" dataKey="runs" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRuns)" strokeWidth={3} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-3xl">
                    <h3 className="text-sm font-black mb-6 flex items-center gap-2">
                      <History className="w-4 h-4 text-blue-400" /> RECENT MATCHES
                    </h3>
                    <div className="space-y-3">
                      {matchHistory.slice(0, 5).map((match, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-gray-900 rounded-2xl border border-gray-800/50">
                          <div className="flex items-center gap-4">
                            <div className={`w-2 h-2 rounded-full ${match.isWin ? 'bg-green-500' : 'bg-red-500'}`} />
                            <div>
                              <p className="text-xs font-bold text-white">{match.isWin ? 'Victory' : 'Defeat'}</p>
                              <div className="flex gap-2">
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{match.matchType}</p>
                                <p className="text-[10px] text-blue-400 uppercase tracking-widest font-black">{match.format}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-8">
                            <div className="text-right">
                              <p className="text-[10px] text-gray-500 uppercase font-bold">Runs</p>
                              <p className="text-sm font-black">{match.playerRuns} ({match.playerBalls})</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-500 uppercase font-bold">Wickets</p>
                              <p className="text-sm font-black">{match.playerWickets}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {matchHistory.length === 0 && (
                        <p className="text-center text-gray-500 py-8 text-sm">No matches played yet. Go hit the field!</p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {screen === 'contracts' && (
              <motion.div 
                key="contracts"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter">TEAM OFFERS</h2>
                    <p className="text-gray-400">Sign with a team to earn match fees and bonuses</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {availableContracts.map((contract, idx) => (
                    <div key={idx} className="bg-gray-900 border border-gray-800 p-8 rounded-[32px] flex flex-col justify-between group hover:border-blue-500 transition-all">
                      <div>
                        <div className="flex justify-between items-start mb-6">
                          <div className="p-3 bg-blue-500/10 rounded-xl">
                            <Trophy className="w-6 h-6 text-blue-400" />
                          </div>
                          <span className={`text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest ${
                            contract.tier === 'International' ? 'bg-purple-500/20 text-purple-400' :
                            contract.tier === 'League' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {contract.tier}
                          </span>
                        </div>
                        <h4 className="text-2xl font-black mb-1">{contract.teamName}</h4>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-6">Contract Offer</p>
                        
                        <div className="space-y-4 mb-8">
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-400">Salary</span>
                            <span className="text-sm font-black text-yellow-500">${contract.salaryPerMatch}/match</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-400">Duration</span>
                            <span className="text-sm font-black">{contract.duration} matches</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => signContract(contract)}
                        className="w-full bg-white text-black font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 hover:scale-105"
                      >
                        SIGN CONTRACT <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {availableContracts.length === 0 && (
                    <div className="col-span-3 text-center py-20 bg-gray-900 rounded-3xl border border-gray-800">
                      <p className="text-gray-500">No offers currently available. Improve your skills to attract teams!</p>
                      <button onClick={() => generateContracts(player)} className="text-blue-400 font-bold mt-4">Refresh Offers</button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {screen === 'match' && (
              <motion.div 
                key="match"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto"
              >
                <div className="bg-gray-900 border border-gray-800 rounded-[40px] p-8 md:p-12 text-center shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-500">
                    {isSimulating && <motion.div initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-full h-full bg-white/50" />}
                  </div>
                  
                  {isSimulating ? (
                    <div className="space-y-8">
                      <div className="flex justify-center gap-4 mb-8">
                        <span className="text-[10px] font-bold bg-blue-500 text-white px-3 py-1 rounded-full uppercase tracking-widest">{matchContext.format}</span>
                        <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-3 py-1 rounded-full uppercase tracking-widest">Pitch: {matchContext.pitch}</span>
                        <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-3 py-1 rounded-full uppercase tracking-widest">Weather: {matchContext.weather}</span>
                        <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-3 py-1 rounded-full uppercase tracking-widest">Field: {matchContext.field}</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <h2 className="text-2xl font-black tracking-tighter text-left">LIVE COMMENTARY</h2>
                          <div className="h-[300px] overflow-y-auto space-y-3 pr-4 custom-scrollbar">
                            <AnimatePresence initial={false}>
                              {visibleBalls.map((ball, idx) => (
                                <motion.div 
                                  key={`${ball.over}-${ball.ball}-${idx}`}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className={`p-3 rounded-xl text-left border ${ball.isWicket ? 'bg-red-500/10 border-red-500/50' : ball.isBoundary ? 'bg-green-500/10 border-green-500/50' : 'bg-gray-800/50 border-gray-700'}`}
                                >
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-[10px] font-black text-gray-500">{ball.over}.{ball.ball}</span>
                                    {ball.isWicket && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Wicket!</span>}
                                    {ball.isBoundary && <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">{ball.runs === 6 ? 'SIX' : 'FOUR'}</span>}
                                  </div>
                                  <p className="text-sm font-medium">{ball.commentary}</p>
                                </motion.div>
                              ))}
                            </AnimatePresence>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-center justify-center space-y-6">
                          <MatchVisualizer 
                            context={matchContext} 
                            lastBall={visibleBalls.length > 0 ? visibleBalls[0] : null} 
                            currentScore={currentSimScore}
                          />
                          <div className="text-center">
                            <h2 className="text-xl font-black tracking-tighter">SIMULATING MATCH...</h2>
                            <p className="text-gray-400 text-xs mt-1">Match is in progress. Your skills are being tested.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : currentMatchResult ? (
                    <div className="space-y-12">
                      <div className="inline-block px-6 py-2 bg-blue-500/10 text-blue-400 rounded-full text-xs font-black tracking-widest uppercase">
                        Match Completed
                      </div>
                      
                      <div className="flex justify-center items-center gap-12">
                        <div className="text-center">
                          <p className="text-sm text-gray-500 font-bold uppercase mb-2">Your Team</p>
                          <p className="text-6xl font-black">{currentMatchResult.teamScore}/{currentMatchResult.teamWickets}</p>
                        </div>
                        <div className="text-2xl font-black text-gray-700 italic">VS</div>
                        <div className="text-center">
                          <p className="text-sm text-gray-500 font-bold uppercase mb-2">Opponent</p>
                          <p className="text-6xl font-black">{currentMatchResult.opponentScore}/{currentMatchResult.opponentWickets}</p>
                        </div>
                      </div>

                      <h2 className={`text-5xl font-black tracking-tighter ${currentMatchResult.isWin ? 'text-green-500' : 'text-red-500'}`}>
                        {currentMatchResult.isWin ? 'VICTORY!' : 'DEFEAT'}
                      </h2>

                      <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                        <div className="bg-black/40 p-6 rounded-3xl border border-gray-800">
                          <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Runs Scored</p>
                          <p className="text-3xl font-black">{currentMatchResult.playerRuns}</p>
                          <p className="text-[10px] text-gray-400">{currentMatchResult.playerBalls} balls</p>
                        </div>
                        <div className="bg-black/40 p-6 rounded-3xl border border-gray-800">
                          <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Wickets</p>
                          <p className="text-3xl font-black">{currentMatchResult.playerWickets}</p>
                          <p className="text-[10px] text-gray-400">{currentMatchResult.playerOvers} overs</p>
                        </div>
                        <div className="bg-black/40 p-6 rounded-3xl border border-gray-800">
                          <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Earnings</p>
                          <p className="text-3xl font-black text-yellow-500">${currentMatchResult.isWin ? '200' : '100'}</p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <button 
                          onClick={() => setShowScorecard(true)}
                          className="bg-blue-500 text-white font-black px-12 py-4 rounded-2xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest text-sm"
                        >
                          VIEW FULL SCORECARD
                        </button>
                        <button 
                          onClick={() => setScreen('dashboard')}
                          className="bg-white text-black font-black px-12 py-4 rounded-2xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest text-sm"
                        >
                          RETURN TO DASHBOARD
                        </button>
                      </div>

                      {showScorecard && (
                        <Scorecard 
                          result={currentMatchResult} 
                          onClose={() => setShowScorecard(false)} 
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              </motion.div>
            )}

            {screen === 'training' && (
              <motion.div 
                key="training"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter">TRAINING CENTER</h2>
                    <p className="text-gray-400">Invest in your skills to become the best</p>
                  </div>
                  <div className="bg-gray-900 px-4 py-2 rounded-xl border border-gray-800 flex items-center gap-2">
                    <Coins className="w-4 h-4 text-yellow-500" />
                    <span className="font-black">${player.money}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 'batting' as const, label: 'Net Practice', desc: 'Improve your shot selection and power', icon: Star, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { id: 'bowling' as const, label: 'Bowling Drills', desc: 'Work on accuracy, pace, and variation', icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                    { id: 'fielding' as const, label: 'Fielding Academy', desc: 'Enhance reflexes and catching ability', icon: Trophy, color: 'text-green-400', bg: 'bg-green-500/10' },
                    { id: 'fitness' as const, label: 'Gym Session', desc: 'Boost stamina and recovery speed', icon: Dumbbell, color: 'text-red-400', bg: 'bg-red-500/10' },
                  ].map((item) => (
                    <div key={item.id} className="bg-gray-900 border border-gray-800 p-8 rounded-[32px] flex flex-col justify-between group hover:border-blue-500/50 transition-all">
                      <div className="flex items-start justify-between mb-8">
                        <div className={`p-4 ${item.bg} rounded-2xl`}>
                          <item.icon className={`w-8 h-8 ${item.color}`} />
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-500 uppercase font-black">Current Level</p>
                          <p className="text-2xl font-black">{Math.round(player.skills[item.id])}%</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xl font-black mb-2">{item.label}</h4>
                        <p className="text-sm text-gray-400 mb-8">{item.desc}</p>
                        <button 
                          onClick={() => trainSkill(item.id)}
                          disabled={player.money < 100}
                          className="w-full bg-gray-800 hover:bg-white hover:text-black disabled:opacity-30 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
                        >
                          TRAIN (-$100) <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {screen === 'market' && (
              <motion.div 
                key="market"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto text-center py-20"
              >
                <div className="p-12 bg-gray-900 border border-gray-800 rounded-[40px] space-y-6">
                  <ShoppingBag className="w-16 h-16 text-blue-500 mx-auto" />
                  <h2 className="text-4xl font-black tracking-tighter uppercase">Marketplace Coming Soon</h2>
                  <p className="text-gray-400 max-w-md mx-auto">Soon you will be able to buy premium bats, shoes, and hire personal coaches to boost your career even faster.</p>
                  <button onClick={() => setScreen('dashboard')} className="text-blue-400 font-bold hover:underline">Go back to Dashboard</button>
                </div>
              </motion.div>
            )}

            {screen === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <h2 className="text-4xl font-black tracking-tighter">CAREER HISTORY</h2>
                <div className="space-y-4">
                  {matchHistory.map((match, idx) => (
                    <div key={idx} className="bg-gray-900 border border-gray-800 p-6 rounded-3xl flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${match.isWin ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {match.isWin ? 'W' : 'L'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-lg font-black">{match.matchType} Match</p>
                            <span className="text-[10px] font-black bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded uppercase tracking-widest">{match.format}</span>
                          </div>
                          <p className="text-xs text-gray-500 uppercase tracking-widest">Match #{matchHistory.length - idx}</p>
                        </div>
                      </div>
                      <div className="flex gap-12">
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase font-black">Batting</p>
                          <p className="text-xl font-black">{match.playerRuns} <span className="text-xs text-gray-500">({match.playerBalls})</span></p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase font-black">Bowling</p>
                          <p className="text-xl font-black">{match.playerWickets} <span className="text-xs text-gray-500">({match.playerRunsConceded})</span></p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase font-black">Result</p>
                          <p className="text-xl font-black">{match.teamScore}-{match.opponentScore}</p>
                        </div>
                        <button 
                          onClick={() => setSelectedMatchForScorecard(match)}
                          className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-xl transition-all"
                          title="View Scorecard"
                        >
                          <Activity className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {matchHistory.length === 0 && (
                    <div className="text-center py-20 bg-gray-900 rounded-3xl border border-gray-800">
                      <p className="text-gray-500">Your career history is empty. Start playing!</p>
                    </div>
                  )}

                  {selectedMatchForScorecard && (
                    <Scorecard 
                      result={selectedMatchForScorecard} 
                      onClose={() => setSelectedMatchForScorecard(null)} 
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {showInterview && interviewData && (
          <PostMatchInterview 
            data={interviewData} 
            onSelect={(option) => {
              setPlayer(prev => {
                if (!prev) return prev;
                return {
                  ...prev,
                  money: prev.money + (option.impact.money || 0),
                  skills: {
                    ...prev.skills,
                    form: Math.min(100, prev.skills.form + (option.impact.form || 0)),
                    experience: prev.skills.experience + (option.impact.experience || 0)
                  }
                };
              });
              setShowInterview(false);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
