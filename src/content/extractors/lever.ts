import { cleanText, extractJobTitle } from '../utils';
import type { ExtractedJobContent } from '../../types';

const JD_SELECTORS = [
  '.posting-page',
  '.section-wrapper',
  '.content',
  '[class*="posting"]',
  '.posting-headline + div',
];

const SECTION_SELECTORS = [
  '.posting-categories',
  '.sort-by-commit',
  '.section-wrapper.page-centered',
];

export function extractLever(): ExtractedJobContent | null {
  const title = extractJobTitle(document);

  const sections: string[] = [];
  for (const sel of SECTION_SELECTORS) {
    document.querySelectorAll(sel).forEach((el) => {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 20) sections.push(text);
    });
  }

  if (sections.length > 0) {
    return {
      title,
      description: cleanText(sections.join('\n\n')),
      platform: 'lever',
    };
  }

  for (const sel of JD_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 50) {
        return {
          title,
          description: cleanText(text),
          platform: 'lever',
        };
      }
    }
  }

  return null;
}
