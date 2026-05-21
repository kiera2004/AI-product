import { NextResponse } from 'next/server';
import { deepseek } from '@/lib/deepseek';

const REPORT_PROMPT = `分析整场辩论，生成报告。

辩论记录：
{{transcript}}

输出JSON：
{
  "scores": {
    "logic": 0-10,
    "accuracy": 0-10,
    "relevance": 0-10,
    "civility": 0-10
  },
  "pros_strongest": "正方最强论点",
  "cons_strongest": "反方最强论点",
  "pros_weakest": "正方最弱环节",
  "cons_weakest": "反方最弱环节",
  "unresolved_points": ["未解决争议点1", "未解决争议点2"],
  "suggestion_pro": "给正方的建议",
  "suggestion_con": "给反方的建议",
  "winner": "正方/反方/平局"
}`;

export async function POST(request: Request) {
  try {
    const { transcript } = await request.json();

    if (!transcript?.trim()) {
      return NextResponse.json({ error: '辩论记录不能为空' }, { status: 400 });
    }

    const response = await deepseek.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是辩论分析专家。只输出JSON。' },
        {
          role: 'user',
          content: REPORT_PROMPT.replace('{{transcript}}', transcript),
        },
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return NextResponse.json(result);
  } catch (error) {
    console.error('生成报告失败:', error);
    return NextResponse.json({ error: '生成报告失败' }, { status: 500 });
  }
}
