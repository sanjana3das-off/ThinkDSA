"use client";

import { useState, useTransition } from 'react';
import { Loader2, Play, AlertTriangle, CheckCircle, Info, RefreshCw, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { getSuggestionAction, evaluateCodeAction } from '@/app/actions';
import { useProblemStatement } from '@/hooks/use-problem-statement';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Language = 'java' | 'python' | 'cpp';

const defaultCode: Record<Language, string> = {
  java: `public class Solution {
    // Write your solution here
    public static void main(String[] args) {
        // You can test your solution here
    }
}`,
  python: `# Write your solution here
def solve():
    # You can test your solution here
    pass

if __name__ == "__main__":
    solve()`,
  cpp: `#include <iostream>

// Write your solution here

int main() {
    // You can test your solution here
    std::cout << "Hello, World!" << std::endl;
    return 0;
}`,
};


type EvaluationResult = {
    compilationSuccess: boolean;
    compilationErrors?: string;
    output: string;
    feedback: string;
} | null;


export function CodeEditor() {
  const [language, setLanguage] = useState<Language>('java');
  const [code, setCode] = useState(defaultCode[language]);
  const [result, setResult] = useState<EvaluationResult>(null);
  const [isEvaluating, startEvaluationTransition] = useTransition();
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const { problemStatement } = useProblemStatement();
  const { toast } = useToast();

  const handleLanguageChange = (value: string) => {
    const newLang = value as Language;
    setLanguage(newLang);
    setCode(defaultCode[newLang]);
    setResult(null);
  }

  const handleRunCode = () => {
    if (!problemStatement) {
      toast({
        variant: "destructive",
        title: "Missing Problem Statement",
        description: "Please enter a problem statement in the chat window first.",
      });
      return;
    }

    setResult(null);
    startEvaluationTransition(async () => {
      const { result: evalResult, error } = await evaluateCodeAction({
        problemStatement,
        code: code,
        language: language,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Evaluation Error",
          description: error,
        });
        setResult(null);
      } else {
        setResult(evalResult);
      }
    });
  };

  const handleGetSuggestion = () => {
    if (!problemStatement) {
      toast({
        variant: 'destructive',
        title: 'Missing Problem Statement',
        description:
          'Please enter a problem statement in the chat window first.',
      });
      return;
    }
    startSuggestionTransition(async () => {
      const { suggestion, error } = await getSuggestionAction({
        problemStatement,
        code: code,
        language: language,
      });

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Suggestion Error',
          description: error,
        });
      } else if (suggestion) {
        toast({
          title: '💡 Suggestion',
          description: suggestion,
        });
      }
    });
  };

  const handleReset = () => {
    setCode(defaultCode[language]);
    setResult(null);
  };
  
  const isPending = isEvaluating || isSuggesting;

  return (
    <Card className="w-full flex flex-col shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 overflow-hidden">
      <CardHeader className="flex-shrink-0 flex-row items-center justify-between p-4">
        <CardTitle>Code Your Solution</CardTitle>
        <Select onValueChange={handleLanguageChange} defaultValue={language} disabled={isPending}>
            <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
            </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-2 sm:p-4 md:p-6 h-0 gap-4">
        <div className="flex-1 flex flex-col min-h-0">
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 w-full h-full font-code text-base resize-none bg-background/80 focus:ring-accent"
              placeholder={`Enter your ${language} code here...`}
              disabled={isPending}
            />
            <div className="mt-4 flex justify-end gap-2">
                <Button onClick={handleReset} variant="outline" disabled={isPending}><RefreshCw />Reset</Button>
                <Button onClick={handleGetSuggestion} variant="secondary" disabled={isPending}>
                  {isSuggesting ? <Loader2 className="animate-spin" /> : <Lightbulb />}
                  Get Suggestion
                </Button>
                <Button onClick={handleRunCode} disabled={isPending}>
                    {isEvaluating ? <Loader2 className="animate-spin" /> : <Play />}
                    Run Code
                </Button>
            </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 border-t border-border pt-4">
            <h3 className="text-lg font-semibold mb-2 flex-shrink-0">Output</h3>
            <ScrollArea className="flex-1 rounded-md bg-background/80 p-1">
                 <div className="p-3 space-y-4">
                    {isEvaluating && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="animate-spin" />
                            <span>Evaluating your code...</span>
                        </div>
                    )}
                    {result && (
                        <>
                         {!result.compilationSuccess ? (
                            <Alert variant="destructive">
                                <AlertTriangle />
                                <AlertTitle>Compilation Failed</AlertTitle>
                                <AlertDescription>
                                    <pre className="font-code text-sm whitespace-pre-wrap">{result.compilationErrors}</pre>
                                </AlertDescription>
                            </Alert>
                         ) : (
                            <Alert variant="default" className="border-green-500/50 text-green-900 dark:text-green-300">
                                <CheckCircle className="text-green-500"/>
                                <AlertTitle className="text-green-700 dark:text-green-400">Compilation Successful</AlertTitle>
                            </Alert>
                         )}

                         <Alert>
                            <Info />
                            <AlertTitle>Simulated Output</AlertTitle>
                            <AlertDescription>
                                <pre className="font-code text-sm whitespace-pre-wrap">{result.output || "No output was generated."}</pre>
                            </AlertDescription>
                         </Alert>
                         
                         <Alert>
                            <Info />
                            <AlertTitle>AI Feedback</AlertTitle>
                            <AlertDescription>
                                <p className="whitespace-pre-wrap">{result.feedback}</p>
                            </AlertDescription>
                         </Alert>
                        </>
                    )}
                    {!isEvaluating && !result && (
                        <p className="text-muted-foreground text-sm">Click "Run Code" to see the output here.</p>
                    )}
                </div>
            </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
