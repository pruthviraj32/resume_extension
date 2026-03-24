import React from 'react';
import type { CategorizedKeyword } from '../../types';

interface MatchingKeywordsProps {
  keywords: CategorizedKeyword[];
}

export default function MatchingKeywords({ keywords }: MatchingKeywordsProps) {
  const displayKeywords = keywords.slice(0, 12);

  if (keywords.length === 0) return null;

  return (
    <div className="card">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-green-100 text-xs dark:bg-green-900/30">
          ✓
        </div>
        <h2 className="text-sm font-semibold">Matching Keywords</h2>
        <span className="text-[10px] text-gray-400">({keywords.length})</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {displayKeywords.map((kw, i) => (
          <span key={i} className="chip-found">
            {kw.keyword}
          </span>
        ))}
        {keywords.length > 12 && (
          <span className="chip bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            +{keywords.length - 12} more
          </span>
        )}
      </div>
    </div>
  );
}
