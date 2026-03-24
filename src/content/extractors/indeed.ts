import { cleanText, extractJobTitle } from '../utils';
import type { ExtractedJobContent } from '../../types';

const JD_SELECTORS = [
  '#jobDescriptionText',
  '.jobsearch-JobComponent-description',
  '.jobsearch-jobDescriptionText',
  '[class*="jobDescription"]',
  '[class*="job-description"]',
  '#jobDescription',
  '.job-description',
];

const TITLE_SELECTORS = [
  '.jobsearch-JobInfoHeader-title',
  'h1[class*="jobTitle"]',
  '.icl-u-xs-mb--xs',
  'h1',
];

export function extractIndeed(): ExtractedJobContent | null {
  let title = '';
  for (const sel of TITLE_SELECTORS) {
    const el = document.querySelector(sel);
    if (el?.textContent?.trim()) {
      title = el.textContent.trim();
      break;
    }
  }
  if (!title) title = extractJobTitle(document);

  for (const sel of JD_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 50) {
        return {
          title,
          description: cleanText(text),
          platform: 'indeed',
        };
      }
    }
  }

  return null;
}
