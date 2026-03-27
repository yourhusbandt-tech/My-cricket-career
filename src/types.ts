export type FormatType = 'T20' | 'ODI' | 'Test';
export type PlayerRole = 'Batsman' | 'Bowler' | 'All-rounder';
export type PitchType = 'Dry' | 'Green' | 'Dusty' | 'Bouncy' | 'Slow Turning';
export type WeatherType = 'Sunny' | 'Overcast' | 'Rainy';
export type FieldPlacement = 'Aggressive' | 'Balanced' | 'Defensive';

export interface PlayerStats {
  batting: number; // 0-100
  bowling: number; // 0-100
  fielding: number; // 0-100
  fitness: number; // 0-100
  experience: number;
  form: number; // 0-100
  fatigue: number; // 0-100
}

export interface SkillSnapshot {
  date: string;
  batting: number;
  bowling: number;
  fitness: number;
  experience: number;
}

export interface CareerStats {
  matches: number;
  runs: number;
  wickets: number;
  highScore: number;
  bestBowling: { wickets: number; runs: number };
  centuries: number;
  fifties: number;
  average: number;
  strikeRate: number;
  fastestFifty?: number; // balls
  fastestCentury?: number; // balls
  mostWicketsInMatch?: number;
  mostSixesInInnings?: number;
  mostFoursInInnings?: number;
}

export interface InterviewOption {
  id: string;
  text: string;
  impact: {
    form?: number;
    money?: number;
    experience?: number;
  };
}

export interface InterviewData {
  question: string;
  options: InterviewOption[];
}

export interface Contract {
  teamName: string;
  salaryPerMatch: number;
  duration: number; // matches
  matchesRemaining: number;
  tier: 'Domestic' | 'League' | 'International';
}

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  nationality: string;
  age: number;
  money: number;
  skills: PlayerStats;
  career: CareerStats;
  currentTeam: string;
  currentContract?: Contract;
  skillHistory: SkillSnapshot[];
}

export interface InningsStats {
  teamName: string;
  totalRuns: number;
  totalWickets: number;
  overs: number;
  batting: { name: string; runs: number; balls: number; isOut: boolean; wicketType?: string; sixes: number; fours: number }[];
  bowling: { name: string; overs: number; runs: number; wickets: number; hatTrick?: boolean }[];
  outcomes: BallOutcome[];
}

export interface MatchAchievement {
  type: 'Player of the Match' | 'Most Sixes' | 'Hat-trick' | 'Century' | 'Five-Wicket Haul';
  playerName: string;
  value?: string | number;
}

export interface MatchResult {
  playerRuns: number;
  playerBalls: number;
  playerWickets: number;
  playerOvers: number;
  playerRunsConceded: number;
  teamScore: number;
  teamWickets: number;
  opponentScore: number;
  opponentWickets: number;
  isWin: boolean;
  matchType: 'Domestic' | 'International' | 'League';
  format: FormatType;
  ballByBall?: BallOutcome[];
  innings1: InningsStats;
  innings2: InningsStats;
  achievements?: MatchAchievement[];
}

export interface BallOutcome {
  over: number;
  ball: number;
  runs: number;
  isWicket: boolean;
  wicketType?: string;
  isBoundary?: boolean;
  commentary: string;
  batsman?: string;
  bowler?: string;
}
