import { NextResponse } from 'next/server';
import { deepseek } from '@/lib/deepseek';

const FACT_CHECK_PROMPT = `检查以下陈述中是否有明显的事实错误。

只检查"可验证的事实"，不检查"观点"。

输出JSON：
{
  "claims": [
    {
      "statement": "原陈述",
      "verdict": "正确/错误/无法验证",
      "correct_info": "如果错误，给出正确信息",
      "confidence": "高/中/低"
    }
  ]
}

陈述：{{statement}}`;

export async function POST(request: Request) {
  try {
    const { statement } = await request.json();

    if (!statement?.trim()) {
      return NextResponse.json({ error: '陈述不能为空' }, { status: 400 });
    }

    const response = await deepseek.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是事实核查专家。只输出JSON。' },
        {
          role: 'user',
          content: FACT_CHECK_PROMPT.replace('{{statement}}', statement),
        },
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(
      response.choices[0].message.content || '{"claims":[]}'
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error('核查失败:', error);
    return NextResponse.json({ error: '核查失败' }, { status: 500 });
  }
}
