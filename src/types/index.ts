export interface ResumeData {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  uploadedAt: number;
}

export interface JobData {
  title: string;
  description: string;
  url: string;
  platform: string;
  extractedAt: number;
}

export type KeywordCategory =
  | 'technical'
  | 'tools'
  | 'certification'
  | 'experience'
  | 'soft'
  | 'uncategorized';

export interface CategorizedKeyword {
  keyword: string;
  category: KeywordCategory;
  weight: number;
  found: boolean;
}

export interface CategoryBreakdown {
  category: KeywordCategory;
  label: string;
  total: number;
  matched: number;
  weight: number;
  score: number;
}

export interface Suggestion {
  text: string;
  priority: 'high' | 'medium' | 'low';
  category: KeywordCategory;
}

export interface AnalysisResult {
  id: string;
  score: number;
  matchLevel: 'strong' | 'moderate' | 'weak';
  jobTitle: string;
  jobUrl: string;
  platform: string;
  missingKeywords: CategorizedKeyword[];
  foundKeywords: CategorizedKeyword[];
  suggestions: Suggestion[];
  categoryBreakdown: CategoryBreakdown[];
  resumePreview: string;
  jobDescriptionPreview: string;
  analyzedAt: number;
}

export interface StoredAnalysis {
  analyses: AnalysisResult[];
}

export interface ExtractedJobContent {
  title: string;
  description: string;
  platform: string;
}

export type MessageType =
  | 'EXTRACT_JOB'
  | 'EXTRACT_JOB_RESULT'
  | 'PING'
  | 'PONG';

export interface ExtractJobMessage {
  type: 'EXTRACT_JOB';
}

export interface ExtractJobResultMessage {
  type: 'EXTRACT_JOB_RESULT';
  data: ExtractedJobContent | null;
  error?: string;
}

export interface PingMessage {
  type: 'PING';
}

export interface PongMessage {
  type: 'PONG';
}

export type ExtensionMessage =
  | ExtractJobMessage
  | ExtractJobResultMessage
  | PingMessage
  | PongMessage;

export interface DarkModePreference {
  darkMode: boolean;
}

export const CATEGORY_LABELS: Record<KeywordCategory, string> = {
  technical: 'Technical Skills',
  tools: 'Tools & Platforms',
  certification: 'Education & Certifications',
  experience: 'Experience',
  soft: 'Soft Skills',
  uncategorized: 'Other Requirements',
};

export const CATEGORY_WEIGHTS: Record<KeywordCategory, number> = {
  technical: 3.0,
  tools: 3.0,
  certification: 2.0,
  experience: 2.5,
  soft: 1.0,
  uncategorized: 1.5,
};
