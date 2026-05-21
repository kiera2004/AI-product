import { NextResponse } from 'next/server';
import { deepseek } from '@/lib/deepseek';

const FALLACY_PROMPT = `你是辩论裁判。分析下面的发言，检测逻辑谬误。

谬误类型（只检测这8种）：
1. 人身攻击 2. 稻草人 3. 滑坡效应 4. 诉诸权威 5. 虚假两难 6. 循环论证 7. 转移话题 8. 诉诸情感

输出JSON（不要有其他文字）：
{
  "detected": [{"quote":"原句","fallacy_type":"类型","explanation":"说明","severity":"轻微/中等/严重"}],
  "summary": "一句话总结"
}

发言内容：
{{argument}}`;

const FACT_CHECK_PROMPT = `检查以下陈述中是否有明显的事实错误。只检查可验证的事实，不检查观点。

输出JSON：
{
  "claims": [{"statement":"原陈述","verdict":"正确/错误/无法验证","correct_info":"如错误则给出正确信息","confidence":"高/中/低"}]
}

陈述：{{statement}}`;

const FEEDBACK_PROMPT = `你是辩论教练。根据谬误检测与事实核查结果，给用户一段简洁、可操作的改进建议（3-5句，中文）。

谬误检测：{{fallacy}}
事实核查：{{fact}}

只输出纯文本建议，不要JSON。`;

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text?.trim()) {
      return NextResponse.json({ error: '内容不能为空' }, { status: 400 });
    }

    const [fallacyRes, factRes] = await Promise.all([
      deepseek.chat.completions.create({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: '你是逻辑谬误检测专家。只输出JSON。' },
          {
            role: 'user',
            content: FALLACY_PROMPT.replace('{{argument}}', text),
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      }),
      deepseek.chat.completions.create({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: '你是事实核查专家。只输出JSON。' },
          {
            role: 'user',
            content: FACT_CHECK_PROMPT.replace('{{statement}}', text),
          },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    ]);

    const fallacy = JSON.parse(
      fallacyRes.choices[0].message.content || '{"detected":[]}'
    );
    const fact_check = JSON.parse(
      factRes.choices[0].message.content || '{"claims":[]}'
    );

    const feedbackRes = await deepseek.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是辩论教练。' },
        {
          role: 'user',
          content: FEEDBACK_PROMPT.replace('{{fallacy}}', JSON.stringify(fallacy)).replace(
            '{{fact}}',
            JSON.stringify(fact_check)
          ),
        },
      ],
      temperature: 0.5,
    });

    const feedback = feedbackRes.choices[0].message.content?.trim() || '';

    return NextResponse.json({ fallacy, fact_check, feedback });
  } catch (error) {
    console.error('练习模式分析失败:', error);
    return NextResponse.json({ error: '分析失败' }, { status: 500 });
  }
}
