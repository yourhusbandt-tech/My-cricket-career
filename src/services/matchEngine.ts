import { Player, BallOutcome, PitchType, WeatherType, FieldPlacement, FormatType, InningsStats } from '../types';
import { PLAYER_NAMES } from '../constants';

export interface MatchContext {
  pitch: PitchType;
  weather: WeatherType;
  field: FieldPlacement;
  format: FormatType;
  target?: number;
}

const getCommentary = (runs: number, isWicket: boolean, isBoundary: boolean, batsman: string, bowler: string): string => {
  const wicketMsgs = [
    `OUT! ${bowler} strikes! ${batsman} has to walk back.`,
    `WICKET! A brilliant delivery from ${bowler} to dismiss ${batsman}.`,
    `GONE! ${batsman} is caught in the deep. ${bowler} is ecstatic!`,
    `CLEAN BOWLED! ${bowler} has rattled the stumps of ${batsman}.`,
    `LBW! The umpire's finger goes up. ${batsman} is out.`,
  ];
  const sixMsgs = [
    `SIX! ${batsman} launches ${bowler} into the stands!`,
    `MAXIMUM! That's a massive hit from ${batsman}.`,
    `OUT OF THE PARK! ${batsman} is on fire!`,
    `SIX! ${batsman} uses the pace of ${bowler} perfectly.`,
  ];
  const fourMsgs = [
    `FOUR! ${batsman} finds the gap with a beautiful cover drive.`,
    `BOUNDARY! ${batsman} pulls ${bowler} through mid-wicket.`,
    `FOUR! A delicate touch from ${batsman} to the third man boundary.`,
    `CRACKING SHOT! ${batsman} drives ${bowler} for four.`,
  ];
  const runMsgs = [
    `Just a single for ${batsman}.`,
    `${batsman} pushes it for two. Good running.`,
    `A quick single taken by ${batsman}.`,
    `${batsman} works it away for a couple of runs.`,
  ];
  const dotMsgs = [
    `Dot ball. ${bowler} is keeping it tight.`,
    `Solid defense from ${batsman}.`,
    `No run. ${batsman} misses out on a wide delivery.`,
    `Beaten! ${bowler} beats the outside edge of ${batsman}.`,
  ];

  if (isWicket) return wicketMsgs[Math.floor(Math.random() * wicketMsgs.length)];
  if (runs === 6) return sixMsgs[Math.floor(Math.random() * sixMsgs.length)];
  if (runs === 4) return fourMsgs[Math.floor(Math.random() * fourMsgs.length)];
  if (runs > 0) return runMsgs[Math.floor(Math.random() * runMsgs.length)];
  return dotMsgs[Math.floor(Math.random() * dotMsgs.length)];
};

export const simulateBall = (
  batsmanSkill: number,
  bowlerSkill: number,
  context: MatchContext,
  aggression: number = 0, // -1 (Defensive) to 1 (Aggressive)
  bowlerAggression: number = 0 // -1 (Defensive) to 1 (Attacking)
): BallOutcome => {
  const { pitch, weather, field, format } = context;

  // Base probabilities
  let wicketProb = 0.04;
  let runProb = 0.6;
  let boundaryProb = 0.1;

  // Batsman Aggression adjustments
  if (aggression > 0) {
    boundaryProb += aggression * 0.15;
    wicketProb += aggression * 0.05;
    runProb -= aggression * 0.1;
  } else if (aggression < 0) {
    boundaryProb += aggression * 0.08;
    wicketProb += aggression * 0.03;
    runProb += Math.abs(aggression) * 0.1;
  }

  // Bowler Aggression adjustments
  if (bowlerAggression > 0) {
    wicketProb += bowlerAggression * 0.04; // Attacking line increases wicket chance
    boundaryProb += bowlerAggression * 0.03; // But also risk of boundaries
  } else if (bowlerAggression < 0) {
    wicketProb -= Math.abs(bowlerAggression) * 0.02; // Defensive line reduces wicket chance
    boundaryProb -= Math.abs(bowlerAggression) * 0.05; // But also reduces boundaries
    runProb -= Math.abs(bowlerAggression) * 0.05;
  }

  // Format adjustments
  if (format === 'T20') {
    wicketProb += 0.01;
    boundaryProb += 0.05;
    runProb += 0.05;
  } else if (format === 'Test') {
    wicketProb -= 0.01;
    boundaryProb -= 0.03;
    runProb -= 0.15; // More dot balls
  }

  // Skill adjustments
  const skillDiff = (batsmanSkill - bowlerSkill) / 100;
  wicketProb -= skillDiff * 0.05;
  runProb += skillDiff * 0.2;
  boundaryProb += skillDiff * 0.15;

  // Pitch adjustments
  if (pitch === 'Green' || pitch === 'Bouncy') {
    wicketProb += 0.02; // Better for bowlers
    boundaryProb -= 0.01;
  } else if (pitch === 'Dusty' || pitch === 'Slow Turning') {
    wicketProb += 0.03; // Better for spinners
    runProb -= 0.05;
  }

  // Weather adjustments
  if (weather === 'Overcast') {
    wicketProb += 0.02; // Swing bowling
  } else if (weather === 'Rainy') {
    wicketProb += 0.05; // Slippery ball, more mistakes
    runProb -= 0.1; // Slower outfield
  }

  // Field adjustments
  if (field === 'Aggressive') {
    wicketProb += 0.03;
    boundaryProb += 0.05; // More gaps but more risk
  } else if (field === 'Defensive') {
    wicketProb -= 0.02;
    boundaryProb -= 0.05;
    runProb -= 0.1;
  }

  // Random outcome
  const rand = Math.random();
  
  if (rand < wicketProb) {
    const wicketTypes = ['Caught', 'Bowled', 'LBW', 'Stumped', 'Run Out'];
    return {
      over: 0, ball: 0, // Set by caller
      runs: 0,
      isWicket: true,
      wicketType: wicketTypes[Math.floor(Math.random() * wicketTypes.length)],
      commentary: ""
    };
  }

  if (rand < wicketProb + boundaryProb) {
    const isSix = Math.random() > 0.7;
    return {
      over: 0, ball: 0,
      runs: isSix ? 6 : 4,
      isWicket: false,
      isBoundary: true,
      commentary: ""
    };
  }

  if (rand < wicketProb + boundaryProb + runProb) {
    const runs = Math.random() > 0.8 ? 3 : Math.random() > 0.5 ? 2 : 1;
    return {
      over: 0, ball: 0,
      runs,
      isWicket: false,
      commentary: ""
    };
  }

  return {
    over: 0, ball: 0,
    runs: 0,
    isWicket: false,
    commentary: ""
  };
};

export const simulateInnings = (
  player: Player,
  isPlayerTeamBatting: boolean,
  context: MatchContext,
  teamName: string
): InningsStats => {
  const { format } = context;
  const outcomes: BallOutcome[] = [];
  let totalRuns = 0;
  let totalWickets = 0;
  let oversCount = 0;

  // Format-specific limits
  const maxOvers = format === 'T20' ? 20 : format === 'ODI' ? 50 : 100;
  const opponentSkill = 40 + (player.career.matches / 5);

  // Initialize batting lineup with random form/fatigue and personality
  const battingLineup = Array.from({ length: 11 }, (_, i) => ({
    name: isPlayerTeamBatting && i === 0 ? player.name : PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)] + ` ${i+1}`,
    runs: 0,
    balls: 0,
    isOut: false,
    wicketType: undefined,
    sixes: 0,
    fours: 0,
    form: 40 + Math.random() * 40,
    fatigue: Math.random() * 20,
    aggressionBias: (Math.random() - 0.5) * 0.4 // Some are naturally aggressive, some defensive
  }));

  // Initialize bowling lineup with random form/fatigue and personality
  const bowlers = Array.from({ length: 6 }, (_, i) => ({
    name: !isPlayerTeamBatting && i === 0 ? player.name : PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)] + ` B${i+1}`,
    overs: 0,
    runs: 0,
    wickets: 0,
    maxOvers: format === 'T20' ? 4 : format === 'ODI' ? 10 : 25,
    consecutiveWickets: 0,
    hatTrick: false,
    form: 40 + Math.random() * 40,
    fatigue: Math.random() * 20,
    aggressionBias: (Math.random() - 0.5) * 0.3
  }));

  let strikerIdx = 0;
  let nonStrikerIdx = 1;

  for (let over = 0; over < maxOvers; over++) {
    oversCount = over;
    if (totalWickets >= 10) break;

    // Select bowler for this over
    let bowlerIdx = over % bowlers.length;
    // Ensure bowler hasn't exceeded their limit
    while (bowlers[bowlerIdx].overs >= bowlers[bowlerIdx].maxOvers) {
      bowlerIdx = (bowlerIdx + 1) % bowlers.length;
    }
    
    const currentBowler = bowlers[bowlerIdx];
    currentBowler.overs++;

    for (let ball = 1; ball <= 6; ball++) {
      if (totalWickets >= 10) break;

      const striker = battingLineup[strikerIdx];
      
      // Dynamic AI: Calculate aggression and fielding based on match situation
      let aggression = 0;
      let bowlerAggression = 0;
      const oversRemaining = maxOvers - over - (ball / 6);
      const wicketsRemaining = 11 - totalWickets;

      // Batsman Aggression Logic
      if (context.target) {
        const runsNeeded = context.target - totalRuns;
        const requiredRR = runsNeeded / Math.max(0.1, oversRemaining);
        const currentRR = totalRuns / Math.max(0.1, over + (ball / 6));
        
        if (requiredRR > currentRR + 2) aggression = 0.5;
        if (requiredRR > currentRR + 5) aggression = 1.0;
        if (wicketsRemaining < 3) aggression = -0.5;
      } else {
        if (oversRemaining < 5) aggression = 0.8;
        if (wicketsRemaining < 3) aggression = -0.3;
      }

      // Refine aggression based on individual state and personality
      if (striker.balls < 6) aggression -= 0.3; // Settle in
      if (striker.form > 80) aggression += 0.2; // Confident
      if (striker.balls > 30) aggression += 0.3; // Settled
      
      // Fatigue impact: Tired batsmen take more risks to finish quickly
      if (striker.fatigue > 60) aggression += 0.2;
      
      // Personality bias
      aggression += (striker.aggressionBias || 0);
      
      // Unpredictability
      aggression += (Math.random() - 0.5) * 0.2;

      // Bowler Aggression Logic
      if (striker.form < 40 || striker.balls < 5) {
        bowlerAggression = 0.5; // Attack new or struggling batsman
      }
      if (currentBowler.form > 80) {
        bowlerAggression += 0.3; // Attacking if in great form
      }
      if (totalRuns / Math.max(1, over) > 10) {
        bowlerAggression = -0.5; // Defensive if leaking runs
      }
      
      // Partnership pressure: Attack more if partnership is building
      const partnershipBalls = striker.balls + battingLineup[nonStrikerIdx].balls;
      if (partnershipBalls > 40) bowlerAggression += 0.2;

      // Fatigue impact: Tired bowlers play more defensive to conserve energy
      if (currentBowler.fatigue > 60) bowlerAggression -= 0.3;
      
      // Personality bias
      bowlerAggression += (currentBowler.aggressionBias || 0);
      
      // Unpredictability
      bowlerAggression += (Math.random() - 0.5) * 0.15;

      // Fielding Strategy
      if (context.target) {
        const runsNeeded = context.target - totalRuns;
        const requiredRR = runsNeeded / Math.max(0.1, oversRemaining);
        if (requiredRR > 12) context.field = 'Defensive';
        else if (wicketsRemaining > 4 && over < maxOvers * 0.7) context.field = 'Aggressive';
        else context.field = 'Balanced';
      } else {
        if (over < maxOvers * 0.2) context.field = 'Aggressive';
        else if (over > maxOvers * 0.8) context.field = 'Defensive';
        else context.field = 'Balanced';
      }

      // Calculate effective skills based on form and fatigue
      let effectiveBatsmanSkill = striker.name === player.name ? player.skills.batting : opponentSkill;
      let effectiveBowlerSkill = currentBowler.name === player.name ? player.skills.bowling : opponentSkill;

      // Apply NPC form/fatigue
      if (striker.name !== player.name) {
        const formMod = 1 + (striker.form - 50) / 250;
        const fatigueMod = 1 - (striker.fatigue / 200);
        effectiveBatsmanSkill *= formMod * fatigueMod;
      } else {
        const formMod = 1 + (player.skills.form - 50) / 250;
        const fatigueMod = 1 - (player.skills.fatigue / 200);
        effectiveBatsmanSkill *= formMod * fatigueMod;
      }

      if (currentBowler.name !== player.name) {
        const formMod = 1 + (currentBowler.form - 50) / 250;
        const fatigueMod = 1 - (currentBowler.fatigue / 200);
        effectiveBowlerSkill *= formMod * fatigueMod;
      } else {
        const formMod = 1 + (player.skills.form - 50) / 250;
        const fatigueMod = 1 - (player.skills.fatigue / 200);
        effectiveBowlerSkill *= formMod * fatigueMod;
      }

      const outcome = simulateBall(
        effectiveBatsmanSkill,
        effectiveBowlerSkill,
        context,
        aggression,
        bowlerAggression
      );

      outcome.over = over;
      outcome.ball = ball;
      outcome.batsman = striker.name;
      outcome.bowler = currentBowler.name;
      outcome.commentary = getCommentary(outcome.runs, outcome.isWicket, !!outcome.isBoundary, outcome.batsman, outcome.bowler);
      
      // Update stats
      striker.balls++;
      striker.runs += outcome.runs;
      currentBowler.runs += outcome.runs;
      totalRuns += outcome.runs;

      if (outcome.isWicket) {
        striker.isOut = true;
        striker.wicketType = outcome.wicketType;
        totalWickets++;
        currentBowler.wickets++;
        currentBowler.consecutiveWickets++;
        if (currentBowler.consecutiveWickets >= 3) {
          currentBowler.hatTrick = true;
        }
        strikerIdx = Math.max(strikerIdx, nonStrikerIdx) + 1;
        if (strikerIdx >= 11) break;
      } else {
        currentBowler.consecutiveWickets = 0;
        if (outcome.runs === 6) striker.sixes++;
        if (outcome.runs === 4) striker.fours++;
        // Rotate strike on odd runs
        if (outcome.runs % 2 !== 0) {
          [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
        }
      }

      // Only track player's balls in outcomes for the visualizer if needed, 
      // but here we track all for the detailed scorecard
      outcomes.push(outcome);
    }
    
    // Rotate strike at end of over
    [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
    oversCount = over + 1;
  }

  return {
    teamName,
    totalRuns,
    totalWickets,
    overs: oversCount,
    batting: battingLineup,
    bowling: bowlers.map(b => ({ name: b.name, overs: b.overs, runs: b.runs, wickets: b.wickets, hatTrick: b.hatTrick })),
    outcomes
  };
};
