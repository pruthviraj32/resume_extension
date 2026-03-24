import { cleanDom, findJdSections, findLargestTextBlock, extractJobTitle, cleanText } from '../utils';
import type { ExtractedJobContent } from '../../types';

export function extractGeneric(): ExtractedJobContent | null {
  const doc = document;
  const cloned = doc.cloneNode(true) as Document;
  cleanDom(cloned);

  const title = extractJobTitle(doc);

  const sections = findJdSections(cloned);
  if (sections.length > 0) {
    const description = cleanText(sections.join('\n\n'));
    if (description.length > 50) {
      return { title, description, platform: 'generic' };
    }
  }

  const largestBlock = findLargestTextBlock(cloned);
  if (largestBlock.length > 100) {
    return {
      title,
      description: cleanText(largestBlock),
      platform: 'generic',
    };
  }

  const bodyText = cloned.body?.textContent?.trim() ?? '';
  if (bodyText.length > 100) {
    return {
      title,
      description: cleanText(bodyText.slice(0, 10000)),
      platform: 'generic',
    };
  }

  return null;
}
