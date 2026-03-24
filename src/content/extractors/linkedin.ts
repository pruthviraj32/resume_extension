import { cleanText, extractJobTitle } from '../utils';
import type { ExtractedJobContent } from '../../types';

const JD_SELECTORS = [
  '.jobs-description__content',
  '.jobs-description',
  '.description__text',
  '.show-more-less-html__markup',
  '#job-details',
  '.job-details',
  '[class*="jobs-description"]',
  '[class*="job-description"]',
  'article.jobs-description',
];

const TITLE_SELECTORS = [
  '.job-details-jobs-unified-top-card__job-title h1',
  '.jobs-unified-top-card__job-title',
  '.t-24.job-details-jobs-unified-top-card__job-title',
  'h1.topcard__title',
  'h1[class*="job-title"]',
  '.top-card-layout__title',
];

export function extractLinkedIn(): ExtractedJobContent | null {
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
          platform: 'linkedin',
        };
      }
    }
  }

  return null;
}
