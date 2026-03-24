export async function parseTxt(file: File): Promise<string> {
  const text = await file.text();
  return text.replace(/\s+/g, ' ').trim();
}
