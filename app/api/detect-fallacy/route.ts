import { NextResponse } from 'next/server';
import { deepseek } from '@/lib/deepseek';

const FALLACY_PROMPT = `你是辩论裁判。分析下面的发言，检测逻辑谬误。

谬误类型（只检测这8种）：
1. 人身攻击：攻击对方人格而非观点
2. 稻草人：歪曲对方观点后再攻击
3. 滑坡效应：夸大后果
4. 诉诸权威：用权威代替论证
5. 虚假两难：只给两个极端选项
6. 循环论证：结论包含在前提里
7. 转移话题：不回应核心问题
8. 诉诸情感：用情绪代替理性

输出JSON格式（不要有其他文字）：
{
  "detected": [
    {
      "quote": "原句",
      "fallacy_type": "人身攻击",
      "explanation": "为什么是谬误",
      "severity": "轻微/中等/严重"
    }
  ],
  "summary": "一句话总结"
}

发言内容：
{{argument}}`;

export async function POST(request: Request) {
  try {
    const { argument } = await request.json();

    if (!argument?.trim()) {
      return NextResponse.json({ error: '发言不能为空' }, { status: 400 });
    }

    const prompt = FALLACY_PROMPT.replace('{{argument}}', argument);

    const response = await deepseek.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是逻辑谬误检测专家。只输出JSON，不要有其他文字。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(
      response.choices[0].message.content || '{"detected":[]}'
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error('检测失败:', error);
    return NextResponse.json({ error: '检测失败' }, { status: 500 });
  }
}
