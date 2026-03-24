import React from 'react';
import type { Suggestion } from '../../types';

interface SuggestionsProps {
  suggestions: Suggestion[];
}

function getPriorityDot(priority: 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'high': return 'bg-red-500';
    case 'medium': return 'bg-amber-500';
    case 'low': return 'bg-gray-400';
  }
}

export default function Suggestions({ suggestions }: SuggestionsProps) {
  if (suggestions.length === 0) return null;

  return (
    <div className="card">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-brand-100 text-xs dark:bg-brand-900/30">
          💡
        </div>
        <h2 className="text-sm font-semibold">Suggested Improvements</h2>
      </div>
      <ul className="space-y-1.5">
        {suggestions.map((s, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
            <span className={`mt-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full ${getPriorityDot(s.priority)}`} />
            {s.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
