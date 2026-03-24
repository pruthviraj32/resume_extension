import React, { useEffect, useState } from 'react';
import type { AnalysisResult } from '../types';
import { getDarkMode } from '../storage';
import DetailedAnalysis from './components/DetailedAnalysis';
import ExportActions from './components/ExportActions';

export default function App() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const dm = await getDarkMode();
      if (dm) document.documentElement.classList.add('dark');

      const result = await chrome.storage.local.get('current_analysis');
      if (result.current_analysis) {
        setAnalysis(result.current_analysis);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-5xl">📄</div>
          <h1 className="text-xl font-bold">No Analysis Available</h1>
          <p className="mt-2 text-gray-500">
            Run an analysis from the extension popup first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-xl text-white">
              📄
            </div>
            <div>
              <h1 className="text-lg font-bold">Resume Match Analyzer</h1>
              <p className="text-xs text-gray-500">Detailed Analysis Report</p>
            </div>
          </div>
          <ExportActions analysis={analysis} />
        </div>

        <DetailedAnalysis analysis={analysis} />

        <div className="mt-8 border-t border-gray-200 pt-4 text-center text-xs text-gray-400 dark:border-gray-700">
          <p className="flex items-center justify-center gap-1.5">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            All analysis runs locally in your browser. No data is sent to any external server.
          </p>
        </div>
      </div>
    </div>
  );
}
