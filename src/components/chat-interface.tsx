"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { Send, Loader2, Workflow } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { generateDiagramAction, getHintAction } from '@/app/actions';
import { ChatMessage, type MessageRole } from '@/components/chat-message';
import { useProblemStatement } from '@/hooks/use-problem-statement';
import { DiagramDialog } from '@/components/diagram-dialog';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: number;
  role: MessageRole;
  content: React.ReactNode;
};

// This is for the AI flow, which expects a simplified version of the message history
type ConversationEntry = {
  role: 'user' | 'assistant';
  content: string;
};

export function ChatInterface() {
  const { problemStatement, setProblemStatement } = useProblemStatement();
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', content: "Hello! I am your DSA Wisdom Guide. Please provide a DSA problem statement to begin." },
  ]);
  const [input, setInput] = useState('');
  const [isHintPending, startHintTransition] = useTransition();
  const [isDiagramPending, startDiagramTransition] = useTransition();
  const [diagram, setDiagram] = useState<string | null>(null);
  const { toast } = useToast();

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const callGetHintAction = (ps: string, conv: ConversationEntry[]) => {
    startHintTransition(async () => {
      const result = await getHintAction({ problemStatement: ps, conversation: conv });
      
      const content = result.error ? `Error: ${result.error}` : result.response;
      setMessages(prev => {
        const updatedMessages = [...prev];
        updatedMessages[updatedMessages.length - 1] = { ...updatedMessages[updatedMessages.length - 1], content };
        return updatedMessages;
      });
    });
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isHintPending || isDiagramPending) return;

    const userInput = input.trim();
    setInput('');

    if (!problemStatement) {
      setProblemStatement(userInput);
      const newMessages: Message[] = [
        { id: Date.now(), role: 'user', content: userInput },
        { id: Date.now() + 1, role: 'assistant', content: <Loader2 className="animate-spin text-primary" /> },
      ];
      setMessages(newMessages);
      callGetHintAction(userInput, []);
      return;
    }
    
    const newMessages: Message[] = [
      ...messages,
      { id: Date.now(), role: 'user', content: userInput },
      { id: Date.now() + 1, role: 'assistant', content: <Loader2 className="animate-spin text-primary" /> },
    ];
    setMessages(newMessages);

    const conversation: ConversationEntry[] = messages
        .filter(msg => (msg.role === 'user' || msg.role === 'assistant') && typeof msg.content === 'string')
        .map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content as string,
      }));
      // Add the current user input to the conversation for the action
    conversation.push({ role: 'user', content: userInput });

    callGetHintAction(problemStatement, conversation);
  };

  const handleGenerateDiagram = () => {
    if (!problemStatement || isDiagramPending) return;

    startDiagramTransition(async () => {
      const result = await generateDiagramAction(problemStatement);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Diagram Generation Error',
          description: result.error,
        });
      } else {
        setDiagram(result.diagram ?? null);
      }
    });
  };
  
  const isPending = isHintPending || isDiagramPending;

  return (
    <>
      <Card className="w-full flex-1 flex flex-col shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
        <CardContent className="flex-1 flex flex-col p-2 sm:p-4 md:p-6 h-0">
          <ScrollArea className="flex-1 mb-4" ref={scrollAreaRef}>
            <div className="space-y-6 p-4">
              {messages.map((message) => (
                <ChatMessage key={message.id} role={message.role} content={message.content} />
              ))}
            </div>
          </ScrollArea>

          <div className="mt-auto pt-4 border-t border-border">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={problemStatement ? "Ask a follow-up question..." : "Enter your DSA problem here..."}
                className="flex-1 bg-background/80 focus:ring-accent"
                disabled={isPending}
              />
              <Button type="submit" size="icon" className="bg-primary hover:bg-primary/90" disabled={isPending || !input.trim()}>
                <Send className="h-5 w-5" />
                <span className="sr-only">Send</span>
              </Button>
              <Button type="button" size="icon" variant="secondary" onClick={handleGenerateDiagram} disabled={isPending || !problemStatement}>
                {isDiagramPending ? <Loader2 className="animate-spin" /> : <Workflow className="h-5 w-5" />}
                <span className="sr-only">Generate Diagram</span>
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
      <DiagramDialog open={!!diagram} onOpenChange={() => setDiagram(null)} diagram={diagram} />
    </>
  );
}
