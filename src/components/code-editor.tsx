"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

const defaultJavaCode = `public class Solution {
    // Write your solution here
    public static void main(String[] args) {
        // You can test your solution here
    }
}`;

export function CodeEditor() {
  const [code, setCode] = useState(defaultJavaCode);

  return (
    <Card className="w-full flex flex-col shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
      <CardHeader>
        <CardTitle>Code Your Solution (Java)</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-2 sm:p-4 md:p-6 h-0">
        <Textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 w-full h-full font-code text-base resize-none bg-background/80 focus:ring-accent"
          placeholder="Enter your Java code here..."
        />
        <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary">Reset</Button>
            <Button>Run Code</Button>
        </div>
      </CardContent>
    </Card>
  );
}
