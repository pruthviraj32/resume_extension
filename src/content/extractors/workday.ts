import { cleanText, extractJobTitle } from '../utils';
import type { ExtractedJobContent } from '../../types';

const JD_SELECTORS = [
  '[data-automation-id="jobPostingDescription"]',
  '.css-kyg8or',
  '[class*="jobDescription"]',
  '[class*="job-description"]',
  '.GWTCKEditor-Disabled',
  '[data-automation-id="job-posting-details"]',
  '.css-1vedd0p',
];

export function extractWorkday(): ExtractedJobContent | null {
  const title = extractJobTitle(document);

  for (const sel of JD_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 50) {
        return {
          title,
          description: cleanText(text),
          platform: 'workday',
        };
      }
    }
  }

  return null;
}
