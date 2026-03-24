import type { AnalysisResult } from '../types';

const ANALYSIS_KEY = 'analysis_history';
const MAX_HISTORY = 5;

export async function saveAnalysis(analysis: AnalysisResult): Promise<void> {
  const history = await getAnalysisHistory();
  history.unshift(analysis);
  const trimmed = history.slice(0, MAX_HISTORY);
  await chrome.storage.local.set({ [ANALYSIS_KEY]: trimmed });
}

export async function getAnalysisHistory(): Promise<AnalysisResult[]> {
  const result = await chrome.storage.local.get(ANALYSIS_KEY);
  return result[ANALYSIS_KEY] ?? [];
}

export async function getLatestAnalysis(): Promise<AnalysisResult | null> {
  const history = await getAnalysisHistory();
  return history.length > 0 ? history[0] : null;
}

export async function clearAnalysisHistory(): Promise<void> {
  await chrome.storage.local.remove(ANALYSIS_KEY);
}
