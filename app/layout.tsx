import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Debate Judge — AI 辩论裁判',
  description: 'AI-powered debate adjudication: fallacy detection, fact-check, and judge reports',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
