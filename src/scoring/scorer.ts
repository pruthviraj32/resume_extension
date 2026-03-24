import type { KeywordCategory, CategoryBreakdown, CATEGORY_LABELS } from '../types';
import { CATEGORY_WEIGHTS } from '../types';
import type { MatchResult, ScoreBreakdown } from './types';

const LABEL_MAP: Record<KeywordCategory, string> = {
  technical: 'Technical Skills',
  tools: 'Tools & Platforms',
  certification: 'Education & Certifications',
  experience: 'Experience',
  soft: 'Soft Skills',
  uncategorized: 'Other Requirements',
};

export function calculateScore(matches: MatchResult[]): {
  score: number;
  matchLevel: 'strong' | 'moderate' | 'weak';
  breakdown: CategoryBreakdown[];
} {
  const categoryGroups = new Map<KeywordCategory, { total: number; matched: number }>();

  for (const m of matches) {
    const group = categoryGroups.get(m.category) ?? { total: 0, matched: 0 };
    group.total += 1;
    if (m.found) group.matched += 1;
    categoryGroups.set(m.category, group);
  }

  let weightedSum = 0;
  let totalWeight = 0;
  const breakdown: CategoryBreakdown[] = [];

  for (const [category, { total, matched }] of categoryGroups) {
    const weight = CATEGORY_WEIGHTS[category];
    const categoryScore = total > 0 ? (matched / total) * weight : 0;
    weightedSum += categoryScore;
    totalWeight += weight;

    breakdown.push({
      category,
      label: LABEL_MAP[category],
      total,
      matched,
      weight,
      score: total > 0 ? Math.round((matched / total) * 100) : 0,
    });
  }

  const rawScore = totalWeight > 0 ? (weightedSum / totalWeight) * 100 : 0;
  const score = Math.min(100, Math.max(0, Math.round(rawScore)));

  let matchLevel: 'strong' | 'moderate' | 'weak';
  if (score >= 70) matchLevel = 'strong';
  else if (score >= 40) matchLevel = 'moderate';
  else matchLevel = 'weak';

  breakdown.sort((a, b) => b.weight - a.weight);

  return { score, matchLevel, breakdown };
}
