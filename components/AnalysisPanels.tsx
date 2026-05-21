'use client';

import type { FallacyResult, FactCheckResult } from '@/lib/types';

export function FallacyPanel({ data, title }: { data?: FallacyResult; title?: string }) {
  if (!data) return null;
  if (data.error) return <p className="text-red-600 text-sm">{data.error}</p>;

  return (
    <div className="space-y-2">
      {title && <h4 className="font-semibold text-gray-900">{title}</h4>}
      {data.detected && data.detected.length > 0 ? (
        data.detected.map((item, i) => (
          <div key={i} className="p-3 bg-white rounded-lg border text-sm">
            <p className="font-medium text-gray-900">&quot;{item.quote}&quot;</p>
            <p className="text-red-600 mt-1">⚠️ {item.fallacy_type}</p>
            <p className="text-gray-600 mt-1">{item.explanation}</p>
            <p className="text-xs text-gray-400 mt-1">严重程度: {item.severity}</p>
          </div>
        ))
      ) : (
        <p className="text-green-700 text-sm">✅ 未检测到明显逻辑谬误</p>
      )}
      {data.summary && (
        <p className="text-sm text-gray-600 pt-2 border-t">📌 {data.summary}</p>
      )}
    </div>
  );
}

export function FactPanel({ data, title }: { data?: FactCheckResult; title?: string }) {
  if (!data) return null;
  if (data.error) return <p className="text-red-600 text-sm">{data.error}</p>;

  return (
    <div className="space-y-2">
      {title && <h4 className="font-semibold text-gray-900">{title}</h4>}
      {data.claims && data.claims.length > 0 ? (
        data.claims.map((item, i) => (
          <div key={i} className="p-3 bg-white rounded-lg border text-sm">
            <p className="font-medium text-gray-900">&quot;{item.statement}&quot;</p>
            <p
              className={`mt-1 font-medium ${
                item.verdict === '正确'
                  ? 'text-green-600'
                  : item.verdict === '错误'
                    ? 'text-red-600'
                    : 'text-yellow-600'
              }`}
            >
              {item.verdict === '正确' && '✅ '}
              {item.verdict === '错误' && '❌ '}
              {item.verdict === '无法验证' && '❓ '}
              判定：{item.verdict}
            </p>
            {item.correct_info && (
              <p className="text-gray-600 mt-1">💡 {item.correct_info}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">置信度: {item.confidence}</p>
          </div>
        ))
      ) : (
        <p className="text-gray-600 text-sm">未发现需核查的事实陈述</p>
      )}
    </div>
  );
}
