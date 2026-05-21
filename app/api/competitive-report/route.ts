import { NextResponse } from 'next/server';
import { deepseek } from '@/lib/deepseek';
import {
  buildTranscript,
  getConText,
  getProText,
  type DebateEntry,
} from '@/lib/debate';

const REPORT_PROMPT = `你是专业辩论裁判。根据完整辩论记录，对正反双方分别进行逻辑谬误与事实核查分析，并给出分项评分与赛后报告。

【辩题】{{topic}}

【完整记录】
{{transcript}}

【正方全部发言】
{{proText}}

【反方全部发言】
{{conText}}

输出JSON（不要有其他文字）：
{
  "pro_analysis": {
    "fallacy": {
      "detected": [{"quote":"","fallacy_type":"","explanation":"","severity":""}],
      "summary": ""
    },
    "fact_check": {
      "claims": [{"statement":"","verdict":"正确/错误/无法验证","correct_info":"","confidence":""}]
    }
  },
  "con_analysis": {
    "fallacy": { "detected": [], "summary": "" },
    "fact_check": { "claims": [] }
  },
  "scores": {
    "pro": { "logic": 0, "accuracy": 0, "relevance": 0, "civility": 0, "total": 0 },
    "con": { "logic": 0, "accuracy": 0, "relevance": 0, "civility": 0, "total": 0 }
  },
  "pros_strongest": "",
  "cons_strongest": "",
  "pros_weakest": "",
  "cons_weakest": "",
  "unresolved_points": [],
  "suggestion_pro": "",
  "suggestion_con": "",
  "winner": "正方/反方/平局",
  "summary": "整场辩论一句话总评"
}

谬误类型仅限：人身攻击、稻草人、滑坡效应、诉诸权威、虚假两难、循环论证、转移话题、诉诸情感。
total 为四项分数之和（满分40）。`;

export async function POST(request: Request) {
  try {
    const { topic, entries } = (await request.json()) as {
      topic: string;
      entries: DebateEntry[];
    };

    if (!topic?.trim()) {
      return NextResponse.json({ error: '辩题不能为空' }, { status: 400 });
    }
    if (!entries?.length) {
      return NextResponse.json({ error: '辩论记录为空' }, { status: 400 });
    }

    const transcript = buildTranscript(topic, entries);
    const proText = getProText(entries) || '（无）';
    const conText = getConText(entries) || '（无）';

    const prompt = REPORT_PROMPT.replace('{{topic}}', topic)
      .replace('{{transcript}}', transcript)
      .replace('{{proText}}', proText)
      .replace('{{conText}}', conText);

    const response = await deepseek.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是辩论分析专家。只输出JSON。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' },
      max_tokens: 8192,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return NextResponse.json({ ...result, topic });
  } catch (error) {
    console.error('竞技报告生成失败:', error);
    return NextResponse.json({ error: '生成报告失败' }, { status: 500 });
  }
}
