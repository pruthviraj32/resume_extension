export {
  saveResume,
  getResume,
  deleteResume,
  hasResume,
} from './resume';

export {
  saveAnalysis,
  getAnalysisHistory,
  getLatestAnalysis,
  clearAnalysisHistory,
} from './analysis';

const DARK_MODE_KEY = 'dark_mode';

export async function getDarkMode(): Promise<boolean> {
  const result = await chrome.storage.local.get(DARK_MODE_KEY);
  return result[DARK_MODE_KEY] ?? false;
}

export async function setDarkMode(enabled: boolean): Promise<void> {
  await chrome.storage.local.set({ [DARK_MODE_KEY]: enabled });
}
