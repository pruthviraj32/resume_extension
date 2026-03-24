import { phraseMatch } from '../utils/text';
import type { CategorizedExtractedKeyword, MatchResult } from './types';

export function matchKeywords(
  jdKeywords: CategorizedExtractedKeyword[],
  resumeText: string,
): MatchResult[] {
  return jdKeywords.map((kw) => ({
    keyword: kw.keyword,
    category: kw.category,
    weight: kw.weight,
    found: phraseMatch(kw.keyword, resumeText),
  }));
}
