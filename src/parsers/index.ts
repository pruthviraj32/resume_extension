import { parsePdf } from './pdf';
import { parseDocx } from './docx';
import { parseTxt } from './txt';

export type SupportedFileType = 'pdf' | 'docx' | 'txt';

const MIME_MAP: Record<string, SupportedFileType> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'text/plain': 'txt',
};

const EXT_MAP: Record<string, SupportedFileType> = {
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.txt': 'txt',
};

export function detectFileType(file: File): SupportedFileType | null {
  if (MIME_MAP[file.type]) return MIME_MAP[file.type];

  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  return EXT_MAP[ext] ?? null;
}

export async function parseResumeFile(file: File): Promise<{
  text: string;
  fileType: SupportedFileType;
}> {
  const fileType = detectFileType(file);

  if (!fileType) {
    throw new Error(
      `Unsupported file type. Please upload a PDF, DOCX, or TXT file.`,
    );
  }

  let text: string;

  switch (fileType) {
    case 'pdf':
      text = await parsePdf(file);
      break;
    case 'docx':
      text = await parseDocx(file);
      break;
    case 'txt':
      text = await parseTxt(file);
      break;
  }

  if (!text || text.trim().length === 0) {
    throw new Error(
      'Could not extract text from the file. The file may be empty or image-based.',
    );
  }

  return { text, fileType };
}
