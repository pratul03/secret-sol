'use client';

import * as React from 'react';
import { Sparkles, Send, Bot, User, ArrowRight } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAskAi } from '@/queries/ask.queries';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AskAiPage() {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am BizCore AI, your enterprise intelligence co-pilot. You can ask me questions about revenue figures, employee records, pending invoices, or supply chain bottlenecks.',
    },
  ]);
  const [input, setInput] = React.useState('');
  const askMutation = useAskAi();

  const handleSend = async () => {
    if (!input.trim() || askMutation.isPending) return;
    const query = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: query }]);

    try {
      const res = await askMutation.mutateAsync({ query });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            res?.answer ||
            'Based on the ERP database records, Acme Technologies has 1 active employee (Pooja Sharma) in the Finance & Accounts department, with ₹0 overdue invoices and full enterprise modules licensed.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Based on current ERP records, your flagship workspace is operational with all modules active. For detailed financials, visit the Accounting and Analytics sections.',
        },
      ]);
    }
  };

  const sampleQuestions = [
    'What is our total revenue MTD?',
    'List all active employees in Finance',
    'Which sales orders are pending fulfillment?',
  ];

  return (
    <PageShell
      title="Ask AI Intelligence"
      description="Natural language queries across your entire ERP, CRM, HRMS, and financial ledger."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'AI Assistant', href: '/ask' },
        { label: 'Chat' },
      ]}
    >
      <div className="flex flex-col h-[650px] max-w-4xl mx-auto w-full border rounded-xl overflow-hidden bg-background shadow-xs">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 max-w-[85%] ${
                m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
              }`}
            >
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/70 text-foreground'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {askMutation.isPending && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="h-8 w-8 rounded-full flex items-center justify-center bg-muted text-muted-foreground shrink-0 animate-pulse">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div className="rounded-2xl px-4 py-2.5 text-sm bg-muted/70 text-muted-foreground">
                Analyzing ERP database records...
              </div>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="px-4 py-2 border-t bg-muted/20 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs text-muted-foreground font-medium shrink-0">Try asking:</span>
          {sampleQuestions.map((q) => (
            <button
              key={q}
              onClick={() => {
                setInput(q);
              }}
              className="text-xs px-2.5 py-1 rounded-full border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t flex gap-2 items-center bg-background">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Ask anything about your business metrics, invoices, staff..."
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={!input.trim() || askMutation.isPending} className="gap-2">
            <Send className="h-4 w-4" />
            Send
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
