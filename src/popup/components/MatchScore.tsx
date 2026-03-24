import React from 'react';
import type { AnalysisResult } from '../../types';

interface MatchScoreProps {
  analysis: AnalysisResult;
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600 dark:text-green-400';
  if (score >= 40) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreRingColor(score: number): string {
  if (score >= 70) return 'stroke-green-500';
  if (score >= 40) return 'stroke-amber-500';
  return 'stroke-red-500';
}

function getMatchChip(level: 'strong' | 'moderate' | 'weak') {
  switch (level) {
    case 'strong':
      return { label: 'Strong Match', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' };
    case 'moderate':
      return { label: 'Moderate Match', className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' };
    case 'weak':
      return { label: 'Weak Match', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' };
  }
}

export default function MatchScore({ analysis }: MatchScoreProps) {
  const chip = getMatchChip(analysis.matchLevel);
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (analysis.score / 100) * circumference;

  return (
    <div className="card">
      <div className="flex items-center gap-4">
        <div className="relative flex h-24 w-24 flex-shrink-0 items-center justify-center">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="40"
              className="fill-none stroke-gray-200 dark:stroke-gray-700"
              strokeWidth="8"
            />
            <circle
              cx="50" cy="50" r="40"
              className={`fill-none ${getScoreRingColor(analysis.score)}`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold ${getScoreColor(analysis.score)}`}>
              {analysis.score}
            </span>
            <span className="text-[10px] text-gray-400">/ 100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <span className={`chip ${chip.className}`}>{chip.label}</span>
          {analysis.jobTitle && analysis.jobTitle !== 'Unknown Position' && (
            <p className="mt-1.5 truncate text-xs font-medium text-gray-700 dark:text-gray-300">
              {analysis.jobTitle}
            </p>
          )}
          <div className="mt-1.5 space-y-1">
            {analysis.categoryBreakdown.slice(0, 3).map((cat) => (
              <div key={cat.category} className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-full rounded-full ${
                      cat.score >= 70 ? 'bg-green-500' :
                      cat.score >= 40 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${cat.score}%`, transition: 'width 0.5s ease-out' }}
                  />
                </div>
                <span className="w-16 text-right text-[10px] text-gray-500 dark:text-gray-400">
                  {cat.label.length > 12 ? cat.label.slice(0, 12) + '.' : cat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
