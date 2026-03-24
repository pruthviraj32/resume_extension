const REMOVE_SELECTORS = [
  'nav', 'header', 'footer', 'aside',
  '[role="navigation"]', '[role="banner"]', '[role="contentinfo"]',
  '[role="complementary"]', '[role="search"]',
  '.nav', '.navbar', '.header', '.footer', '.sidebar',
  '.menu', '.breadcrumb', '.pagination',
  '.social-share', '.share-buttons', '.social-links',
  '.cookie-banner', '.cookie-consent',
  '.ad', '.ads', '.advertisement', '.sponsored',
  '.related-jobs', '.similar-jobs', '.recommended-jobs',
  '.comments', '.comment-section',
  'script', 'style', 'noscript', 'iframe', 'svg',
];

const JD_HEADING_PATTERNS = [
  /about\s*(the\s*)?(role|job|position|opportunity)/i,
  /job\s*description/i,
  /responsibilities/i,
  /what\s*you('ll|.will)\s*(do|be\s*doing)/i,
  /your\s*role/i,
  /key\s*responsibilities/i,
  /qualifications/i,
  /basic\s*qualifications/i,
  /preferred\s*qualifications/i,
  /minimum\s*qualifications/i,
  /requirements/i,
  /what\s*we('re)?\s*(look|need|require)/i,
  /what\s*you('ll)?\s*(need|bring)/i,
  /skills?\s*(and\s*experience|required|needed)/i,
  /must\s*have/i,
  /nice\s*to\s*have/i,
  /who\s*you\s*are/i,
  /about\s*you/i,
  /education/i,
  /experience/i,
  /benefits/i,
  /compensation/i,
  /what\s*we\s*offer/i,
];

export function cleanDom(doc: Document): void {
  for (const sel of REMOVE_SELECTORS) {
    doc.querySelectorAll(sel).forEach((el) => el.remove());
  }
}

export function findJdSections(doc: Document): string[] {
  const sections: string[] = [];
  const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6, strong, b, [class*="title"], [class*="heading"]');

  for (const heading of headings) {
    const text = heading.textContent?.trim() ?? '';
    if (text.length < 3 || text.length > 100) continue;

    const isJdHeading = JD_HEADING_PATTERNS.some((p) => p.test(text));
    if (!isJdHeading) continue;

    let sectionText = '';
    let sibling = heading.nextElementSibling;
    let collected = 0;

    while (sibling && collected < 20) {
      const tag = sibling.tagName.toLowerCase();
      if (['h1', 'h2', 'h3', 'h4'].includes(tag)) {
        const sibText = sibling.textContent?.trim() ?? '';
        if (JD_HEADING_PATTERNS.some((p) => p.test(sibText))) {
          break;
        }
      }
      sectionText += ' ' + (sibling.textContent ?? '');
      sibling = sibling.nextElementSibling;
      collected++;
    }

    if (!sectionText.trim() && heading.parentElement) {
      const parent = heading.parentElement;
      sectionText = parent.textContent ?? '';
    }

    if (sectionText.trim().length > 20) {
      sections.push(`${text}\n${sectionText.trim()}`);
    }
  }

  return sections;
}

export function findLargestTextBlock(doc: Document): string {
  const candidates = doc.querySelectorAll('article, main, [role="main"], .content, .job-description, .description, #job-description, .posting-page, .job-details');

  let bestText = '';
  for (const el of candidates) {
    const text = el.textContent?.trim() ?? '';
    if (text.length > bestText.length) {
      bestText = text;
    }
  }

  if (bestText.length > 100) return bestText;

  const allDivs = doc.querySelectorAll('div, section');
  for (const el of allDivs) {
    const text = el.textContent?.trim() ?? '';
    if (text.length > bestText.length && text.length < 50000) {
      const childDivs = el.querySelectorAll('div, section');
      if (childDivs.length < 50) {
        bestText = text;
      }
    }
  }

  return bestText;
}

export function extractJobTitle(doc: Document): string {
  const selectors = [
    'h1.job-title', 'h1.posting-headline', 'h1[class*="title"]',
    '.job-title h1', '.posting-headline h1',
    'h1[data-testid*="title"]', 'h1[data-testid*="job"]',
    'h1',
  ];

  for (const sel of selectors) {
    const el = doc.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() ?? '';
      if (text.length > 2 && text.length < 200) {
        return text;
      }
    }
  }

  const title = doc.title;
  const cleaned = title
    .replace(/\s*[-|–—]\s*(LinkedIn|Indeed|Greenhouse|Lever|Workday|Careers?).*$/i, '')
    .replace(/\s*[-|–—]\s*Apply\s*$/i, '')
    .trim();

  if (cleaned.length > 2 && cleaned.length < 200) {
    return cleaned;
  }

  return '';
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s+|\s+$/gm, '')
    .replace(/Apply\s*(Now|Today|Here).*$/gim, '')
    .replace(/Share\s*(this\s*)?(job|position|role).*$/gim, '')
    .replace(/Save\s*(this\s*)?(job|position|role).*$/gim, '')
    .replace(/(Sign\s*in|Log\s*in|Create\s*account).*$/gim, '')
    .trim();
}
