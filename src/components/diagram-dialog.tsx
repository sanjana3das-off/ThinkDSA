"use client";

import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

interface DiagramDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  diagram: string | null;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  darkMode: true,
  themeVariables: {
    background: '#0a0a0a',
    primaryColor: '#3b82f6',
    primaryTextColor: '#ffffff',
    primaryBorderColor: '#2563eb',
    lineColor: '#d1d5db',
    textColor: '#f9fafb',
  },
});

export function DiagramDialog({ open, onOpenChange, diagram }: DiagramDialogProps) {
  const mermaidRef = useRef<HTMLDivElement>(null);
  const [isRendering, setIsRendering] = React.useState(true);
  
  useEffect(() => {
    if (open && diagram && mermaidRef.current) {
        setIsRendering(true);
      try {
        mermaid.render('mermaid-graph', diagram, (svgCode) => {
          if (mermaidRef.current) {
            mermaidRef.current.innerHTML = svgCode;
          }
          setIsRendering(false);
        });
      } catch (error) {
        console.error("Mermaid rendering error:", error);
        if (mermaidRef.current) {
            mermaidRef.current.innerHTML = `<p class="text-destructive">Failed to render diagram. The generated format may be invalid.</p><pre class="text-xs mt-2 p-2 bg-muted rounded">${diagram}</pre>`;
        }
        setIsRendering(false);
      }
    }
  }, [open, diagram]);
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-4/5 flex flex-col">
        <DialogHeader>
          <DialogTitle>Problem Flow Diagram</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center">
          {isRendering && <Loader2 className="animate-spin text-primary size-10" />}
          <div ref={mermaidRef} className={isRendering ? 'hidden' : ''} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
