
import React from 'react';

export const Container: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="max-w-6xl mx-auto px-4 py-8">
    {children}
  </div>
);

export const Header: React.FC = () => (
  <header className="mb-12 border-b border-slate-700 pb-6 flex items-center justify-between">
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
        <span className="text-blue-500">Prompt</span>Smith
      </h1>
      <p className="text-slate-400 text-lg">AI Prompt Architect • Design production-grade prompts</p>
    </div>
    <div className="flex items-center space-x-4">
      <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-mono uppercase tracking-widest">
        Gemini 3 Pro Active
      </div>
    </div>
  </header>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden shadow-xl ${className}`}>
    {children}
  </div>
);
