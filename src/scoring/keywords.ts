import { normalizeText, basicStem } from '../utils/text';
import { SCORING_STOP_WORDS } from './stopwords';
import type { ExtractedKeyword } from './types';

function isStopWord(word: string): boolean {
  return SCORING_STOP_WORDS.has(word.toLowerCase());
}

function extractNgrams(tokens: string[], n: number): string[] {
  const ngrams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join(' '));
  }
  return ngrams;
}

const KNOWN_PHRASES = new Set([
  'machine learning', 'deep learning', 'natural language processing',
  'computer vision', 'data science', 'data engineering', 'data analysis',
  'full stack', 'front end', 'back end', 'dev ops', 'ci cd',
  'unit testing', 'integration testing', 'test driven development',
  'object oriented', 'functional programming', 'event driven',
  'micro services', 'web services', 'rest api', 'restful api',
  'cloud computing', 'distributed systems', 'high availability',
  'load balancing', 'version control', 'source control',
  'agile methodology', 'scrum master', 'product management',
  'project management', 'technical leadership', 'system design',
  'software architecture', 'database design', 'api design',
  'pcb design', 'pcb layout', 'pcb bring up', 'pcb debugging',
  'circuit design', 'schematic capture', 'signal integrity',
  'power integrity', 'emi emc', 'thermal management',
  'firmware development', 'embedded systems', 'real time systems',
  'operating systems', 'device drivers', 'board support package',
  'design for manufacturing', 'design for test', 'bill of materials',
  'supply chain', 'cross functional',
  'continuous integration', 'continuous deployment',
  'infrastructure as code', 'site reliability',
  'penetration testing', 'security audit', 'threat modeling',
  'user experience', 'user interface', 'responsive design',
  'mobile development', 'ios development', 'android development',
  'quality assurance', 'code review', 'pair programming',
]);

function isKnownPhrase(phrase: string): boolean {
  const normalized = normalizeText(phrase);
  return KNOWN_PHRASES.has(normalized);
}

export function extractKeywords(text: string): ExtractedKeyword[] {
  const normalized = normalizeText(text);
  const tokens = normalized.split(/\s+/).filter((t) => t.length > 1);

  const freqMap = new Map<string, number>();
  const phraseSet = new Set<string>();

  const trigrams = extractNgrams(tokens, 3);
  for (const tri of trigrams) {
    if (isKnownPhrase(tri)) {
      phraseSet.add(tri);
      freqMap.set(tri, (freqMap.get(tri) ?? 0) + 1);
    }
  }

  const bigrams = extractNgrams(tokens, 2);
  for (const bi of bigrams) {
    if (isKnownPhrase(bi)) {
      phraseSet.add(bi);
      freqMap.set(bi, (freqMap.get(bi) ?? 0) + 1);
    }

    const words = bi.split(' ');
    const nonStopCount = words.filter((w) => !isStopWord(w)).length;
    if (nonStopCount === 2 && !isStopWord(bi)) {
      const alreadyCovered = Array.from(phraseSet).some((p) =>
        p.includes(bi),
      );
      if (!alreadyCovered) {
        freqMap.set(bi, (freqMap.get(bi) ?? 0) + 1);
      }
    }
  }

  for (const token of tokens) {
    if (isStopWord(token)) continue;
    if (token.length <= 2 && !/^[a-z]+$/i.test(token)) continue;

    const coveredByPhrase = Array.from(phraseSet).some((p) =>
      p.split(' ').some((pw) => pw === token || basicStem(pw) === basicStem(token)),
    );

    if (!coveredByPhrase) {
      freqMap.set(token, (freqMap.get(token) ?? 0) + 1);
    }
  }

  const stemGroups = new Map<string, { keyword: string; freq: number; isPhrase: boolean }>();
  for (const [keyword, freq] of freqMap) {
    const isPhrase = keyword.includes(' ');
    const stem = isPhrase
      ? keyword.split(' ').map(basicStem).join(' ')
      : basicStem(keyword);

    const existing = stemGroups.get(stem);
    if (!existing || freq > existing.freq || (isPhrase && !existing.isPhrase)) {
      stemGroups.set(stem, { keyword, freq, isPhrase });
    }
  }

  const keywords: ExtractedKeyword[] = [];
  for (const { keyword, freq, isPhrase } of stemGroups.values()) {
    keywords.push({ keyword, isPhrase, frequency: freq });
  }

  keywords.sort((a, b) => {
    if (a.isPhrase !== b.isPhrase) return a.isPhrase ? -1 : 1;
    return b.frequency - a.frequency;
  });

  return keywords;
}
