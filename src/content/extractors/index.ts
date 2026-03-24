import type { ExtractedJobContent } from '../../types';
import { extractLinkedIn } from './linkedin';
import { extractGreenhouse } from './greenhouse';
import { extractLever } from './lever';
import { extractWorkday } from './workday';
import { extractIndeed } from './indeed';
import { extractGeneric } from './generic';

interface PlatformExtractor {
  test: (hostname: string, pathname: string) => boolean;
  extract: () => ExtractedJobContent | null;
  name: string;
}

const PLATFORM_EXTRACTORS: PlatformExtractor[] = [
  {
    name: 'linkedin',
    test: (h) => h.includes('linkedin.com'),
    extract: extractLinkedIn,
  },
  {
    name: 'greenhouse',
    test: (h) => h.includes('greenhouse.io') || h.includes('greenhouse.com'),
    extract: extractGreenhouse,
  },
  {
    name: 'lever',
    test: (h) => h.includes('lever.co') || h.includes('jobs.lever.co'),
    extract: extractLever,
  },
  {
    name: 'workday',
    test: (h) => h.includes('myworkdayjobs.com') || h.includes('workday.com'),
    extract: extractWorkday,
  },
  {
    name: 'indeed',
    test: (h) => h.includes('indeed.com'),
    extract: extractIndeed,
  },
];

export function extractJobDescription(): ExtractedJobContent | null {
  const hostname = window.location.hostname.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();

  for (const extractor of PLATFORM_EXTRACTORS) {
    if (extractor.test(hostname, pathname)) {
      const result = extractor.extract();
      if (result) return result;
    }
  }

  return extractGeneric();
}
