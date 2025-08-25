import { ChatInterface } from '@/components/chat-interface';
import { CodeEditor } from '@/components/code-editor';
import { ProblemStatementProvider } from '@/hooks/use-problem-statement';

export default function Home() {
  return (
    <ProblemStatementProvider>
      <main className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-6">
        <header className="mb-6 text-center w-full max-w-7xl">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">
            ThinkDSA
          </h1>
          <p className="text-muted-foreground mt-2 font-body">
            Think, Code, Conquer.
          </p>
        </header>
        <div className="w-full max-w-7xl flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <ChatInterface />
          <CodeEditor />
        </div>
      </main>
    </ProblemStatementProvider>
  );
}
