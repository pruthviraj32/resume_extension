import type { ResumeData } from '../types';

const RESUME_KEY = 'resume_data';

export async function saveResume(data: ResumeData): Promise<void> {
  await chrome.storage.local.set({ [RESUME_KEY]: data });
}

export async function getResume(): Promise<ResumeData | null> {
  const result = await chrome.storage.local.get(RESUME_KEY);
  return result[RESUME_KEY] ?? null;
}

export async function deleteResume(): Promise<void> {
  await chrome.storage.local.remove(RESUME_KEY);
}

export async function hasResume(): Promise<boolean> {
  const resume = await getResume();
  return resume !== null && resume.text.length > 0;
}
