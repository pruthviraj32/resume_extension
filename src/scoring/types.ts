import type { KeywordCategory } from '../types';

export interface ExtractedKeyword {
  keyword: string;
  isPhrase: boolean;
  frequency: number;
}

export interface CategorizedExtractedKeyword extends ExtractedKeyword {
  category: KeywordCategory;
  weight: number;
}

export interface MatchResult {
  keyword: string;
  category: KeywordCategory;
  weight: number;
  found: boolean;
}

export interface ScoreBreakdown {
  category: KeywordCategory;
  total: number;
  matched: number;
  weight: number;
  score: number;
}
