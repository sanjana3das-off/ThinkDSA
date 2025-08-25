"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { Send, Loader2, Wand2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { getHintAction } from '@/app/actions';
import type { GenerateHintsInput } from '@/ai/flows/generate-hints';
import { ChatMessage, type MessageRole } from '@/components/chat-message';

type Message = {
  id: number;
  role: MessageRole;
  content: React.ReactNode;
};

const HINT_LEVELS: GenerateHintsInput['hintLevel'][] = ['conceptual', 'approach', 'logic'];
const HINT_LABELS: Record<GenerateHintsInput['hintLevel'], string> = {
  conceptual: 'Conceptual Hint',
  approach: 'Approach Hint',
  logic: 'Logic Outline',
};

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', content: "Hello! I am your DSA Wisdom Guide. Please provide a DSA problem statement to begin." },
  ]);
  const [input, setInput] = useState('');
  const [problemStatement, setProblemStatement] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [requestedHints, setRequestedHints] = useState<Set<GenerateHintsInput['hintLevel']>>(new Set());

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (scrollArea) {
      setTimeout(() => {
        scrollArea.scrollTo({
          top: scrollArea.scrollHeight,
          behavior: 'smooth',
        });
      }, 100);
    }
  }, [messages]);

  const handleNewProblemSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const newProblem = input.trim();
    setProblemStatement(newProblem);
    setMessages([
      ...messages,
      { id: Date.now(), role: 'user', content: newProblem },
      { id: Date.now() + 1, role: 'system', content: "New problem received. Select a hint to get started." },
    ]);
    setInput('');
    setRequestedHints(new Set());
  };

  const handleHintRequest = (level: GenerateHintsInput['hintLevel']) => {
    if (!problemStatement || isPending) return;

    const newMessages: Message[] = [
        ...messages,
        { id: Date.now(), role: 'system', content: `Requesting: ${HINT_LABELS[level]}` },
        { id: Date.now() + 1, role: 'assistant', content: <Loader2 className="animate-spin text-primary" /> },
    ];
    setMessages(newMessages);

    startTransition(async () => {
      const result = await getHintAction({ problemStatement, hintLevel: level });
      
      const content = result.error ? `Error: ${result.error}` : result.hint;
      setMessages(prev => {
        const updatedMessages = [...prev];
        updatedMessages[updatedMessages.length - 1] = { ...updatedMessages[updatedMessages.length - 1], content };
        return updatedMessages;
      });
    });

    setRequestedHints(prev => new Set(prev).add(level));
  };
  
  return (
    <Card className="w-full flex-1 flex flex-col shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
      <CardContent className="flex-1 flex flex-col p-2 sm:p-4 md:p-6 h-0">
        <ScrollArea className="flex-1 pr-4 -mr-4 mb-4" ref={scrollAreaRef}>
          <div className="space-y-6 p-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} role={message.role} content={message.content} />
            ))}
          </div>
        </ScrollArea>

        <div className="mt-auto pt-4 border-t border-border">
          {problemStatement && (
            <div className="flex flex-wrap gap-2 mb-4 justify-center animate-in fade-in duration-500">
              {HINT_LEVELS.map(level => (
                <Button 
                  key={level} 
                  variant="outline"
                  size="sm"
                  className="bg-background hover:bg-accent/20 border-accent/50 text-accent-foreground"
                  onClick={() => handleHintRequest(level)}
                  disabled={isPending || requestedHints.has(level)}
                >
                  <Wand2 className="mr-2 h-4 w-4" />
                  {HINT_LABELS[level]} {requestedHints.has(level) && '✓'}
                </Button>
              ))}
            </div>
          )}
          <form onSubmit={handleNewProblemSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter your DSA problem here..."
              className="flex-1 bg-background/80 focus:ring-accent"
              disabled={isPending}
            />
            <Button type="submit" size="icon" className="bg-primary hover:bg-primary/90" disabled={isPending || !input.trim()}>
              <Send className="h-5 w-5" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
