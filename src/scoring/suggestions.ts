import type { KeywordCategory, Suggestion } from '../types';
import type { MatchResult } from './types';

const SUGGESTION_TEMPLATES: Record<KeywordCategory, (keyword: string) => string> = {
  technical: (kw) => `Add "${kw}" to your technical skills section`,
  tools: (kw) => `Mention "${kw}" in your tools or technologies section`,
  certification: (kw) => `Include "${kw}" in your education or certifications`,
  experience: (kw) => `Highlight experience with "${kw}" in your project descriptions`,
  soft: (kw) => `Demonstrate "${kw}" through specific examples in your bullet points`,
  uncategorized: (kw) => `Consider adding "${kw}" to relevant sections of your resume`,
};

const PRIORITY_ORDER: KeywordCategory[] = [
  'technical', 'tools', 'experience', 'certification', 'soft', 'uncategorized',
];

function getPriority(category: KeywordCategory): 'high' | 'medium' | 'low' {
  switch (category) {
    case 'technical':
    case 'tools':
      return 'high';
    case 'experience':
    case 'certification':
      return 'medium';
    case 'soft':
    case 'uncategorized':
      return 'low';
  }
}

export function generateSuggestions(
  matches: MatchResult[],
  maxSuggestions = 10,
): Suggestion[] {
  const missing = matches.filter((m) => !m.found);

  missing.sort((a, b) => {
    const aPrio = PRIORITY_ORDER.indexOf(a.category);
    const bPrio = PRIORITY_ORDER.indexOf(b.category);
    if (aPrio !== bPrio) return aPrio - bPrio;
    return b.weight - a.weight;
  });

  const suggestions: Suggestion[] = [];
  const seen = new Set<string>();

  for (const m of missing) {
    if (suggestions.length >= maxSuggestions) break;

    const key = m.keyword.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const template = SUGGESTION_TEMPLATES[m.category];
    suggestions.push({
      text: template(m.keyword),
      priority: getPriority(m.category),
      category: m.category,
    });
  }

  return suggestions;
}
