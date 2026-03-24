import React from 'react';

interface FooterProps {
  onOpenDetailedView: () => void;
  hasAnalysis: boolean;
}

export default function Footer({ onOpenDetailedView, hasAnalysis }: FooterProps) {
  return (
    <div className="border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Private. Runs locally in your browser.
        </div>
        {hasAnalysis && (
          <button
            onClick={onOpenDetailedView}
            className="text-[10px] font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            Detailed view →
          </button>
        )}
      </div>
    </div>
  );
}
