import type { AnalysisResult, CategorizedKeyword, JobData, ResumeData } from '../types';
import { truncateText } from '../utils/text';
import { extractKeywords } from './keywords';
import { categorizeKeywords } from './categorizer';
import { matchKeywords } from './matcher';
import { calculateScore } from './scorer';
import { generateSuggestions } from './suggestions';

export function analyzeMatch(
  resumeData: ResumeData,
  jobData: JobData,
): AnalysisResult {
  const jdKeywords = extractKeywords(jobData.description);
  const categorized = categorizeKeywords(jdKeywords);
  const matches = matchKeywords(categorized, resumeData.text);
  const { score, matchLevel, breakdown } = calculateScore(matches);
  const suggestions = generateSuggestions(matches);

  const missingKeywords: CategorizedKeyword[] = matches
    .filter((m) => !m.found)
    .map((m) => ({
      keyword: m.keyword,
      category: m.category,
      weight: m.weight,
      found: false,
    }));

  const foundKeywords: CategorizedKeyword[] = matches
    .filter((m) => m.found)
    .map((m) => ({
      keyword: m.keyword,
      category: m.category,
      weight: m.weight,
      found: true,
    }));

  missingKeywords.sort((a, b) => b.weight - a.weight);
  foundKeywords.sort((a, b) => b.weight - a.weight);

  return {
    id: `analysis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    score,
    matchLevel,
    jobTitle: jobData.title || 'Unknown Position',
    jobUrl: jobData.url,
    platform: jobData.platform,
    missingKeywords,
    foundKeywords,
    suggestions,
    categoryBreakdown: breakdown,
    resumePreview: truncateText(resumeData.text, 2000),
    jobDescriptionPreview: truncateText(jobData.description, 2000),
    analyzedAt: Date.now(),
  };
}
