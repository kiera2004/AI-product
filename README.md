# Debate Judge — AI 辩论裁判

Next.js 14 App Router 框架，对接 DeepSeek API。

## 目录结构

```
debate-judge/
├── app/
│   ├── api/
│   │   ├── detect-fallacy/route.ts   # 逻辑谬误检测
│   │   ├── fact-check/route.ts       # 事实核查
│   │   └── debate-report/route.ts    # 裁判报告
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx
├── lib/
│   ├── deepseek.ts                   # DeepSeek 调用封装
│   └── api-utils.ts                  # API 工具函数
├── .env.local
└── package.json
```

## 快速开始

```bash
cd debate-judge
npm install
# 编辑 .env.local，填入 DEEPSEEK_API_KEY
npm run dev
```

浏览器打开 http://localhost:3000

## API 示例

### 谬误检测

```bash
curl -X POST http://localhost:3000/api/detect-fallacy \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"因为大家都这么认为，所以一定是对的。\"}"
```

### 事实核查

```bash
curl -X POST http://localhost:3000/api/fact-check \
  -H "Content-Type: application/json" \
  -d "{\"claim\":\"某统计数据…\"}"
```

### 裁判报告

```bash
curl -X POST http://localhost:3000/api/debate-report \
  -H "Content-Type: application/json" \
  -d "{\"topic\":\"人工智能是否会取代人类工作\",\"proArguments\":[\"…\"],\"conArguments\":[\"…\"]}"
```

当前各路由返回 `{ raw: string }` 占位，待你提供具体 prompt 与解析逻辑后替换。
