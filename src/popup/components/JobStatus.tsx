import React from 'react';
import type { ExtractedJobContent } from '../../types';

interface JobStatusProps {
  jobData: ExtractedJobContent | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onToggleManualPaste: () => void;
  showManualPaste: boolean;
}

export default function JobStatus({
  jobData,
  loading,
  error,
  onRefresh,
  onToggleManualPaste,
  showManualPaste,
}: JobStatusProps) {
  return (
    <div className="card">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-brand-100 text-xs dark:bg-brand-900/30">
            💼
          </div>
          <h2 className="text-sm font-semibold">Job Description</h2>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="rounded px-2 py-1 text-[10px] text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-900/20"
            title="Refresh job description"
          >
            {loading ? '...' : 'Refresh'}
          </button>
          <button
            onClick={onToggleManualPaste}
            className="rounded px-2 py-1 text-[10px] text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            {showManualPaste ? 'Auto-detect' : 'Paste manually'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 dark:bg-blue-900/20">
          <div className="h-3 w-3 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          <span className="text-xs text-blue-700 dark:text-blue-300">Extracting job description...</span>
        </div>
      )}

      {!loading && jobData && (
        <div className="rounded-lg bg-green-50 px-3 py-2 dark:bg-green-900/20">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 flex-shrink-0 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <div className="min-w-0">
              {jobData.title && (
                <p className="truncate text-xs font-medium text-green-800 dark:text-green-300">
                  {jobData.title}
                </p>
              )}
              <p className="text-[10px] text-green-600 dark:text-green-400">
                {jobData.platform !== 'generic' ? `Detected: ${jobData.platform}` : 'Job description found'}
                {' · '}
                {jobData.description.length.toLocaleString()} chars
              </p>
            </div>
          </div>
        </div>
      )}

      {!loading && !jobData && !showManualPaste && error && (
        <div className="rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-900/20">
          <p className="text-xs text-amber-700 dark:text-amber-300">{error}</p>
          <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
            Try the "Paste manually" option instead.
          </p>
        </div>
      )}

      {!loading && !jobData && !showManualPaste && !error && (
        <div className="rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-700/50">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Open a job posting page to auto-detect the description.
          </p>
        </div>
      )}
    </div>
  );
}
