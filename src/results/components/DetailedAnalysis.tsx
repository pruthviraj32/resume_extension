import React from 'react';
import type { AnalysisResult, CategorizedKeyword, CategoryBreakdown } from '../../types';

interface DetailedAnalysisProps {
  analysis: AnalysisResult;
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600 dark:text-green-400';
  if (score >= 40) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getBarColor(score: number): string {
  if (score >= 70) return 'bg-green-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-red-500';
}

function getMatchChipClass(level: 'strong' | 'moderate' | 'weak'): string {
  switch (level) {
    case 'strong': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'moderate': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
    case 'weak': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
  }
}

function getCategoryBadge(cat: string): string {
  const colors: Record<string, string> = {
    technical: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    tools: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    certification: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
    experience: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    soft: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
    uncategorized: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return colors[cat] ?? colors.uncategorized;
}

function KeywordGroup({ title, keywords }: { title: string; keywords: CategorizedKeyword[] }) {
  if (keywords.length === 0) return null;
  return (
    <div className="mb-4">
      <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {keywords.map((kw, i) => (
          <span
            key={i}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
              kw.found
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            {kw.found ? '✓' : '✗'} {kw.keyword}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${getCategoryBadge(kw.category)}`}>
              {kw.category}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function BreakdownTable({ breakdown }: { breakdown: CategoryBreakdown[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Category</th>
            <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Matched</th>
            <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Weight</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Score</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {breakdown.map((cat) => (
            <tr key={cat.category}>
              <td className="px-4 py-2 text-xs font-medium">{cat.label}</td>
              <td className="px-4 py-2 text-center text-xs">{cat.matched}/{cat.total}</td>
              <td className="px-4 py-2 text-center text-xs text-gray-500">{cat.weight}x</td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className={`h-full rounded-full ${getBarColor(cat.score)}`}
                      style={{ width: `${cat.score}%` }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${getScoreColor(cat.score)}`}>{cat.score}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DetailedAnalysis({ analysis }: DetailedAnalysisProps) {
  const chipClass = getMatchChipClass(analysis.matchLevel);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (analysis.score / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Score Header */}
      <div className="card flex items-center gap-6">
        <div className="relative flex h-32 w-32 flex-shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="54" className="fill-none stroke-gray-200 dark:stroke-gray-700" strokeWidth="10" />
            <circle
              cx="64" cy="64" r="54"
              className={`fill-none ${analysis.score >= 70 ? 'stroke-green-500' : analysis.score >= 40 ? 'stroke-amber-500' : 'stroke-red-500'}`}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}>{analysis.score}</span>
            <span className="text-xs text-gray-400">/ 100</span>
          </div>
        </div>
        <div>
          <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${chipClass}`}>
            {analysis.matchLevel === 'strong' ? 'Strong Match' : analysis.matchLevel === 'moderate' ? 'Moderate Match' : 'Weak Match'}
          </span>
          <h2 className="mt-2 text-xl font-bold">{analysis.jobTitle}</h2>
          {analysis.jobUrl && (
            <a href={analysis.jobUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
              View original posting
            </a>
          )}
          <p className="mt-1 text-xs text-gray-400">
            Analyzed {new Date(analysis.analyzedAt).toLocaleString()}
            {analysis.platform !== 'generic' && analysis.platform !== 'manual' && ` · ${analysis.platform}`}
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div>
        <h3 className="mb-3 text-lg font-semibold">Score Breakdown</h3>
        <BreakdownTable breakdown={analysis.categoryBreakdown} />
      </div>

      {/* Missing Keywords */}
      <KeywordGroup title={`Missing Keywords (${analysis.missingKeywords.length})`} keywords={analysis.missingKeywords} />

      {/* Found Keywords */}
      <KeywordGroup title={`Matching Keywords (${analysis.foundKeywords.length})`} keywords={analysis.foundKeywords} />

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div>
          <h3 className="mb-3 text-lg font-semibold">Suggested Improvements</h3>
          <div className="space-y-2">
            {analysis.suggestions.map((s, i) => (
              <div key={i} className="card flex items-start gap-3">
                <span className={`mt-0.5 inline-block h-2 w-2 flex-shrink-0 rounded-full ${
                  s.priority === 'high' ? 'bg-red-500' : s.priority === 'medium' ? 'bg-amber-500' : 'bg-gray-400'
                }`} />
                <div>
                  <p className="text-sm">{s.text}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{s.priority} priority · {s.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Job Description Preview */}
      <div>
        <h3 className="mb-3 text-lg font-semibold">Job Description Preview</h3>
        <div className="card max-h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-xs text-gray-600 dark:text-gray-400">
            {analysis.jobDescriptionPreview}
          </p>
        </div>
      </div>

      {/* Resume Preview */}
      <div>
        <h3 className="mb-3 text-lg font-semibold">Resume Preview</h3>
        <div className="card max-h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-xs text-gray-600 dark:text-gray-400">
            {analysis.resumePreview}
          </p>
        </div>
      </div>
    </div>
  );
}
