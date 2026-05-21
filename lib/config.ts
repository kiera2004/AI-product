/**
 * 从 .env.local 读取 DeepSeek 配置（Next.js 会自动加载）
 */

function trimEnv(value: string | undefined): string | undefined {
  if (value == null) return undefined;
  return value.trim().replace(/^\uFEFF/, '');
}

export function getDeepSeekConfig() {
  const apiKey = trimEnv(process.env.DEEPSEEK_API_KEY);
  const baseUrl = (
    trimEnv(process.env.DEEPSEEK_BASE_URL) || 'https://api.deepseek.com'
  ).replace(/\/$/, '');
  const model = trimEnv(process.env.DEEPSEEK_MODEL) || 'deepseek-chat';

  return { apiKey, baseUrl, model };
}

export function requireDeepSeekConfig() {
  const config = getDeepSeekConfig();
  if (!config.apiKey) {
    throw new Error(
      '未配置 DEEPSEEK_API_KEY。请在项目根目录 .env.local 中设置，并重启 npm run dev。'
    );
  }
  return config as { apiKey: string; baseUrl: string; model: string };
}

export function isDeepSeekConfigured(): boolean {
  return Boolean(getDeepSeekConfig().apiKey);
}
