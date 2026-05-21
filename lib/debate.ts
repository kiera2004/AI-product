export type DebateSide = 'pro' | 'con';
export type DebatePhase = 'opening' | 'rebuttal' | 'closing';

export interface DebateEntry {
  phase: DebatePhase;
  side: DebateSide;
  content: string;
  /** 反驳环节内的发言序号（从 1 开始） */
  rebuttalIndex?: number;
}

export const PHASE_LABELS: Record<DebatePhase, string> = {
  opening: '陈词',
  rebuttal: '反驳',
  closing: '结辩',
};

export const SIDE_LABELS: Record<DebateSide, string> = {
  pro: '正方',
  con: '反方',
};

export const REBUTTAL_MAX_TURNS = 20;

export function buildTranscript(topic: string, entries: DebateEntry[]): string {
  const lines = [`【辩题】${topic}`, ''];
  for (const e of entries) {
    const phaseLabel = PHASE_LABELS[e.phase];
    const sideLabel = SIDE_LABELS[e.side];
    const round =
      e.phase === 'rebuttal' && e.rebuttalIndex != null
        ? `（第${e.rebuttalIndex}轮）`
        : '';
    lines.push(`【${phaseLabel}】${sideLabel}${round}`);
    lines.push(e.content);
    lines.push('');
  }
  return lines.join('\n').trim();
}

export function getProText(entries: DebateEntry[]): string {
  return entries
    .filter((e) => e.side === 'pro')
    .map((e) => `[${PHASE_LABELS[e.phase]}] ${e.content}`)
    .join('\n\n');
}

export function getConText(entries: DebateEntry[]): string {
  return entries
    .filter((e) => e.side === 'con')
    .map((e) => `[${PHASE_LABELS[e.phase]}] ${e.content}`)
    .join('\n\n');
}
