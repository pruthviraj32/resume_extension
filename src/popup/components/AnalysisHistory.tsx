import React from 'react';
import type { AnalysisResult } from '../../types';

interface AnalysisHistoryProps {
  analyses: AnalysisResult[];
  onSelect: (analysis: AnalysisResult) => void;
}

function getScoreBg(score: number): string {
  if (score >= 70) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
  if (score >= 40) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
}

export default function AnalysisHistory({ analyses, onSelect }: AnalysisHistoryProps) {
  if (analyses.length === 0) return null;

  return (
    <div className="card">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-gray-100 text-xs dark:bg-gray-700">
          🕓
        </div>
        <h2 className="text-sm font-semibold">Recent Analyses</h2>
      </div>
      <div className="space-y-1.5">
        {analyses.map((a) => (
          <button
            key={a.id}
            onClick={() => onSelect(a)}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{a.jobTitle}</p>
              <p className="text-[10px] text-gray-400">
                {new Date(a.analyzedAt).toLocaleDateString()}
              </p>
            </div>
            <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${getScoreBg(a.score)}`}>
              {a.score}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
