import { Player } from './types';

export const ROLES = ['Batsman', 'Bowler', 'All-rounder'] as const;
export const NATIONALITIES = ['India', 'Australia', 'England', 'South Africa', 'New Zealand', 'Pakistan', 'Sri Lanka', 'West Indies'] as const;

export const TEAMS_DATA = [
  { name: 'Mumbai Lions', tier: 'Domestic' as const, baseSalary: 100, minSkill: 0 },
  { name: 'Delhi Eagles', tier: 'Domestic' as const, baseSalary: 120, minSkill: 10 },
  { name: 'Bangalore Bulls', tier: 'Domestic' as const, baseSalary: 150, minSkill: 20 },
  { name: 'Chennai Sharks', tier: 'Domestic' as const, baseSalary: 180, minSkill: 25 },
  { name: 'London Royals', tier: 'League' as const, baseSalary: 500, minSkill: 40 },
  { name: 'Sydney Stars', tier: 'League' as const, baseSalary: 600, minSkill: 50 },
  { name: 'Dubai Desert', tier: 'League' as const, baseSalary: 750, minSkill: 60 },
  { name: 'National Team', tier: 'International' as const, baseSalary: 2000, minSkill: 80 },
];

export const PLAYER_NAMES = [
  'Kohli', 'Sharma', 'Smith', 'Root', 'Williamson', 'Azam', 'Buttler', 'De Kock', 'Warner', 'Stokes',
  'Bumrah', 'Cummins', 'Starc', 'Boult', 'Khan', 'Rabada', 'Afridi', 'Nortje', 'Hazlewood', 'Zampa',
  'Maxwell', 'Pandya', 'Jadeja', 'Shakib', 'Nabi', 'Ali', 'Curran', 'Woakes', 'Boult', 'Southee'
];

export const INITIAL_PLAYER: Player = {
  id: '1',
  name: 'Rookie Player',
  role: 'Batsman',
  nationality: 'India',
  age: 18,
  money: 500,
  skills: {
    batting: 30,
    bowling: 10,
    fielding: 20,
    fitness: 50,
    experience: 0,
    form: 50,
    fatigue: 0,
  },
  career: {
    matches: 0,
    runs: 0,
    wickets: 0,
    highScore: 0,
    bestBowling: { wickets: 0, runs: 0 },
    centuries: 0,
    fifties: 0,
    average: 0,
    strikeRate: 0,
    fastestFifty: 999,
    fastestCentury: 999,
    mostWicketsInMatch: 0,
    mostSixesInInnings: 0,
    mostFoursInInnings: 0,
  },
  currentTeam: 'Mumbai Lions',
  currentContract: {
    teamName: 'Mumbai Lions',
    salaryPerMatch: 100,
    duration: 10,
    matchesRemaining: 10,
    tier: 'Domestic'
  },
  skillHistory: [
    { date: 'Initial', batting: 30, bowling: 10, fitness: 50, experience: 0 }
  ]
};
