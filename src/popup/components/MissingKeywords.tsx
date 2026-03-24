import React, { useState } from 'react';
import type { CategorizedKeyword } from '../../types';

interface MissingKeywordsProps {
  keywords: CategorizedKeyword[];
}

function getPriorityClass(weight: number): string {
  if (weight >= 2.5) return 'chip-high';
  if (weight >= 1.5) return 'chip-medium';
  return 'chip-low';
}

export default function MissingKeywords({ keywords }: MissingKeywordsProps) {
  const [copied, setCopied] = useState(false);
  const displayKeywords = keywords.slice(0, 15);

  const handleCopy = async () => {
    const text = keywords.map((kw) => kw.keyword).join(', ');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (keywords.length === 0) return null;

  return (
    <div className="card">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-red-100 text-xs dark:bg-red-900/30">
            ⚠️
          </div>
          <h2 className="text-sm font-semibold">Missing Keywords</h2>
          <span className="text-[10px] text-gray-400">({keywords.length})</span>
        </div>
        <button
          onClick={handleCopy}
          className="rounded px-2 py-1 text-[10px] text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-900/20"
        >
          {copied ? 'Copied!' : 'Copy all'}
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {displayKeywords.map((kw, i) => (
          <span key={i} className={getPriorityClass(kw.weight)}>
            {kw.keyword}
          </span>
        ))}
        {keywords.length > 15 && (
          <span className="chip bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            +{keywords.length - 15} more
          </span>
        )}
      </div>
      <div className="mt-2 flex gap-3 text-[10px] text-gray-400">
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-red-500" /> High</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-amber-500" /> Medium</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-gray-400" /> Low</span>
      </div>
    </div>
  );
}
