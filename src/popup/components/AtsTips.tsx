import React, { useState } from 'react';

const TIPS = [
  'Use exact keywords from the job description in your resume.',
  'Mirror the job title phrasing in your resume headline or summary.',
  'Include both spelled-out terms and acronyms (e.g., "Artificial Intelligence (AI)").',
  'Use standard section headings: Experience, Education, Skills, Projects.',
  'Quantify achievements with numbers, percentages, or dollar amounts.',
  'Avoid images, tables, and complex formatting that ATS cannot parse.',
  'Save your resume as PDF unless the application specifies DOCX.',
  'List technical skills in a dedicated skills section for easy scanning.',
  'Tailor your resume for each application rather than using a generic version.',
  'Keep your resume to 1-2 pages; ATS may truncate longer documents.',
];

export default function AtsTips() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100 text-xs dark:bg-purple-900/30">
            📝
          </div>
          <h2 className="text-sm font-semibold">ATS Tips</h2>
        </div>
        <svg
          className={`h-4 w-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <ul className="mt-2 space-y-1.5">
          {TIPS.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
              <span className="mt-1 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-purple-400" />
              {tip}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
