import React, { useEffect, useState, useCallback } from 'react';
import type { ResumeData, ExtractedJobContent, AnalysisResult, JobData } from '../types';
import { parseResumeFile } from '../parsers';
import { saveResume, getResume, deleteResume } from '../storage/resume';
import { saveAnalysis, getAnalysisHistory } from '../storage/analysis';
import { getDarkMode, setDarkMode } from '../storage';
import { analyzeMatch } from '../scoring/analyzer';
import Header from './components/Header';
import ResumeUpload from './components/ResumeUpload';
import JobStatus from './components/JobStatus';
import ManualPaste from './components/ManualPaste';
import MatchScore from './components/MatchScore';
import MissingKeywords from './components/MissingKeywords';
import MatchingKeywords from './components/MatchingKeywords';
import Suggestions from './components/Suggestions';
import AnalysisHistory from './components/AnalysisHistory';
import AtsTips from './components/AtsTips';
import Footer from './components/Footer';

export default function App() {
  const [darkMode, setDarkModeState] = useState(false);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [jobData, setJobData] = useState<ExtractedJobContent | null>(null);
  const [jobLoading, setJobLoading] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);
  const [showManualPaste, setShowManualPaste] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    (async () => {
      const dm = await getDarkMode();
      setDarkModeState(dm);
      if (dm) document.documentElement.classList.add('dark');

      const storedResume = await getResume();
      setResume(storedResume);

      const storedHistory = await getAnalysisHistory();
      setHistory(storedHistory);
    })();
  }, []);

  useEffect(() => {
    extractJobFromPage();
  }, []);

  const toggleDarkMode = useCallback(async () => {
    const next = !darkMode;
    setDarkModeState(next);
    await setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const extractJobFromPage = useCallback(async () => {
    setJobLoading(true);
    setJobError(null);

    try {
      const response = await new Promise<{ data: ExtractedJobContent | null; error?: string }>(
        (resolve) => {
          chrome.runtime.sendMessage(
            { type: 'EXTRACT_JOB_FROM_POPUP' },
            (resp) => {
              if (chrome.runtime.lastError) {
                resolve({ data: null, error: chrome.runtime.lastError.message });
              } else {
                resolve(resp ?? { data: null, error: 'No response from content script' });
              }
            },
          );
        },
      );

      if (response.data) {
        setJobData(response.data);
        setJobError(null);
      } else {
        setJobData(null);
        setJobError(response.error || 'Could not detect a job description on this page.');
      }
    } catch {
      setJobData(null);
      setJobError('Failed to extract job description.');
    } finally {
      setJobLoading(false);
    }
  }, []);

  const handleResumeUpload = useCallback(async (file: File) => {
    setResumeLoading(true);
    setResumeError(null);
    try {
      const { text, fileType } = await parseResumeFile(file);
      const data: ResumeData = {
        text,
        fileName: file.name,
        fileType,
        uploadedAt: Date.now(),
      };
      await saveResume(data);
      setResume(data);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : 'Failed to parse resume.');
    } finally {
      setResumeLoading(false);
    }
  }, []);

  const handleResumeDelete = useCallback(async () => {
    await deleteResume();
    setResume(null);
    setAnalysis(null);
  }, []);

  const handleManualPaste = useCallback((title: string, description: string) => {
    setJobData({ title, description, platform: 'manual' });
    setShowManualPaste(false);
    setJobError(null);
  }, []);

  const runAnalysis = useCallback(async (resumeData: ResumeData, jd: ExtractedJobContent) => {
    setAnalyzing(true);
    try {
      const jobInput: JobData = {
        title: jd.title,
        description: jd.description,
        url: '',
        platform: jd.platform,
        extractedAt: Date.now(),
      };

      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.url) jobInput.url = tab.url;
      } catch {
        // Ignore if tabs API unavailable
      }

      const result = analyzeMatch(resumeData, jobInput);
      setAnalysis(result);
      await saveAnalysis(result);
      const updatedHistory = await getAnalysisHistory();
      setHistory(updatedHistory);
    } finally {
      setAnalyzing(false);
    }
  }, []);

  useEffect(() => {
    if (resume && jobData && !analyzing) {
      runAnalysis(resume, jobData);
    }
  }, [resume, jobData]);

  const handleSelectHistory = useCallback((a: AnalysisResult) => {
    setAnalysis(a);
  }, []);

  const openDetailedView = useCallback(() => {
    if (analysis) {
      chrome.storage.local.set({ current_analysis: analysis }, () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('results.html') });
      });
    }
  }, [analysis]);

  return (
    <div className="flex w-popup flex-col bg-white dark:bg-gray-900">
      <Header darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />

      <div className="max-h-[520px] flex-1 space-y-3 overflow-y-auto p-3">
        <ResumeUpload
          resume={resume}
          loading={resumeLoading}
          error={resumeError}
          onUpload={handleResumeUpload}
          onDelete={handleResumeDelete}
        />

        {showManualPaste ? (
          <ManualPaste
            onSubmit={handleManualPaste}
            onCancel={() => setShowManualPaste(false)}
          />
        ) : (
          <JobStatus
            jobData={jobData}
            loading={jobLoading}
            error={jobError}
            onRefresh={extractJobFromPage}
            onToggleManualPaste={() => setShowManualPaste(true)}
            showManualPaste={showManualPaste}
          />
        )}

        {analyzing && (
          <div className="card flex items-center justify-center gap-2 py-6">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
            <span className="text-sm text-gray-500">Analyzing match...</span>
          </div>
        )}

        {analysis && !analyzing && (
          <>
            <MatchScore analysis={analysis} />
            <MissingKeywords keywords={analysis.missingKeywords} />
            <MatchingKeywords keywords={analysis.foundKeywords} />
            <Suggestions suggestions={analysis.suggestions} />
          </>
        )}

        {!resume && !analysis && (
          <div className="card flex flex-col items-center py-6 text-center">
            <div className="mb-2 text-3xl">📄</div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Upload your resume to get started
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Then open a job posting page to see your match score.
            </p>
          </div>
        )}

        {resume && !jobData && !jobLoading && !showManualPaste && !analysis && (
          <div className="card flex flex-col items-center py-6 text-center">
            <div className="mb-2 text-3xl">🔍</div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              No job description detected
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Navigate to a job posting or paste a description manually.
            </p>
          </div>
        )}

        <AnalysisHistory analyses={history} onSelect={handleSelectHistory} />
        <AtsTips />
      </div>

      <Footer onOpenDetailedView={openDetailedView} hasAnalysis={!!analysis} />
    </div>
  );
}
