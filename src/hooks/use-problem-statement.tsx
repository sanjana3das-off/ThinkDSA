"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

type ProblemStatementContextType = {
  problemStatement: string | null;
  setProblemStatement: (statement: string | null) => void;
};

const ProblemStatementContext = createContext<ProblemStatementContextType | undefined>(undefined);

export const ProblemStatementProvider = ({ children }: { children: ReactNode }) => {
  const [problemStatement, setProblemStatement] = useState<string | null>(null);

  return (
    <ProblemStatementContext.Provider value={{ problemStatement, setProblemStatement }}>
      {children}
    </ProblemStatementContext.Provider>
  );
};

export const useProblemStatement = () => {
  const context = useContext(ProblemStatementContext);
  if (context === undefined) {
    throw new Error('useProblemStatement must be used within a ProblemStatementProvider');
  }
  return context;
};
