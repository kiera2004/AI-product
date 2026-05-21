'use client';

import { useState } from 'react';
import type { PracticeAnalyzeResult } from '@/lib/types';
import { FallacyPanel, FactPanel } from './AnalysisPanels';

interface PracticeModeProps {
  onBack: () => void;
}

export function PracticeMode({ onBack }: PracticeModeProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PracticeAnalyzeResult | null>(null);

  const analyze = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/practice-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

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
        <h2 className="text-2xl font-bold text-gray-900">📚 练习模式</h2>
        <p className="text-gray-600 mt-1 text-sm">
          输入一段辩论发言，AI 将同时进行谬误检测与事实核查，并给出改进建议。
        </p>
      </div>

      <textarea
        className="w-full h-40 p-4 border rounded-xl focus:ring-2 focus:ring-violet-500 text-gray-900"
        placeholder="粘贴或输入你的辩论发言、论点……"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button
        type="button"
        onClick={analyze}
        disabled={loading || !text.trim()}
        className="px-6 py-2.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:bg-gray-300 transition font-medium"
      >
        {loading ? '分析中…' : '开始分析'}
      </button>

      {result?.error && <p className="text-red-600">{result.error}</p>}

      {result && !result.error && (
        <div className="space-y-5">
          {result.feedback && (
            <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
              <h3 className="font-bold text-violet-900 mb-2">💡 教练建议</h3>
              <p className="text-sm text-violet-900 whitespace-pre-wrap leading-relaxed">
                {result.feedback}
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl border">
              <h3 className="font-bold text-gray-900 mb-3">🔍 谬误检测</h3>
              <FallacyPanel data={result.fallacy} />
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border">
              <h3 className="font-bold text-gray-900 mb-3">📋 事实核查</h3>
              <FactPanel data={result.fact_check} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
