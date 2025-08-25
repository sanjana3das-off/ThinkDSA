'use client';

import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import React from 'react';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessageProps {
  role: MessageRole;
  content: React.ReactNode;
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === 'user';
  const isAssistant = role === 'assistant';
  const isSystem = role === 'system';

  if (isSystem) {
    return (
      <div className="text-center text-xs text-muted-foreground font-body italic">
        {content}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 w-full',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {isAssistant && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
          <Bot className="h-5 w-5" />
        </div>
      )}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl p-3 text-sm md:text-base font-body shadow-md',
          isUser
            ? 'bg-accent text-accent-foreground rounded-br-none'
            : 'bg-card text-card-foreground rounded-bl-none'
        )}
      >
        {content}
      </div>
      {isUser && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
          <User className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
