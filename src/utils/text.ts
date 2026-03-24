const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be',
  'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'need',
  'must', 'it', 'its', 'this', 'that', 'these', 'those', 'i', 'we',
  'you', 'he', 'she', 'they', 'me', 'him', 'her', 'us', 'them', 'my',
  'your', 'his', 'our', 'their', 'what', 'which', 'who', 'whom', 'when',
  'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'about', 'above', 'after',
  'again', 'also', 'am', 'an', 'any', 'because', 'before', 'below',
  'between', 'during', 'further', 'here', 'if', 'into', 'itself',
  'more', 'once', 'out', 'over', 'then', 'there', 'through', 'under',
  'until', 'up', 'while', 'able', 'across', 'along', 'already',
  'among', 'around', 'etc', 'well', 'within', 'without',
  'including', 'however', 'either', 'neither', 'whether',
  'although', 'though', 'since', 'rather', 'instead',
  'work', 'working', 'job', 'role', 'position', 'candidate',
  'ideal', 'looking', 'join', 'team', 'company', 'organization',
  'opportunity', 'responsibilities', 'requirements', 'qualifications',
  'preferred', 'required', 'basic', 'minimum', 'desired',
  'include', 'includes', 'including', 'related', 'relevant',
  'strong', 'excellent', 'good', 'great', 'proven', 'demonstrated',
  'equivalent', 'similar', 'like', 'based', 'using', 'used', 'use',
  'new', 'will', 'get', 'got', 'make', 'made', 'know', 'known',
  'take', 'come', 'want', 'see', 'look', 'give', 'day', 'way',
  'year', 'years', 'experience', 'plus',
]);

export function isStopWord(word: string): boolean {
  return STOP_WORDS.has(word.toLowerCase());
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[""]/g, '"')
    .replace(/[^\w\s+#./'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  return normalized.split(/\s+/).filter((t) => t.length > 1);
}

export function removePunctuation(text: string): string {
  return text.replace(/[^\w\s+#]/g, '').trim();
}

const SUFFIX_RULES: [RegExp, string][] = [
  [/ies$/i, 'y'],
  [/ves$/i, 'f'],
  [/ses$/i, 's'],
  [/ness$/i, ''],
  [/ment$/i, ''],
  [/tion$/i, 't'],
  [/sion$/i, 'd'],
  [/ings$/i, ''],
  [/ing$/i, ''],
  [/eds$/i, ''],
  [/ed$/i, ''],
  [/ers$/i, ''],
  [/er$/i, ''],
  [/ors$/i, ''],
  [/or$/i, ''],
  [/s$/i, ''],
];

export function basicStem(word: string): string {
  if (word.length <= 3) return word;

  const lower = word.toLowerCase();

  for (const [pattern, replacement] of SUFFIX_RULES) {
    if (pattern.test(lower)) {
      const stemmed = lower.replace(pattern, replacement);
      if (stemmed.length >= 2) return stemmed;
    }
  }

  return lower;
}

export function fuzzyMatch(target: string, source: string): boolean {
  const tNorm = normalizeText(target);
  const sNorm = normalizeText(source);

  if (sNorm.includes(tNorm)) return true;

  const tStem = basicStem(tNorm);
  const sTokens = sNorm.split(/\s+/);

  for (const token of sTokens) {
    if (token === tNorm) return true;
    if (basicStem(token) === tStem) return true;
  }

  return false;
}

export function phraseMatch(phrase: string, text: string): boolean {
  const pNorm = normalizeText(phrase);
  const tNorm = normalizeText(text);

  if (tNorm.includes(pNorm)) return true;

  const words = pNorm.split(/\s+/);
  if (words.length <= 1) return fuzzyMatch(phrase, text);

  const textWords = tNorm.split(/\s+/);

  for (let i = 0; i <= textWords.length - words.length; i++) {
    let allMatch = true;
    for (let j = 0; j < words.length; j++) {
      if (
        textWords[i + j] !== words[j] &&
        basicStem(textWords[i + j]) !== basicStem(words[j])
      ) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) return true;
  }

  const allWordsPresent = words.every((w) => {
    const stemW = basicStem(w);
    return textWords.some((tw) => tw === w || basicStem(tw) === stemW);
  });
  if (allWordsPresent && words.length <= 3) return true;

  return false;
}

export function deduplicateKeywords(keywords: string[]): string[] {
  const seen = new Map<string, string>();

  for (const kw of keywords) {
    const key = basicStem(normalizeText(kw));
    const existing = seen.get(key);
    if (!existing || kw.length > existing.length) {
      seen.set(key, kw);
    }
  }

  return Array.from(seen.values());
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}
