'use client';

import { useState } from 'react';
import { PracticeMode } from '@/components/PracticeMode';
import { CompetitiveMode } from '@/components/CompetitiveMode';

type AppMode = 'home' | 'practice' | 'competitive';

export default function Home() {
  const [mode, setMode] = useState<AppMode>('home');

  if (mode === 'practice') {
    return (
      <main className="max-w-4xl mx-auto p-6 min-h-screen">
        <PracticeMode onBack={() => setMode('home')} />
      </main>
    );
  }

  if (mode === 'competitive') {
    return (
      <main className="max-w-4xl mx-auto p-6 min-h-screen">
        <CompetitiveMode onBack={() => setMode('home')} />
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto p-6 min-h-screen flex flex-col">
      <header className="text-center py-10">
        <h1 className="text-4xl font-bold text-gray-900">🎯 AI 辩论裁判</h1>
        <p className="text-gray-600 mt-3 max-w-lg mx-auto">
          练习模式：单段发言即时分析。竞技模式：正反方完整赛程，自动生成赛后报告。
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-6 flex-1 max-w-2xl mx-auto w-full">
        <button
          type="button"
          onClick={() => setMode('practice')}
          className="group p-8 rounded-2xl border-2 border-violet-200 bg-violet-50 hover:border-violet-400 hover:shadow-lg transition text-left"
        >
          <span className="text-4xl">📚</span>
          <h2 className="text-xl font-bold text-violet-900 mt-4 group-hover:text-violet-700">
            练习模式
          </h2>
          <p className="text-sm text-violet-800/80 mt-2 leading-relaxed">
            输入一段话，AI 自动进行谬误检测与事实核查，并指出问题、给出改进建议。
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('competitive')}
          className="group p-8 rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:border-indigo-400 hover:shadow-lg transition text-left"
        >
          <span className="text-4xl">⚔️</span>
          <h2 className="text-xl font-bold text-indigo-900 mt-4 group-hover:text-indigo-700">
            竞技模式
          </h2>
          <p className="text-sm text-indigo-800/80 mt-2 leading-relaxed">
            正反方轮流陈词、反驳（最多 20 轮）、结辩；正方红色、反方蓝色输入框，赛后生成完整裁判报告。
          </p>
        </button>
      </div>

      <footer className="text-center text-xs text-gray-400 py-8">
        检测逻辑谬误 · 核查事实 · 生成赛后报告
      </footer>
    </main>
  );
}
