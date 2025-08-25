import { ChatInterface } from '@/components/chat-interface';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6">
      <div className="w-full max-w-4xl flex-1 flex flex-col my-6">
        <header className="mb-6 text-center">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">
            DSA智導
          </h1>
          <p className="text-muted-foreground mt-2 font-body">
            Your DSA Wisdom Guide
          </p>
        </header>
        <ChatInterface />
      </div>
    </main>
  );
}
