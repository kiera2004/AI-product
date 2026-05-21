import {
  type DebateEntry,
  type DebatePhase,
  type DebateSide,
  REBUTTAL_MAX_TURNS,
} from './debate';

export type FlowPhase = DebatePhase | 'finished';

export interface DebateProgress {
  phase: FlowPhase;
  currentSide: DebateSide | null;
  rebuttalCount: number;
  rebuttalMax: number;
  canEndRebuttalEarly: boolean;
  isComplete: boolean;
}

export function getDebateProgress(entries: DebateEntry[]): DebateProgress {
  const hasOpeningPro = entries.some(
    (e) => e.phase === 'opening' && e.side === 'pro'
  );
  const hasOpeningCon = entries.some(
    (e) => e.phase === 'opening' && e.side === 'con'
  );
  const rebuttals = entries.filter((e) => e.phase === 'rebuttal');
  const hasClosingPro = entries.some(
    (e) => e.phase === 'closing' && e.side === 'pro'
  );
  const hasClosingCon = entries.some(
    (e) => e.phase === 'closing' && e.side === 'con'
  );

  if (!hasOpeningPro) {
    return {
      phase: 'opening',
      currentSide: 'pro',
      rebuttalCount: 0,
      rebuttalMax: REBUTTAL_MAX_TURNS,
      canEndRebuttalEarly: false,
      isComplete: false,
    };
  }

  if (!hasOpeningCon) {
    return {
      phase: 'opening',
      currentSide: 'con',
      rebuttalCount: 0,
      rebuttalMax: REBUTTAL_MAX_TURNS,
      canEndRebuttalEarly: false,
      isComplete: false,
    };
  }

  if (!hasClosingPro && !hasClosingCon) {
    const atRebuttalCap = rebuttals.length >= REBUTTAL_MAX_TURNS;
    if (!atRebuttalCap) {
      const nextSide: DebateSide =
        rebuttals.length === 0
          ? 'con'
          : rebuttals[rebuttals.length - 1].side === 'con'
            ? 'pro'
            : 'con';
      return {
        phase: 'rebuttal',
        currentSide: nextSide,
        rebuttalCount: rebuttals.length,
        rebuttalMax: REBUTTAL_MAX_TURNS,
        canEndRebuttalEarly: rebuttals.length >= 2,
        isComplete: false,
      };
    }
    return {
      phase: 'closing',
      currentSide: 'pro',
      rebuttalCount: rebuttals.length,
      rebuttalMax: REBUTTAL_MAX_TURNS,
      canEndRebuttalEarly: false,
      isComplete: false,
    };
  }

  if (!hasClosingPro) {
    return {
      phase: 'closing',
      currentSide: 'pro',
      rebuttalCount: rebuttals.length,
      rebuttalMax: REBUTTAL_MAX_TURNS,
      canEndRebuttalEarly: false,
      isComplete: false,
    };
  }

  if (!hasClosingCon) {
    return {
      phase: 'closing',
      currentSide: 'con',
      rebuttalCount: rebuttals.length,
      rebuttalMax: REBUTTAL_MAX_TURNS,
      canEndRebuttalEarly: false,
      isComplete: false,
    };
  }

  return {
    phase: 'finished',
    currentSide: null,
    rebuttalCount: rebuttals.length,
    rebuttalMax: REBUTTAL_MAX_TURNS,
    canEndRebuttalEarly: false,
    isComplete: true,
  };
}

/** 提前结束反驳，进入结辩 */
export function skipToClosing(entries: DebateEntry[]): boolean {
  const progress = getDebateProgress(entries);
  return progress.phase === 'rebuttal' && progress.canEndRebuttalEarly;
}
