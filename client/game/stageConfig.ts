export type RuleType = "SEQUENTIAL" | "INCREMENT" | "MULTIPLES";

export interface RoundConfig {
  stageIndex: number;
  roundIndex: number;
  ruleType: RuleType;
  ruleParam: number;
  countTargets: number;
  timeLimitSeconds: number;
  numberRangeMax: number;
}

export const MAX_STAGE = 3;
export const ROUNDS_PER_STAGE = 8;

export function formatRoundAsStage(flatRound: number): { stage: number; round: number } {
  const stage = Math.min(Math.ceil(flatRound / ROUNDS_PER_STAGE), MAX_STAGE);
  const round = ((flatRound - 1) % ROUNDS_PER_STAGE) + 1;
  return { stage, round };
}

export function formatRoundLabel(flatRound: number, short = false): string {
  if (flatRound <= 0) return short ? "S1 R0" : "Stage 1, Round 0";
  const { stage, round } = formatRoundAsStage(flatRound);
  return short ? `S${stage} R${round}` : `Stage ${stage}, Round ${round}`;
}

export function getRoundConfig(stageIndex: number, roundIndex: number): RoundConfig {
  switch (stageIndex) {
    case 1:
      return getStage1Config(roundIndex);
    case 2:
      return getStage2Config(roundIndex);
    case 3:
    default:
      return getStage3Config(roundIndex);
  }
}

function getStage1Config(roundIndex: number): RoundConfig {
  const countTargets = 2 + roundIndex;
  const timeLimitSeconds = lerp(12, 7, (roundIndex - 1) / 7);

  return {
    stageIndex: 1,
    roundIndex,
    ruleType: "SEQUENTIAL",
    ruleParam: 1,
    countTargets,
    timeLimitSeconds: Math.round(timeLimitSeconds * 10) / 10,
    numberRangeMax: countTargets + 5,
  };
}

function getStage2Config(roundIndex: number): RoundConfig {
  let k: number;
  if (roundIndex <= 3) k = 2;
  else if (roundIndex <= 6) k = 3;
  else if (roundIndex === 7) k = 4;
  else k = pickRandom([2, 3, 4]);

  const countTargets = 5 + roundIndex;
  let timeLimitSeconds: number;
  if (roundIndex <= 5) {
    timeLimitSeconds = 12;
  } else {
    timeLimitSeconds = 20;
  }

  return {
    stageIndex: 2,
    roundIndex,
    ruleType: "INCREMENT",
    ruleParam: k,
    countTargets,
    timeLimitSeconds: Math.round(timeLimitSeconds * 10) / 10,
    numberRangeMax: 60,
  };
}

function getStage3Config(roundIndex: number): RoundConfig {
  let x: number;
  if (roundIndex <= 2) x = 2;
  else if (roundIndex <= 4) x = 3;
  else if (roundIndex <= 6) x = 4;
  else if (roundIndex === 7) x = 5;
  else x = pickRandom([2, 3, 4, 5]);

  const countTargets = 5 + roundIndex;
  let timeLimitSeconds: number;
  if (roundIndex <= 5) {
    timeLimitSeconds = 15;
  } else {
    timeLimitSeconds = 22;
  }

  return {
    stageIndex: 3,
    roundIndex,
    ruleType: "MULTIPLES",
    ruleParam: x,
    countTargets,
    timeLimitSeconds: Math.round(timeLimitSeconds * 10) / 10,
    numberRangeMax: 80,
  };
}

export function generateTargetSequence(config: RoundConfig): number[] {
  const { ruleType, ruleParam, countTargets } = config;

  switch (ruleType) {
    case "SEQUENTIAL": {
      const seq: number[] = [];
      for (let i = 1; i <= countTargets; i++) {
        seq.push(i);
      }
      return seq;
    }
    case "INCREMENT": {
      const k = ruleParam;
      const start = pickRandom([2, 3]);
      const seq: number[] = [];
      for (let i = 0; i < countTargets; i++) {
        seq.push(start + i * k);
      }
      return seq;
    }
    case "MULTIPLES": {
      const x = ruleParam;
      const seq: number[] = [];
      for (let i = 1; i <= countTargets; i++) {
        seq.push(x * i);
      }
      return seq;
    }
    default:
      return [];
  }
}

export function generateDisplayedNumbers(
  targetSequence: number[],
  config: RoundConfig
): number[] {
  if (config.ruleType === "SEQUENTIAL") {
    return [...targetSequence];
  }

  const targetSet = new Set(targetSequence);
  const decoys: number[] = [];
  const minDecoyCount = Math.max(2, Math.ceil(targetSequence.length * 0.3));

  for (const t of targetSequence) {
    const candidates = [t - 1, t + 1];
    if (config.ruleType === "INCREMENT") {
      candidates.push(t - config.ruleParam, t + config.ruleParam);
    }
    for (const c of candidates) {
      if (c > 0 && !targetSet.has(c) && !decoys.includes(c)) {
        decoys.push(c);
      }
    }
  }

  while (decoys.length < minDecoyCount) {
    const maxVal = config.numberRangeMax;
    const candidate = Math.floor(Math.random() * maxVal) + 1;
    if (!targetSet.has(candidate) && !decoys.includes(candidate)) {
      decoys.push(candidate);
    }
  }

  const maxDecoys = Math.ceil(targetSequence.length * 0.5);
  const selectedDecoys = shuffleArray(decoys).slice(0, maxDecoys);

  const allNumbers = [...targetSequence, ...selectedDecoys];
  return shuffleArray(allNumbers);
}

export function getRuleDescription(config: RoundConfig, targetSequence?: number[]): string {
  switch (config.ruleType) {
    case "SEQUENTIAL":
      return "Tap in order";
    case "INCREMENT": {
      const start = targetSequence?.[0] ?? "?";
      return `Start at ${start}, tap every +${config.ruleParam}`;
    }
    case "MULTIPLES":
      return `Multiples of ${config.ruleParam}`;
    default:
      return "";
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(Math.max(t, 0), 1);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
