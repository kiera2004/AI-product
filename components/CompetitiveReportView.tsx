'use client';

import type { CompetitiveReportResult } from '@/lib/types';
import { FallacyPanel, FactPanel } from './AnalysisPanels';

export function CompetitiveReportView({ report }: { report: CompetitiveReportResult }) {
  if (report.error) {
    return <p className="text-red-600">{report.error}</p>;
  }

  return (
    <div className="space-y-6">
      {report.summary && (
        <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200">
          <p className="font-medium text-indigo-900">📋 总评</p>
          <p className="text-sm text-indigo-800 mt-1">{report.summary}</p>
        </div>
      )}

      <div className="p-4 bg-blue-50 rounded-xl text-center">
        <p className="text-lg font-bold text-blue-900">🏆 胜者：{report.winner}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 bg-red-50 rounded-xl border border-red-200">
          <h3 className="font-bold text-red-800 mb-3">正方得分</h3>
          {report.scores?.pro && (
            <div className="grid grid-cols-2 gap-2 text-sm mb-3">
              <span>逻辑: {report.scores.pro.logic}/10</span>
              <span>事实: {report.scores.pro.accuracy}/10</span>
              <span>相关: {report.scores.pro.relevance}/10</span>
              <span>风度: {report.scores.pro.civility}/10</span>
              <span className="col-span-2 font-bold text-red-900">
                总分: {report.scores.pro.total ?? report.scores.pro.logic + report.scores.pro.accuracy + report.scores.pro.relevance + report.scores.pro.civility}/40
              </span>
            </div>
          )}
          <FallacyPanel data={report.pro_analysis?.fallacy} title="谬误检测" />
          <div className="mt-4">
            <FactPanel data={report.pro_analysis?.fact_check} title="事实核查" />
          </div>
        </div>

        <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
          <h3 className="font-bold text-blue-800 mb-3">反方得分</h3>
          {report.scores?.con && (
            <div className="grid grid-cols-2 gap-2 text-sm mb-3">
              <span>逻辑: {report.scores.con.logic}/10</span>
              <span>事实: {report.scores.con.accuracy}/10</span>
              <span>相关: {report.scores.con.relevance}/10</span>
              <span>风度: {report.scores.con.civility}/10</span>
              <span className="col-span-2 font-bold text-blue-900">
                总分: {report.scores.con.total ?? report.scores.con.logic + report.scores.con.accuracy + report.scores.con.relevance + report.scores.con.civility}/40
              </span>
            </div>
          )}
          <FallacyPanel data={report.con_analysis?.fallacy} title="谬误检测" />
          <div className="mt-4">
            <FactPanel data={report.con_analysis?.fact_check} title="事实核查" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3 text-sm">
        <div className="p-3 bg-white rounded-lg border">
          <p className="font-medium text-green-700">正方最强论点</p>
          <p className="text-gray-800 mt-1">{report.pros_strongest}</p>
        </div>
        <div className="p-3 bg-white rounded-lg border">
          <p className="font-medium text-blue-700">反方最强论点</p>
          <p className="text-gray-800 mt-1">{report.cons_strongest}</p>
        </div>
        {report.pros_weakest && (
          <div className="p-3 bg-white rounded-lg border">
            <p className="font-medium text-gray-700">正方最弱环节</p>
            <p className="text-gray-800 mt-1">{report.pros_weakest}</p>
          </div>
        )}
        {report.cons_weakest && (
          <div className="p-3 bg-white rounded-lg border">
            <p className="font-medium text-gray-700">反方最弱环节</p>
            <p className="text-gray-800 mt-1">{report.cons_weakest}</p>
          </div>
        )}
      </div>

      {report.unresolved_points && report.unresolved_points.length > 0 && (
        <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
          <p className="font-medium text-yellow-900">未解决争议点</p>
          <ul className="mt-2 text-sm text-gray-800 list-disc pl-5">
            {report.unresolved_points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-3 text-sm">
        {report.suggestion_pro && (
          <div className="p-3 bg-red-50/50 rounded-lg border border-red-100">
            <p className="font-medium text-red-800">💡 正方建议</p>
            <p className="mt-1 text-gray-800">{report.suggestion_pro}</p>
          </div>
        )}
        {report.suggestion_con && (
          <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100">
            <p className="font-medium text-blue-800">💡 反方建议</p>
            <p className="mt-1 text-gray-800">{report.suggestion_con}</p>
          </div>
        )}
      </div>
    </div>
  );
}
