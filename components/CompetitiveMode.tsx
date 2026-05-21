'use client';

import { useMemo, useState } from 'react';
import type { CompetitiveReportResult } from '@/lib/types';
import {
  type DebateEntry,
  type DebateSide,
  PHASE_LABELS,
  SIDE_LABELS,
  buildTranscript,
} from '@/lib/debate';
import { getDebateProgress } from '@/lib/competitive-flow';
import { CompetitiveReportView } from './CompetitiveReportView';

interface CompetitiveModeProps {
  onBack: () => void;
}

const SIDE_STYLES: Record<
  DebateSide,
  { box: string; badge: string; button: string }
> = {
  pro: {
    box: 'bg-red-50 border-red-300 focus:ring-red-400',
    badge: 'bg-red-100 text-red-800 border-red-200',
    button: 'bg-red-600 hover:bg-red-700',
  },
  con: {
    box: 'bg-blue-50 border-blue-300 focus:ring-blue-400',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    button: 'bg-blue-600 hover:bg-blue-700',
  },
};

export function CompetitiveMode({ onBack }: CompetitiveModeProps) {
  const [topic, setTopic] = useState('');
  const [started, setStarted] = useState(false);
  const [entries, setEntries] = useState<DebateEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [report, setReport] = useState<CompetitiveReportResult | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [forceClosing, setForceClosing] = useState(false);

  const progress = useMemo(() => {
    if (forceClosing) {
      const rebuttals = entries.filter((e) => e.phase === 'rebuttal');
      const hasClosingPro = entries.some(
        (e) => e.phase === 'closing' && e.side === 'pro'
      );
      const hasClosingCon = entries.some(
        (e) => e.phase === 'closing' && e.side === 'con'
      );
      if (!hasClosingPro) {
        return {
          phase: 'closing' as const,
          currentSide: 'pro' as DebateSide,
          rebuttalCount: rebuttals.length,
          rebuttalMax: 20,
          canEndRebuttalEarly: false,
          isComplete: false,
        };
      }
      if (!hasClosingCon) {
        return {
          phase: 'closing' as const,
          currentSide: 'con' as DebateSide,
          rebuttalCount: rebuttals.length,
          rebuttalMax: 20,
          canEndRebuttalEarly: false,
          isComplete: false,
        };
      }
      return {
        phase: 'finished' as const,
        currentSide: null,
        rebuttalCount: rebuttals.length,
        rebuttalMax: 20,
        canEndRebuttalEarly: false,
        isComplete: true,
      };
    }
    return getDebateProgress(entries);
  }, [entries, forceClosing]);

  const currentSide = progress.currentSide;
  const styles = currentSide ? SIDE_STYLES[currentSide] : SIDE_STYLES.pro;

  const submitSpeech = () => {
    if (!draft.trim() || !currentSide || progress.phase === 'finished') return;

    const phase = progress.phase;
    if (phase !== 'opening' && phase !== 'rebuttal' && phase !== 'closing') return;

    const rebuttalCount = entries.filter((e) => e.phase === 'rebuttal').length;
    const entry: DebateEntry = {
      phase,
      side: currentSide,
      content: draft.trim(),
      ...(phase === 'rebuttal'
        ? { rebuttalIndex: Math.floor(rebuttalCount / 2) + 1 }
        : {}),
    };

    setEntries((prev) => [...prev, entry]);
    setDraft('');
  };

  const endRebuttalEarly = () => {
    setForceClosing(true);
  };

  const generateReport = async () => {
    setLoadingReport(true);
    setReport(null);
    try {
      const res = await fetch('/api/competitive-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, entries }),
      });
      const data = await res.json();
      setReport(data);
    } finally {
      setLoadingReport(false);
    }
  };

  if (report && !report.error) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← 返回模式选择
        </button>
        <h2 className="text-2xl font-bold text-gray-900">📊 赛后报告</h2>
        <p className="text-sm text-gray-600">辩题：{topic}</p>
        <CompetitiveReportView report={report} />
        <button
          type="button"
          onClick={() => {
            setReport(null);
            setStarted(false);
            setEntries([]);
            setTopic('');
            setForceClosing(false);
          }}
          className="text-sm text-indigo-600 hover:underline"
        >
          开始新一场辩论
        </button>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← 返回模式选择
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">⚔️ 竞技模式</h2>
          <p className="text-gray-600 mt-1 text-sm">
            正反方轮流发言：陈词 → 反驳（最多 20 轮，可提前进入结辩）→ 结辩 → AI 生成完整裁判报告。
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            辩题
          </label>
          <input
            type="text"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
            placeholder="例如：人工智能的发展利大于弊"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        <button
          type="button"
          disabled={!topic.trim()}
          onClick={() => setStarted(true)}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 font-medium"
        >
          开始辩论
        </button>
      </div>
    );
  }

  if (progress.isComplete && !report && !loadingReport) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← 返回模式选择
        </button>
        <h2 className="text-xl font-bold text-gray-900">辩论已结束</h2>
        <p className="text-sm text-gray-600">共 {entries.length} 段发言，可预览记录后生成报告。</p>
        <pre className="text-xs bg-gray-100 p-4 rounded-lg overflow-auto max-h-48 text-gray-700 whitespace-pre-wrap">
          {buildTranscript(topic, entries)}
        </pre>
        <button
          type="button"
          onClick={generateReport}
          disabled={loadingReport}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 font-medium"
        >
          {loadingReport ? '生成报告中…' : '生成赛后报告'}
        </button>
      </div>
    );
  }

  const phaseLabel =
    progress.phase === 'finished'
      ? '已结束'
      : PHASE_LABELS[progress.phase as keyof typeof PHASE_LABELS];

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-800"
      >
        ← 返回模式选择
      </button>

      <div className="flex flex-wrap items-center gap-2 justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">⚔️ {topic}</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            当前环节：<span className="font-medium text-gray-800">{phaseLabel}</span>
            {progress.phase === 'rebuttal' && (
              <span className="ml-2">
                反驳进度 {progress.rebuttalCount}/{progress.rebuttalMax}
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-1 text-xs">
          {(['opening', 'rebuttal', 'closing'] as const).map((p) => (
            <span
              key={p}
              className={`px-2 py-1 rounded ${
                progress.phase === p
                  ? 'bg-indigo-100 text-indigo-800 font-medium'
                  : entries.some((e) => e.phase === p) ||
                      (p === 'opening' && entries.length > 0)
                    ? 'bg-gray-100 text-gray-600'
                    : 'bg-gray-50 text-gray-400'
              }`}
            >
              {PHASE_LABELS[p]}
            </span>
          ))}
        </div>
      </div>

      {/* 发言记录 */}
      {entries.length > 0 && (
        <div className="max-h-56 overflow-y-auto space-y-2 p-3 bg-gray-50 rounded-xl border">
          {entries.map((e, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-lg border text-sm ${
                e.side === 'pro'
                  ? 'bg-red-50/80 border-red-100'
                  : 'bg-blue-50/80 border-blue-100'
              }`}
            >
              <span
                className={`inline-block text-xs px-2 py-0.5 rounded border mb-1 ${
                  e.side === 'pro' ? SIDE_STYLES.pro.badge : SIDE_STYLES.con.badge
                }`}
              >
                {PHASE_LABELS[e.phase]} · {SIDE_LABELS[e.side]}
                {e.rebuttalIndex != null && ` #${e.rebuttalIndex}`}
              </span>
              <p className="text-gray-800 line-clamp-3">{e.content}</p>
            </div>
          ))}
        </div>
      )}

      {currentSide && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm font-semibold px-3 py-1 rounded-full border ${styles.badge}`}
            >
              轮到 {SIDE_LABELS[currentSide]} 发言
            </span>
          </div>

          <textarea
            className={`w-full h-36 p-4 border-2 rounded-xl focus:ring-2 text-gray-900 ${styles.box}`}
            placeholder={`请输入${SIDE_LABELS[currentSide]}的${phaseLabel}…`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={submitSpeech}
              disabled={!draft.trim()}
              className={`px-5 py-2 text-white rounded-lg disabled:bg-gray-300 transition font-medium ${styles.button}`}
            >
              提交发言
            </button>

            {progress.phase === 'rebuttal' && progress.canEndRebuttalEarly && (
              <button
                type="button"
                onClick={endRebuttalEarly}
                className="px-5 py-2 border border-amber-400 text-amber-800 bg-amber-50 rounded-lg hover:bg-amber-100 text-sm font-medium"
              >
                结束反驳，进入结辩
              </button>
            )}
          </div>
        </div>
      )}

      {loadingReport && (
        <p className="text-center text-gray-500 py-8">AI 正在生成裁判报告，请稍候…</p>
      )}
    </div>
  );
}
