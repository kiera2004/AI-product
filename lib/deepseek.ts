/**
 * DeepSeek API 客户端（OpenAI Chat Completions 兼容）
 */

import { requireDeepSeekConfig } from './config';

export type ChatRole = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatCompletionCreateParams {
  model?: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  response_format?: { type: 'json_object' | 'text' };
}

export interface ChatCompletion {
  choices: Array<{
    message: {
      content: string | null;
      role: string;
    };
  }>;
}

async function createCompletion(params: ChatCompletionCreateParams): Promise<ChatCompletion> {
  const { apiKey, baseUrl, model: defaultModel } = requireDeepSeekConfig();
  const model = params.model || defaultModel;

  const res = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: params.messages,
      temperature: params.temperature ?? 0.4,
      max_tokens: params.max_tokens ?? 4096,
      ...(params.response_format ? { response_format: params.response_format } : {}),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`DeepSeek API 错误 (${res.status}): ${errText.slice(0, 300)}`);
  }

  return res.json() as Promise<ChatCompletion>;
}

/** 与 OpenAI SDK 用法兼容的客户端 */
export const deepseek = {
  chat: {
    completions: {
      create: createCompletion,
    },
  },
};
