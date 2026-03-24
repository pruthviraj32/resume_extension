import { cleanText, extractJobTitle } from '../utils';
import type { ExtractedJobContent } from '../../types';

const JD_SELECTORS = [
  '#content',
  '.content',
  '#app_body',
  '.app-body',
  '.body',
  '[class*="job-description"]',
  '[class*="section-wrapper"]',
  '.opening',
];

export function extractGreenhouse(): ExtractedJobContent | null {
  const title = extractJobTitle(document);

  for (const sel of JD_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 50) {
        return {
          title,
          description: cleanText(text),
          platform: 'greenhouse',
        };
      }
    }
  }

  return null;
}
