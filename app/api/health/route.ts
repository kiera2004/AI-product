import { NextResponse } from 'next/server';
import { getDeepSeekConfig, isDeepSeekConfigured } from '@/lib/config';
import { deepseek } from '@/lib/deepseek';

/** GET /api/health — 检查 .env.local 是否已加载且 API 可连通 */
export async function GET() {
  const { baseUrl, model } = getDeepSeekConfig();

  if (!isDeepSeekConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message: '请在 .env.local 中设置 DEEPSEEK_API_KEY 后重启开发服务器',
      },
      { status: 503 }
    );
  }

  try {
    const response = await deepseek.chat.completions.create({
      model,
      messages: [{ role: 'user', content: '回复 OK 两个字母' }],
      temperature: 0,
      max_tokens: 8,
    });
    const snippet = response.choices[0]?.message?.content?.slice(0, 20) ?? '';

    return NextResponse.json({
      ok: true,
      configured: true,
      baseUrl,
      model,
      message: 'API Key 已生效',
      testReply: snippet,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '连接失败';
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        baseUrl,
        model,
        message: '已读取 API Key，但调用失败',
        error: message,
      },
      { status: 502 }
    );
  }
}
